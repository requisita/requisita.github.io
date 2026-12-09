/* Requisita.ai: código do app. Fica em arquivo separado para a página poder usar uma
   política de segurança (CSP) que bloqueia qualquer script injetado. */
document.getElementById('form').addEventListener('submit',e=>e.preventDefault());
{
const SISTEMA='Eco-Maida',LKEY='ecomaida.cards.v1',DKEY='ecomaida.draft.v1',IKEY='ecomaida.integ.v1';
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const TYPES={bi:'BI',rel:'Relatório'},PLURAL={bi:'BI',rel:'Relatórios'};
const AREAS={bi:'BI',rel:'Relatórios',regulacao:'Regulação',contratos:'Contratos',faturamento:'Faturamento',contas_receber:'Contas a Receber',credenciamento:'Credenciamento'};
const ESP=a=>a==='bi'||a==='rel';
const ACOR={bi:'var(--solid)',rel:'var(--silver)',regulacao:'#4c9aff',contratos:'#8777d9',faturamento:'#36b37e',contas_receber:'#f5a623',credenciamento:'#00b8d9'};
let fa='',fr='',respManual=false,googlePhoto='',triedPhoto=false;const fotos={};
const SVG={hist:'<svg viewBox="0 0 10 10"><path d="M2.5 1.5h5v7L5 6.8 2.5 8.5z" fill="var(--onsolid)"/></svg>',bi:'<svg viewBox="0 0 10 10"><path d="M1.5 8.5V5.5M5 8.5v-7M8.5 8.5V3.5" stroke="#000" stroke-width="1.6"/></svg>',rel:'<svg viewBox="0 0 10 10"><path d="M2 2.5h6M2 5h6M2 7.5h4" stroke="var(--solid)" stroke-width="1.3"/></svg>',gen:'<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="2.4" fill="currentColor"/></svg>'};
const ico=(t,a)=>TYPES[t]?`<span class="ico ${t}" title="${TYPES[t]}">${SVG[t]}</span>`:`<span class="ico gen" title="${AREAS[a]||'Sem área'}" style="color:${ACOR[a]||'var(--mut)'}">${SVG.gen}</span>`;
const LISTS={filtros:{t:'Filtros',ph:'Ex.: Período'},params:{t:'Parâmetros exibidos',ph:'Ex.: Total do mês'},comps:{t:'Comparativos',ph:'Ex.: Mês atual x anterior'},colunas:{t:'Colunas',ph:'Ex.: Data'}};
const GRAF=['Cartão (número)','Barras','Colunas','Linhas','Área','Pizza','Rosca','Barras + linha','Tabela','Mapa de calor','Velocímetro','Funil','Mapa geográfico'];
const pnome=x=>typeof x==='string'?x:String(x&&x.nome||'');
const LINKNAMES=['Cervello','Jira'];
const BY={bi:['filtros','params','comps'],rel:['filtros','colunas']};
const STATUS=['Em levantamento de requisitos','Escrevendo','Pronto para desenvolvimento','Em desenvolvimento','Pronto para validação','Concluído'];
const STCOR=['#f5a623','#4c9aff','#8777d9','#c377e0','#00b8d9','#36b37e'];
const SI=s=>STATUS.indexOf(s);
const stIdx=s=>Math.max(0,STATUS.indexOf(s));
const FIELDS=['status','historico','key','tipo','titulo','prioridade','como','quero','para','descricao','criterios','filtros','params','comps','colunas','integracoes','links','integDetalhe','autor','autorNome','criadoEm','editadoPor','editadoNome','editadoEm','responsavel','responsavelNome','area'];
const blank=a=>({id:null,status:STATUS[0],historico:[],key:'',tipo:ESP(a)?a:'',titulo:'',prioridade:'Média',como:'',quero:'',para:'',descricao:'',criterios:'',filtros:[],params:[],comps:[],colunas:[],integracoes:[],links:{},integDetalhe:'',responsavel:'',responsavelNome:'',area:AREAS[a]?a:''});
const norm=(c,id)=>{const o=Object.assign(blank(''),{});FIELDS.forEach(k=>{if(c[k]!==undefined)o[k]=c[k]});['filtros','params','comps','colunas','integracoes'].forEach(k=>{if(!Array.isArray(o[k]))o[k]=[];o[k]=k==='params'?o[k].map(x=>({nome:pnome(x),grafico:String(x&&x.grafico||'')})):o[k].map(x=>String(x??''))});['titulo','como','quero','para','descricao','criterios','integDetalhe','prioridade','key'].forEach(k=>o[k]=String(o[k]??''));{const l={};if(o.links&&typeof o.links==='object')Object.keys(o.links).forEach(k=>{l[String(k)]=String(o.links[k]??'')});o.links=l}if(o.status==='Em validação cliente')o.status=STATUS[0];if(!STATUS.includes(o.status))o.status=STATUS[0];o.historico=Array.isArray(o.historico)?o.historico.filter(x=>x&&typeof x==='object').map(x=>({de:String(x.de||''),para:String(x.para||''),motivo:String(x.motivo||''),porUid:String(x.porUid||''),porNome:String(x.porNome||''),em:String(x.em||'')})).slice(-100):[];['responsavel','responsavelNome','area','tipo'].forEach(k=>o[k]=String(o[k]??''));{let a=AREAS[o.area]?o.area:'',t=TYPES[o.tipo]?o.tipo:'';if(ESP(a))t=a;const esp=o.filtros.length||o.params.length||o.comps.length||o.colunas.length;o.area=t&&(!a||esp)?t:a;o.tipo=ESP(o.area)?o.area:''}o.nComentarios=Math.max(0,+c.nComentarios||0);o.nAnexos=Math.max(0,+c.nAnexos||0);o.id=id;return o};
const okUrl=u=>/^https:\/\/\S+$/i.test(String(u||'').trim());
const linkOf=(c,t)=>String((c.links||{})[t]||'').trim();
let cards=[],integ=['Cervello','Jira'],d=norm(store.get(DKEY,{}),store.get(DKEY,{}).id||null),undo=null,tt,ft='',db=null,user=null,me=null,names={};
const clone=o=>JSON.parse(JSON.stringify(o));
const vals=(k,c=d)=>(c[k]||[]).map(s=>pnome(s).trim()).filter(Boolean);
const paramsOk=(c=d)=>(c.params||[]).filter(p=>pnome(p).trim()).map(p=>({nome:pnome(p).trim(),grafico:p.grafico||''}));
const body=c=>{const o={};FIELDS.forEach(k=>{if(c[k]!==undefined)o[k]=c[k]});return o};

/* ---------- Firebase (versão do GitHub) ----------
   Cole aqui a configuração do seu app Web do Firebase (Configurações do projeto > Seus apps).
   Esses dados não são senha: podem ficar no repositório público. A segurança vem das regras do Firestore. */
const FIREBASE_CONFIG={apiKey:"AIzaSyBjISGIXktzMFy3t_hinDF8iFZD8bGOxaY",authDomain:"requisita.firebaseapp.com",projectId:"requisita",storageBucket:"requisita.firebasestorage.app",messagingSenderId:"696965923031",appId:"1:696965923031:web:d1f0da3979e237e66bb092"};
const MASTER='cicero.silva@maida.health';
/* Login com Google direto neste site (funciona no Safari do iPhone, que bloqueia a janela do firebaseapp.com).
   Cole aqui o "ID do cliente da Web" (Firebase > Authentication > Método de login > Google > Configuração do SDK da Web).
   Não é senha. Vazio = usa a janela do Firebase (pode falhar no iPhone). */
const GOOGLE_CLIENT_ID='';
function gsiStart(){
 if(!GOOGLE_CLIENT_ID||!fb)return;
 const go=()=>{try{
  google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,ux_mode:'popup',use_fedcm_for_button:true,callback:async r=>{
   gmsg('Entrando…');try{await fb.AU.signInWithCredential(fb.auth,fb.AU.GoogleAuthProvider.credential(r.credential));gmsg('')}catch(err){gmsg(aerr(err))}}});
  const box=$('#gGsi');box.innerHTML='';
  google.accounts.id.renderButton(box,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'rectangular',logo_alignment:'center',locale:'pt-BR',width:Math.min(380,box.parentElement.clientWidth||320)});
  box.hidden=false;$('#gGoogle').hidden=true;
 }catch(_){}};
 if(window.google&&google.accounts&&google.accounts.id)return go();
 const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.async=true;sc.onload=go;document.head.appendChild(sc);
}
let gMode='entrar';
function setGMode(){const c=gMode==='criar';document.querySelectorAll('[data-gmode]').forEach(x=>{const on=x.dataset.gmode===gMode;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});$('#gNomeWrap').hidden=!c;$('#gReset').hidden=c;$('#gTitle').textContent=c?'Criar conta':'Entrar';$('#gSubTxt').textContent=c?'Depois do cadastro, o master precisa aprovar seu acesso.':'Use sua conta do time para acessar o backlog.';$('#gSubmit').textContent=c?'Criar conta':'Entrar';$('#gGoogleTxt').textContent=c?'Cadastrar com Google':'Continuar com Google';$('#gPass').autocomplete=c?'new-password':'current-password';gmsg('')}
async function gmode_submit(){const em=$('#gEmail').value.trim(),pw=$('#gPass').value;if(!em||!pw){gmsg('Preencha e-mail e senha.');return}
 if(gMode==='entrar'){gmsg('Entrando…');try{await fb.AU.signInWithEmailAndPassword(fb.auth,em,pw);gmsg('')}catch(err){gmsg(aerr(err))}return}
 pendingName=$('#gNome').value.trim();gmsg('Criando conta…');try{const cr=await fb.AU.createUserWithEmailAndPassword(fb.auth,em,pw);if(pendingName)await fb.AU.updateProfile(cr.user,{displayName:pendingName});await fb.AU.sendEmailVerification(cr.user);gmsg('')}catch(err){gmsg(aerr(err))}}
let fb=null,unsubCards=null,unsubMe=null,unsubUsers=null,users=[],uft='pendente',myName='',pendingName='';
const fbOn=()=>!!(FIREBASE_CONFIG.apiKey&&FIREBASE_CONFIG.projectId);
const AUTHERR={'auth/invalid-credential':'E-mail ou senha incorretos.','auth/wrong-password':'E-mail ou senha incorretos.','auth/user-not-found':'E-mail ou senha incorretos.','auth/invalid-email':'E-mail inválido.','auth/email-already-in-use':'Já existe conta com esse e-mail. Use Entrar.','auth/weak-password':'A senha precisa ter pelo menos 6 caracteres.','auth/popup-closed-by-user':'Login com Google cancelado.','auth/popup-blocked':'O navegador bloqueou a janela do Google. Libere pop-ups para este site.','auth/unauthorized-domain':'Este site não está autorizado no Firebase. Adicione o domínio em Authentication > Configurações > Domínios autorizados.','auth/operation-not-allowed':'Este tipo de login não está ativado no Firebase.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos.','auth/network-request-failed':'Sem conexão com a internet.'};
const gmsg=t=>{$('#gMsg').textContent=t||''};
const aerr=e=>AUTHERR[e&&e.code]||'Não foi possível concluir. Tente de novo.';
function showGate(mode,msg){$('#gate').hidden=false;$('#gLogin').hidden=mode!=='login';$('#gWait').hidden=mode!=='wait';if(msg)$('#gWaitMsg').textContent=msg;['#whoMe','#btnUsers','#btnOut'].forEach(s=>$(s).hidden=true)}
async function fbStart(){
 showGate('login');gmsg('Carregando…');
 try{
  const base='https://www.gstatic.com/firebasejs/10.12.2/';
  const [A,AU,FS]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
  const app=A.initializeApp(FIREBASE_CONFIG);
  fb={auth:AU.getAuth(app),fs:FS.getFirestore(app),AU,FS};
  gmsg('');AU.onAuthStateChanged(fb.auth,onUser);gsiStart();
 }catch(e){gmsg('Não foi possível carregar o Firebase. Confira a internet e a configuração.')}
}
function stopSubs(){[unsubCards,unsubMe,unsubUsers,unsubNot,unsubCom,unsubAnx].forEach(f=>f&&f());unsubCards=unsubMe=unsubUsers=unsubNot=unsubCom=unsubAnx=null;$('#bellW').hidden=true}
async function onUser(u){
 stopSubs();cards=[];renderCards();$('#umodal').hidden=true;
 if(!u){showGate('login');return}
 const {FS}=fb,isPwd=u.providerData.some(p=>p.providerId==='password'),master=(u.email||'').toLowerCase()===MASTER;
 if(isPwd&&!u.emailVerified){showGate('wait',`Enviamos um link de confirmação para ${u.email}. Abra o e-mail, confirme e clique em Verificar de novo.`);return}
 const ref=FS.doc(fb.fs,'users',u.uid);
 try{
  const s=await FS.getDoc(ref);
  if(!s.exists())await FS.setDoc(ref,{email:u.email||'',nome:String(u.displayName||pendingName||'').slice(0,120),status:master?'aprovado':'pendente',papel:master?'master':'membro',criadoEm:new Date().toISOString()});
 }catch(e){showGate('wait','Não foi possível abrir seu cadastro. O master precisa publicar as regras do Firestore.');return}
 unsubMe=FS.onSnapshot(ref,s=>{
  const st=s.exists()?s.data().status:'pendente';
  if(!master&&st!=='aprovado'){if(unsubCards){unsubCards();unsubCards=null;cards=[];renderCards()}showGate('wait',st==='bloqueado'?'Seu acesso foi bloqueado pelo master.':'Cadastro recebido. Aguarde o master aprovar seu acesso. Esta tela abre sozinha quando for aprovado.');return}
  if(!unsubCards)enterApp(u,master,s.exists()?s.data().nome:'');
 },()=>showGate('wait','Não foi possível ler seu cadastro.'));
}

