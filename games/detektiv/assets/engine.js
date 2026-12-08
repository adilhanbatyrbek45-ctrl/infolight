/* Детектив-Light — ойын қозғалтқышы
   Блок деректері data/bNN.js файлдарында, registerBlock({...}) арқылы тіркеледі. */
'use strict';

/* ---------- Көмекшілер ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pick = a => a[Math.floor(Math.random()*a.length)];
function shuffle(arr){ const a = arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fill = (t, n, w) => String(t).split('{n}').join(n).split('{w}').join(w);

/* ---------- Блоктар ---------- */
const BLOCKS = {};
window.registerBlock = b => { BLOCKS[b.id] = b; };
const catItem = id => CATALOG.find(c => c.id === id);
function loadBlock(id, cb){
  if(BLOCKS[id]) return cb(BLOCKS[id]);
  const it = catItem(id);
  const s = document.createElement('script');
  s.src = it.file + '?v=' + (window.BURO_VERSION || '1');
  s.onload = () => BLOCKS[id] ? cb(BLOCKS[id]) : toast('Іс файлы бүлінген');
  s.onerror = () => toast('Іс файлын жүктеу мүмкін болмады');
  document.head.appendChild(s);
}
const bankTotal = B => B.banks.reduce((n,b) => n + b.qs.length, 0);
const fullTotal = B => bankTotal(B) + B.full.scene.length + 1;

/* ---------- Сақтау ---------- */
const KEY = 'infolaktika-buro-v1'; /* ескі прогресс сақталуы үшін кілт өзгермейді */
let P = {name:'', group:'', blocks:{}, topics:{}, ok:{}, mis:{}, ach:{}, xp:0, log:[], days:[], exams:[], cur:null, st:{correct:0, answered:0, mastered:0}};
try{ const r = localStorage.getItem(KEY); if(r){ const o = JSON.parse(r); P = Object.assign(P, o); P.st = Object.assign({correct:0, answered:0, mastered:0}, o.st || {}); } }catch(e){}
function persist(){ try{ localStorage.setItem(KEY, JSON.stringify(P)); }catch(e){} }
function rec(id, mode){
  P.blocks[id] = P.blocks[id] || {};
  P.blocks[id][mode] = P.blocks[id][mode] || {played:0, solved:0, best:''};
  return P.blocks[id][mode];
}

/* ---------- Күй ---------- */
let B = null, C = null, G = null, I = null;
let S = {item:null, answered:false};
let A = {s:null, ev:[]};
let WRONG = 40, REASK = 20, DEADLINE = 480, START = 23*60;

const RIGHT = ['Дәл таптың!','Керемет, тергеуші!','Міне, кәсіби жұмыс!','Шерлок та қызғанар еді!','Тамаша!','Дұп-дұрыс!'];
const SQUIRM = ['{s} терлеп кетті…','{s} көзін тайдырды.','{s} ұзақ үнсіз қалды.','{s} су сұрады. Күдікті.','{s}: «Мен… мен адвокат шақырамын!»','{s} саусағымен үстелді тықылдатты.'];
const SMUG = ['{s} жымиып қойды.','{s}: «Ха! Мұны мектепте де өтеді ғой!»','{s} сағатына қарап, есінеді.','{s}: «Келесі сұрағың да осындай болса, таң атады.»'];
const RESULT = {win:'✅ Ашылды', weak:'⚖️ Сотта құлады', wrong:'❌ Қате айып', timeout:'⌛ Уақыт бітті'};
const RANKS = ['Стажер-тергеуші','Тергеуші','Аға тергеуші','Бас детектив'];

