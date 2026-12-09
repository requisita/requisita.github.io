/**
 * Requisita.ai: backend gratuito no Google Apps Script.
 *  - action "mail": e-mail para quem virou responsável por um card.
 *  - action "ai":   escreve um card a partir de um pedido em texto (Gemini).
 *
 * Implantar como "App da Web": Executar como "Eu", Quem pode acessar "Qualquer pessoa".
 * Propriedade do script GEMINI_KEY: chave da API do Gemini (Google AI Studio). Ela nunca vai para o navegador.
 * O arquivo Contexto.gs (mapa do SASSEPE) fica só aqui, não no GitHub.
 *
 * Segurança: o app manda o token de login do Firebase de quem pediu. O script lê o Firestore COM esse
 * token (as regras só deixam membros aprovados lerem). Quem não é do time não consegue usar nada daqui.
 */
const PROJECT = 'requisita';
const BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/';
const APP = 'https://requisita.github.io/';
const GAPI = 'https://generativelanguage.googleapis.com/v1beta/';
const GRAF = ['Cartão (número)', 'Barras', 'Colunas', 'Linhas', 'Área', 'Pizza', 'Rosca', 'Barras + linha', 'Tabela', 'Mapa de calor', 'Velocímetro', 'Funil', 'Mapa geográfico'];
const AREAS = ['bi', 'rel', 'regulacao', 'contratos', 'faturamento', 'contas_receber', 'credenciamento', 'nenhuma'];
const AREA_NOME = { bi: 'BI', rel: 'Relatórios', regulacao: 'Regulação', contratos: 'Contratos', faturamento: 'Faturamento', contas_receber: 'Contas a Receber', credenciamento: 'Credenciamento' };

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (!b.idToken) return json_({ ok: false, erro: 'sem login' });
    const h = { headers: { Authorization: 'Bearer ' + b.idToken }, muteHttpExceptions: true };
    const callerUid = uidFromToken_(b.idToken);
    const caller = get_(BASE + 'users/' + encodeURIComponent(callerUid), h);
    if (!caller || (val_(caller, 'status') !== 'aprovado' && val_(caller, 'papel') !== 'master')) return json_({ ok: false, erro: 'Seu acesso ao Requisita não foi confirmado.' });
    if (b.action === 'ai') return json_(ai_(b, h, callerUid));
    return json_(mail_(b, h, callerUid, caller));
  } catch (err) {
    return json_({ ok: false, erro: 'Falha no servidor do Requisita.' });
  }
}

/* ---------------- e-mail ---------------- */
function mail_(b, h, callerUid, caller) {
  if (!b.toUid || !b.cardId || b.toUid === callerUid) return { ok: false, erro: 'dados incompletos' };
  const to = get_(BASE + 'users/' + encodeURIComponent(b.toUid), h);
  if (!to) return { ok: false, erro: 'sem acesso' };
  const email = val_(to, 'email'), status = val_(to, 'status'), papel = val_(to, 'papel');
  if (!email || (status !== 'aprovado' && papel !== 'master')) return { ok: false, erro: 'destinatário não é do time' };
  const card = get_(BASE + 'cards/' + encodeURIComponent(b.cardId), h);
  if (!card) return { ok: false, erro: 'card não encontrado' };
  if (val_(card, 'responsavel') !== b.toUid) return { ok: false, erro: 'card não está com essa pessoa' };
  const cache = CacheService.getScriptCache(), ck = 'm:' + b.cardId + ':' + b.toUid;
  if (cache.get(ck)) return { ok: true, repetido: true };
  cache.put(ck, '1', 600);
  const quem = val_(caller, 'nome') || val_(caller, 'email') || 'Alguém do time';
  const key = val_(card, 'key'), titulo = val_(card, 'titulo'), st = val_(card, 'status');
  const nome = val_(to, 'nome') || email, link = APP + '#' + encodeURIComponent(key);
  // O e-mail vai em nome de quem fez a troca: aparece como "Fulano via Requisita.ai",
  // a resposta vai para essa pessoa e ela recebe cópia.
  const quemEmail = val_(caller, 'email');
  const opcoes = { to: email, name: (quem + ' via Requisita.ai').slice(0, 120) };
  if (quemEmail) { opcoes.replyTo = quemEmail; opcoes.cc = quemEmail; }
  MailApp.sendEmail(Object.assign(opcoes, {
    subject: '[Requisita.ai] ' + key + ' agora está com você',
    body: 'Olá, ' + nome + '.\n\n' + quem + ' deixou você como responsável pelo card ' + key + ': ' + titulo +
      '\nStatus: ' + st + '\n\nAbrir o card: ' + link + '\n\nEnviado por ' + quem + ' pelo Requisita.ai · Eco-Maida',
    htmlBody:
      '<div style="font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.6;color:#111;max-width:560px">' +
      '<p>Olá, ' + esc_(nome) + '.</p><p><b>' + esc_(quem) + '</b> deixou você como responsável por um card no Requisita.ai.</p>' +
      '<div style="border:1px solid #ddd;border-left:3px solid #111;border-radius:8px;padding:12px 14px;margin:14px 0">' +
      '<div style="font-size:12px;color:#666">' + esc_(key) + ' · ' + esc_(st) + '</div>' +
      '<div style="font-size:16px;font-weight:600;margin-top:2px">' + esc_(titulo) + '</div></div>' +
      '<p><a href="' + esc_(link) + '" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:9px 16px;border-radius:6px">Abrir o card</a></p>' +
      '<p style="font-size:12px;color:#888">Enviado por ' + esc_(quem) + ' pelo Requisita.ai · Eco-Maida. Para responder, basta responder este e-mail.</p></div>'
  }));
  return { ok: true };
}