function playIntro(){
 const el=$('#intro');if(!el)return;
 try{if(sessionStorage.getItem('rq-intro'))return;sessionStorage.setItem('rq-intro','1')}catch(e){}
 el.hidden=false;let gone=false;
 const end=()=>{if(gone)return;gone=true;el.classList.add('done');setTimeout(()=>{el.hidden=true;el.classList.remove('done')},380);document.removeEventListener('keydown',key)};
 const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' ')end()};
 el.addEventListener('click',end,{once:true});document.addEventListener('keydown',key);
 el.addEventListener('animationend',e=>{if(e.target===el&&e.animationName==='iout'){gone=true;el.hidden=true;document.removeEventListener('keydown',key)}});
}
function enterApp(u,master,nome){
 playIntro();
 const {FS}=fb;me=u.uid;myName=String(nome||u.displayName||u.email||'').slice(0,120);names[me]=myName;
 $('#gate').hidden=true;$('#whoMe').textContent=u.email;$('#whoMe').hidden=false;$('#btnOut').hidden=false;$('#btnUsers').hidden=!master;
 $('#syncLine').textContent='Conectando ao backlog do time…';
 amMaster=master;googlePhoto=(u.photoURL&&/^https:\/\//.test(u.photoURL))?u.photoURL:'';$('#btnMe').hidden=false;paintMe();
 unsubCards=FS.onSnapshot(FS.collection(fb.fs,'cards'),s=>{
  cards=s.docs.map(x=>norm(x.data()||{},x.id)).sort((a,b)=>num(b.key)-num(a.key));cardsLoaded=true;syncOpenCard();renderCards();meta();route();
  $('#syncLine').textContent='Backlog do time no Firebase. Só usuários aprovados pelo master acessam.';
 },()=>{$('#syncLine').textContent='Sem permissão para ler o backlog. Fale com o master.'});
 watchUsers();watchNotif();
}
function watchUsers(){
 const {FS}=fb;unsubUsers=FS.onSnapshot(FS.collection(fb.fs,'users'),s=>{users=s.docs.map(x=>({id:x.id,...x.data()}));users.forEach(x=>{if(x.nome||x.email)names[x.id]=x.nome||x.email;fotos[x.id]=typeof x.foto==='string'?x.foto:''});people=users.filter(x=>x.status==='aprovado'||x.papel==='master').map(x=>({id:x.id,nome:String(x.nome||x.email||'').trim()||'Sem nome',email:String(x.email||'')})).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));{const mine=users.find(x=>x.id===me);if(mine&&!mine.foto&&!mine.fotoRemovida&&googlePhoto&&!triedPhoto){triedPhoto=true;setFoto(googlePhoto,true)}}paintMe();renderRespFilter();if($('#vCard')&&!$('#vCard').hidden){renderResp();if(typeof renderComments==='function')try{renderComments()}catch(e){}}if(!$('#vBacklog').hidden)renderCards();if(amMaster){const p=users.filter(x=>x.status==='pendente').length;$('#btnUsers').textContent=p?`Usuários (${p} aguardando)`:'Usuários';renderUsers()}},()=>{});
}
function renderUsers(){
 const cnt=s=>users.filter(x=>x.status===s).length;
 $('#uTabs').innerHTML=[['pendente','Aguardando'],['aprovado','Aprovados'],['bloqueado','Bloqueados']].map(([s,n])=>`<button type="button" data-uft="${s}" class="${uft===s?'on':''}">${n}<small>${cnt(s)}</small></button>`).join('');
 const l=users.filter(x=>x.status===uft).sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
 $('#ulist').innerHTML=l.length?l.map(x=>{const self=x.id===me;return `<div class="urow"><div><b>${esc(x.nome||x.email)}</b><span>${esc(x.email)}${x.criadoEm?' · pediu acesso em '+esc(new Date(x.criadoEm).toLocaleDateString('pt-BR')):''}</span></div><span class="ust ${esc(x.status)}">${x.papel==='master'?'Master':esc(x.status)}</span><div class="uact">${self?'':`${x.status!=='aprovado'?`<button type="button" class="btn pri" data-ust="aprovado" data-uid="${esc(x.id)}">Aprovar</button>`:''}${x.status!=='bloqueado'?`<button type="button" class="btn" data-ust="bloqueado" data-uid="${esc(x.id)}">${x.status==='pendente'?'Recusar':'Bloquear'}</button>`:''}`}</div></div>`}).join(''):`<p class="empty">${uft==='pendente'?'Ninguém aguardando aprovação.':'Nenhum usuário aqui.'}</p>`;
}
async function setStatus(uid,st){try{await fb.FS.updateDoc(fb.FS.doc(fb.fs,'users',uid),{status:st,decididoEm:new Date().toISOString()});toast(st==='aprovado'?'Acesso aprovado':'Acesso bloqueado')}catch(e){toast('Não foi possível alterar. Confira as regras do Firestore.')}}



/* ---------- status (fluxo) ---------- */
function renderStatus(){
 const i=stIdx(d.status),c=STCOR[i];
 $('#stBtn').style.setProperty('--sc',c);$('#stTxt').textContent=d.status||STATUS[0];
 $('#stBtn').disabled=!d.id;$('#stHint').textContent=d.id?`Etapa ${i+1} de ${STATUS.length}`:'Salve o card para mudar o status';
 const h=(d.historico||[]).slice().reverse();
 $('#hist').innerHTML=h.length?`<h3>Histórico de status</h3><ol>${h.map(x=>{const back=stIdx(x.para)<stIdx(x.de);return `<li><b>${esc(who(x.porUid,x.porNome)||'Alguém')}</b> ${back?'voltou':'moveu'} de ${esc(x.de)} para <b>${esc(x.para)}</b><time title="${esc(fullDate(x.em))}">${esc(rel(x.em))}</time>${x.motivo?`<span class="why" style="--sc:#c9372c">Motivo: ${esc(x.motivo)}</span>`:''}</li>`}).join('')}</ol>`:'';
}
function stMenu(open){
 const m=$('#stMenu');if(open===false||(open===undefined&&!m.hidden)){m.hidden=true;$('#stBtn').setAttribute('aria-expanded','false');return}
 const i=stIdx(d.status);let html='';
 if(i<STATUS.length-1)html+=`<div class="lbl">Avançar</div><button type="button" data-stgo="${i+1}"><i class="dot" style="--sc:${STCOR[i+1]}"></i>${esc(STATUS[i+1])}<small>próxima etapa</small></button>`;
 if(i>0)html+=`<div class="lbl">Voltar</div><button type="button" data-stback="${i-1}"><i class="dot" style="--sc:${STCOR[i-1]}"></i>${esc(STATUS[i-1])}<small>pede motivo</small></button>`;
 html+=`<ol class="flow">${STATUS.map((s,k)=>`<li class="${k===i?'on':k<i?'done':''}"><i class="dot" style="--sc:${STCOR[k]}"></i>${k+1}. ${esc(s)}</li>`).join('')}</ol>`;
 m.innerHTML=html;m.hidden=false;$('#stBtn').setAttribute('aria-expanded','true');
}
let stBusy=false,stBackTo=-1;
async function changeStatus(to,motivo){
 if(stBusy||!d.id)return;const de=d.status,para=STATUS[to];if(!para||para===de)return;
 stBusy=true;stMenu(false);
 const ev={de,para,motivo:motivo||'',porUid:me||'',porNome:myName||'',em:new Date().toISOString()};
 const base=cards.find(c=>c.id===d.id)||d;
 const upd=clone(base);upd.status=para;upd.historico=[...(base.historico||[]),ev].slice(-100);upd.responsavel=me||'';upd.responsavelNome=myName||'';
 try{
  if(fb){await fb.FS.updateDoc(fb.FS.doc(fb.fs,'cards',d.id),{status:para,historico:upd.historico,ultimaAtividade:ev.em,responsavel:me||'',responsavelNome:myName||''});
   fb.FS.addDoc(fb.FS.collection(fb.fs,'cards',d.id,'comentarios'),{tipo:'status',de,para,motivo:ev.motivo,texto:'',autorUid:me,autorNome:myName,criadoEm:ev.em,mencoes:[],anexos:[]}).catch(()=>{})}
  else await persist(upd);
  d.status=para;d.historico=upd.historico;d.responsavel=me||'';d.responsavelNome=myName||'';respManual=false;save();renderStatus();renderResp();renderCards();
  toast(motivo?`${d.key} voltou para ${para}`:`${d.key} agora está em ${para}`);
 }catch(e){toast('Não foi possível mudar o status. Tente de novo.')}
 stBusy=false;
}
function askBack(to){stMenu(false);stBackTo=to;$('#rTitle').textContent=`Voltar para ${STATUS[to]}`;$('#rSub').textContent=`${d.key}: de ${d.status} para ${STATUS[to]}. O motivo fica registrado no histórico do card.`;$('#rText').value='';$('#rErr').textContent='';$('#rmodal').hidden=false;$('#rText').focus()}
function confirmBack(){const m=$('#rText').value.trim();if(m.length<5){$('#rErr').textContent='Escreva o motivo da volta (pelo menos 5 caracteres).';$('#rText').focus();return}$('#rmodal').hidden=true;changeStatus(stBackTo,m)}

/* ---------- navegação: backlog <-> card ---------- */
let cardsLoaded=false,dirty=false,amMaster=false,people=[],unsubNot=null,unsubCom=null,unsubAnx=null,comments=[],anexos={},pend=[],mentionMap={},notifs=[],mSel=0,mList=[],openId=null;
function showView(v){$('#vBacklog').hidden=v!=='backlog';$('#vCard').hidden=v!=='card';document.title=v==='card'?`${d.key||'Novo card'} · Requisita.ai`:'Requisita.ai';window.scrollTo(0,0)}
function newCard(){d=blank(fa);dirty=false;fillForm();if(location.hash!=='#novo')history.pushState(null,'','#novo');showView('card');openActivity(null);$('#f-titulo').focus()}
function route(){
 const k=decodeURIComponent(location.hash.slice(1));
 if(!k){showView('backlog');openActivity(null);renderCards();return}
 if(k==='novo'){if(d.id){d=blank(fa);fillForm()}showView('card');openActivity(null);return}
 const c=cards.find(x=>x.key===k||x.id===k);
 if(!c){if(cardsLoaded||local.on){toast('Card não encontrado');history.replaceState(null,'',location.pathname);showView('backlog')}return}
 if(d.id!==c.id){d=clone(c);dirty=false;fillForm()}else{renderTipos();aiShow();renderResp()}
 showView('card');if(openId!==c.id)openActivity(c);
}
function syncOpenCard(){if(!d.id||dirty)return;const c=cards.find(x=>x.id===d.id);if(c&&JSON.stringify(body(c))!==JSON.stringify(body(d))){d=clone(c);fillForm()}}
window.addEventListener('hashchange',route);