function show(id){
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  window.scrollTo(0,0);
  if(id === 'start') renderStart();
  if(id === 'map') renderMap();
  if(id === 'hub') renderHub();
  if(id === 'scene') renderScene();
  if(id === 'board') renderBoard();
  if(id === 'accuse') renderAccuse();
}
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function flash(){ const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

let modalClose = null;
function openModal(html, onClose){
  $('#sheet').innerHTML = html; $('#modal').classList.add('show'); modalClose = onClose || null;
  const b = $('#sheet').querySelector('button'); if(b) b.focus({preventScroll:true});
}
function closeModal(){ $('#modal').classList.remove('show'); const cb = modalClose; modalClose = null; if(cb) cb(); }
$('#modal').addEventListener('click', e => { if(e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape' && $('#modal').classList.contains('show')) closeModal(); });
document.addEventListener('click', e => { if(e.target && e.target.id === 'rOk') closeModal(); });
function confirmModal(text, yes, onYes){
  openModal('<p style="font-size:18px;margin-top:0">'+esc(text)+'</p><div class="row"><button class="btn primary" id="cYes">'+esc(yes)+'</button><button class="btn" id="cNo">Болдырмау</button></div>');
  $('#cYes').onclick = () => { closeModal(); onYes(); };
  $('#cNo').onclick = () => closeModal();
}

/* ---------- Ережелер ---------- */
function rulesModal(){
  openModal('<h2 class="h2">Қалай ойнау керек?</h2><ul>'
  + '<li>Мұрағатта 20 іс бар: информатика оқу жоспарының әр аптасына бір іс. Кез келгенінен бастауға болады.</li>'
  + '<li><b>⚡ Қысқа іс</b> — бір түн, 20 сұрақ. Әр күдіктіге 3 сұрақ және оқиға орнында 5 айғақ. Қате жауап 40 минут алады.</li>'
  + '<li><b>📚 Үлкен тергеу</b> — бөлек сюжет, үш күн, блоктағы барлық сұрақ (111-ге дейін). Айыптау барлық сұрақ қойылғаннан кейін ашылады.</li>'
  + '<li>Дұрыс жауап — жаңа дәлел. Біреуі ақтайды (алиби), біреуі алдайды, біреуі әшкерелейді.</li>'
  + '<li>Оқиға орнындағы айғақтардың біреуі — қылмыскердің «қолтаңбасы». Ол қай тақырыпқа қатысты, сол тақырыпты кім біледі — ойлан.</li>'
  + '<li>Айыптау үшін күдіктіні және оны әшкерелейтін дәл 2 дәлелді таңда. Алибиі барлар — кінәсіз!</li>'
  + '<li>Көмекші 2 қате нұсқаны алып тастай алады (50/50). Компьютерде 1–4 пернелерімен жауап беруге болады.</li>'
  + '<li>Тегін көмек біткен соң да 50/50 алуға болады, бірақ ол уақыт алады.</li>'
  + '<li>Қылмыскер, сұрақтар мен жауап нұсқаларының реті әр ойында ауысады. Қысқа істе алдымен әлі дұрыс жауап бермеген сұрақтарың шығады.</li>'
  + '<li>Ойын өздігінен сақталады: істен шығып, кейін жалғастыруға болады.</li>'
  + '<li><b>📁 Қателер папкасы</b> — қате жауап берген сұрақтар осында жиналады. Оларды ертең, 3 күннен кейін және бір аптадан кейін қайталайсың. Үш рет дұрыс жауап берсең, сұрақ меңгерілді.</li>'
  + '<li><b>📝 ҰБТ-аралас</b> — сюжетсіз емтихан: 20 немесе 40 сұрақ, уақыт шектеулі, жауаптар соңында ашылады.</li>'
  + '<li><b>📊 Профиль</b> — тақырыптар бойынша статистика, атақтар мен марапаттар. Куратор кодын сол жерден аласың.</li>'
  + '</ul><div class="row"><button class="btn primary" id="rOk">Түсінікті</button></div>');
}
$('#rulesBtn').onclick = rulesModal;
$('#mapRules').onclick = rulesModal;

/* ---------- Бастау ---------- */
function totals(){
  let solved = 0;
  Object.values(P.blocks).forEach(b => ['short','full'].forEach(m => { if(b[m] && b[m].solved) solved++; }));
  return {solved, ready: CATALOG.filter(c => c.file).length};
}
function renderStart(){
  $('#nameInput').value = P.name || '';
  $('#groupInput').value = P.group || '';
  const t = totals();
  $('#startMeta').textContent = t.solved ? 'Ашылған істер: '+t.solved+' / '+(t.ready*2) : '';
}
$('#nameInput').addEventListener('keydown', e => { if(e.key === 'Enter') $('#enterBtn').click(); });
$('#enterBtn').onclick = () => {
  const n = $('#nameInput').value.trim().slice(0,24);
  if(!n){ $('#nameInput').focus(); toast('Алдымен есіміңді жаз, тергеуші'); return; }
  P.name = n; P.group = $('#groupInput').value.trim().slice(0,30); persist(); show('map');
};

/* ---------- Мұрағат ---------- */
const MONTHS = ['','Информатика негіздері және Python','Python: циклдар мен алгоритмдер','Деректер қоры және веб','Excel, компьютер және желілер','Қауіпсіздік және жаңа технологиялар'];
function renderMap(){
  $('#mapWho').textContent = '🕵️ '+rankOf(P.xp).name+' '+P.name+(P.group ? ' · '+P.group : '');
  const t = totals();
  $('#mapStats').innerHTML = '<span class="chip">✅ Ашылған істер: <b>'+t.solved+'</b> / '+(t.ready*2)+'</span>';
  renderDash();
  let h = '';
  for(let m=1;m<=5;m++){
    h += '<div class="month"><h3>'+m+'-ай</h3><span>'+esc(MONTHS[m])+'</span></div><div class="cgrid">';
    CATALOG.filter(c => c.m === m).forEach(c => {
      const r = P.blocks[c.id] || {};
      const bd = c.file
        ? '<span class="badge'+(r.short && r.short.solved ? ' ok' : '')+'">⚡ Қысқа'+(r.short && r.short.solved ? ' ✓' : '')+'</span>'
          + '<span class="badge'+(r.full && r.full.solved ? ' ok' : '')+'">📚 Үлкен'+(r.full && r.full.solved ? ' ✓' : '')+'</span>'
          + accBadge(c.id) + (P.cur && P.cur.bid === c.id ? '<span class="badge warn">⏸ Аяқталмаған</span>' : '')
        : '<span class="badge">Дайындалуда</span>';
      h += '<button class="ccard'+(c.file ? '' : ' soon')+'" data-id="'+c.id+'"'+(c.file ? '' : ' aria-disabled="true"')+'>'
        + '<span class="cic">'+c.icon+'</span><span><span class="cno">ІС № '+String(c.id).padStart(2,'0')+' · '+c.m+'-ай, '+c.w+'-апта</span>'
        + '<strong>'+esc(c.title)+'</strong><span class="ctop">'+esc(c.topics.join(' · '))+'</span><span class="badges">'+bd+'</span></span></button>';
    });
    h += '</div>';
  }
  $('#mapList').innerHTML = h;
  $$('#mapList .ccard').forEach(b => b.onclick = () => {
    const c = catItem(+b.dataset.id);
    if(!c.file){ toast('Бұл іс әлі дайындалып жатыр'); return; }
    loadBlock(c.id, openBlock);
  });
}

/* ---------- Іс папкасы ---------- */
function openBlock(blk){
  B = blk;
  const c = catItem(B.id);
  $('#blockNo').textContent = 'ІС № '+String(c.id).padStart(2,'0')+' · '+c.m+'-ай, '+c.w+'-апта';
  $('#blockTitle').textContent = c.icon+' '+c.title;
  $('#blockTopics').innerHTML = c.topics.map(t => '<span>'+esc(t)+'</span>').join('') + (c.extra || []).map(t => '<span class="x">+ '+esc(t)+'</span>').join('');
  const rs = rec(B.id,'short'), rf = rec(B.id,'full');
  const ft = fullTotal(B);
  const badge = r => (r.solved ? '<span class="badge ok">✓ Ашылды</span>' : '') + (r.best ? '<span class="badge">'+esc(r.best)+'</span>' : '') + (r.played ? '<span class="badge">Ойналды: '+r.played+'</span>' : '');
  const cur = P.cur && P.cur.bid === B.id ? P.cur : null;
  $('#blockModes').innerHTML = (cur
    ? '<button class="mcard resume" id="goResume"><span class="mk">⏸ Жалғастыру</span><div class="mt">'+esc(B[cur.mode].title)+' · '+(cur.mode === 'full' ? 'Үлкен тергеу' : 'Қысқа іс')+'</div><p>Жауап берілген: '+cur.g.answered+' сұрақ, дәлел: '+cur.g.clues.length+'. Тоқтаған жерден жалғастыр.</p></button>'
    : '') +
    '<button class="mcard" id="goShort"><span class="mk">⚡ Қысқа іс</span><div class="mt">'+esc(B.short.title)+'</div><p>'+esc(B.short.teaser)+'</p>'
    + '<span class="badges"><span class="badge">20 сұрақ</span><span class="badge">Бір түн</span>'+badge(rs)+'</span></button>'
    + '<button class="mcard" id="goFull"><span class="mk">📚 Үлкен тергеу</span><div class="mt">'+esc(B.full.title)+'</div><p>'+esc(B.full.teaser)+'</p>'
    + '<span class="badges"><span class="badge">'+ft+' сұрақ</span><span class="badge">Үш күн</span>'+badge(rf)+'</span></button>';
  $('#blockNote').textContent = (c.extra && c.extra.length) ? 'Үзік сызықпен белгіленген тақырыптар — оқу жоспарындағы қосымша тақырыптар. Олардың сұрақтарында «қосымша» белгісі бар.' : '';
  if(cur) $('#goResume').onclick = resumeCase;
  $('#goShort').onclick = () => startCase('short');
  $('#goFull').onclick = () => startCase('full');
  show('block');
}
$('#blockBack').onclick = () => show('map');

/* ---------- Іс бастау ---------- */
const qOf = ref => { const [b,k] = ref.split(':').map(Number); return B.banks[b].qs[k]; };
function refsOfBanks(list){ const out = []; list.forEach(b => B.banks[b].qs.forEach((_,k) => out.push(b+':'+k))); return out; }

function setMode(mode, total){
  if(mode === 'full'){
    START = 9*60; DEADLINE = 3*24*60;
    WRONG = Math.max(30, Math.round(DEADLINE / (0.35*total) / 5) * 5);
    REASK = Math.round(WRONG/2/5)*5;
  } else { START = 23*60; DEADLINE = 480; WRONG = 40; REASK = 20; }
}
function startCase(mode){
  if(P.cur && !(P.cur.bid === B.id && P.cur.mode === mode) && !startCase._ok){
    confirmModal('Аяқталмаған басқа іс бар (ІС № '+String(P.cur.bid).padStart(2,'0')+'). Жаңа іс бастасаң, ол жойылады. Жалғастырасың ба?', 'Иә, жаңа іс', () => { startCase._ok = true; startCase(mode); startCase._ok = false; });
    return;
  }
  C = B[mode];
  const total = mode === 'full' ? fullTotal(B) : 20;
  setMode(mode, total);
  G = {mode, total, hintUsed:0, culprit:Math.floor(Math.random()*C.suspects.length), minutes:0, over:false, ended:false, clues:[],
       hints: mode === 'full' ? 3 + Math.floor(total/25) : 3,
       correct:0, wrong:0, answered:0, firstAnswered:0, used:new Set(),
       susp:C.suspects.map(() => ({revealed:0, sessions:0, pool:[], missed:[], correct:0, firstDone:false, started:false, assign:[]})), scene:{}};
  if(mode === 'full'){
    B.banks.forEach((bank, b) => {
      const users = C.suspects.map((s,i) => s.banks.includes(b) ? i : -1).filter(i => i >= 0);
      shuffle(bank.qs.map((_,k) => b+':'+k)).forEach((ref, k) => G.susp[users[k % users.length]].assign.push(ref));
    });
  }
  S = {item:null, answered:false}; A = {s:null, ev:[]}; I = null;
  rec(B.id, mode).played++; saveCur();
  startCut();
}
function saveCur(){
  if(!G || G.ended) return;
  P.cur = {bid:B.id, mode:G.mode, t:Date.now(), g:Object.assign({}, G, {used:Array.from(G.used)})};
  persist();
}
function resumeCase(){
  const cur = P.cur; if(!cur || cur.bid !== B.id) return;
  C = B[cur.mode];
  setMode(cur.mode, cur.g.total);
  G = Object.assign({}, cur.g, {used:new Set(cur.g.used), over:false, ended:false});
  S = {item:null, answered:false}; A = {s:null, ev:[]}; I = null;
  show('hub');
}
function baseFor(i){ return G.mode === 'full' ? G.susp[i].assign.slice() : refsOfBanks(C.suspects[i].banks); }
function sceneItems(){ return C.scene.concat([{id:'sig', icon:C.sig.icon, label:C.sig.label}]); }
function itemData(id){
  if(id === 'sig'){ const sg = C.suspects[G.culprit].sig; return {id, icon:C.sig.icon, label:C.sig.label, look:sg.look, q:sg.q, clue:sg.clue, sig:true}; }
  return C.scene.find(x => x.id === id);
}

/* ---------- Уақыт ---------- */
const pad = n => String(n).padStart(2,'0');
function clockStr(){
  const abs = START + G.minutes, hm = pad(Math.floor(abs%1440/60))+':'+pad(abs%60);
  return G.mode === 'full' ? (Math.floor(abs/1440)+1)+'-күн, '+hm : hm;
}
function leftStr(){
  const l = Math.max(0, DEADLINE - G.minutes);
  return (G.mode === 'full' ? 'Мерзімге дейін: ' : 'Таңға дейін: ')+Math.floor(l/60)+' сағ '+(l%60)+' мин';
}
function spend(min){ G.minutes += min; if(G.minutes >= DEADLINE){ G.minutes = DEADLINE; G.over = true; } }
function syncClocks(){ ['#sceneClock','#interroClock','#accuseClock'].forEach(s => { $(s).textContent = '🕐 '+clockStr(); }); }

/* ---------- Кіріспе ---------- */
let PANELS = [], cutIdx = 0, tw = null, typing = false, fullText = '';
function startCut(){ PANELS = C.intro.map(p => ({who:p.who, text:fill(p.text, P.name, WRONG)})); show('cut'); playCut(0); }
function playCut(i){
  cutIdx = i;
  const p = PANELS[i];
  $('#cutWho').textContent = p.who;
  $('#cutStep').textContent = (i+1)+' / '+PANELS.length;
  $('#cutNext').textContent = i === PANELS.length-1 ? 'Істі бастау' : 'Әрі қарай';
  fullText = p.text;
  clearInterval(tw);
  const el = $('#cutText');
  if(reduceMotion){ el.textContent = fullText; typing = false; return; }
  el.textContent = ''; typing = true;
  let k = 0;
  tw = setInterval(() => { k += 2; el.textContent = fullText.slice(0,k); if(k >= fullText.length){ clearInterval(tw); typing = false; } }, 22);
}
$('#cutNext').onclick = () => {
  if(typing){ clearInterval(tw); $('#cutText').textContent = fullText; typing = false; return; }
  if(cutIdx < PANELS.length-1) playCut(cutIdx+1); else { clearInterval(tw); show('hub'); }
};
$('#cutSkip').onclick = () => { clearInterval(tw); show('hub'); };

/* ---------- Іс тақтасы ---------- */
function sceneDone(){ return Object.values(G.scene).filter(v => v === 'done').length; }
function renderHub(){
  $('#hubTitle').textContent = C.title;
  $('#sceneIc').textContent = C.sceneIcon || '🔎';
  $('#scenePlace').textContent = C.place;
  $('#clockTime').textContent = clockStr();
  $('#clockLeft').textContent = leftStr();
  const left = DEADLINE - G.minutes;
  $('#clockFill').style.width = (left/DEADLINE*100)+'%';
  $('#clockFill').classList.toggle('low', left <= DEADLINE/4);
  $('#hubClues').textContent = G.clues.length;
  const ns = sceneItems().length;
  $('#sceneProg').textContent = sceneDone()+'/'+ns;
  $('#callHelper').textContent = C.helper.emoji+' '+C.helper.name+' ('+G.hints+')';
  $('#qProg').textContent = G.mode === 'full'
    ? 'Үлкен тергеу. Жауап берілген сұрақтар: '+G.firstAnswered+' / '+G.total
    : 'Қысқа іс · қате жауап −'+WRONG+' мин';
  const box = $('#suspects'); box.innerHTML = '';
  C.suspects.forEach((s,i) => {
    const st = G.susp[i];
    const L = baseFor(i).length, doneQ = st.firstDone ? L : (st.started ? L - st.pool.length : 0);
    const b = document.createElement('button');
    b.className = 'scard';
    b.innerHTML = '<span class="pt">'+s.emoji+'</span><strong>'+esc(s.name)+'</strong><small>'+esc(s.role)+'</small>'
      + (G.mode === 'full' ? '<small>Сұрақ: '+doneQ+' / '+L+'</small>' : '')
      + '<span class="pips" aria-label="Дәлел: '+st.revealed+' / 3">'+[0,1,2].map(k => '<i class="'+(k < st.revealed ? 'on' : '')+'"></i>').join('')+'</span>';
    b.onclick = () => openSuspect(i);
    box.appendChild(b);
  });
  let ok, hint;
  if(G.mode === 'full'){
    const leftS = G.susp.filter(x => !x.firstDone).length, leftC = ns - sceneDone();
    ok = leftS === 0 && leftC === 0;
    hint = ok ? 'Барлық сұрақ қойылды. Енді айыптауға болады.' : 'Айыптау үшін барлық күдіктіден толық жауап ал ('+leftS+' күдікті қалды) және оқиға орнын толық зертте ('+leftC+' айғақ қалды).';
  } else {
    ok = G.clues.length >= 4;
    hint = ok ? 'Дайын болсаң, айыпта. Бірақ асықпа: қате айып — істің соңы.' : 'Айыптау үшін кемінде 4 дәлел керек.';
  }
  $('#toAccuse').disabled = !ok;
  $('#accuseHint').textContent = hint;
}
$('#toScene').onclick = () => show('scene');
$('#toBoard').onclick = () => show('board');
$('#toAccuse').onclick = () => { A = {s:null, ev:[]}; show('accuse'); };
$('#quitCase').onclick = () => openModal('<p style="font-size:18px;margin-top:0">Істен шығасың ба?</p><p class="muted">«Кейін жалғастыру» — іс сақталады, мұрағаттан қайта ашасың. «Тастау» — іс жойылады.</p><div class="row"><button class="btn primary" id="qLater">⏸ Кейін жалғастыру</button><button class="btn danger" id="qDrop">Тастау</button><button class="btn" id="rOk">Болдырмау</button></div>');
document.addEventListener('click', e => {
  if(!e.target) return;
  if(e.target.id === 'qLater'){ saveCur(); closeModal(); show('map'); toast('Іс сақталды'); }
  if(e.target.id === 'qDrop'){ P.cur = null; persist(); closeModal(); openBlock(B); }
});
$('#callHelper').onclick = () => openModal('<h2 class="h2">'+C.helper.emoji+' '+esc(C.helper.name)+'</h2><p class="typed">— '+esc(pick(C.helper.tips.concat([
  'Алибиі бар адамға уақыт жұмсама. Алибиі жоқ адамнан екі айғақ тап.',
  'Күдікті көрінген нәрсенің бәрі күдікті емес. Дәлелді мұқият оқы.',
  'Оқиға орнындағы айғақтардың көбі — кездейсоқ із. Біреуі ғана қылмыскердің қолтаңбасы.'
])))+'</p><p class="muted">Жауап кезінде '+esc(C.helper.name)+' 2 қате нұсқаны алып тастай алады. Тегін көмек: '+G.hints+'. Тегін көмек біткен соң, әр 50/50 '+hintCost()+' минут тұрады.</p><div class="row"><button class="btn primary" id="rOk">Рахмет</button></div>');

/* ---------- Күдікті ---------- */
function doneModal(s){
  openModal('<p style="font-size:18px;margin-top:0">'+s.emoji+' '+esc(s.name)+' білетінінің бәрін айтты. Оның дәлелдері — тақтада.</p><div class="row"><button class="btn primary" id="toB">Дәлелдер тақтасы</button><button class="btn" id="rOk">Жабу</button></div>');
  $('#toB').onclick = () => { closeModal(); show('board'); };
}
function shortPool(i){
  const all = shuffle(baseFor(i)), fresh = all.filter(r => !G.used.has(r));
  const src = fresh.length >= 3 ? fresh : all;
  const known = r => P.ok[B.id+'|'+r] ? 1 : 0;
  return src.slice().sort((x,y) => known(x) - known(y)).slice(0,3);
}
function openSuspect(i){
  const st = G.susp[i], s = C.suspects[i];
  if(G.mode === 'full'){
    if(!st.started){ st.started = true; st.pool = shuffle(baseFor(i)); startInterro(i); return; }
    if(st.pool.length){ startInterro(i); return; }
    if(st.revealed >= 3){ doneModal(s); return; }
    confirmModal(s.name+' барлық сұраққа жауап берді, бірақ дәлелдің бәрі ашылмады. Қате жауап берілген сұрақтарды қайта қою '+REASK+' минут тұрады. Жалғастырасың ба?', 'Иә, қайта сұрау', () => {
      spend(REASK);
      if(G.over){ ending('timeout'); return; }
      st.pool = shuffle(st.missed.length ? st.missed : baseFor(i));
      st.missed = [];
      startInterro(i);
    });
    return;
  }
  if(st.revealed >= 3){ doneModal(s); return; }
  if(st.sessions > 0){
    confirmModal(s.name+' — қайта жауап алу '+REASK+' минут тұрады. Жалғастырасың ба?', 'Иә, жауап алу', () => {
      spend(REASK);
      if(G.over){ ending('timeout'); return; }
      st.pool = shortPool(i); startInterro(i);
    });
    return;
  }
  st.pool = shortPool(i);
  startInterro(i);
}
function startInterro(i){
  const s = C.suspects[i], st = G.susp[i];
  st.sessions++;
  I = {i, asked:0, cur:null, ref:'', total:0, answered:false};
  $('#iPortrait').textContent = s.emoji;
  $('#iPortrait').style.setProperty('--sc', s.color);
  $('#iName').textContent = s.name;
  $('#iRole').textContent = s.role+'. Тақырыбы: '+s.topic;
  show('interro');
  nextIQ();
}
function say(text){ const el = $('#iBubble'); el.textContent = '«'+text+'»'; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function showQ(q, qSel, codeSel){
  $(qSel).innerHTML = esc(q.q) + (q.x ? '<span class="xtag">қосымша</span>' : '');
  $(codeSel).innerHTML = q.c ? '<pre class="code">'+esc(q.c)+'</pre>' : '';
}
function nextIQ(){
  const s = C.suspects[I.i], st = G.susp[I.i];
  if(!st.pool.length) st.pool = G.mode === 'full' ? shuffle(baseFor(I.i)) : shortPool(I.i);
  if(I.asked === 0) I.total = st.pool.length;
  const ref = st.pool.shift();
  G.used.add(ref);
  I.cur = qOf(ref); I.ref = ref; I.answered = false;
  say(pick(s.lines));
  let plabel;
  if(G.mode !== 'full') plabel = 'Сұрақ '+(I.asked+1)+' / 3';
  else if(!st.firstDone){ const L = baseFor(I.i).length; plabel = 'Сұрақ '+(L - st.pool.length)+' / '+L; }
  else plabel = 'Қайта сұрақ '+(I.asked+1)+' / '+I.total;
  $('#iProg').textContent = plabel;
  $('#iClues').textContent = 'Дәлел: '+st.revealed+' / 3';
  showQ(I.cur, '#iQ', '#iCode');
  renderOpts('#iOpts', I.cur, t => answerI(t));
  $('#iFb').classList.remove('show','bad');
  $('#iNew').innerHTML = '';
  updHint('#iHint');
  syncClocks();
}
function answerI(t){
  if(I.answered) return; I.answered = true;
  const s = C.suspects[I.i], st = G.susp[I.i];
  const ok = t === I.cur.a[0];
  markOpts('#iOpts', I.cur.a[0], t);
  I.asked++; G.answered++;
  if(G.mode === 'full' && !st.firstDone) G.firstAnswered++;
  learnAnswer(B.id+'|'+I.ref, B.id, +I.ref.split(':')[0], ok, 'case');
  let newClue = null;
  if(ok){
    G.correct++; st.correct++;
    const L = baseFor(I.i).length;
    const th = [Math.ceil(L/4), Math.ceil(L/2), Math.ceil(L*3/4)];
    if(st.revealed < 3 && (G.mode !== 'full' || st.correct >= th[st.revealed])){ newClue = makeSuspectClue(I.i, st.revealed); st.revealed++; G.clues.push(newClue); }
    $('#iFbT').textContent = pick(RIGHT);
    $('#iFbR').textContent = pick(SQUIRM).replace('{s}', s.name);
  } else {
    G.wrong++; spend(WRONG); flash();
    if(G.mode === 'full') st.missed.push(I.ref);
    $('#iFbT').textContent = 'Қате! −'+WRONG+' минут';
    $('#iFbR').textContent = pick(SMUG).replace('{s}', s.name);
  }
  $('#iFb').classList.toggle('bad', !ok);
  $('#iFbE').textContent = (ok ? '' : 'Дұрыс жауап: '+I.cur.a[0]+'. ')+I.cur.e;
  $('#iNew').innerHTML = newClue ? '<p style="margin:0 0 8px;font-weight:700">📌 Жаңа дәлел!</p>'+noteHTML(newClue) : '';
  $('#iClues').textContent = 'Дәлел: '+st.revealed+' / 3';
  if(G.mode === 'full' && st.pool.length === 0) st.firstDone = true;
  saveCur();
  const sessionEnd = G.mode === 'full' ? st.pool.length === 0 : (I.asked >= 3 || st.revealed >= 3);
  $('#iNext').textContent = G.over ? 'Уақыт бітті…' : sessionEnd ? 'Іс тақтасына оралу' : 'Келесі сұрақ';
  $('#iFb').classList.add('show');
  updHint('#iHint');
  syncClocks();
  $('#iNext').focus({preventScroll:true});
  $('#iFb').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});
}
$('#iNext').onclick = () => {
  if(G.over){ ending('timeout'); return; }
  const st = G.susp[I.i];
  const end = G.mode === 'full' ? st.pool.length === 0 : (I.asked >= 3 || st.revealed >= 3);
  if(end){ show('hub'); return; }
  nextIQ();
};
$('#interroBack').onclick = () => {
  if(G.mode === 'full'){
    if(I && !I.answered) G.susp[I.i].pool.unshift(I.ref);
    if(I && G.susp[I.i].pool.length) toast('Прогресс сақталды. Кейін осы жерден жалғастырасың');
    show('hub'); return;
  }
  if(I && !I.answered && I.asked < 3) confirmModal('Жауап алуды тоқтатасың ба? Қайта келсең, '+REASK+' минут кетеді.', 'Тоқтату', () => show('hub'));
  else show('hub');
};
$('#iHint').onclick = () => useHint('#iOpts', I && !I.answered ? I.cur.a[0] : null, '#iHint');

function makeSuspectClue(i, slot){
  const s = C.suspects[i], guilty = i === G.culprit;
  let text, kind;
  if(slot === 0){ text = s.neutral; kind = 'neutral'; }
  else if(slot === 1){ text = guilty ? s.guilt1 : s.alibi; kind = guilty ? 'guilt' : 'alibi'; }
  else { text = guilty ? s.guilt2 : s.herring; kind = guilty ? 'guilt' : 'herring'; }
  return {id:'s'+i+'_'+slot, tag:s.emoji+' '+s.name, text, kind, owner:i};
}

/* ---------- Нұсқалар ---------- */
function renderOpts(sel, q, onPick){
  const box = $(sel); box.innerHTML = '';
  shuffle(q.a).forEach((t,k) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.innerHTML = '<span class="opt-l">'+'ABCD'[k]+'</span><span class="opt-t"></span>';
    b.querySelector('.opt-t').textContent = t;
    b.dataset.t = t;
    b.onclick = () => onPick(t);
    box.appendChild(b);
  });
}
function markOpts(sel, correct, chosen){
  $$(sel+' .opt').forEach(o => {
    o.disabled = true;
    if(o.dataset.t === correct) o.classList.add('right');
    else if(o.dataset.t === chosen) o.classList.add('wrong');
  });
}
const hintCost = () => Math.max(10, Math.round(WRONG/2/5)*5);
function updHint(btnSel){
  const b = $(btnSel); if(!b) return;
  if(G.hints > 0){ b.textContent = C.helper.emoji+' '+C.helper.name+': 50/50 (тегін: '+G.hints+')'; b.disabled = false; }
  else { b.textContent = C.helper.emoji+' 50/50 · −'+hintCost()+' мин'; b.disabled = DEADLINE - G.minutes <= hintCost(); }
  if(b.closest('.screen') && ((btnSel === '#iHint' && I && I.answered) || (btnSel === '#sHint' && S.answered))) b.disabled = true;
}
function useHint(optsSel, correct, btnSel){
  if(!correct) return;
  const wrong = $$(optsSel+' .opt').filter(o => o.dataset.t !== correct && !o.classList.contains('gone') && !o.disabled);
  if(wrong.length < 2){ toast('Бұл сұрақта көмек қолданылды'); return; }
  if(G.hints > 0) G.hints--;
  else { if(DEADLINE - G.minutes <= hintCost()) return; spend(hintCost()); syncClocks(); }
  G.hintUsed = (G.hintUsed || 0) + 1;
  shuffle(wrong).slice(0,2).forEach(o => { o.classList.add('gone'); o.disabled = true; });
  updHint(btnSel);
  toast(C.helper.emoji+' '+C.helper.name+' екі нұсқаны сызып тастады');
}
document.addEventListener('keydown', e => {
  if($('#modal').classList.contains('show')) return;
  if(!['1','2','3','4'].includes(e.key)) return;
  let sel = null;
  if($('#interro').classList.contains('active') && I && !I.answered) sel = '#iOpts';
  if($('#scene').classList.contains('active') && S.item && !S.answered) sel = '#sOpts';
  if($('#drill').classList.contains('active') && D && !D.answered) sel = '#dOpts';
  if(!sel) return;
  const o = $$(sel+' .opt')[+e.key-1];
  if(o && !o.disabled) o.click();
});

/* ---------- Оқиға орны ---------- */
function renderScene(){
  syncClocks();
  $('#sceneTitle').textContent = C.sceneTitle;
  $('#sceneCap').textContent = C.sceneCap;
  const box = $('#sceneGrid'); box.innerHTML = '';
  sceneItems().forEach(it => {
    const d = itemData(it.id), st = G.scene[it.id] || '';
    const b = document.createElement('button');
    b.className = 'ev '+st+(S.item === it.id ? ' sel' : '');
    b.innerHTML = '<span class="ei">'+d.icon+'</span><b>'+esc(d.label)+'</b><span class="el">'+esc(d.look)+'</span>';
    b.onclick = () => selectItem(it.id);
    box.appendChild(b);
  });
  if(!S.item) $('#scenePanel').innerHTML = '<p class="muted center" style="margin:6px 0">Айғақты таңда да, зертте.</p>';
}
function selectItem(id){
  const d = itemData(id), st = G.scene[id];
  S = {item:id, answered:false};
  $$('#sceneGrid .ev').forEach((b,k) => b.classList.toggle('sel', sceneItems()[k].id === id));
  const panel = $('#scenePanel');
  if(st === 'done'){
    const c = G.clues.find(x => x.id === 'c_'+id);
    panel.innerHTML = '<div class="qcard"><p style="margin:0 0 10px;font-weight:700">'+esc(d.label)+' зерттелді. Табылған дәлел:</p>'+(c ? noteHTML(c) : '')+'</div>';
    return;
  }
  panel.innerHTML = '<div class="qcard"><div class="qmeta"><span>'+d.icon+' '+esc(d.label)+(st === 'failed' ? ', қайта зерттеу' : '')+'</span><span>Қате: −'+WRONG+' мин</span></div><p class="qtext" id="sQ"></p><div id="sCode"></div><div class="opts" id="sOpts"></div></div>'
    + '<div class="tools"><button class="btn sm" id="sHint"></button></div>'
    + '<div class="fb" id="sFb" aria-live="polite"><h3 id="sFbT"></h3><p id="sFbE"></p><div class="newclue" id="sNew"></div><div class="row" style="justify-content:flex-start"><button class="btn primary" id="sNext">Жалғастыру</button></div></div>';
  showQ(d.q, '#sQ', '#sCode');
  renderOpts('#sOpts', d.q, t => answerS(t));
  updHint('#sHint');
  $('#sHint').onclick = () => useHint('#sOpts', !S.answered ? d.q.a[0] : null, '#sHint');
  $('#sNext').onclick = () => { if(G.over){ ending('timeout'); return; } S = {item:null, answered:false}; renderScene(); window.scrollTo(0,0); };
  panel.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});
}
function answerS(t){
  if(S.answered) return; S.answered = true;
  const id = S.item, d = itemData(id);
  const ok = t === d.q.a[0];
  markOpts('#sOpts', d.q.a[0], t);
  G.answered++;
  if(G.scene[id] === undefined) G.firstAnswered++;
  learnAnswer(B.id+'|'+G.mode+'|'+(d.sig ? 'sig|'+G.culprit : id), B.id, -1, ok, 'case');
  let clue = null;
  if(ok){
    G.correct++; G.scene[id] = 'done';
    clue = {id:'c_'+id, tag:'🔎 '+d.label, text:d.clue, kind:d.sig ? 'guilt' : 'neutral', owner:d.sig ? G.culprit : -1};
    G.clues.push(clue);
    $('#sFbT').textContent = pick(RIGHT);
  } else {
    G.wrong++; G.scene[id] = 'failed'; spend(WRONG); flash();
    $('#sFbT').textContent = 'Із суып қалды! −'+WRONG+' минут';
  }
  $('#sFb').classList.toggle('bad', !ok);
  $('#sFbE').textContent = (ok ? '' : 'Дұрыс жауап: '+d.q.a[0]+'. Айғақты қайта зерттеуге болады. ')+d.q.e;
  $('#sNew').innerHTML = clue ? '<p style="margin:0 0 8px;font-weight:700">📌 Жаңа дәлел!</p>'+noteHTML(clue) : '';
  $('#sNext').textContent = G.over ? 'Уақыт бітті…' : 'Жалғастыру';
  $('#sFb').classList.add('show');
  updHint('#sHint');
  syncClocks();
  $$('#sceneGrid .ev').forEach((b,k) => { if(sceneItems()[k].id === id){ b.classList.remove('done','failed'); b.classList.add(G.scene[id]); } });
  saveCur();
  $('#sNext').focus({preventScroll:true});
  $('#sFb').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});
}
$('#sceneBack').onclick = () => { S = {item:null, answered:false}; show('hub'); };

