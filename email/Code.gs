/**
 * Requisita.ai: envio de e-mail quando alguém vira responsável por um card.
 *
 * Roda no Google Apps Script da conta do master (gratuito, até 100 e-mails por dia).
 * Implantar como "App da Web": Executar como "Eu", Quem pode acessar "Qualquer pessoa".
 *
 * Segurança: o app manda só o token de login do Firebase de quem fez a troca.
 * O script lê o Firestore COM esse token (as regras só deixam membros aprovados lerem),
 * confere que o card está mesmo com a pessoa escolhida e pega o e-mail dela no cadastro.
 * Ninguém consegue usar este endereço para mandar e-mail a quem não é do time.
 */
const PROJECT = 'requisita';
const BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/';
const APP = 'https://requisita.github.io/';

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    if (!b.idToken || !b.toUid || !b.cardId) return out('dados incompletos');
    const h = { headers: { Authorization: 'Bearer ' + b.idToken }, muteHttpExceptions: true };

    const to = get_(BASE + 'users/' + encodeURIComponent(b.toUid), h);
    if (!to) return out('sem acesso');
    const email = val_(to, 'email'), status = val_(to, 'status'), papel = val_(to, 'papel');
    if (!email || (status !== 'aprovado' && papel !== 'master')) return out('destinatário não é do time');

    const card = get_(BASE + 'cards/' + encodeURIComponent(b.cardId), h);
    if (!card) return out('card não encontrado');
    if (val_(card, 'responsavel') !== b.toUid) return out('card não está com essa pessoa');

    // Quem fez a troca: o id vem do próprio token (já validado pelo Firestore acima).
    const callerUid = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(b.idToken.split('.')[1] + '==')).getDataAsString()).user_id;
    if (callerUid === b.toUid) return out('mesma pessoa');
    const caller = get_(BASE + 'users/' + encodeURIComponent(callerUid), h);
    const quem = (caller && (val_(caller, 'nome') || val_(caller, 'email'))) || 'Alguém do time';

    // Evita repetir o mesmo e-mail se a troca for feita várias vezes em seguida.
    const cache = CacheService.getScriptCache(), ck = 'm:' + b.cardId + ':' + b.toUid;
    if (cache.get(ck)) return out('já enviado');
    cache.put(ck, '1', 600);

    const key = val_(card, 'key'), titulo = val_(card, 'titulo'), st = val_(card, 'status');
    const nome = val_(to, 'nome') || email;
    const link = APP + '#' + encodeURIComponent(key);
    const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    MailApp.sendEmail({
      to: email,
      name: 'Requisita.ai',
      subject: '[Requisita.ai] ' + key + ' agora está com você',
      body: 'Olá, ' + nome + '.\n\n' + quem + ' deixou você como responsável pelo card ' + key + ': ' + titulo +
        '\nStatus: ' + st + '\n\nAbrir o card: ' + link + '\n\nRequisita.ai · Eco-Maida',
      htmlBody:
        '<div style="font-family:Inter,Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.6;color:#111;max-width:560px">' +
        '<p>Olá, ' + esc(nome) + '.</p>' +
        '<p><b>' + esc(quem) + '</b> deixou você como responsável por um card no Requisita.ai.</p>' +
        '<div style="border:1px solid #ddd;border-left:3px solid #111;border-radius:8px;padding:12px 14px;margin:14px 0">' +
        '<div style="font-size:12px;color:#666">' + esc(key) + ' · ' + esc(st) + '</div>' +
        '<div style="font-size:16px;font-weight:600;margin-top:2px">' + esc(titulo) + '</div></div>' +
        '<p><a href="' + esc(link) + '" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:9px 16px;border-radius:6px">Abrir o card</a></p>' +
        '<p style="font-size:12px;color:#888">Requisita.ai · Eco-Maida. Você recebeu este aviso porque foi escolhido como responsável.</p></div>'
    });
    return out('ok');
  } catch (err) {
    return out('erro');
  }
}

function get_(url, h) {
  const r = UrlFetchApp.fetch(url, h);
  return r.getResponseCode() === 200 ? (JSON.parse(r.getContentText()).fields || {}) : null;
}
function val_(f, k) { return f[k] && (f[k].stringValue !== undefined ? f[k].stringValue : '') || ''; }
function out(s) { return ContentService.createTextOutput(s); }

// Rode uma vez pelo editor para autorizar o envio de e-mail e o acesso à internet.
function autorizar() { MailApp.getRemainingDailyQuota(); UrlFetchApp.fetch('https://www.google.com', { muteHttpExceptions: true }); }