/* ---------- comentários, anexos e menções (Firebase) ---------- */
const ini=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase()||'?';
function avh(uid,nome,cls=''){const f=fotos[uid];return f?`<span class="av ph ${cls}"><img src="${esc(f)}" alt="" referrerpolicy="no-referrer" loading="lazy"></span>`:`<span class="av ${cls}" style="--h:${hue(uid)}">${esc(ini(nome))}</span>`}
function first(n){return String(n||'').trim().split(/\s+/)[0]||''}
function paintMe(){const f=fotos[me];const set=el=>{if(!el)return;el.innerHTML=f?`<img src="${esc(f)}" alt="" referrerpolicy="no-referrer">`:esc(ini(myName));el.classList.toggle('ph',!!f);el.style.setProperty('--h',hue(me))};set($('#meAv'));set($('#meNavAv'));set($('#pAv'))}
const hue=s=>{let x=0;for(const ch of String(s||''))x=(x*31+ch.charCodeAt(0))%360;return x};
function rel(iso){const t=new Date(iso).getTime();if(!t)return'';const s=(Date.now()-t)/1000;if(s<60)return'agora';if(s<3600)return`há ${Math.floor(s/60)} min`;if(s<86400)return`há ${Math.floor(s/3600)} h`;if(s<86400*7)return`há ${Math.floor(s/86400)} dia(s)`;return new Date(t).toLocaleDateString('pt-BR')}
const fullDate=iso=>{const t=new Date(iso);return isNaN(t)?'':t.toLocaleString('pt-BR')};
const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const okImg=u=>/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(String(u||''));
const okData=u=>/^data:[\w.+-]+\/[\w.+-]+;base64,[A-Za-z0-9+/=]+$/.test(String(u||''));
const FILEICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
function openActivity(c){
 [unsubCom,unsubAnx].forEach(f=>f&&f());unsubCom=unsubAnx=null;comments=[];anexos={};pend=[];mentionMap={};openId=c&&c.id||null;
 $('#activity').hidden=!fb;if(!fb)return;
 renderPend();$('#gal').innerHTML='';
 const can=!!openId;$('#cBox').hidden=!can;$('#cLocked').hidden=can;
 if(!can){$('#cList').innerHTML='';return}
 const {FS}=fb;$('#cList').innerHTML='<p class="empty">Carregando comentários…</p>';
 unsubCom=FS.onSnapshot(FS.collection(fb.fs,'cards',openId,'comentarios'),s=>{comments=s.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));renderComments()},()=>{$('#cList').innerHTML='<p class="empty">Não foi possível carregar os comentários. O master precisa publicar as regras novas do Firestore.</p>'});
 unsubAnx=FS.onSnapshot(FS.collection(fb.fs,'cards',openId,'anexos'),s=>{anexos={};s.docs.forEach(x=>{anexos[x.id]={id:x.id,...x.data()}});renderComments();renderGallery()},()=>{});
}
function richText(cm){
 const nm=cm.mencoesNomes||{};
 let t=esc(cm.texto||'');
 t=t.replace(/(https?:\/\/[^\s<{}]+[^\s<{}.,;:!?)\]'"])/g,u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
 t=t.replace(/(^|[\s(])(www\.[^\s<{}]+[^\s<{}.,;:!?)\]'"])/g,(m,p,u)=>`${p}<a href="https://${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
 t=t.replace(/@\{([\w-]{1,128})\}/g,(m,uid)=>`<span class="mention${uid===me?' mine':''}">@${esc(names[uid]||nm[uid]||'alguém')}</span>`);
 return t.replace(/\n/g,'<br>');
}
function attHtml(list){
 if(!Array.isArray(list)||!list.length)return'';
 return `<div class="atts">${list.map(m=>{const a=anexos[m.id];const nome=esc(m.nome||'arquivo');
  if(a&&okImg(a.dataUrl))return `<button type="button" class="thumb" data-view="${esc(m.id)}" title="${nome}"><img src="${a.dataUrl}" alt="${nome}"></button>`;
  return `<button type="button" class="fchip" data-dl="${esc(m.id)}" title="Baixar ${nome}">${FILEICO}<span>${nome}</span><small>${a?kb(+a.tamanho||0):'carregando…'}</small></button>`}).join('')}</div>`;
}
function renderComments(){
 if(!openId)return;
 if(!comments.length){$('#cList').innerHTML='<p class="empty">Nenhum comentário ainda. Use a caixa acima para comentar, anexar prints ou marcar alguém.</p>';return}
 $('#cList').innerHTML=comments.map(cm=>cm.tipo==='status'?`<article class="cm sys">${avh(cm.autorUid,names[cm.autorUid]||cm.autorNome)}<div><div class="ch"><b>${esc(names[cm.autorUid]||cm.autorNome||'Alguém do time')}</b><time title="${esc(fullDate(cm.criadoEm))}">${esc(rel(cm.criadoEm))}</time></div><div class="ct">${stIdx(cm.para)<stIdx(cm.de)?'voltou':'moveu'} o card de <span class="slz" style="--sc:${STCOR[stIdx(cm.de)]}"><i class="dot"></i>${esc(cm.de)}</span> para <span class="slz" style="--sc:${STCOR[stIdx(cm.para)]}"><i class="dot"></i>${esc(cm.para)}</span>${cm.motivo?`<span class="why">Motivo: ${esc(cm.motivo)}</span>`:''}</div></div></article>`:`<article class="cm">${avh(cm.autorUid,names[cm.autorUid]||cm.autorNome)}<div><div class="ch"><b>${esc(names[cm.autorUid]||cm.autorNome||'Alguém do time')}</b><time datetime="${esc(cm.criadoEm)}" title="${esc(fullDate(cm.criadoEm))}">${esc(rel(cm.criadoEm))}</time>${(cm.autorUid===me||amMaster)?`<button type="button" class="cdel" data-cdel="${esc(cm.id)}">Excluir</button>`:''}</div><div class="ct">${richText(cm)}</div>${attHtml(cm.anexos)}</div></article>`).join('');
}
function renderGallery(){
 const l=Object.values(anexos).sort((a,b)=>String(a.criadoEm).localeCompare(String(b.criadoEm)));
 $('#gal').innerHTML=l.length?l.map(a=>okImg(a.dataUrl)?`<button type="button" class="thumb" data-view="${esc(a.id)}" title="${esc(a.nome)}"><img src="${a.dataUrl}" alt="${esc(a.nome)}"></button>`:`<button type="button" class="fchip" data-dl="${esc(a.id)}" title="Baixar ${esc(a.nome)}">${FILEICO}<span>${esc(a.nome)}</span><small>${kb(+a.tamanho||0)}</small></button>`).join(''):'';
}
function renderPend(){
 $('#cPend').innerHTML=pend.map((p,i)=>`<div class="pchip">${okImg(p.dataUrl)?`<img src="${p.dataUrl}" alt="">`:FILEICO}<span title="${esc(p.nome)}">${esc(p.nome)} <small>${kb(p.tamanho)}</small></span><button type="button" data-rmpend="${i}" aria-label="Remover ${esc(p.nome)}">×</button></div>`).join('');
}
const MAXFILE=700*1024;
function readURL(f){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)})}
async function shrink(f){
 const url=await readURL(f);if(/gif$/i.test(f.type)&&f.size<MAXFILE)return url;
 const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
 let max=1600,q=.82,out=url;
 for(let k=0;k<6;k++){const s=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<900000)return out;max=Math.round(max*.8);q=Math.max(.5,q-.08)}
 return out.length<900000?out:null;
}
async function addFiles(files){
 for(const f of files){
  if(pend.length>=8){toast('Até 8 anexos por comentário');break}
  try{
   if(/^image\//.test(f.type)){const u=await shrink(f);if(!u){toast(`${f.name}: imagem grande demais`);continue}pend.push({nome:(f.name||'print').replace(/\.(png|webp|bmp|heic)$/i,'.jpg'),tipo:u.slice(5,u.indexOf(';')),tamanho:Math.round(u.length*.75),dataUrl:u})}
   else{if(f.size>MAXFILE){toast(`${f.name} tem ${kb(f.size)}. O limite é 700 KB por arquivo.`);continue}const u=await readURL(f);pend.push({nome:f.name,tipo:f.type||'application/octet-stream',tamanho:f.size,dataUrl:u})}
  }catch(e){toast(`Não foi possível ler ${f.name}`)}
 }
 renderPend();
}
let sending=false;
async function sendComment(){
 if(sending||!fb||!openId)return;
 let txt=$('#cText').value.trim();
 if(!txt&&!pend.length){toast('Escreva um comentário ou anexe um arquivo');$('#cText').focus();return}
 sending=true;$('#cSend').disabled=true;$('#cSend').textContent='Enviando…';
 const {FS}=fb,now=new Date().toISOString(),card=cards.find(c=>c.id===openId)||d;
 const mencoes=[],mencoesNomes={};
 Object.entries(mentionMap).sort((a,b)=>b[0].length-a[0].length).forEach(([nome,uid])=>{const tok='@'+nome;if(txt.includes(tok)){txt=txt.split(tok).join('@{'+uid+'}');if(!mencoes.includes(uid))mencoes.push(uid);mencoesNomes[uid]=nome}});
 try{
  const metas=[];
  for(const p of pend){const r=await FS.addDoc(FS.collection(fb.fs,'cards',openId,'anexos'),{nome:p.nome,tipo:p.tipo,tamanho:p.tamanho,dataUrl:p.dataUrl,autorUid:me,autorNome:myName,criadoEm:now});metas.push({id:r.id,nome:p.nome,tipo:p.tipo,tamanho:p.tamanho})}
  await FS.addDoc(FS.collection(fb.fs,'cards',openId,'comentarios'),{texto:txt,autorUid:me,autorNome:myName,criadoEm:now,mencoes,mencoesNomes,anexos:metas});
  FS.updateDoc(FS.doc(fb.fs,'cards',openId),{nComentarios:FS.increment(1),nAnexos:FS.increment(metas.length),ultimaAtividade:now}).catch(()=>{});
  const plain=txt.replace(/@\{([\w-]+)\}/g,(m,u)=>'@'+(mencoesNomes[u]||'alguém')).slice(0,160);
  for(const uid of mencoes){if(uid===me)continue;FS.addDoc(FS.collection(fb.fs,'users',uid,'notificacoes'),{tipo:'mencao',deUid:me,deNome:myName,cardId:openId,cardKey:card.key||'',cardTitulo:card.titulo||'',trecho:plain,criadoEm:now,lida:false}).catch(()=>{})}
  $('#cText').value='';pend=[];mentionMap={};renderPend();closeMentions();
  toast(mencoes.length?`Comentário enviado. ${mencoes.length} pessoa(s) marcada(s).`:'Comentário enviado');
 }catch(e){toast(e&&e.code==='permission-denied'?'Sem permissão para comentar. O master precisa publicar as regras novas do Firestore.':'Não foi possível enviar. Arquivos muito grandes? Tente de novo.')}
 sending=false;$('#cSend').disabled=false;$('#cSend').textContent='Comentar';
}
async function delComment(id){
 const {FS}=fb,cm=comments.find(c=>c.id===id);if(!cm)return;
 try{for(const a of (cm.anexos||[]))await FS.deleteDoc(FS.doc(fb.fs,'cards',openId,'anexos',a.id)).catch(()=>{});
  await FS.deleteDoc(FS.doc(fb.fs,'cards',openId,'comentarios',id));
  FS.updateDoc(FS.doc(fb.fs,'cards',openId),{nComentarios:FS.increment(-1),nAnexos:FS.increment(-((cm.anexos||[]).length))}).catch(()=>{});
  toast('Comentário excluído')}catch(e){toast('Não foi possível excluir')}
}
function download(id){const a=anexos[id];if(!a||!okData(a.dataUrl)){toast('Arquivo ainda carregando');return}const l=document.createElement('a');l.href=a.dataUrl;l.download=String(a.nome||'arquivo').replace(/[\\/:*?"<>|]/g,'_');document.body.appendChild(l);l.click();l.remove()}
function viewImg(id){const a=anexos[id];if(!a||!okImg(a.dataUrl))return;$('#lbImg').src=a.dataUrl;$('#lbImg').alt=a.nome||'';$('#lb').hidden=false;$('#lbClose').focus()}
/* menções */
function mentionQuery(){const el=$('#cText'),pos=el.selectionStart,before=el.value.slice(0,pos);const m=before.match(/(^|\s)@([^\s@]{0,30})$/);return m?{q:m[2],start:pos-m[2].length-1,end:pos}:null}
function openMentions(){
 const mq=mentionQuery();if(!mq||!people.length){closeMentions();return}
 const q=mq.q.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 mList=people.filter(p=>!q||(p.nome+' '+p.email).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().includes(q)).slice(0,8);
 if(!mList.length){closeMentions();return}
 mSel=Math.min(mSel,mList.length-1);
 $('#mPop').innerHTML=mList.map((p,i)=>`<button type="button" role="option" data-mpick="${i}" class="${i===mSel?'on':''}" aria-selected="${i===mSel}">${avh(p.id,p.nome)}<span>${esc(p.nome)}<small>${esc(p.email)}</small></span></button>`).join('');
 $('#mPop').hidden=false;
}
function closeMentions(){$('#mPop').hidden=true;mList=[];mSel=0}
function pickMention(i){const p=mList[i],mq=mentionQuery();if(!p||!mq)return;const el=$('#cText');const tok='@'+p.nome+' ';el.value=el.value.slice(0,mq.start)+tok+el.value.slice(mq.end);const pos=mq.start+tok.length;el.setSelectionRange(pos,pos);mentionMap[p.nome]=p.id;closeMentions();el.focus()}
/* notificações */
function watchNotif(){
 const {FS}=fb;$('#bellW').hidden=false;
 unsubNot=FS.onSnapshot(FS.collection(fb.fs,'users',me,'notificacoes'),s=>{notifs=s.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm))).slice(0,40);renderNotif()},()=>{});
}
function renderNotif(){
 const n=notifs.filter(x=>!x.lida).length;$('#bellN').hidden=!n;$('#bellN').textContent=n>9?'9+':n;
 $('#btnBell').setAttribute('aria-label',n?`Notificações, ${n} não lida(s)`:'Notificações');
 $('#nList').innerHTML=notifs.length?notifs.map(x=>`<button type="button" class="nit${x.lida?'':' unread'}" data-nid="${esc(x.id)}"><b>${esc(x.deNome||'Alguém')} ${x.tipo==='atribuicao'?'deixou você como responsável por':'marcou você em'} ${esc(x.cardKey||'um card')}</b><span>${esc(x.cardTitulo||'')}</span>${x.trecho?`<span>“${esc(x.trecho)}”</span>`:''}<time>${esc(rel(x.criadoEm))}</time></button>`).join(''):'<p class="empty">Nenhuma notificação. Quando alguém marcar você com @ ou deixar um card com você, aparece aqui.</p>';
}
function openNotif(id){const x=notifs.find(n=>n.id===id);if(!x)return;$('#nPanel').hidden=true;if(!x.lida)fb.FS.updateDoc(fb.FS.doc(fb.fs,'users',me,'notificacoes',id),{lida:true}).catch(()=>{});if(x.cardKey)location.hash=x.cardKey}
function readAll(){notifs.filter(x=>!x.lida).forEach(x=>fb.FS.updateDoc(fb.FS.doc(fb.fs,'users',me,'notificacoes',x.id),{lida:true}).catch(()=>{}))}

/* ---------- dados: backlog do time (db) ou este navegador ---------- */
const local={on:false};
function useLocal(msg){local.on=true;cards=store.get(LKEY,[]).map(c=>norm(c,String(c.id)));integ=store.get(IKEY,integ);$('#syncLine').textContent=msg;renderAll();cardsLoaded=true;route()}
async function persist(c){
 if(fb){await fb.FS.setDoc(fb.FS.doc(fb.fs,'cards',c.id),body(c),{merge:true});return}
 if(local.on){const i=cards.findIndex(x=>x.id===c.id);i>=0?cards[i]=clone(c):cards.unshift(clone(c));store.set(LKEY,cards);renderCards();return}
 await db.collection('cards').doc(c.id).set(body(c));
}
async function remove(id){
 if(fb){await fb.FS.deleteDoc(fb.FS.doc(fb.fs,'cards',id));return}
 if(local.on){cards=cards.filter(x=>x.id!==id);store.set(LKEY,cards);renderCards();return}
 await db.collection('cards').doc(id).delete();
}
async function saveInteg(){
 if(local.on){store.set(IKEY,integ);return}
 try{await db.doc('config/integracoes').set({lista:integ})}catch(e){}
}
async function connect(){
 const timer=setTimeout(()=>{if(!db)useLocal('Backlog do time indisponível agora. Os cards estão sendo salvos só neste navegador.')},10000);
 try{db=await claude.use('db');user=await claude.use('user')}catch(e){db=null}
 if(!db){clearTimeout(timer);if(!local.on)useLocal('Backlog do time indisponível nesta visualização. Os cards ficam só neste navegador.');return}
 try{me=user?await user.id():null}catch(e){me=null}
 let first=true;
 const slow=setTimeout(()=>{if(first)$('#syncLine').textContent='O backlog do time está demorando para responder…'},10000);
 clearTimeout(timer);
 db.collection('cards').onSnapshot(snap=>{
  cards=snap.docs.filter(s=>s.exists).map(s=>norm(s.data()||{},s.id)).sort((a,b)=>num(b.key)-num(a.key));
  if(!snap.metadata.fromCache){first=false;clearTimeout(slow);$('#syncLine').textContent='Backlog do time: todo mundo com acesso ao link vê os mesmos cards.'}
  cardsLoaded=true;syncOpenCard();renderCards();resolveNames();route();
 },e=>{clearTimeout(slow);$('#syncLine').textContent='Não foi possível ler o backlog do time. Recarregue a página mais tarde.'});
}
const num=k=>parseInt(String(k).replace(/\D/g,''))||0;
async function resolveNames(){
 if(!user)return;const ids=[...new Set(cards.flatMap(c=>[c.autor,c.editadoPor]).filter(Boolean))];if(!ids.length)return;
 try{const ps=await user.profiles(ids);ids.forEach(i=>names[i]=(ps&&ps[i]&&ps[i].name)||'Alguém do time');renderCards();meta()}catch(e){}
}
const who=(id,nm)=>id?(id===me?'você':(names[id]||nm||'Alguém do time')):'';

/* ---------- interface ---------- */
function renderTipos(){
 const saved=!!(d.id&&cards.some(c=>c.id===d.id));$('#tipoNovo').hidden=saved;$('#tipoBadge').hidden=!saved||!d.area;$('#tipoBadge').innerHTML=d.area?ico(d.tipo,d.area)+esc(AREAS[d.area]):'';
 $('#areaChips').innerHTML=Object.entries(AREAS).map(([k,n])=>`<button type="button" data-type="${k}" class="${d.area===k?'on':''}" aria-pressed="${d.area===k}">${ico(ESP(k)?k:'',k)}${esc(n)}</button>`).join('');
 const sel=document.querySelector('[data-f="area"]');if(sel)sel.value=d.area;
}
function setArea(a){d.area=AREAS[a]?a:'';d.tipo=ESP(d.area)?d.area:'';dirty=true;renderTipos();renderExtra();save()}
function renderExtra(){
 const ks=BY[d.tipo]||[];$('#extra').hidden=!ks.length;$('#extra').innerHTML=ks.map(k=>`<div><h3>${LISTS[k].t}</h3>${d[k].map((v,i)=>`<div class="item"><input class="inl" data-l="${k}" data-i="${i}" value="${esc(pnome(v))}" placeholder="${esc(LISTS[k].ph)}" aria-label="${LISTS[k].t} ${i+1}">${k==='params'?`<select class="graf" data-g="${i}" aria-label="Tipo de gráfico de ${esc(pnome(v)||'parâmetro '+(i+1))}"><option value="">Tipo de gráfico</option>${GRAF.map(g=>`<option${v.grafico===g?' selected':''}>${g}</option>`).join('')}</select>`:''}<button type="button" class="x" data-del="${k}" data-i="${i}" aria-label="Remover">×</button></div>`).join('')}<button type="button" class="lnk" data-add="${k}">+ Adicionar</button></div>`).join('');
 
}
function renderLinks(){
 LINKNAMES.forEach(t=>{const el=document.querySelector(`[data-link="${t}"]`);el.value=linkOf(d,t);linkUi(el)});
}
function linkUi(el){
 const r=el.parentElement,u=el.value.trim();let a=r.querySelector('a');
 if(okUrl(u)){if(!a){a=document.createElement('a');a.target='_blank';a.rel='noopener';a.textContent='Abrir';r.appendChild(a)}a.href=u}else if(a)a.remove();
 const bad=LINKNAMES.filter(t=>{const v=linkOf(d,t);return v&&!okUrl(v)});
 $('#lkwarn').textContent=bad.length?`O link do ${bad.join(' e do ')} precisa começar com https://`:'';
}
function grow(el){if(!el||el.tagName!=='TEXTAREA'||!el.classList.contains('inl'))return;el.style.height='auto';el.style.height=(el.scrollHeight+4)+'px'}
function growAll(){document.querySelectorAll('textarea.inl').forEach(grow)}

// ===== Leitura: descrição e critérios formatados, clique para editar =====
function rdInl(s){return esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]])/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')}
function rdFmt(t,kind){
 if(!String(t||'').trim())return `<p class="ph">${kind==='criterios'?'Adicione critérios de aceite…':'Adicione uma descrição…'}</p>`;
 const L=String(t).replace(/\r/g,'').split('\n');
 if(kind==='criterios')return '<ul class="chk">'+L.filter(l=>l.trim()).map(l=>`<li>${rdInl(l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/,''))}</li>`).join('')+'</ul>';
 const segs=[];let cur={h:'',html:''};segs.push(cur);let list=null,para=[];
 const flushP=()=>{if(para.length){cur.html+=`<p>${para.join('<br>')}</p>`;para=[]}};
 const flushL=()=>{if(list){cur.html+=`<${list.t}>${list.items.map(i=>`<li>${i}</li>`).join('')}</${list.t}>`;list=null}};
 for(const raw of L){const l=raw.trimEnd();const s=l.trim();
  if(!s){flushP();flushL();continue}
  let m;
  if((m=s.match(/^[-*•]\s+(.*)$/))){flushP();if(!list||list.t!=='ul'){flushL();list={t:'ul',items:[]}}list.items.push(rdInl(m[1]));continue}
  if((m=s.match(/^(\d+)[.)]\s+(.*)$/))&&!/:$/.test(s)){flushP();if(!list||list.t!=='ol'){flushL();list={t:'ol',items:[]}}list.items.push(rdInl(m[2]));continue}
  if(/:$/.test(s)&&s.length<=90){flushP();flushL();cur={h:s.slice(0,-1),html:''};segs.push(cur);continue}
  if((m=s.match(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ][^:]{1,38}):\s+(.+)$/))&&!/https?$/i.test(m[1])){flushL();flushP();cur.html+=`<p><b>${esc(m[1])}:</b> ${rdInl(m[2])}</p>`;continue}
  flushL();para.push(rdInl(s));
 }
 flushP();flushL();
 return segs.filter(x=>x.h||x.html).map(x=>{if(!x.h)return x.html;const k=/^no sassepe hoje$/i.test(x.h)?' call hoje':/^o que falta$/i.test(x.h)?' call falta':'';return `<div class="blk${k}"><h4>${esc(x.h)}</h4>${x.html}</div>`}).join('');
}
function renderReads(){document.querySelectorAll('textarea.inl[data-f=descricao],textarea.inl[data-f=criterios]').forEach(ta=>{
 let v=ta.previousElementSibling;if(!v||!v.classList.contains('rd')){v=document.createElement('div');v.className='rd';v.tabIndex=0;v.setAttribute('role','button');v.setAttribute('aria-label',(ta.dataset.f==='criterios'?'Critérios de aceite':'Descrição')+' — clique para editar');ta.before(v)}
 if(document.activeElement===ta)return;
 v.innerHTML=rdFmt(ta.value,ta.dataset.f);v.hidden=false;ta.classList.add('rhide');
})}
function rdEdit(v){const ta=v.nextElementSibling;if(!ta)return;v.hidden=true;ta.classList.remove('rhide');grow(ta);ta.focus();try{ta.setSelectionRange(ta.value.length,ta.value.length)}catch(e){}}
document.addEventListener('click',e=>{const v=e.target.closest('.rd');if(!v||e.target.closest('a'))return;rdEdit(v)});
document.addEventListener('keydown',e=>{const v=e.target.closest&&e.target.closest('.rd');if(v&&(e.key==='Enter'||e.key===' ')){e.preventDefault();rdEdit(v)}
 if(e.key==='Escape'&&e.target.matches&&e.target.matches('textarea.inl[data-f=descricao],textarea.inl[data-f=criterios]'))e.target.blur()});