/* ---------- Дәлелдер ---------- */
function noteHTML(c){ return '<div class="note"><span class="tag">'+esc(c.tag)+'</span>'+esc(c.text)+'</div>'; }
function renderBoard(){
  $('#boardCount').textContent = G.clues.length;
  $('#boardList').innerHTML = G.clues.length
    ? '<div class="board">'+G.clues.map(noteHTML).join('')+'</div>'
    : '<div class="empty">Тақта әзірге бос. Күдіктілерден жауап ал немесе оқиға орнын зертте.</div>';
}
$('#boardBack').onclick = () => show('hub');

/* ---------- Айыптау ---------- */
function renderAccuse(){
  syncClocks();
  const ps = $('#pickSuspect'); ps.innerHTML = '';
  C.suspects.forEach((s,i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-pressed', A.s === i ? 'true' : 'false');
    b.innerHTML = '<span class="pt">'+s.emoji+'</span><b>'+esc(s.name)+'</b><small class="muted">'+esc(s.role)+'</small>';
    b.onclick = () => { A.s = i; renderAccuse(); };
    ps.appendChild(b);
  });
  const pe = $('#pickEv'); pe.innerHTML = '';
  G.clues.forEach(c => {
    const on = A.ev.includes(c.id), full = !on && A.ev.length >= 2;
    const b = document.createElement('button');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if(full) b.setAttribute('aria-disabled','true');
    b.innerHTML = noteHTML(c);
    b.onclick = () => { if(on) A.ev = A.ev.filter(x => x !== c.id); else if(A.ev.length < 2) A.ev.push(c.id); renderAccuse(); };
    pe.appendChild(b);
  });
  $('#evCount').textContent = A.ev.length;
  $('#accuseGo').disabled = !(A.s !== null && A.ev.length === 2);
}
$('#accuseGo').onclick = () => {
  const s = C.suspects[A.s];
  confirmModal(s.name+' — қылмыскер. Бұл соңғы шешім бе?', 'Иә, айыптаймын!', () => {
    const ev = G.clues.filter(c => A.ev.includes(c.id));
    if(A.s !== G.culprit) ending('wrong');
    else if(ev.every(c => c.kind === 'guilt' && c.owner === G.culprit)) ending('win');
    else ending('weak');
  });
};
$('#accuseBack').onclick = () => show('hub');