/* ---------------- IA: escrever card ---------------- */
function ai_(b, h, callerUid) {
  const key = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY');
  if (!key) return { ok: false, erro: 'A IA ainda não foi configurada.' };
  const pedido = String(b.pedido || '').trim().slice(0, 4000);
  if (pedido.length < 8) return { ok: false, erro: 'Descreva o pedido com um pouco mais de detalhe.' };
  // Área escolhida no card: BI e Relatórios têm especificação (filtros etc.); as outras são requisitos de negócio.
  const areaEsc = AREA_NOME[b.area] ? b.area : (b.tipo === 'bi' || b.tipo === 'rel' ? b.tipo : '');
  const tipo = areaEsc === 'bi' || areaEsc === 'rel' ? areaEsc : (areaEsc ? 'geral' : 'livre');
  // Limite: 40 pedidos por hora por pessoa.
  const cache = CacheService.getScriptCache(), rk = 'ai:' + callerUid, n = +(cache.get(rk) || 0);
  if (n >= 40) return { ok: false, erro: 'Muitos pedidos seguidos. Espere alguns minutos.' };
  cache.put(rk, String(n + 1), 3600);

  const exemplos = exemplos_(h, tipo, areaEsc);
  const atual = b.atual && typeof b.atual === 'object' ? JSON.stringify(b.atual).slice(0, 6000) : '';
  const sys = [
    'Você é analista de requisitos sênior da Maida Health. Escreve cards de BI, de relatórios e de requisitos de negócio das áreas (Regulação, Contratos, Faturamento, Contas a Receber, Credenciamento).',
    'Escreve cards de requisitos (histórias de usuário) para o sistema Eco-Maida, usado pelo cliente SASSEPE, plano de saúde dos servidores públicos de Pernambuco. As regras são de plano de saúde e hospitalares.',
    'Use SEMPRE os nomes exatos de módulos, telas, filtros, status, áreas, filas e relatórios que aparecem no CONTEXTO DO SASSEPE. Não invente tabelas, campos de banco ou telas que não estejam no contexto; quando algo não existir, diga isso em "O que falta".',
    'Antes de propor algo, veja no contexto o que já existe: no módulo (telas, campos, status, regras, filas) e, para BI e relatórios, painéis do Analytics e exportações do Faturamento. Cite isso em "No SASSEPE hoje".',
    'Escreva em português do Brasil, frases curtas, sem jargão de TI desnecessário.',
    '',
    'CONTEXTO DO SASSEPE:', CONTEXTO
  ].join('\n');
  const formato = [
    tipo === 'bi' ? 'Área do card: BI (painel com filtros, parâmetros exibidos com tipo de gráfico e comparativos).'
      : tipo === 'rel' ? 'Área do card: Relatórios (filtros e colunas).'
      : tipo === 'geral' ? 'Área do card: ' + AREA_NOME[areaEsc] + '. É uma mudança no próprio módulo ' + AREA_NOME[areaEsc] + ' do SASSEPE (tela, campo, regra, fluxo, status, permissão, notificação ou integração), não um painel nem relatório. Em "Como deve funcionar" descreva o que muda na tela e no fluxo, passo a passo, com os nomes das telas e campos. Deixe filtros, params, comps e colunas vazios.'
      : 'Área do card: ainda não escolhida. Escolha "area" pelo assunto do pedido: bi para painel/indicador, rel para relatório ou exportação; regulacao, contratos, faturamento, contas_receber ou credenciamento quando for mudança no próprio módulo (tela, campo, regra, fluxo). Se for bi, preencha filtros, params e comps; se for rel, filtros e colunas; nas áreas de módulo deixe esses campos vazios e descreva em "Como deve funcionar" o que muda na tela e no fluxo.',
    'Campos:',
    '- titulo: curto, sem ponto final e sem o código do item (o sistema coloca o código sozinho).',
    '- como: só o perfil de quem usa (ex.: "coordenador da central de autorizações").',
    '- quero: começa com verbo no infinitivo. para: o ganho para o negócio.',
    '- descricao: texto com estas linhas e blocos, nesta ordem, cada bloco separado por uma linha em branco:',
    '  "Origem: item <código> da lista de requisitos do cliente." quando o pedido citar o número do item do TR (ex.: 1.14.3, 1.16.7 letras b e c, XLVI); senão "Origem: pedido do cliente."',
    '  "Objetivo final: <o que a pessoa decide ou resolve com isso>"',
    '  "Quem usa e quando: <perfil e frequência>"',
    '  "Como deve funcionar' + (tipo === 'bi' ? ' (BI)' : tipo === 'rel' ? ' (Relatório)' : '') + ':" seguido de linhas "- ..."',
    '  "Regras de negócio:" seguido de linhas "- ..."',
    '  "No SASSEPE hoje:" seguido de linhas "- Módulo > Tela ..." com o que já existe',
    '  "O que falta:" seguido de linhas "- ..."',
    tipo === 'geral' ? '' : '- filtros: nomes de filtro como aparecem no sistema.',
    tipo === 'bi' || tipo === 'livre' ? '- params (só BI): o que o painel mostra, cada um com grafico exatamente igual a um destes: ' + GRAF.join(', ') + '.\n- comps (só BI): comparativos no formato "X atual x Y" (ex.: "Mês atual x mês anterior").' : '',
    tipo === 'rel' || tipo === 'livre' ? '- colunas (só Relatórios): na ordem em que aparecem no relatório.' : '',
    '- criterios: de 3 a 8 critérios de aceite, cada um uma frase testável.',
    areaEsc ? '- area: "' + areaEsc + '".' : '- area: uma de bi, rel, regulacao, contratos, faturamento, contas_receber, credenciamento, ou nenhuma se não se encaixar.'
  ].filter(String).join('\n');
  const user = [
    formato,
    exemplos ? '\nCARDS DO TIME PARA SEGUIR O ESTILO (não copie o conteúdo):\n' + exemplos : '',
    atual ? '\nCARD ATUAL (aproveite o que já estiver preenchido): ' + atual : '',
    '\nPEDIDO: ' + pedido
  ].join('\n');

  const schema = {
    type: 'OBJECT',
    properties: {
      titulo: { type: 'STRING' }, como: { type: 'STRING' }, quero: { type: 'STRING' }, para: { type: 'STRING' },
      descricao: { type: 'STRING' },
      filtros: { type: 'ARRAY', items: { type: 'STRING' } },
      params: { type: 'ARRAY', items: { type: 'OBJECT', properties: { nome: { type: 'STRING' }, grafico: { type: 'STRING', enum: GRAF } }, required: ['nome', 'grafico'] } },
      comps: { type: 'ARRAY', items: { type: 'STRING' } },
      colunas: { type: 'ARRAY', items: { type: 'STRING' } },
      criterios: { type: 'ARRAY', items: { type: 'STRING' } },
      area: { type: 'STRING', enum: AREAS }
    },
    required: tipo === 'bi' || tipo === 'rel' ? ['titulo', 'como', 'quero', 'para', 'descricao', 'filtros', 'criterios', 'area'] : ['titulo', 'como', 'quero', 'para', 'descricao', 'criterios', 'area']
  };
  const payload = {
    systemInstruction: { parts: [{ text: sys }] },
    contents: [{ role: 'user', parts: [{ text: user }] }],
    generationConfig: { temperature: 0.4, responseMimeType: 'application/json', responseSchema: schema }
  };
  // Uma tentativa por chamada: o app chama de novo com tentativa+1 quando o modelo está congestionado,
  // e mostra o andamento na tela. Assim ninguém fica minutos esperando sem saber o que acontece.
  const lista = candidatos_(key), i = Math.max(0, Math.min(+b.tentativa || 0, lista.length - 1));
  const r = gemini_(key, payload, false, lista[i]);
  if (r.code === 200) PropertiesService.getScriptProperties().setProperty('MODEL', lista[i]);
  if ([0, 404, 500, 502, 503, 504].indexOf(r.code) >= 0 && i + 1 < lista.length)
    return { ok: false, retry: true, tentativa: i, total: lista.length, erro: 'Modelo congestionado, tentando outro…' };
  if (r.code === 429) return { ok: false, erro: 'A IA atingiu o limite gratuito por agora. Tente de novo em alguns minutos.' };
  if (r.code !== 200) {
    let msg = ''; try { msg = JSON.parse(r.text).error.message; } catch (_) {}
    console.log('Gemini ' + r.code + ': ' + String(r.text || '').slice(0, 500));
    return { ok: false, erro: 'A IA do Google está congestionada agora (código ' + r.code + '). Tente de novo em 1 minuto.', detalhe: String(msg).slice(0, 300) };
  }
  const j = JSON.parse(r.text);
  const t = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  const txt = t.map(p => p.text || '').join('').trim();
  let card;
  try { card = JSON.parse(txt); } catch (_) { const m = txt.match(/\{[\s\S]*\}/); card = m ? JSON.parse(m[0]) : null; }
  if (!card) return { ok: false, erro: 'A IA respondeu num formato inesperado. Tente de novo.' };
  if (card.area === 'nenhuma') card.area = '';
  return { ok: true, card: card, modelo: PropertiesService.getScriptProperties().getProperty('MODEL') };
}