document.addEventListener('focusout',e=>{if(e.target.matches&&e.target.matches('textarea.inl[data-f=descricao],textarea.inl[data-f=criterios]'))setTimeout(renderReads,0)});
function fillForm(){setTimeout(renderStatus,0);document.querySelectorAll('[data-f]').forEach(el=>el.value=d[el.dataset.f]??'');requestAnimationFrame(()=>{growAll();renderReads()});renderTipos();renderExtra();renderLinks();renderResp();aiShow();meta();save()}
function renderAll(){fillForm();renderCards()}
function meta(){
 $('#crumbKey').textContent=d.key||'Novo card';
 $('#metaLine').textContent=d.id?`${d.key}${d.autor?` criado por ${who(d.autor,d.autorNome)}`:''}${d.editadoPor?`, editado por ${who(d.editadoPor,d.editadoNome)}`:''}. Alterações só valem depois de Salvar.`:'Card novo, ainda não salvo';
}
function save(){store.set(DKEY,d)}
function md(c,plain){
 const B=s=>plain?s:`**${s}**`,Hm=s=>plain?s.toUpperCase():`### ${s}`,L=[];
 L.push(plain?(c.titulo||'Sem título'):`## ${c.titulo||'Sem título'}`);
 L.push(`${B('Status:')} ${c.status||STATUS[0]}`,`${B('Sistema:')} ${SISTEMA}`,`${B('Área:')} ${AREAS[c.area]||'—'}`,`${B('Prioridade:')} ${c.prioridade}`);
 {const ls=LINKNAMES.filter(t=>okUrl(linkOf(c,t)));if(ls.length)L.push(`${B('Links:')} `+ls.map(t=>plain?`${t}: ${linkOf(c,t)}`:`[${t}](${linkOf(c,t)})`).join(' | '))}
 L.push('',`${B('Como')} ${c.como||'…'}, ${B('quero')} ${c.quero||'…'}, ${B('para')} ${c.para||'…'}.`);
 if(c.descricao)L.push('',Hm('Descrição'),c.descricao);
 (BY[c.tipo]||[]).forEach(k=>{if(k==='params'){const a=paramsOk(c);if(a.length)L.push('',Hm(LISTS[k].t),...a.map(p=>`- ${p.nome}${p.grafico?` (gráfico: ${p.grafico})`:''}`));return}const a=vals(k,c);if(a.length)L.push('',Hm(LISTS[k].t),...a.map(x=>'- '+x))});
 const crit=c.criterios.split('\n').map(s=>s.trim()).filter(Boolean);
 if(crit.length)L.push('',Hm('Critérios de aceite'),...crit.map(x=>(plain?'- ':'- [ ] ')+x));
 return L.join('\n');
}
function sugerir(){
 const c=[];
 vals('filtros').forEach(f=>c.push(`Filtrar por ${f} exibe apenas os dados correspondentes.`));
 if(d.tipo==='bi'){paramsOk().forEach(p=>c.push(p.grafico?`Exibe ${p.nome} em gráfico do tipo ${p.grafico.toLowerCase()}.`:`Exibe ${p.nome} em tela.`));vals('comps').forEach(p=>c.push(`Exibe o comparativo ${p}.`))}
 if(d.tipo==='rel'&&vals('colunas').length)c.push(`O relatório exibe as colunas: ${vals('colunas').join(', ')}.`);
 if(d.quero)c.push(`O usuário consegue ${d.quero}.`);
 const atual=d.criterios.split('\n').map(s=>s.trim()).filter(Boolean),novos=c.filter(x=>!atual.includes(x));
 d.criterios=[...atual,...novos].join('\n');$('#f-crit').value=d.criterios;grow($('#f-crit'));save();
 toast(novos.length?`${novos.length} critério(s) adicionado(s)`:'Nenhum critério novo');
}
function toast(msg,fn){
 $('#toastMsg').textContent=msg;undo=fn||null;$('#toastUndo').style.display=undo?'':'none';
 $('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),undo?6000:2500);
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);toast('Copiado')}
 catch(e){const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();toast(ok?'Copiado':'Não foi possível copiar')}
}