/* ---------- Атақтар ---------- */
function rankShort(){
  const left = DEADLINE - G.minutes;
  if(left >= 300 && G.wrong <= 2) return RANKS[3];
  if(left >= 180) return RANKS[2];
  if(left >= 60) return RANKS[1];
  return RANKS[0];
}
function rankByAcc(){
  const acc = G.answered ? G.correct / G.answered : 0;
  if(acc >= .9) return RANKS[3];
  if(acc >= .75) return RANKS[2];
  if(acc >= .6) return RANKS[1];
  return RANKS[0];
}

/* ---------- Соңы ---------- */
function ending(kind){
  if(G.ended) return;
  G.ended = true;
  const c = C.suspects[G.culprit], n = P.name, r = rec(B.id, G.mode);
  let head, body, rank = '';
  const used = G.mode === 'full' ? Math.floor(G.minutes/1440)+' күн '+Math.floor(G.minutes%1440/60)+' сағ' : Math.floor(G.minutes/60)+' сағ '+(G.minutes%60)+' мин';
  if(kind === 'win'){
    r.solved++;
    rank = G.mode === 'full' ? rankByAcc() : rankShort();
    if(!r.best || RANKS.indexOf(rank) > RANKS.indexOf(r.best)) r.best = rank;
    head = 'Тергеуші '+n+' «'+C.title+'» ісін ашты!';
    body = '<p>'+esc(clockStr())+'. Тергеуші '+esc(n)+' қылмыскерді әшкереледі. Бұл — '+esc(c.role.toLowerCase())+' '+esc(c.name)+'.</p>'
      + '<p><b>Себебі:</b> '+esc(c.motive)+'</p>'
      + '<p class="quote">«'+esc(c.confession)+'»</p>'
      + '<p>'+esc(fill(C.winTail, n, WRONG))+'</p>';
  } else if(kind === 'weak'){
    head = 'Күдікті табылды, бірақ іс сотта құлады';
    body = '<p>'+esc(n)+' қылмыскерді дұрыс тапты — бұл '+esc(c.name)+' еді. Бірақ ұсынылған дәлелдер оны әшкерелемеді: біреуі бейтарап немесе басқа адамға қатысты.</p>'
      + '<p><b>Себебі:</b> '+esc(c.motive)+'</p>'
      + '<p>Келесі жолы тек қылмыскердің өзін әшкерелейтін айғақтарды таңда: оның мойындауын, оған қарсы журнал жазбасын немесе оқиға орнындағы қолтаңбасын.</p>';
  } else if(kind === 'wrong'){
    const w = C.suspects[A.s];
    head = 'Қате айып! Кінәсіз адам ұсталды';
    body = '<p>'+esc(n)+' '+esc(w.name)+' деген адамды айыптады. Бірақ шын қылмыскер — '+esc(c.name)+' ('+esc(c.role.toLowerCase())+') еді.</p>'
      + '<p><b>Себебі:</b> '+esc(c.motive)+'</p>'
      + '<p class="quote">«'+esc(c.confession)+'»</p>'
      + '<p>Кеңес: алибиі бар адам — кінәсіз. Алибиі жоқ адамнан екі айғақ ізде.</p>';
  } else {
    head = 'Уақыт бітті…';
    body = '<p>'+esc(C.morning)+' Қылмыскер тыныш қашып кетті. Бұл — '+esc(c.name)+' ('+esc(c.role.toLowerCase())+') еді.</p>'
      + '<p><b>Себебі:</b> '+esc(c.motive)+'</p>'
      + '<p>Кеңес: қате жауаптар уақытты жейді. Көмекшінің 50/50 мүмкіндігін аяма!</p>';
  }
  P.cur = null;
  const newAch = learnCaseEnd(kind, rank);
  persist();
  const acc = G.answered ? Math.round(G.correct/G.answered*100) : 0;
  $('#endBox').innerHTML = '<article class="paper"><div class="mast"><b>'+esc(C.paper)+'</b><span>'+esc(C.label)+'. '+(G.mode === 'full' ? 'Үлкен тергеу' : 'Қысқа іс')+'</span></div>'
    + '<h2 class="headline">'+esc(head)+'</h2>'+body
    + '<div class="stats"><div><b>'+G.correct+'</b><span>дұрыс жауап</span></div><div><b>'+G.wrong+'</b><span>қате</span></div><div><b>'+(G.mode === 'full' ? acc+'%' : used)+'</b><span>'+(G.mode === 'full' ? 'дәлдік' : 'жұмсалған уақыт')+'</span></div></div>'
    + (rank ? '<div class="center"><span class="rank">Бұл істегі бағаң: '+esc(rank)+'</span></div>' : '')
    + newAch
    + '</article>'
    + '<div class="row"><button class="btn primary big" id="again">Қайта ойнау (жаңа қылмыскер)</button><button class="btn" id="toFolder">Іс папкасы</button><button class="btn" id="toMap">Мұрағат</button></div>';
  show('end');
  $('#again').onclick = () => startCase(G.mode);
  $('#toFolder').onclick = () => openBlock(B);
  $('#toMap').onclick = () => show('map');
}

/* ---------- Іске қосу ---------- */
function bootApp(){
  const m = location.hash.match(/^#b(\d+)$/);
  if(P.name){
    if(m && catItem(+m[1]) && catItem(+m[1]).file) loadBlock(+m[1], openBlock);
    else show('map');
  } else renderStart();
}