function gemini_(key, payload, refresh, forced) {
  const model = forced || model_(key, refresh);
  if (!model) return { code: 0 };
  const call = pl => {
    const r = UrlFetchApp.fetch(GAPI + model + ':generateContent', {
      method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': key },
      payload: JSON.stringify(pl), muteHttpExceptions: true
    });
    return { code: r.getResponseCode(), text: r.getContentText() };
  };
  // Raciocínio "baixo": a tarefa é seguir um formato, não resolver um problema difícil. Responde muito mais rápido.
  const rapido = JSON.parse(JSON.stringify(payload));
  rapido.generationConfig = Object.assign({}, rapido.generationConfig || {}, { thinkingConfig: { thinkingLevel: 'low' } });
  let r = call(rapido);
  if (r.code === 400 && /thinking/i.test(r.text)) r = call(payload);
  return r;
}
function candidatos_(key) {
  const p = PropertiesService.getScriptProperties();
  let lista = [];
  try { lista = JSON.parse(p.getProperty('CANDIDATOS2') || '[]'); } catch (_) {}
  const idade = Date.now() - (+(p.getProperty('CANDIDATOS2') ? p.getProperty('CANDIDATOS_EM') : 0) || 0);
  if (!lista.length || idade > 6 * 3600 * 1000) {
    const r = UrlFetchApp.fetch(GAPI + 'models?pageSize=200', { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
    if (r.getResponseCode() === 200) {
      const names = (JSON.parse(r.getContentText()).models || [])
        .filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0).map(m => m.name);
      const ver = re => n => { const m = n.match(re); return m ? +m[1] : 0; };
      const flash = ver(/^models\/gemini-(\d+(?:\.\d+)?)-flash$/), lite = ver(/^models\/gemini-(\d+(?:\.\d+)?)-flash-lite$/);
      const f = names.filter(n => flash(n) > 0).sort((a, b) => flash(b) - flash(a)).slice(0, 4);
      const l = names.filter(n => lite(n) > 0).sort((a, b) => lite(b) - lite(a)).slice(0, 1);
      const extra = ['models/gemini-flash-latest', 'models/gemini-flash-lite-latest'].filter(n => names.indexOf(n) >= 0);
      lista = l.concat(f.slice(0, 1), extra.slice(1), f.slice(1), extra.slice(0, 1)).filter((n, k, arr) => arr.indexOf(n) === k);
      p.setProperty('CANDIDATOS2', JSON.stringify(lista)); p.setProperty('CANDIDATOS_EM', String(Date.now()));
    }
  }
  const atual = p.getProperty('MODEL');
  if (atual && lista.indexOf(atual) >= 0) lista = [atual].concat(lista.filter(n => n !== atual));
  return lista.length ? lista : ['models/gemini-flash-latest', 'models/gemini-3.8-flash'];
}
function model_(key, refresh) {
  const p = PropertiesService.getScriptProperties();
  if (!refresh && p.getProperty('MODEL')) return p.getProperty('MODEL');
  const r = UrlFetchApp.fetch(GAPI + 'models?pageSize=200', { headers: { 'x-goog-api-key': key }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return '';
  const names = (JSON.parse(r.getContentText()).models || [])
    .filter(m => (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0).map(m => m.name);
  // Preferência: Flash estável. Nada de preview, lite, áudio, imagem ou modelos experimentais.
  const ver = n => { const m = n.match(/^models\/gemini-(\d+(?:\.\d+)?)-flash$/); return m ? +m[1] : 0; };
  const estaveis = names.filter(n => ver(n) > 0).sort((a, b) => ver(b) - ver(a));
  const pick = estaveis[0] || (names.indexOf('models/gemini-flash-latest') >= 0 ? 'models/gemini-flash-latest' : 'models/gemini-3.8-flash');
  p.setProperty('MODEL', pick);
  return pick;
}
function exemplos_(h, tipo, area) {
  const r = UrlFetchApp.fetch(BASE + 'cards?pageSize=60', h);
  if (r.getResponseCode() !== 200) return '';
  const docs = (JSON.parse(r.getContentText()).documents || []).map(d => d.fields || {});
  return docs.filter(f => (tipo === 'geral' ? val_(f, 'area') === area : tipo === 'livre' ? true : val_(f, 'tipo') === tipo) && /No SASSEPE hoje:/.test(val_(f, 'descricao')))
    .slice(0, 2).map(f => JSON.stringify({
      titulo: val_(f, 'titulo'), como: val_(f, 'como'), quero: val_(f, 'quero'), para: val_(f, 'para'),
      descricao: val_(f, 'descricao').slice(0, 2500), filtros: arr_(f, 'filtros'),
      colunas: arr_(f, 'colunas'), criterios: val_(f, 'criterios').split('\n').filter(String)
    })).join('\n');
}

/* ---------------- ajudantes ---------------- */
function uidFromToken_(t) {
  let p = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  while (p.length % 4) p += '=';
  return JSON.parse(Utilities.newBlob(Utilities.base64Decode(p)).getDataAsString()).user_id;
}
function get_(url, h) {
  const r = UrlFetchApp.fetch(url, h);
  return r.getResponseCode() === 200 ? (JSON.parse(r.getContentText()).fields || {}) : null;
}
function val_(f, k) { return (f[k] && f[k].stringValue) || ''; }
function arr_(f, k) { return ((f[k] && f[k].arrayValue && f[k].arrayValue.values) || []).map(v => v.stringValue || '').filter(String); }
function esc_(s) { return String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Diagnóstico pelo editor: mostra o modelo escolhido e faz uma chamada curta (sem exibir a chave).
function testarIA() {
  const key = PropertiesService.getScriptProperties().getProperty('GEMINI_KEY') || '';
  Logger.log('chave: ' + (key ? 'configurada' : 'FALTANDO'));
  const m = model_(key, true);
  Logger.log('modelo: ' + m);
  const r = gemini_(key, { contents: [{ role: 'user', parts: [{ text: 'Responda só: ok' }] }] }, false);
  Logger.log('resposta: ' + r.code + ' ' + String(r.text || '').slice(0, 300));
}

// Rode uma vez pelo editor para autorizar o envio de e-mail e o acesso à internet.
function autorizar() { MailApp.getRemainingDailyQuota(); UrlFetchApp.fetch('https://www.google.com', { muteHttpExceptions: true }); }