function renderResp(){
 const btn=$('#respBtn');if(!btn)return;
 const nome=d.responsavel?(names[d.responsavel]||d.responsavelNome||'Usuário'):'';
 $('#respAv').innerHTML=d.responsavel?avh(d.responsavel,nome):'<span class="av none" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5 19.5a7 7 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span>';
 const rn=$('#respName');rn.textContent=d.responsavel?(d.responsavel===me?nome+' (você)':nome):'Escolher responsável';rn.classList.toggle('none',!d.responsavel);
 btn.setAttribute('aria-label','Responsável: '+(nome||'ninguém')+'. Clique para trocar.');
 $('#respMe').hidden=!me||d.responsavel===me;
 if(!$('#respPop').hidden)renderRespList();
}
let rKb=-1;
function respPeople(){const q=($('#respQ').value||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();return people.filter(p=>!q||(p.nome+' '+p.email).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().includes(q))}
function renderRespList(){
 const l=respPeople();const ck='<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const items=[...l.map(p=>`<button type="button" role="option" class="ropt" data-rpick="${esc(p.id)}" aria-selected="${p.id===d.responsavel}">${avh(p.id,p.nome)}<span><b>${esc(p.nome)}${p.id===me?' (você)':''}</b><small>${esc(p.email)}</small></span>${ck}</button>`)];
 if(d.responsavel&&!($('#respQ').value||'').trim())items.push(`<button type="button" role="option" class="ropt" data-rpick="" aria-selected="false"><span class="av none" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5 19.5a7 7 0 0 1 14 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><span><b>Tirar responsável</b><small>O card fica sem ninguém</small></span>${ck}</button>`);
 $('#respList').innerHTML=items.length?items.join(''):'<p class="rempty">Ninguém encontrado. Só aparecem pessoas aprovadas no Requisita.</p>';
 $('#respFoot').textContent=`${people.length} pessoa(s) usam o Requisita. Quem você escolher recebe um aviso${MAIL_URL?' e um e-mail em seu nome (com cópia para você)':''}.`;
 rKb=Math.min(rKb,$('#respList').querySelectorAll('.ropt').length-1);paintKb();
}
function paintKb(){const o=[...$('#respList').querySelectorAll('.ropt')];o.forEach((b,i)=>b.classList.toggle('kb',i===rKb));if(o[rKb])o[rKb].scrollIntoView({block:'nearest'})}
function openRespPop(on){const p=$('#respPop');if(!p)return;p.hidden=!on;$('#respBtn').setAttribute('aria-expanded',on);if(on){$('#respQ').value='';rKb=-1;renderRespList();setTimeout(()=>$('#respQ').focus(),0)}}
document.addEventListener('click',e=>{
 if(e.target.closest('#respBtn')){openRespPop($('#respPop').hidden);return}
 const o=e.target.closest('[data-rpick]');if(o){openRespPop(false);if(o.dataset.rpick!==d.responsavel)setResp(o.dataset.rpick);$('#respBtn').focus();return}
 if(!e.target.closest('#respPop')&&$('#respPop')&&!$('#respPop').hidden)openRespPop(false);
});
document.addEventListener('input',e=>{if(e.target.id==='respQ'){rKb=0;renderRespList()}});
document.addEventListener('keydown',e=>{
 if(!$('#respPop')||$('#respPop').hidden)return;const n=$('#respList').querySelectorAll('.ropt').length;
 if(e.key==='ArrowDown'){e.preventDefault();rKb=Math.min(n-1,rKb+1);paintKb()}
 else if(e.key==='ArrowUp'){e.preventDefault();rKb=Math.max(0,rKb-1);paintKb()}
 else if(e.key==='Enter'&&e.target.id==='respQ'){e.preventDefault();const b=$('#respList').querySelectorAll('.ropt')[Math.max(0,rKb)];if(b)b.click()}
 else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();openRespPop(false);$('#respBtn').focus()}
},true);
// Aviso para a pessoa escolhida: sininho do app e, se configurado, e-mail.
const BACKEND_URL='https://script.google.com/macros/s/AKfycbyW2wAOf28Jt-AyUy5hSL9HpF112FGZDcNJV2VTf3WTPzQgJ7V1Bsi7hNJh1sYlQaBV/exec',MAIL_URL=BACKEND_URL;
async function avisarResp(uid){
 if(!fb||!uid||uid===me)return;const card=cards.find(c=>c.id===d.id)||d;const now=new Date().toISOString();
 fb.FS.addDoc(fb.FS.collection(fb.fs,'users',uid,'notificacoes'),{tipo:'atribuicao',deUid:me,deNome:myName,cardId:d.id,cardKey:card.key||'',cardTitulo:card.titulo||'',trecho:'',criadoEm:now,lida:false}).catch(()=>{});
 if(!MAIL_URL)return false;
 try{const idToken=await fb.auth.currentUser.getIdToken();const r=await fetch(MAIL_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'mail',idToken,toUid:uid,cardId:d.id})});const j=await r.json().catch(()=>({}));return !!j.ok}catch(e){return false}
}
async function setResp(uid){
 const nome=uid?(people.find(p=>p.id===uid)?.nome||names[uid]||''):'';
 d.responsavel=uid;d.responsavelNome=nome;respManual=true;renderResp();
 if(d.id&&cards.some(c=>c.id===d.id)&&fb){try{await fb.FS.updateDoc(fb.FS.doc(fb.fs,'cards',d.id),{responsavel:uid,responsavelNome:nome,ultimaAtividade:new Date().toISOString()});const c=cards.find(c=>c.id===d.id);if(c){c.responsavel=uid;c.responsavelNome=nome}const mailed=uid&&uid!==me?await avisarResp(uid):false;toast(uid?`${d.key}: responsável agora é ${uid===me?'você':nome}${uid!==me?(mailed?'. Aviso e e-mail enviados.':'. Aviso enviado.'):''}`:`${d.key} ficou sem responsável`)}catch(e){toast('Não foi possível trocar o responsável. Confira as regras do Firestore.')}}
 else{dirty=true;save()}
}
async function setFoto(url,silent){
 if(!fb||!me)return;
 try{await fb.FS.updateDoc(fb.FS.doc(fb.fs,'users',me),{foto:url||'',fotoEm:new Date().toISOString(),fotoRemovida:!url});fotos[me]=url||'';paintMe();renderProfile();if(!silent)toast(url?'Foto atualizada':'Foto removida')}
 catch(e){if(!silent)toast('Não foi possível salvar a foto. Confira as regras do Firestore.')}
}
function renderProfile(){
 if(!$('#pmodal')||$('#pmodal').hidden)return;
 $('#pName').textContent=myName||'Sem nome';$('#pMail').textContent=$('#whoMe').textContent||'';
 const f=fotos[me]||'';$('#pSrc').textContent=!f?'Sem foto: mostrando suas iniciais.':f===googlePhoto?'Foto da sua conta Google.':'Foto enviada por você.';
 $('#pGoogle').hidden=!googlePhoto||f===googlePhoto;$('#pRemove').hidden=!f;paintMe();
}
function openProfile(){$('#pmodal').hidden=false;renderProfile();setTimeout(()=>$('#pClose').focus(),0)}
async function avatarData(file){
 const url=await readURL(file);const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
 const S=192,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const m=Math.min(img.width,img.height);
 x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,S,S);
 let q=.86,out=c.toDataURL('image/jpeg',q);while(out.length>80000&&q>.4){q-=.12;out=c.toDataURL('image/jpeg',q)}return out.length<=90000?out:null;
}
document.addEventListener('change',async e=>{
 if(e.target.id==='pFile'&&e.target.files&&e.target.files[0]){const f=e.target.files[0];e.target.value='';if(!/^image\//.test(f.type)){toast('Escolha uma imagem (JPG, PNG ou WebP)');return}try{const u=await avatarData(f);if(!u){toast('Imagem grande demais. Tente outra.');return}setFoto(u)}catch(_){toast('Não foi possível ler a imagem')}}
});
document.addEventListener('click',e=>{if(e.target.id==='respMe'){setResp(me)}if(e.target.id==='pmodal')$('#pmodal').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#pmodal')&&!$('#pmodal').hidden)$('#pmodal').hidden=true});

/* ---------- Escrever com IA (backend do time no Apps Script) ---------- */
let aiRunning=false;
function aiShow(){const b=$('#aiBox');if(!b)return;b.hidden=!BACKEND_URL;const isNew=!(d.id&&cards.some(c=>c.id===d.id));if(isNew&&!d.titulo.trim())b.open=true;else if(!aiRunning)b.open=false;$('#aiGo').textContent=isNew?'Gerar card':'Reescrever card'}
async function aiGerar(){
 if(aiRunning||!BACKEND_URL)return;const pedido=$('#aiPrompt').value.trim();
 const st=$('#aiStatus');st.classList.remove('err');
 if(pedido.length<8){st.textContent='Descreva o pedido com um pouco mais de detalhe.';st.classList.add('err');$('#aiPrompt').focus();return}
 aiRunning=true;$('#aiBox').classList.add('busy');$('#aiGo').disabled=true;st.textContent='Escrevendo o card com base no SASSEPE… costuma levar de 10 a 40 segundos.';
 const atual={titulo:d.titulo,como:d.como,quero:d.quero,para:d.para,descricao:d.descricao,filtros:d.filtros,params:d.params,comps:d.comps,colunas:d.colunas,criterios:d.criterios};
 try{
  let j={};
  for(let tentativa=0;tentativa<8;tentativa++){
   const idToken=await fb.auth.currentUser.getIdToken();
   const r=await fetch(BACKEND_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'ai',idToken,pedido,tipo:d.tipo,area:d.area,atual,tentativa})});
   j=await r.json();
   if(j.ok||!j.retry)break;
   st.textContent=`Tentativa ${tentativa+2} de ${j.total||'?'}: o modelo anterior do Google está congestionado, tentando outro…`;
  }
  if(!j.ok)throw{msg:j.erro};
  const c=j.card||{},S=v=>typeof v==='string'?v.trim():'',A=v=>Array.isArray(v)?v.map(x=>S(typeof x==='string'?x:'')).filter(Boolean):[];
  const prev=clone(d);
  ['titulo','como','quero','para','descricao'].forEach(k=>{const v=S(c[k]);if(v)d[k]=v});
  if(!d.area&&AREAS[S(c.area)]){d.area=S(c.area);d.tipo=ESP(d.area)?d.area:''}
  if(ESP(d.area)&&A(c.filtros).length)d.filtros=A(c.filtros);
  if(d.tipo==='bi'){const p=Array.isArray(c.params)?c.params.filter(p=>p&&S(p.nome)).map(p=>({nome:S(p.nome),grafico:GRAF.includes(S(p.grafico))?S(p.grafico):''})):[];if(p.length)d.params=p;if(A(c.comps).length)d.comps=A(c.comps)}
  else if(d.tipo==='rel'&&A(c.colunas).length)d.colunas=A(c.colunas);
  if(A(c.criterios).length)d.criterios=A(c.criterios).join('\n');
  d.titulo=tituloComItem(d.titulo,d.descricao);
  dirty=true;fillForm();save();
  st.textContent='Pronto. Revise o card e clique em Salvar.';
  toast('Card escrito pela IA. Revise e salve.',()=>{d=prev;fillForm();save()});
 }catch(e){st.textContent=(e&&e.msg)||'Não foi possível falar com a IA agora. Tente de novo.';st.classList.add('err')}
 finally{aiRunning=false;$('#aiBox').classList.remove('busy');$('#aiGo').disabled=false}
}
document.addEventListener('click',e=>{if(e.target.id==='aiGo')aiGerar()});
document.addEventListener('keydown',e=>{if(e.target.id==='aiPrompt'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();aiGerar()}});

/* ---------- Demandas por responsável ---------- */
function respOk(c){if(!fr)return true;if(fr==='__me')return c.responsavel===me;if(fr==='__none')return !c.responsavel;return c.responsavel===fr}
function respLabel(){if(fr==='__me')return 'Minhas demandas';if(fr==='__none')return 'Sem responsável';return first(names[fr]||'')||'Responsável'}
function renderRespFilter(){
 const s=$('#fResp');if(!s)return;const ids=[...new Set([...people.map(p=>p.id),...cards.map(c=>c.responsavel).filter(Boolean)])];
 const opts=[['','Todos os responsáveis'],['__me','Minhas demandas'],['__none','Sem responsável'],...ids.filter(i=>i!==me).map(i=>[i,names[i]||cards.find(c=>c.responsavel===i)?.responsavelNome||'Usuário']).sort((x,y)=>x[1].localeCompare(y[1]))];
 if(fr&&!opts.some(o=>o[0]===fr))fr='';
 s.innerHTML=opts.map(([v,n])=>`<option value="${esc(v)}"${v===fr?' selected':''}>${esc(n)}</option>`).join('');
}
function respTable(list){
 const g={};list.forEach(c=>{const k=c.responsavel||'';(g[k]=g[k]||[]).push(c)});
 const grp=[['Levantamento',['Em levantamento de requisitos','Escrevendo'],STCOR[0]],['Desenvolvimento',['Pronto para desenvolvimento','Em desenvolvimento','Pronto para validação'],STCOR[SI('Em desenvolvimento')]],['Concluídos',['Concluído'],STCOR[SI('Concluído')]]];
 const rows=Object.entries(g).map(([k,cs])=>{const nome=k?(names[k]||cs[0].responsavelNome||'Usuário'):'Sem responsável';const n=grp.map(([,ss])=>cs.filter(c=>ss.includes(c.status)).length);return{k,nome,cs,n,tot:cs.length,done:n[2]}})
  .sort((x,y)=>(!x.k)-(!y.k)||(x.k===me?-1:y.k===me?1:0)||y.tot-x.tot||x.nome.localeCompare(y.nome));
 if(!rows.length)return'';
 const sel=v=>!!fr&&(fr===v||(v===me&&fr==='__me')||(v===''&&fr==='__none'));
 return `<section class="rtab" aria-label="Demandas por responsável"><div class="dph">Demandas por responsável<small>Clique numa pessoa para ver só as demandas dela</small></div>
 <div class="rt-h" aria-hidden="true"><span>Responsável</span><span>Total</span><span>Levantamento</span><span>Desenvolvimento</span><span>Concluídos</span><span>Andamento</span></div>
 ${rows.map(r=>{const pc=r.tot?Math.round(r.done*100/r.tot):0;return `<button type="button" class="rt-r${sel(r.k)?' on':''}" data-frp="${r.k===me?'__me':r.k||'__none'}" title="${esc(r.nome)}: ${r.tot} card(s), ${r.done} concluído(s)"><span class="rt-n">${r.k?avh(r.k,r.nome,'xs'):'<span class="av xs none" aria-hidden="true"></span>'}<b>${esc(r.k===me?r.nome+' (você)':r.nome)}</b></span><span class="rt-v">${r.tot}</span>${r.n.map((x,i)=>`<span class="rt-v"><i style="background:${grp[i][2]}"></i>${x}</span>`).join('')}<span class="rt-bar"><span class="sb">${r.n.map((x,i)=>x?`<i style="width:${x*100/r.tot}%;background:${grp[i][2]}"></i>`:'').join('')}</span><small>${pc}% concluído</small></span></button>`}).join('')}</section>`;
}
document.addEventListener('click',e=>{if(e.target.closest('[data-frclr]')){e.preventDefault();fr='';renderRespFilter();renderCards();return}const b=e.target.closest('[data-frp]');if(!b)return;const v=b.dataset.frp;fr=fr===v?'':v;renderRespFilter();renderCards()});

/* ---------- Copiar para o Jira ---------- */
function jiraDoc(c){
 const E=esc,crit=(c.criterios||'').split('\n').map(s=>s.replace(/^\s*(?:[-*•]|\d+[.)])\s+/,'').trim()).filter(Boolean);
 const resp=c.responsavel?(names[c.responsavel]||c.responsavelNome):'';
 const link=location.origin+location.pathname+'#'+encodeURIComponent(c.key||'');
 const H=[],T=[];
 H.push(`<p><strong>Como</strong> ${E(c.como||'…')}, <strong>quero</strong> ${E(c.quero||'…')}, <strong>para</strong> ${E(c.para||'…')}.</p>`);
 T.push(`Como ${c.como||'…'}, quero ${c.quero||'…'}, para ${c.para||'…'}.`);
 if((c.descricao||'').trim()){
  const tmp=document.createElement('div');tmp.innerHTML=rdFmt(c.descricao,'descricao');
  tmp.querySelectorAll('.blk').forEach(b=>{b.replaceWith(...b.childNodes)});
  tmp.querySelectorAll('h4').forEach(x=>{const n=document.createElement('h3');n.innerHTML=x.innerHTML;x.replaceWith(n)});
  tmp.querySelectorAll('[class]').forEach(x=>x.removeAttribute('class'));
  H.push('<h2>Contexto</h2>'+tmp.innerHTML);T.push('','CONTEXTO',c.descricao.trim());
 }
 const f=vals('filtros',c);
if(ESP(c.tipo)){ H.push(`<h2>${c.tipo==='bi'?'Especificação do BI':'Especificação do relatório'}</h2>`);T.push('',c.tipo==='bi'?'ESPECIFICAÇÃO DO BI':'ESPECIFICAÇÃO DO RELATÓRIO');
 if(f.length){H.push(`<h3>${c.tipo==='bi'?'Filtros em tela':'Filtros'}</h3><ul>${f.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`);T.push(c.tipo==='bi'?'Filtros em tela:':'Filtros:',...f.map(x=>'- '+x))}
 if(c.tipo==='bi'){
  const p=paramsOk(c);if(p.length){H.push(`<h3>O que o painel mostra</h3><table><thead><tr><th>Parâmetro exibido</th><th>Tipo de gráfico</th></tr></thead><tbody>${p.map(x=>`<tr><td>${E(x.nome)}</td><td>${E(x.grafico||'A definir')}</td></tr>`).join('')}</tbody></table>`);T.push('O que o painel mostra:',...p.map(x=>`- ${x.nome} (gráfico: ${x.grafico||'a definir'})`))}
  const cp=vals('comps',c);if(cp.length){H.push(`<h3>Comparativos</h3><ul>${cp.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`);T.push('Comparativos:',...cp.map(x=>'- '+x))}
 }else{const co=vals('colunas',c);if(co.length){H.push(`<h3>Colunas (nesta ordem)</h3><ol>${co.map(x=>`<li>${E(x)}</li>`).join('')}</ol>`);T.push('Colunas (nesta ordem):',...co.map((x,i)=>`${i+1}. ${x}`))}}}
 if(crit.length){H.push(`<h2>Critérios de aceite</h2><ol>${crit.map(x=>`<li>${E(x)}</li>`).join('')}</ol>`);T.push('','CRITÉRIOS DE ACEITE',...crit.map((x,i)=>`${i+1}. ${x}`))}
 const info=[['Sistema',SISTEMA],['Área',AREAS[c.area]||'—'],['Prioridade',c.prioridade],['Status',c.status],['Responsável',resp||'—']];
 const ls=LINKNAMES.filter(t=>okUrl(linkOf(c,t)));
 H.push(`<hr><p>${info.map(([k,v])=>`<strong>${k}:</strong> ${E(v||'—')}`).join(' &nbsp;·&nbsp; ')}</p><p><strong>Card no Requisita.ai:</strong> <a href="${E(link)}">${E(c.key||'')}</a>${ls.map(t=>` &nbsp;·&nbsp; <strong>${E(t)}:</strong> <a href="${E(linkOf(c,t))}">${E(linkOf(c,t))}</a>`).join('')}</p>`);
 T.push('','---',info.map(([k,v])=>`${k}: ${v||'—'}`).join(' · '),`Card no Requisita.ai: ${link}`,...ls.map(t=>`${t}: ${linkOf(c,t)}`));
 return{html:`<div>${H.join('')}</div>`,text:T.join('\n')};
}
async function copyRich(html,text){
 try{if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write){await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);return true}}catch(e){}
 try{const box=document.createElement('div');box.contentEditable='true';box.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';box.innerHTML=html;document.body.appendChild(box);const r=document.createRange();r.selectNodeContents(box);const s=getSelection();s.removeAllRanges();s.addRange(r);const ok=document.execCommand('copy');s.removeAllRanges();box.remove();if(ok)return true}catch(e){}
 try{await navigator.clipboard.writeText(text);return true}catch(e){return false}
}
document.addEventListener('click',async e=>{
 if(e.target.closest('#jiraCopy')){const j=jiraDoc(d);toast(await copyRich(j.html,j.text)?'Descrição copiada. Cole no campo Descrição do Jira.':'Não foi possível copiar. Tente de novo.');return}
 if(e.target.closest('#jiraTitle')){let ok=false;try{await navigator.clipboard.writeText(d.titulo||'');ok=true}catch(_){}toast(ok?'Título copiado. Cole no campo Resumo do Jira.':'Não foi possível copiar o título.')}
});

/* Código do item do TR no título: lido da linha "Origem: item 1.14.3 ..." da descrição. */
function itemTR(desc){
 const m=String(desc||'').match(/^\s*Origem:\s*item\s+(\d+(?:\.\d+)*|[IVXLCDM]+)\b(?:,\s*letras?\s+([a-z](?:\s*,\s*[a-z]|\s+e\s+[a-z])*))?/mi);
 if(!m)return'';const l=m[2]?m[2].split(/\s*,\s*|\s+e\s+/).map(x=>x.trim()).filter(Boolean).join(', '):'';
 return m[1]+(l?` (${l})`:'');
}
function tituloComItem(t,desc){const k=itemTR(desc);t=String(t||'').trim();if(!k||!t)return t;const base=k.split(' ')[0];if(t===base||t.startsWith(base+' ')||t.startsWith(base+' –')||t.startsWith(base+'–'))return t;return `${k} – ${t}`}
function renderCards(){
 const cntA=k=>cards.filter(c=>c.area===k).length;
 $('#ftabs').innerHTML=[['','Todos'],...Object.entries(AREAS)].map(([k,n])=>`<button type="button" data-fa="${k}" class="${fa===k?'on':''}" role="tab" aria-selected="${fa===k}">${esc(n)}<small>${k?cntA(k):cards.length}</small></button>`).join('');
 const q=$('#busca').value.trim().toLowerCase();
 const fs=$('#fStatus').value;const list=cards.filter(c=>(!fa||c.area===fa)&&respOk(c)&&(!fs||c.status===fs)&&(!q||[c.key,c.titulo,c.quero].join(' ').toLowerCase().includes(q)));
 $('#cards').innerHTML=list.length?list.map(c=>`<div class="li${c.id===d.id?' cur':''}">${ico(c.tipo,c.area)}<span class="k">${esc(c.key)}</span><span class="t" data-edit="${esc(c.id)}" tabindex="0" role="button">${esc(c.titulo||'Sem título')}</span><span class="tg tags">${c.area&&!ESP(c.area)?`<span class="achip">${esc(AREAS[c.area])}</span>`:''}${LINKNAMES.filter(t=>okUrl(linkOf(c,t))).map(t=>{const u=linkOf(c,t);return okUrl(u)?`<a class="tag tl" href="${esc(u)}" target="_blank" rel="noopener" title="Abrir ${esc(t)}">${esc(t)} ↗</a>`:`<span class="tag" style="padding-right:6px">${esc(t)}</span>`}).join('')}</span><span class="st"><span class="slz" style="--sc:${STCOR[stIdx(c.status)]}"><i class="dot"></i>${esc(c.status)}</span></span><span class="who" title="${c.responsavel?'Responsável: '+esc(names[c.responsavel]||c.responsavelNome):'Sem responsável'}">${c.responsavel?avh(c.responsavel,names[c.responsavel]||c.responsavelNome,'xs')+`<span>${esc(c.responsavel===me?'Você':first(names[c.responsavel]||c.responsavelNome))}</span>`:'<span class="nores">Sem responsável</span>'}</span><span class="cc" title="${c.nComentarios} comentário(s), ${c.nAnexos} anexo(s)">${c.nComentarios?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>${c.nComentarios}`:''}</span><span class="p">${esc(c.prioridade)}</span><span class="a"><button type="button" data-copy="${esc(c.id)}">Copiar</button>${canDel(c)?`<button type="button" data-rm="${esc(c.id)}">Excluir</button>`:''}</span></div>`).join('')
  :`<p class="empty">${cards.length?'Nenhum card neste filtro.':'O backlog está vazio. Clique em Criar card para começar.'}</p>`;
 renderDash();
}
const canDel=c=>!fb||amMaster||(!!me&&c.autor===me);
let dashOn=true;try{dashOn=localStorage.getItem('rq-dash')!=='0'}catch(e){}
let dashAnimDone=false;
function renderDash(){
 const el=$('#dash');el.hidden=!dashOn;$('#dTog').setAttribute('aria-expanded',dashOn);$('#dTog span').textContent=dashOn?'Ocultar gráficos':'Mostrar gráficos';if(!dashOn)return;
 const baseAll=cards.filter(c=>!fa||c.area===fa),base=baseAll.filter(respOk),N=base.length,fs=$('#fStatus').value;
 const pc=n=>N?Math.round(n*100/N):0,cor=i=>STCOR[i];
 const by=STATUS.map(s=>base.filter(c=>c.status===s)),cnt=by.map(a=>a.length);
 const levant=cnt[SI('Em levantamento de requisitos')]+cnt[SI('Escrevendo')],filaDev=cnt[SI('Pronto para desenvolvimento')],emDev=cnt[SI('Em desenvolvimento')],emVal=cnt[SI('Pronto para validação')],andamento=filaDev+emDev+emVal,done=cnt[SI('Concluído')],p=pc(done);
 const tb=base.filter(c=>c.tipo==='bi').length,tr=base.filter(c=>c.tipo==='rel').length,tou=N-tb-tr;
 // atividade: mudanças de status + criações + edições por dia (14 dias)
 const day=864e5,t0=new Date();t0.setHours(0,0,0,0);const D=14,act=Array(D).fill(0);
 const put=s=>{const t=Date.parse(s);if(!t)return;const i=D-1-Math.floor((t0.getTime()+day-1-t)/day);if(i>=0&&i<D)act[i]++};
 let mv=0,back=0;const since=Date.now()-7*day;
 base.forEach(c=>{c.historico.forEach(h=>{put(h.em);if(Date.parse(h.em)>=since){mv++;if(STATUS.indexOf(h.para)<STATUS.indexOf(h.de))back++}});put(c.criadoEm);put(c.editadoEm)});
 const am=Math.max(1,...act),W=84,H=26,sx=i=>(i*(W/(D-1))).toFixed(1),sy=v=>(H-v/am*(H-3)).toFixed(1);
 const pts=act.map((v,i)=>sx(i)+','+sy(v)).join(' ');
 const spark=`<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Atividade nos últimos 14 dias"><path d="M0,${H} L${pts.replace(/ /g,' L')} L${W},${H} Z" fill="var(--solid)" opacity=".08"/><path class="l" d="M${pts.replace(/ /g,' L')}" fill="none" stroke="var(--solid)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${sx(D-1)}" cy="${sy(act[D-1])}" r="2.4" fill="var(--solid)"/></svg>`;
 const R=15,C=2*Math.PI*R;
 const ring=`<svg class="ring" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="${R}" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="19" cy="19" r="${R}" fill="none" stroke="${cor(SI('Concluído'))}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(p/100*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 19 19)"/></svg>`;
 const kpi=(l,n,s,extra='',dot='')=>`<div class="kpi"><span class="kl">${dot?`<i class="kdot" style="background:${dot}"></i>`:''}${l}</span><span class="kn">${n}</span>${extra}<span class="ks">${s}</span></div>`;
 const kp=[
  kpi(([fr?respLabel():'',fa?AREAS[fa]:''].filter(Boolean).join(' · ')||'Cards no backlog')+(fr?` <a href="#" class="kclr" data-frclr title="Mostrar todos os responsáveis">✕ limpar filtro</a>`:''),N,`<b>${tb}</b> BI · <b>${tr}</b> Relatórios · <b>${tou}</b> outras áreas`,`<span class="split" style="grid-column:2;grid-row:2;width:64px;align-self:center"><i style="width:${N?tb*100/N:0}%;background:var(--solid)"></i><i style="width:${N?tr*100/N:0}%;background:var(--silver)"></i><i style="width:${N?tou*100/N:0}%;background:#4c9aff"></i></span>`),
  kpi('Em levantamento',levant,`<b>${cnt[0]}</b> levantando · <b>${cnt[1]}</b> escrevendo`,'',cor(0)),
  kpi('Em desenvolvimento',andamento,`<b>${filaDev}</b> na fila · <b>${emDev}</b> desenvolvendo · <b>${emVal}</b> em validação`,'',cor(SI('Em desenvolvimento'))),
  kpi('Concluídos',`${done}<small>/${N}</small>`,`${p}% do backlog entregue`,ring),
  kpi('Movimentação · 7 dias',mv,back?`<b>${back}</b> retorno(s) de status`:'Sem retornos de status',spark)
 ].join('');
 const stages=STATUS.map((s,i)=>`<button type="button" class="stg${fs===s?' on':''}" data-dst="${esc(s)}" style="--sc:${cor(i)};--w:${pc(cnt[i])}%" aria-pressed="${fs===s}" title="${esc(s)}: ${cnt[i]} card(s). Clique para filtrar a lista."><span class="sn"><i></i>${i+1}. ${esc(s)}</span><span class="sv">${cnt[i]}<small>${pc(cnt[i])}%</small></span></button>`).join('');
 const dist=cnt.map((n,i)=>n?`<i style="width:${n*100/N}%;background:${cor(i)}" title="${esc(STATUS[i])}: ${n}"></i>`:'').join('');
 const pr=[['Alta','var(--solid)'],['Média','var(--silver)'],['Baixa','var(--line)']].map(([x,c])=>[x,c,base.filter(c2=>c2.prioridade===x).length]);
 const sb=(arr)=>arr.map(([x,c,n])=>n?`<i style="width:${n*100/Math.max(1,N)}%;background:${c}" title="${x}: ${n}"></i>`:'').join('');
 const lg=(arr)=>arr.map(([x,c,n])=>`<span><i style="background:${c}"></i>${x} <b style="color:var(--ink)">${n}</b></span>`).join('');
 const tp=[...Object.entries(AREAS).map(([k,n])=>[n,ACOR[k],base.filter(c=>c.area===k).length]),['Sem área','var(--line)',base.filter(c=>!c.area).length]].filter(x=>x[2]);
 const ld=cnt[0]?Math.round(base.filter(c=>c.status===STATUS[0]).reduce((s,c)=>s+(Date.now()-(Date.parse(c.criadoEm)||Date.now()))/day,0)/cnt[0]):0;
 el.innerHTML=`<div class="kpis">${kp}</div>
 <div class="dflow"><section class="pipe" aria-label="Fluxo de status"><div class="dph">Fluxo dos cards<small>${fs?`Filtrando por ${esc(fs)} · <a href="#" data-dst="">limpar</a>`:'Clique em uma etapa para filtrar a lista'}</small></div><div class="stages">${stages}</div><div class="dist" aria-hidden="true">${dist}</div></section>
 <section class="side2"><div class="dmb"><div class="dmh">Prioridade<small>${N} card(s)</small></div><div class="sb">${sb(pr)}</div><div class="lg2">${lg(pr)}</div></div><div class="dmb"><div class="dmh">Área<small>${fa?'filtrado':'todas'}</small></div><div class="sb">${sb(tp)}</div><div class="lg2">${lg(tp)}</div></div>${cnt[0]?`<div class="dmb"><div class="dmh">Idade média em levantamento<small>${ld} dia(s)</small></div></div>`:''}</section></div>`;
 el.insertAdjacentHTML('beforeend',respTable(baseAll));
 if(!dashAnimDone&&N){el.classList.add('anim');dashAnimDone=true;setTimeout(()=>el.classList.remove('anim'),1400)}
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-dst]');if(t){e.preventDefault();const v=t.dataset.dst;$('#fStatus').value=$('#fStatus').value===v?'':v;renderCards();return}
 if(e.target.closest('#dTog')){dashOn=!dashOn;try{localStorage.setItem('rq-dash',dashOn?'1':'0')}catch(_){}renderDash()}});
function edit(id){const c=cards.find(c=>c.id==id);if(!c)return;if(location.hash==='#'+c.key)route();else location.hash=c.key}
let saving=false;
async function salvar(){
 if(saving)return;if(!d.titulo.trim()){toast('Escreva o resumo antes de salvar');$('#f-titulo').focus();return}
 saving=true;const now=new Date().toISOString();if(!d.responsavel&&me){d.responsavel=me;d.responsavelNome=myName||''}{const nt=tituloComItem(d.titulo,d.descricao);if(nt!==d.titulo){d.titulo=nt;const ti=document.querySelector('[data-f=titulo]');if(ti)ti.value=nt}}
 if(!d.id){d.id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);d.key='ECO-'+(Math.max(0,...cards.map(c=>num(c.key)))+1);d.autor=me||'';d.autorNome=myName||'';d.criadoEm=now}
 else{d.editadoPor=me||'';d.editadoNome=myName||'';d.editadoEm=now}
 const wasNew=!cards.some(c=>c.id===d.id);if(wasNew)history.replaceState(null,'','#'+d.key);try{await persist(d);dirty=false;save();meta();renderStatus();renderCards();toast(`${d.key} salvo`);if(wasNew){renderTipos();openActivity(d);$('#crumbKey').textContent=d.key;document.title=d.key+' · Requisita.ai'}}
 catch(e){toast(e&&e.code==='quota_exceeded'?'O backlog atingiu o limite de cards. Exclua cards antigos e salve de novo.':e&&e.code==='invalid_argument'?'Você só tem acesso de leitura a este backlog. Peça acesso de Contribuidor ao dono.':e&&e.code==='permission-denied'?'O servidor recusou o salvamento: confira se algum campo está grande demais.':'Não foi possível salvar agora. Tente de novo.')}
 saving=false;
}


/* ---------- IA: Claude (link do Claude) ou Gemini (GitHub) ---------- */
let sampleFn=null,aiCtl=null,aiBusy=false;
const GK='requisita.gemini.key',GM='requisita.gemini.model',GAPI='https://generativelanguage.googleapis.com/v1beta/';
const gem={key:store.get(GK,''),model:store.get(GM,'')};
function setProv(){
 if(sampleFn){$('#aiProv').textContent='usando o Claude';$('#gemCfgBtn').hidden=true;$('#gemCfg').hidden=true;return}
 $('#gemCfgBtn').hidden=false;
 $('#aiProv').textContent=gem.key?`usando o Gemini${gem.model?' ('+gem.model.replace('models/','')+')':''}`:'com o Gemini';
}
async function initAI(){
 try{sampleFn=window.claude&&claude.use?await claude.use('sample'):null}catch(e){sampleFn=null}
 setProv();if(!sampleFn&&gem.key)listModels(true);
}
async function listModels(quiet){
 const r=await fetch(GAPI+'models?pageSize=200',{headers:{'x-goog-api-key':gem.key}}).catch(()=>null);
 if(!r||!r.ok){if(!quiet)$('#gemMsg').textContent=r&&(r.status===400||r.status===403)?'Chave inválida ou sem permissão. Confira a chave e tente de novo.':'Não foi possível falar com o Gemini. Confira sua internet.';return false}
 const j=await r.json().catch(()=>({}));
 const ms=(j.models||[]).filter(m=>String(m.name||'').includes('gemini')&&(m.supportedGenerationMethods||[]).includes('generateContent')&&!/vision|embedding|tts|image|audio|live/i.test(m.name)).map(m=>String(m.name)).sort().reverse();
 if(!ms.length){if(!quiet)$('#gemMsg').textContent='Essa chave não tem modelos do Gemini disponíveis.';return false}
 if(!ms.includes(gem.model)){gem.model=ms.find(m=>/flash/.test(m)&&!/lite|preview|exp/.test(m))||ms.find(m=>/flash/.test(m))||ms[0];store.set(GM,gem.model)}
 $('#gemModel').innerHTML=ms.map(m=>`<option value="${esc(m)}"${m===gem.model?' selected':''}>${esc(m.replace('models/',''))}</option>`).join('');
 $('#gemModelRow').hidden=false;setProv();return true;
}
async function askGemini(prompt,signal){
 if(!gem.key)throw{code:'no_key'};
 if(!gem.model&&!(await listModels(false)))throw{code:'no_key'};
 const r=await fetch(GAPI+gem.model+':generateContent',{method:'POST',signal,headers:{'Content-Type':'application/json','x-goog-api-key':gem.key},body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:0.4,responseMimeType:'application/json'}})}).catch(e=>{throw{code:signal.aborted?'cancelled':'upstream_error'}});
 if(r.status===429)throw{code:'rate_limited'};
 if(r.status===400||r.status===401||r.status===403)throw{code:'bad_key'};
 if(!r.ok)throw{code:'upstream_error'};
 const j=await r.json().catch(()=>null);
 const t=((j&&j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).map(p=>p.text||'').join('').trim();
 if(!t)throw{code:'empty_completion'};
 try{return JSON.parse(t)}catch(_){const m=t.match(/[{\[][\s\S]*[}\]]/);if(m)try{return JSON.parse(m[0])}catch(__){}throw{code:'invalid_json'}}
}
const AIERR={not_granted:'A IA não foi liberada nesta visualização.',sampling_disabled:'A IA não está disponível para esta conta.',rate_limited:'Muitos pedidos seguidos ou limite da conta atingido. Espere um pouco e tente de novo.',session_expired:'Sua sessão expirou. Entre de novo no Claude.',refused:'A IA não respondeu a esse pedido. Reescreva o pedido.',invalid_json:'A resposta veio incompleta. Clique de novo.',empty_completion:'A IA não devolveu nada. Tente um pedido mais curto.',prompt_too_large:'O card está grande demais para a IA. Encurte a descrição.',bad_key:'O Gemini recusou a chave. Confira a chave em Configurar Gemini.',no_key:'Configure a chave do Gemini para usar a IA.'};
function curCard(){return{titulo:d.titulo,como:d.como,quero:d.quero,para:d.para,descricao:d.descricao,...(ESP(d.tipo)?{filtros:vals('filtros')}:{}),...(d.tipo==='bi'?{params:paramsOk(),comps:vals('comps')}:d.tipo==='rel'?{colunas:vals('colunas')}:{}),criterios:d.criterios.split('\n').map(s=>s.trim()).filter(Boolean)}}
async function aiRun(mode){
 if(aiBusy)return;
 if(!sampleFn&&!gem.key){$('#gemCfg').hidden=false;$('#gemKey').focus();$('#aiMsg').textContent='Conecte o Gemini para usar a IA.';return}
 const pedido=$('#aiIn').value.trim();
 if(mode==='fill'&&!pedido&&!d.titulo.trim()){$('#aiMsg').textContent='Escreva o pedido do cliente no campo acima.';$('#aiIn').focus();return}
 const bi=d.tipo==='bi';
 const shape=`{"titulo":string,"como":string,"quero":string,"para":string,"descricao":string,${bi?`"filtros":[string],"params":[{"nome":string,"grafico":string}],"comps":[string],`:d.tipo==='rel'?`"filtros":[string],"colunas":[string],`:''}"criterios":[string]}`;
 const prompt=`Você ajuda um analista de requisitos a escrever cards de histórias de usuário para o sistema Eco-Maida. Escreva em português do Brasil, claro e objetivo, no estilo de um card do Jira.
Área do card: ${bi?'BI (painel com filtros em tela, parâmetros exibidos com tipo de gráfico e comparativos)':d.tipo==='rel'?'Relatório (filtros e colunas)':(AREAS[d.area]||'sem área definida')+' (requisito de negócio, tela ou processo; não é painel nem relatório)'}.
${mode==='fill'?'Tarefa: monte o card a partir do pedido do cliente, aproveitando e mantendo o que já está preenchido no card atual.':'Tarefa: revise o card atual. Melhore a redação, corrija português, deixe os critérios de aceite testáveis e complete o que faltar, sem inventar regras de negócio novas.'}
Pedido do cliente: ${pedido||'(não informado)'}
Card atual (JSON): ${JSON.stringify(curCard())}
Regras:
- "titulo": curto, sem ponto final.
- "como": só o perfil de quem usa (ex.: "gerente comercial"). "quero": começa com verbo no infinitivo. "para": o ganho para o negócio.
- "descricao": 1 a 3 frases de contexto. Pode ficar vazia se não houver contexto.
${bi?`- "params[].grafico": use exatamente um destes: ${GRAF.join(', ')}.
- "comps": cada item no formato "X atual x Y" (ex.: "Mês atual x mês anterior").`:`- "colunas": na ordem em que devem aparecer no relatório.`}
- "criterios": de 3 a 8 critérios de aceite, cada um uma frase testável.
- Não invente nomes de tabelas, campos de banco ou sistemas.
Responda somente com um objeto JSON neste formato: ${shape}`;
 const prev=clone(d);aiBusy=true;aiCtl=new AbortController();
 ['#aiFill','#aiReview'].forEach(s=>$(s).disabled=true);$('#aiStop').hidden=false;$('#aiMsg').textContent='Escrevendo…';
 try{
  const r=sampleFn?await sampleFn.json(prompt,{signal:aiCtl.signal,cache:false}):await askGemini(prompt,aiCtl.signal);
  if(!r||typeof r!=='object')throw{code:'invalid_json'};
  const S=v=>typeof v==='string'?v.trim():'',A=v=>Array.isArray(v)?v.map(x=>S(typeof x==='string'?x:'')).filter(Boolean):[];
  ['titulo','como','quero','para','descricao'].forEach(k=>{const v=S(r[k]);if(v)d[k]=v});
  if(Array.isArray(r.filtros))d.filtros=A(r.filtros);
  if(bi){if(Array.isArray(r.params))d.params=r.params.filter(p=>p&&S(p.nome)).map(p=>({nome:S(p.nome),grafico:GRAF.includes(S(p.grafico))?S(p.grafico):''}));if(Array.isArray(r.comps))d.comps=A(r.comps)}
  else if(Array.isArray(r.colunas))d.colunas=A(r.colunas);
  if(Array.isArray(r.criterios)&&A(r.criterios).length)d.criterios=A(r.criterios).join('\n');
  fillForm();$('#aiMsg').textContent='';
  toast(mode==='fill'?'Card preenchido pela IA. Revise e salve.':'Texto revisado pela IA. Revise e salve.',()=>{d=prev;fillForm()});
 }catch(e){
  const c=e&&e.code;$('#aiMsg').textContent=c==='cancelled'?'':(AIERR[c]||'A IA não respondeu agora. Tente de novo.');
  if(sampleFn&&(c==='not_granted'||c==='sampling_disabled'))$('#ai').hidden=true;
  if(c==='bad_key'||c==='no_key')$('#gemCfg').hidden=false;
 }finally{aiBusy=false;['#aiFill','#aiReview'].forEach(s=>$(s).disabled=false);$('#aiStop').hidden=true}
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='cText'){mSel=0;openMentions();return}
 if(el.dataset.f){if(el.dataset.f==='area'){setArea(el.value);return}d[el.dataset.f]=el.value;dirty=true;grow(el);save()}
 else if(el.dataset.l){const k=el.dataset.l,i=+el.dataset.i;if(k==='params')d.params[i].nome=el.value;else d[k][i]=el.value;save()}
 else if(el.dataset.link!==undefined){d.links[el.dataset.link]=el.value;save();linkUi(el)}
 else if(el.dataset.g!==undefined){d.params[+el.dataset.g].grafico=el.value;save()}
 else if(el.id==='busca')renderCards();
});
document.addEventListener('change',e=>{if(e.target.id==='gemModel'){gem.model=e.target.value;store.set(GM,gem.model);setProv()}});
document.addEventListener('keydown',e=>{
 const el=e.target;
 if(e.key==='Escape'&&!$('#rmodal').hidden){$('#rmodal').hidden=true;return}
 if(e.key==='Enter'&&el.id==='rText'&&(e.ctrlKey||e.metaKey)){e.preventDefault();confirmBack();return}
 if(e.key==='Escape'){stMenu(false);if(!$('#lb').hidden){$('#lb').hidden=true;return}if(!$('#mPop').hidden){closeMentions();return}$('#nPanel').hidden=true}
 if(el.id==='cText'&&!$('#mPop').hidden&&mList.length){if(e.key==='ArrowDown'){e.preventDefault();mSel=(mSel+1)%mList.length;openMentions();return}if(e.key==='ArrowUp'){e.preventDefault();mSel=(mSel-1+mList.length)%mList.length;openMentions();return}if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();pickMention(mSel);return}}
 if(el.id==='cText'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();sendComment();return}
 if(e.key==='Enter'&&el.dataset.l){e.preventDefault();addItem(el.dataset.l)}
 else if(e.key==='Enter'&&el.dataset.edit)edit(el.dataset.edit);
 else if(e.key==='Enter'&&['gEmail','gPass','gNome'].includes(el.id)){e.preventDefault();gmode_submit()}
});
function addItem(k){d[k].push(k==='params'?{nome:'',grafico:''}:'');renderExtra();save();const a=document.querySelectorAll(`[data-l="${k}"]`);a[a.length-1]?.focus()}
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-edit]');if(t){edit(t.dataset.edit);return}
 if(!e.target.closest('#bellW'))$('#nPanel').hidden=true;
 if(!e.target.closest('.stw'))stMenu(false);
 if(e.target.id==='lb'){$('#lb').hidden=true;return}
 const bk=e.target.closest('#toBacklog');if(bk){e.preventDefault();history.pushState(null,'',location.pathname);route();return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.type){setArea(d.area===b.dataset.type?'':b.dataset.type)}
 else if(b.dataset.ft!==undefined){ft=b.dataset.ft;if(ft==='')fa='';renderCards()}
 else if(b.dataset.fa!==undefined){fa=b.dataset.fa===''?'':(fa===b.dataset.fa?'':b.dataset.fa);renderCards()}
 else if(b.id==='btnMe'){openProfile()}
 else if(b.id==='pClose'){$('#pmodal').hidden=true}
 else if(b.id==='pGoogle'){setFoto(googlePhoto)}
 else if(b.id==='pRemove'){setFoto('')}
 else if(b.dataset.add)addItem(b.dataset.add);
 else if(b.dataset.del){d[b.dataset.del].splice(+b.dataset.i,1);renderExtra();save()}
 else if(b.id==='salvar')salvar();
 else if(b.id==='novo'||b.id==='novo2'){newCard()}
 else if(b.id==='sugerir')sugerir();
 else if(b.id==='aiFill')aiRun('fill');
 else if(b.id==='aiReview')aiRun('review');
 else if(b.id==='aiStop')aiCtl&&aiCtl.abort();
 else if(b.id==='gemCfgBtn'){$('#gemCfg').hidden=!$('#gemCfg').hidden;if(!$('#gemCfg').hidden){$('#gemKey').value=gem.key;$('#gemKey').focus()}}
 else if(b.id==='gemConnect'){const k=$('#gemKey').value.trim();if(!k){$('#gemMsg').textContent='Cole a chave primeiro.';return}gem.key=k;gem.model='';$('#gemMsg').textContent='Conectando…';if(await listModels(false)){store.set(GK,k);$('#gemMsg').textContent='Gemini conectado.';setProv();setTimeout(()=>{$('#gemCfg').hidden=true;$('#gemMsg').textContent=''},1500)}else{gem.key=store.get(GK,'')}}
 else if(b.id==='gemForget'){gem.key='';gem.model='';try{localStorage.removeItem(GK);localStorage.removeItem(GM)}catch(_){}$('#gemKey').value='';$('#gemModelRow').hidden=true;$('#gemMsg').textContent='Chave removida deste navegador.';setProv()}
 else if(b.id==='copiarMd')copy(md(d));
 else if(b.id==='copiarTxt')copy(md(d,true));
 else if(b.dataset.copy)copy(md(cards.find(c=>c.id==b.dataset.copy)));
 else if(b.dataset.rm){const old=clone(cards.find(c=>c.id==b.dataset.rm));if(!old||!canDel(old)){toast('Só quem criou o card ou o master pode excluir.');return}try{await remove(old.id);toast(`${old.key} excluído`,()=>persist(old).catch(()=>toast('Não foi possível desfazer')))}catch(err){toast(err&&err.code==='permission-denied'?'Só quem criou o card ou o master pode excluir.':'Não foi possível excluir agora. Tente de novo.')}}
 else if(b.id==='gGoogle'){gmsg('Abrindo o Google…');try{await fb.AU.signInWithPopup(fb.auth,new fb.AU.GoogleAuthProvider());gmsg('')}catch(err){gmsg(/iPhone|iPad|iPod/.test(navigator.userAgent)?'O Safari do iPhone bloqueou o login com Google. Por enquanto, entre com e-mail e senha.':aerr(err))}}
 else if(b.dataset.gmode){gMode=b.dataset.gmode;setGMode()}
 else if(b.id==='gSubmit'){gmode_submit()}
 else if(b.id==='gReset'){const em=$('#gEmail').value.trim();if(!em){gmsg('Escreva seu e-mail e clique de novo em Esqueci a senha.');return}try{await fb.AU.sendPasswordResetEmail(fb.auth,em);gmsg('Enviamos um link para criar uma nova senha.')}catch(err){gmsg(aerr(err))}}
 else if(b.id==='gRecheck'){const u=fb.auth.currentUser;if(u){await u.reload().catch(()=>{});onUser(fb.auth.currentUser)}}
 else if(b.id==='gOut'||b.id==='btnOut'){await fb.AU.signOut(fb.auth)}
 else if(b.id==='btnUsers'){$('#umodal').hidden=false;renderUsers()}
 else if(b.id==='uClose'){$('#umodal').hidden=true}
 else if(b.dataset.uft){uft=b.dataset.uft;renderUsers()}
 else if(b.dataset.ust){setStatus(b.dataset.uid,b.dataset.ust)}
 else if(b.dataset.cdel!==undefined){if(b.classList.contains('sure')){delComment(b.dataset.cdel)}else{b.classList.add('sure');b.textContent='Confirmar exclusão';setTimeout(()=>{if(b.isConnected){b.classList.remove('sure');b.textContent='Excluir'}},4000)}}
 else if(b.dataset.view!==undefined)viewImg(b.dataset.view);
 else if(b.dataset.dl!==undefined)download(b.dataset.dl);
 else if(b.dataset.rmpend!==undefined){pend.splice(+b.dataset.rmpend,1);renderPend()}
 else if(b.dataset.mpick!==undefined)pickMention(+b.dataset.mpick);
 else if(b.dataset.nid!==undefined)openNotif(b.dataset.nid);
 else if(b.id==='btnBell'){$('#nPanel').hidden=!$('#nPanel').hidden}
 else if(b.id==='nAll')readAll();
 else if(b.id==='cSend')sendComment();
 else if(b.id==='lbClose')$('#lb').hidden=true;
 else if(b.id==='stBtn')stMenu();
 else if(b.dataset.stgo!==undefined)changeStatus(+b.dataset.stgo);
 else if(b.dataset.stback!==undefined)askBack(+b.dataset.stback);
 else if(b.id==='rOk')confirmBack();
 else if(b.id==='rCancel'||b.id==='rClose')$('#rmodal').hidden=true;
 else if(b.id==='toastUndo'){undo&&undo();undo=null;$('#toast').classList.remove('on')}
 else if(b.id==='gerarBk'){const j=JSON.stringify({cards,integ});$('#backup').value=j;copy(j)}
 else if(b.id==='importBk'){
  let a;try{a=JSON.parse($('#backup').value)}catch(_){toast('Backup inválido. Cole o texto gerado por esta página.');return}
  a=Array.isArray(a)?a:a&&a.cards;if(!Array.isArray(a)){toast('Backup inválido. Cole o texto gerado por esta página.');return}
  let n=0,u=0;for(const c of a){if(!c||!c.id)continue;const id=String(c.id).replace(/[^\w-]/g,'');if(!id)continue;const ex=cards.some(x=>x.id===id);try{await persist(norm(c,id));ex?u++:n++}catch(_){break}}
  toast(`${n} card(s) novo(s), ${u} atualizado(s)`)}
});
fillForm();renderCards();
document.addEventListener('change',e=>{if(e.target.id==='fStatus'){renderCards();return}if(e.target.id==='fResp'){fr=e.target.value;renderCards();return}if(e.target.id==='cFile'){addFiles([...e.target.files]);e.target.value=''}});
document.addEventListener('paste',e=>{if(e.target.id!=='cText')return;const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();const stamp=new Date().toISOString().slice(0,19).replace(/[T:]/g,'-');addFiles(fs.map((f,i)=>(!f.name||f.name==='image.png')?new File([f],`print-${stamp}${i?'-'+i:''}.png`,{type:f.type}):f))}});
['dragenter','dragover'].forEach(t=>document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('#cBox')){e.preventDefault();$('#cBox').classList.add('drag')}}));
['dragleave','drop'].forEach(t=>document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('#cBox')){$('#cBox').classList.remove('drag');if(t==='drop'){e.preventDefault();addFiles([...e.dataTransfer.files])}}}));
document.addEventListener('focusout',e=>{if(e.target.id==='cText')setTimeout(()=>{if(!document.activeElement||!document.activeElement.closest||!document.activeElement.closest('#mPop'))closeMentions()},150)});

$('#fStatus').innerHTML='<option value="">Todos os status</option>'+STATUS.map(s=>`<option>${esc(s)}</option>`).join('');
route();
if(window.claude&&claude.use){connect()}else if(fbOn()){fbStart()}else useLocal('Firebase ainda não configurado: os cards ficam salvos só neste navegador.');
window.addEventListener('resize',()=>growAll());
}
