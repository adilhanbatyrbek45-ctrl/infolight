/* Детектив-Light — оқу жүйесі: прогресс, қателер папкасы, ҰБТ-аралас, статистика, атақтар, куратор коды.
   engine.js-тен кейін жүктеледі және оның глобалдық айнымалыларын (P, BLOCKS, CATALOG, $, esc, ...) қолданады. */
'use strict';

let D = null; /* жаттығу / емтихан күйі */

/* ---------- Күндер ---------- */
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset()*60000) / 864e5);
const dayStr = d => { const x = new Date(d*864e5); return pad(x.getUTCDate())+'.'+pad(x.getUTCMonth()+1); };
const INTERVALS = [1, 3, 7]; /* ертең, 3 күннен кейін, бір аптадан кейін */
function markDay(){ const t = today(); if(!P.days.includes(t)){ P.days.push(t); if(P.days.length > 400) P.days.shift(); } }
function streak(){
  const set = new Set(P.days); let d = today(); if(!set.has(d)) d--;
  let n = 0; while(set.has(d)){ n++; d--; } return n;
}

/* ---------- Атақтар ---------- */
const GRANKS = [
  {xp:0,    name:'Стажер',        icon:'🔰'},
  {xp:60,   name:'Кіші тергеуші', icon:'🔎'},
  {xp:200,  name:'Тергеуші',      icon:'🕵️'},
  {xp:450,  name:'Аға тергеуші',  icon:'🗂️'},
  {xp:800,  name:'Детектив',      icon:'🎩'},
  {xp:1300, name:'Бас детектив',  icon:'⭐'},
  {xp:2000, name:'Бас комиссар',  icon:'👑'}
];
function rankOf(xp){ let r = GRANKS[0]; GRANKS.forEach(g => { if(xp >= g.xp) r = g; }); return r; }
function nextRank(xp){ return GRANKS.find(g => g.xp > xp) || null; }

const ACH = [
  {id:'first',    icon:'🎖️', name:'Алғашқы іс',       d:'Кез келген істі аш'},
  {id:'flawless', icon:'💎', name:'Мінсіз тергеу',     d:'Бірде-бір қатесіз іс аш'},
  {id:'selfmade', icon:'🧠', name:'Өз күшімен',        d:'50/50 көмегінсіз іс аш'},
  {id:'lightning',icon:'⚡', name:'Найзағай',          d:'Қысқа істі таңға дейін 5+ сағат қалдырып аш'},
  {id:'marathon', icon:'📚', name:'Марафоншы',         d:'Үлкен тергеуді аш'},
  {id:'month',    icon:'🗓️', name:'Ай жабылды',        d:'Бір айдың барлық қысқа істерін аш'},
  {id:'half',     icon:'🗂️', name:'Жарты мұрағат',     d:'10 түрлі блокта қысқа істі аш'},
  {id:'all20',    icon:'🏛️', name:'Бүкіл мұрағат',     d:'20 блоктың бәрінде қысқа істі аш'},
  {id:'legend',   icon:'👑', name:'Аңыз',              d:'40 істің бәрін аш'},
  {id:'fixer',    icon:'🔧', name:'Қатемен жұмыс',     d:'Қателер папкасынан 10 сұрақты меңгер'},
  {id:'fixer50',  icon:'🛠️', name:'Қате қалмады',      d:'Қателер папкасынан 50 сұрақты меңгер'},
  {id:'exam80',   icon:'🎓', name:'ҰБТ-ға дайын',      d:'40 сұрақтық ҰБТ-араласта 80%+ жина'},
  {id:'exam100',  icon:'🌟', name:'Мінсіз емтихан',    d:'ҰБТ-араласта 100% жина (кемінде 20 сұрақ)'},
  {id:'streak3',  icon:'🔥', name:'Тұрақтылық',        d:'3 күн қатарынан ойна'},
  {id:'streak7',  icon:'☄️', name:'Темірдей тәртіп',   d:'7 күн қатарынан ойна'},
  {id:'q500',     icon:'🎯', name:'500 дұрыс жауап',   d:'Барлығы 500 сұраққа дұрыс жауап бер'}
];
let NEW_ACH = [];
function unlock(id){
  if(P.ach[id]) return;
  P.ach[id] = Date.now();
  const a = ACH.find(x => x.id === id); NEW_ACH.push(a);
  toast('🏅 Жаңа марапат: '+a.name);
}
function solvedCount(mode){ return CATALOG.filter(c => P.blocks[c.id] && P.blocks[c.id][mode] && P.blocks[c.id][mode].solved).length; }
function checkAch(){
  const sh = solvedCount('short'), fu = solvedCount('full');
  if(sh + fu > 0) unlock('first');
  if(fu > 0) unlock('marathon');
  for(let m=1;m<=5;m++){ const ids = CATALOG.filter(c => c.m === m); if(ids.every(c => P.blocks[c.id] && P.blocks[c.id].short && P.blocks[c.id].short.solved)) unlock('month'); }
  if(sh >= 10) unlock('half');
  if(sh >= 20) unlock('all20');
  if(sh >= 20 && fu >= 20) unlock('legend');
  if(P.st.mastered >= 10) unlock('fixer');
  if(P.st.mastered >= 50) unlock('fixer50');
  const s = streak(); if(s >= 3) unlock('streak3'); if(s >= 7) unlock('streak7');
  if(P.st.correct >= 500) unlock('q500');
}

/* ---------- Жауаптарды тіркеу ---------- */
function addMistake(key){ const old = P.mis[key]; P.mis[key] = {box:0, due:today()+1, n:(old ? old.n : 0)+1}; }
function learnAnswer(key, bid, bank, ok, ctx){
  P.st.answered++;
  if(ok){ P.st.correct++; P.xp++; P.ok[key] = 1; }
  const T = P.topics[bid] = P.topics[bid] || {r:0, w:0, b:{}};
  if(ok) T.r++; else T.w++;
  if(bank >= 0){ T.b[bank] = T.b[bank] || [0,0]; T.b[bank][ok ? 0 : 1]++; }
  if(ctx === 'review'){
    const m = P.mis[key];
    if(ok && m && m.due <= today()){
      m.box++;
      if(m.box >= INTERVALS.length){ delete P.mis[key]; P.st.mastered++; P.xp += 3; }
      else m.due = today() + INTERVALS[m.box];
    }
    if(!ok) addMistake(key);
  } else if(!ok) addMistake(key);
  markDay();
  checkAch();
}
function learnCaseEnd(kind, grade){
  const before = rankOf(P.xp);
  NEW_ACH = [];
  let gain = 0;
  if(kind === 'win'){
    gain = G.mode === 'full' ? 50 : 15; P.xp += gain;
    if(G.wrong === 0) unlock('flawless');
    if(!G.hintUsed) unlock('selfmade');
    if(G.mode === 'short' && DEADLINE - G.minutes >= 300) unlock('lightning');
  }
  checkAch();
  const entry = {t:Date.now(), k:'case', bid:B.id, m:G.mode, res:kind, c:G.correct, w:G.wrong};
  pushLog(entry);
  sendSheet(Object.assign({block:B.id, title:catItem(B.id).title}, entry, {grade:grade || ''}));
  return rewardsHTML(gain, before);
}
function rewardsHTML(gain, before){
  const after = rankOf(P.xp);
  let h = '';
  if(gain) h += '<p class="center" style="margin:10px 0 0;font-weight:700">+'+gain+' XP</p>';
  if(after !== before) h += '<div class="center"><span class="rank">🎉 Жаңа атақ: '+after.icon+' '+esc(after.name)+'</span></div>';
  if(NEW_ACH.length) h += '<div class="achrow">'+NEW_ACH.map(a => '<span class="ach on"><i>'+a.icon+'</i><b>'+esc(a.name)+'</b></span>').join('')+'</div>';
  return h;
}
function pushLog(e){ P.log.push(e); if(P.log.length > 150) P.log = P.log.slice(-150); }
function sendSheet(obj){
  const url = window.SHEET_URL; if(!url) return;
  try{
    fetch(url, {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(Object.assign({name:P.name, group:P.group, xp:P.xp, rank:rankOf(P.xp).name}, obj))});
  }catch(e){}
}

/* ---------- Блоктарды жүктеу ---------- */
function loadMany(ids, cb){
  ids = Array.from(new Set(ids)).filter(id => catItem(id) && catItem(id).file);
  let left = ids.length; if(!left) return cb();
  ids.forEach(id => loadBlock(id, () => { if(--left === 0) cb(); }));
}
function qByKey(key){
  const p = key.split('|'), blk = BLOCKS[+p[0]]; if(!blk) return null;
  try{
    if(p.length === 2){ const [b,k] = p[1].split(':').map(Number); return blk.banks[b].qs[k] || null; }
    if(p[2] === 'sig') return blk[p[1]].suspects[+p[3]].sig.q;
    const it = blk[p[1]].scene.find(x => x.id === p[2]); return it ? it.q : null;
  }catch(e){ return null; }
}
function itemOf(key){
  const q = qByKey(key); if(!q) return null;
  const p = key.split('|'), bid = +p[0];
  const bank = p.length === 2 ? +p[1].split(':')[0] : -1;
  return {key, bid, bank, q};
}
const srcLabel = it => 'ІС № '+pad(it.bid)+(it.bank >= 0 ? ' · '+BLOCKS[it.bid].banks[it.bank].name : ' · оқиға орны');

/* ---------- Мұрағат панелі ---------- */
const misDue = () => Object.values(P.mis).filter(m => m.due <= today()).length;
function accBadge(bid){
  const T = P.topics[bid]; if(!T || T.r + T.w < 5) return '';
  const a = Math.round(T.r/(T.r+T.w)*100);
  return '<span class="badge '+(a >= 80 ? 'ok' : a < 60 ? 'warn' : '')+'">🎯 '+a+'%</span>';
}
function nextStep(){ return CATALOG.find(c => c.file && !(P.blocks[c.id] && P.blocks[c.id].short && P.blocks[c.id].short.solved)); }
function renderDash(){
  const r = rankOf(P.xp), nx = nextRank(P.xp);
  const pct = nx ? Math.round((P.xp - r.xp)/(nx.xp - r.xp)*100) : 100;
  const due = misDue(), total = Object.keys(P.mis).length, st = streak(), ns = nextStep();
  let h = '<div class="dash">'
    + '<button class="rankcard" id="dbProf"><span class="ri">'+r.icon+'</span><span class="rb"><b>'+esc(r.name)+'</b>'
    + '<span class="track"><span class="track-fill" style="width:'+pct+'%"></span></span>'
    + '<small>'+P.xp+' XP'+(nx ? ' · «'+esc(nx.name)+'» атағына дейін '+(nx.xp - P.xp) : ' · ең жоғары атақ')+(st ? ' · 🔥 '+st+' күн' : '')+'</small></span></button>'
    + '<div class="dgrid">'
    + '<button class="dbtn" id="dbMis"><i>📁</i><b>Қателер</b><small>'+(due ? 'Бүгін: '+due : total ? 'Бүгін бос · барлығы '+total : 'Әзірге бос')+'</small>'+(due ? '<em>'+due+'</em>' : '')+'</button>'
    + '<button class="dbtn" id="dbExam"><i>📝</i><b>ҰБТ-аралас</b><small>Сюжетсіз емтихан</small></button>'
    + '<button class="dbtn" id="dbStat"><i>📊</i><b>Профиль</b><small>Тақырыптар, марапаттар</small></button>'
    + '<button class="dbtn" id="dbCode"><i>🧑‍🏫</i><b>Куратор</b><small>Нәтиже коды</small></button>'
    + '</div>';
  if(P.cur){ const c = catItem(P.cur.bid); h += '<button class="nextstep" id="dbResume">⏸ Аяқталмаған іс: <b>ІС № '+pad(c.id)+' · '+esc(c.title)+'</b> — жалғастыру</button>'; }
  else if(ns) h += '<button class="nextstep" id="dbNext">➡️ Жоспар бойынша келесі қадам: <b>ІС № '+pad(ns.id)+' · '+esc(ns.title)+'</b> ('+ns.m+'-ай, '+ns.w+'-апта)</button>';
  h += '</div>';
  $('#mapDash').innerHTML = h;
  $('#dbProf').onclick = $('#dbStat').onclick = () => openProfile();
  $('#dbMis').onclick = () => openMistakes();
  $('#dbExam').onclick = () => examSetup();
  $('#dbCode').onclick = () => codeModal();
  if($('#dbResume')) $('#dbResume').onclick = () => loadBlock(P.cur.bid, blk => { openBlock(blk); resumeCase(); });
  if($('#dbNext')) $('#dbNext').onclick = () => loadBlock(ns.id, openBlock);
}

/* ---------- Жаттығу / емтихан экраны ---------- */
function startDrill(cfg){
  D = Object.assign({i:0, ok:0, bad:0, res:[], answered:false, timer:null, start:Date.now(), end:0}, cfg);
  $('#toast').classList.remove('show');
  $('#drillTitle').textContent = D.title;
  $('#drillChip').textContent = D.chip;
  $('#drillClock').style.display = D.kind === 'exam' ? '' : 'none';
  $('#dFinish').textContent = D.kind === 'exam' ? '🏁 Емтиханды аяқтау' : 'Аяқтау';
  if(D.kind === 'exam'){
    D.end = Date.now() + D.minutes*60000;
    D.timer = setInterval(tickExam, 1000); tickExam();
  }
  show('drill');
  renderDQ();
}
function tickExam(){
  if(!D || D.kind !== 'exam') return;
  const left = Math.max(0, D.end - Date.now()), s = Math.ceil(left/1000);
  $('#dTime').textContent = pad(Math.floor(s/60))+':'+pad(s%60);
  $('#dTimeFill').style.width = (left/(D.minutes*60000)*100)+'%';
  $('#dTimeFill').classList.toggle('low', left < D.minutes*60000/6);
  if(left <= 0) finishDrill();
}
function renderDQ(){
  const it = D.items[D.i]; D.answered = false;
  $('#dProg').textContent = 'Сұрақ '+(D.i+1)+' / '+D.items.length;
  $('#dSrc').textContent = srcLabel(it);
  $('#dQ').innerHTML = esc(it.q.q) + (it.q.x ? '<span class="xtag">қосымша</span>' : '');
  $('#dCode').innerHTML = it.q.c ? '<pre class="code">'+esc(it.q.c)+'</pre>' : '';
  renderOpts('#dOpts', it.q, t => answerD(t));
  $('#dFb').classList.remove('show','bad');
  $('#dTrack').style.width = (D.i/D.items.length*100)+'%';
  window.scrollTo(0,0);
}
function answerD(t){
  if(D.answered) return; D.answered = true;
  const it = D.items[D.i], ok = t === it.q.a[0];
  D.res.push({it, t, ok}); ok ? D.ok++ : D.bad++;
  learnAnswer(it.key, it.bid, it.bank, ok, D.kind === 'review' ? 'review' : 'drill');
  persist();
  if(D.kind === 'exam'){
    $$('#dOpts .opt').forEach(o => { o.disabled = true; if(o.dataset.t === t) o.classList.add('picked'); });
    setTimeout(() => { if(!D || D.kind !== 'exam') return; if(D.i < D.items.length-1){ D.i++; renderDQ(); } else finishDrill(); }, 280);
    return;
  }
  markOpts('#dOpts', it.q.a[0], t);
  $('#dFb').classList.toggle('bad', !ok);
  $('#dFbT').textContent = ok ? pick(RIGHT) : 'Қате';
  let extra = '';
  if(D.kind === 'review'){
    const m = P.mis[it.key];
    extra = ok ? (m ? ' Келесі қайталау: '+dayStr(m.due)+'.' : ' 🏁 Бұл сұрақ меңгерілді!') : ' Сұрақ ертеңге қайта қойылды.';
  }
  $('#dFbE').textContent = (ok ? '' : 'Дұрыс жауап: '+it.q.a[0]+'. ')+(it.q.e || '')+extra;
  $('#dNext').textContent = D.i < D.items.length-1 ? 'Келесі сұрақ' : 'Нәтиже';
  $('#dFb').classList.add('show');
  $('#dNext').focus({preventScroll:true});
  $('#dFb').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'nearest'});
}
$('#dNext').onclick = () => { if(D.i < D.items.length-1){ D.i++; renderDQ(); } else finishDrill(); };
$('#dFinish').onclick = () => confirmModal(D.kind === 'exam' ? 'Емтиханды аяқтайсың ба? Жауап берілмеген сұрақтар қате саналады.' : 'Жаттығуды аяқтайсың ба?', 'Иә, аяқтау', finishDrill);
$('#drillBack').onclick = () => {
  if(D && D.kind === 'exam' && !D.done){ $('#dFinish').click(); return; }
  if(D && D.timer) clearInterval(D.timer);
  show(D && D.back ? D.back : 'map');
};

function finishDrill(){
  if(!D || D.done) return; D.done = true;
  if(D.timer) clearInterval(D.timer);
  const before = rankOf(P.xp); NEW_ACH = [];
  const n = D.items.length, ok = D.ok;
  const usedS = Math.round((Date.now() - D.start)/1000);
  let h = '';
  if(D.kind === 'exam'){
    const pct = Math.round(ok/n*100); let gain = 0;
    if(pct >= 80){ gain = 10; P.xp += gain; }
    if(n >= 40 && pct >= 80) unlock('exam80');
    if(n >= 20 && pct === 100) unlock('exam100');
    checkAch();
    P.exams.push({t:Date.now(), n, c:ok, pct, scope:D.scope}); if(P.exams.length > 50) P.exams = P.exams.slice(-50);
    const entry = {t:Date.now(), k:'exam', n, c:ok, w:n-ok, pct, scope:D.scope};
    pushLog(entry); sendSheet(entry);
    /* блоктар бойынша */
    const by = {};
    D.items.forEach(it => { by[it.bid] = by[it.bid] || [0,0]; by[it.bid][1]++; });
    D.res.forEach(r => { if(r.ok) by[r.it.bid][0]++; });
    const wrong = D.items.map((it,k) => ({it, r:D.res[k]})).filter(x => !x.r || !x.r.ok);
    wrong.filter(x => !x.r).forEach(x => addMistake(x.it.key));
    h = '<article class="paper"><div class="mast"><b>ҰБТ-АРАЛАС · НӘТИЖЕ</b><span>'+esc(D.scopeLabel)+' · '+n+' сұрақ</span></div>'
      + '<h2 class="headline">'+pct+'% · '+ok+' / '+n+'</h2>'
      + '<p>'+(pct >= 80 ? 'Тамаша нәтиже! Осы деңгейді ұста.' : pct >= 60 ? 'Жаман емес. Төмендегі әлсіз блоктарды қайтала.' : 'Әзірге қиын. Әлсіз блоктардың қысқа істерін қайта ойнап, қателер папкасымен жұмыс жаса.')+'</p>'
      + '<div class="stats"><div><b>'+ok+'</b><span>дұрыс</span></div><div><b>'+(n-ok)+'</b><span>қате / жауапсыз</span></div><div><b>'+Math.floor(usedS/60)+':'+pad(usedS%60)+'</b><span>уақыт</span></div></div>'
      + rewardsHTML(gain, before)
      + '<h3 class="h3">Блоктар бойынша</h3><div class="bars">'
      + Object.keys(by).map(Number).sort((a,b) => a-b).map(bid => { const [c,t] = by[bid], a = Math.round(c/t*100);
          return barRow(catItem(bid).icon+' '+pad(bid)+' · '+catItem(bid).title, a, c+'/'+t); }).join('')
      + '</div>'
      + (wrong.length ? '<h3 class="h3">Қателер талдауы ('+wrong.length+')</h3>'+wrong.map(x => reviewCard(x.it, x.r)).join('')+'<p class="muted">Бұл сұрақтардың бәрі қателер папкасына түсті.</p>' : '')
      + '</article>';
  } else {
    checkAch();
    const mast = D.kind === 'review' ? D.res.filter(r => r.ok && !P.mis[r.it.key]).length : 0;
    h = '<article class="paper"><div class="mast"><b>'+esc(D.title.toUpperCase())+'</b><span>'+D.res.length+' сұрақ</span></div>'
      + '<h2 class="headline">'+D.ok+' дұрыс · '+D.bad+' қате</h2>'
      + (D.kind === 'review' ? '<p>'+(mast ? 'Толық меңгерілген сұрақтар: <b>'+mast+'</b>. ' : '')+'Папкада қалды: <b>'+Object.keys(P.mis).length+'</b>, бүгінге: <b>'+misDue()+'</b>.</p>' : '')
      + rewardsHTML(0, before)
      + '</article>';
  }
  persist();
  $('#dresBox').innerHTML = h + '<div class="row">'
    + (D.kind === 'exam' ? '<button class="btn primary big" id="drAgain">Жаңа емтихан</button>' : '')
    + (D.kind === 'review' && misDue() ? '<button class="btn primary big" id="drMore">Тағы қайталау</button>' : '')
    + '<button class="btn" id="drProf">📊 Профиль</button><button class="btn" id="drMap">Мұрағат</button></div>';
  show('dres');
  if($('#drAgain')) $('#drAgain').onclick = examSetup;
  if($('#drMore')) $('#drMore').onclick = () => openMistakes(true);
  $('#drProf').onclick = () => openProfile();
  $('#drMap').onclick = () => show('map');
}
function reviewCard(it, r){
  const first = it.q.c ? it.q.c.split('\n')[0] : '';
  return '<details class="rv"><summary><span>'+esc(it.q.q.length > 90 ? it.q.q.slice(0,88)+'…' : it.q.q)+'</span>'+(first ? ' <code class="rvc">'+esc(first.length > 34 ? first.slice(0,33)+'…' : first)+'</code>' : '')+'<small class="muted rvs">'+esc(srcLabel(it))+'</small></summary>'
    + (it.q.c ? '<pre class="code">'+esc(it.q.c)+'</pre>' : '')
    + '<p>'+(r ? 'Сенің жауабың: <s>'+esc(r.t)+'</s><br>' : 'Жауап берілмеді.<br>')+'Дұрыс жауап: <b>'+esc(it.q.a[0])+'</b></p>'
    + (it.q.e ? '<p class="muted">'+esc(it.q.e)+'</p>' : '')+'</details>';
}
function barRow(label, pct, right){
  return '<div class="brow"><span class="bl">'+esc(label)+'</span><span class="bt"><span class="bf '+(pct >= 80 ? 'g' : pct < 60 ? 'r' : '')+'" style="width:'+pct+'%"></span></span><span class="bv">'+pct+'%'+(right ? ' <small>'+right+'</small>' : '')+'</span></div>';
}

/* ---------- Қателер папкасы ---------- */
function openMistakes(autostart){
  const keys = Object.keys(P.mis);
  loadMany(keys.map(k => +k.split('|')[0]), () => {
    const t = today();
    const items = keys.map(itemOf).filter(Boolean);
    const due = items.filter(it => P.mis[it.key].due <= t);
    if(autostart === true && due.length) return reviewStart(due);
    const boxes = [0,1,2].map(b => items.filter(it => P.mis[it.key].box === b).length);
    const nextDue = items.filter(it => P.mis[it.key].due > t).map(it => P.mis[it.key].due).sort((a,b) => a-b)[0];
    let h = '<h2 class="h2">📁 Қателер папкасы</h2>'
      + '<p class="muted" style="margin-top:0">Қате жауап берген әр сұрақ осында түседі. Оны үш рет қайталайсың: ертең, 3 күннен кейін және бір аптадан кейін. Үшеуіне де дұрыс жауап берсең, сұрақ папкадан шығады.</p>'
      + '<div class="stats boxes"><div><b>'+boxes[0]+'</b><span>1-қадам · ертең</span></div><div><b>'+boxes[1]+'</b><span>2-қадам · 3 күн</span></div><div><b>'+boxes[2]+'</b><span>3-қадам · апта</span></div></div>'
      + '<p class="chip" style="margin-top:14px">Меңгерілген: <b>'+P.st.mastered+'</b></p>';
    if(!items.length) h += '<div class="empty" style="margin-top:14px">Папка бос. Қате жауаптар осында жиналады.</div>';
    else {
      h += '<div class="row" style="justify-content:flex-start">'
        + (due.length ? '<button class="btn primary big" id="mDue">Бүгінгілерді қайталау ('+Math.min(due.length,20)+(due.length > 20 ? ' / '+due.length : '')+')</button>'
                      : '<span class="muted">Бүгінге қайталау жоқ.'+(nextDue ? ' Келесісі: '+dayStr(nextDue)+'.' : '')+'</span>')
        + '<button class="btn" id="mAll">Барлығын қазір жаттықтыру</button></div>'
        + '<p class="muted" style="font-size:14px">«Барлығын қазір» — қосымша жаттығу: мерзімі келмеген сұрақтар қадамға өтпейді, бірақ қате жауап оларды басына қайтарады.</p>'
        + '<h3 class="h3">Блоктар бойынша</h3><div class="bars">'
        + CATALOG.map(c => { const n = items.filter(it => it.bid === c.id).length; return n ? '<div class="brow"><span class="bl">'+c.icon+' '+pad(c.id)+' · '+esc(c.title)+'</span><span class="bv"><b>'+n+'</b></span></div>' : ''; }).join('')
        + '</div>';
    }
    $('#misBox').innerHTML = h;
    show('mis');
    if($('#mDue')) $('#mDue').onclick = () => reviewStart(due);
    if($('#mAll')) $('#mAll').onclick = () => reviewStart(items, true);
  });
}
function reviewStart(list, all){
  const items = shuffle(list).sort((a,b) => P.mis[a.key].due - P.mis[b.key].due).slice(0,20);
  startDrill({kind:'review', title:all ? 'Қателермен жаттығу' : 'Қателерді қайталау', chip:'📁 '+items.length+' сұрақ', items:shuffle(items), back:'mis'});
}
$('#misBack').onclick = () => show('map');

/* ---------- ҰБТ-аралас ---------- */
function playedIds(){ return CATALOG.filter(c => { const r = P.blocks[c.id] || {}; return c.file && (P.topics[c.id] || (r.short && r.short.played) || (r.full && r.full.played)); }).map(c => c.id); }
function examSetup(){
  const played = playedIds();
  let cfg = {n:40, scope: played.length ? 'played' : 'all', month:1};
  const draw = () => {
    openModal('<h2 class="h2">📝 ҰБТ-аралас</h2><p class="muted" style="margin-top:0">Сюжетсіз емтихан. Сұрақтар таңдалған блоктардан кездейсоқ және тең алынады. Жауаптар соңында ашылады, қателер папкаға түседі.</p>'
      + '<h3 class="h3" style="margin-top:8px">Сұрақ саны</h3><div class="seg">'
      + [[20,30],[40,60]].map(([n,m]) => '<button data-n="'+n+'" aria-pressed="'+(cfg.n === n)+'">'+n+' сұрақ <small>'+m+' минут</small></button>').join('')+'</div>'
      + '<h3 class="h3">Қай блоктардан?</h3><div class="seg col">'
      + '<button data-s="played" aria-pressed="'+(cfg.scope === 'played')+'"'+(played.length ? '' : ' disabled')+'>Мен ойнаған блоктар <small>'+played.length+' блок</small></button>'
      + '<button data-s="all" aria-pressed="'+(cfg.scope === 'all')+'">Барлық 20 блок <small>толық ҰБТ шолуы</small></button>'
      + '<button data-s="month" aria-pressed="'+(cfg.scope === 'month')+'">Бір ай <small>'+[1,2,3,4,5].map(m => '<span class="mpick'+(cfg.month === m ? ' on' : '')+'" data-m="'+m+'">'+m+'</span>').join('')+'</small></button>'
      + '</div><div class="row"><button class="btn primary big" id="exGo">Бастау</button><button class="btn" id="rOk">Болдырмау</button></div>');
    $$('#sheet [data-n]').forEach(b => b.onclick = () => { cfg.n = +b.dataset.n; draw(); });
    $$('#sheet [data-s]').forEach(b => b.onclick = e => { cfg.scope = b.dataset.s; const m = e.target.closest('[data-m]'); if(m) cfg.month = +m.dataset.m; draw(); });
    $('#exGo').onclick = () => { closeModal(); examStart(cfg); };
  };
  draw();
}
function examStart(cfg){
  let ids, label;
  if(cfg.scope === 'played'){ ids = playedIds(); label = 'Ойналған блоктар'; }
  else if(cfg.scope === 'month'){ ids = CATALOG.filter(c => c.m === cfg.month && c.file).map(c => c.id); label = cfg.month+'-ай'; }
  else { ids = CATALOG.filter(c => c.file).map(c => c.id); label = 'Барлық блоктар'; }
  toast('Сұрақтар жиналып жатыр…');
  loadMany(ids, () => {
    const lists = shuffle(ids).map(id => shuffle(refsOfBlock(id)));
    const items = [];
    let k = 0;
    while(items.length < cfg.n && lists.some(l => l.length)){ const l = lists[k % lists.length]; if(l.length) items.push(l.pop()); k++; }
    startDrill({kind:'exam', title:'ҰБТ-аралас', chip:'📝 '+label, items:shuffle(items), minutes:cfg.n === 40 ? 60 : 30, scope:cfg.scope === 'month' ? 'm'+cfg.month : cfg.scope, scopeLabel:label, back:'map'});
  });
}
function refsOfBlock(id){
  const out = []; BLOCKS[id].banks.forEach((bank,b) => bank.qs.forEach((q,k) => out.push({key:id+'|'+b+':'+k, bid:id, bank:b, q})));
  return out;
}

/* ---------- Профиль және статистика ---------- */
function openProfile(){
  const ids = Object.keys(P.topics).map(Number);
  loadMany(ids, () => {
    const r = rankOf(P.xp), nx = nextRank(P.xp), st = streak();
    const acc = P.st.answered ? Math.round(P.st.correct/P.st.answered*100) : 0;
    /* әлсіз тақырыптар */
    const topics = [];
    ids.forEach(bid => { const T = P.topics[bid]; Object.keys(T.b).forEach(b => { const [c,w] = T.b[b]; if(c + w >= 4 && BLOCKS[bid] && BLOCKS[bid].banks[b]) topics.push({bid, b:+b, c, w, a:Math.round(c/(c+w)*100), name:BLOCKS[bid].banks[b].name}); }); });
    const weak = topics.filter(t => t.a < 80).sort((x,y) => x.a - y.a).slice(0,3);
    let h = '<div class="profhead"><span class="ri big">'+r.icon+'</span><div><h2 class="h2" style="margin:0">'+esc(P.name)+'</h2>'
      + '<p class="muted" style="margin:0">'+esc(r.name)+(P.group ? ' · '+esc(P.group) : '')+'</p></div></div>'
      + '<div class="track" style="margin:10px 0 4px"><div class="track-fill" style="width:'+(nx ? Math.round((P.xp-r.xp)/(nx.xp-r.xp)*100) : 100)+'%"></div></div>'
      + '<p class="muted" style="margin:0;font-size:14px">'+P.xp+' XP'+(nx ? ' · келесі атақ «'+esc(nx.name)+'»: '+nx.xp+' XP' : '')+'</p>'
      + '<div class="stats" style="grid-template-columns:repeat(4,1fr)"><div><b>'+P.st.answered+'</b><span>жауап</span></div><div><b>'+acc+'%</b><span>дәлдік</span></div><div><b>'+(solvedCount('short')+solvedCount('full'))+'</b><span>ашылған іс</span></div><div><b>'+(st ? '🔥'+st : '0')+'</b><span>күн қатарынан</span></div></div>'
      + '<div class="row" style="justify-content:flex-start"><button class="btn sm" id="pCode">🧑‍🏫 Куратор коды</button><button class="btn sm" id="pRanks">Атақтар тізімі</button></div>';
    h += '<h3 class="h3">⚠️ Не қайталау керек</h3>';
    if(weak.length) h += weak.map((t,k) => '<div class="weak"><div><b>'+esc(t.name)+'</b><small class="muted">ІС № '+pad(t.bid)+' · '+esc(catItem(t.bid).title)+' · '+t.c+' дұрыс, '+t.w+' қате</small></div>'
        + '<span class="wa">'+t.a+'%</span><button class="btn sm primary" data-w="'+k+'">Жаттығу · 10</button></div>').join('');
    else h += '<p class="muted">'+(topics.length ? 'Әлсіз тақырып жоқ, бәрі 80%-дан жоғары. Жарайсың!' : 'Статистика жиналуы үшін бірнеше іс ойна.')+'</p>';
    h += '<h3 class="h3">📈 Блоктар мен тақырыптар</h3>';
    const rows = CATALOG.filter(c => P.topics[c.id]).map(c => {
      const T = P.topics[c.id], a = Math.round(T.r/(T.r+T.w)*100), blk = BLOCKS[c.id];
      const tot = blk ? bankTotal(blk) : 0, cov = blk ? Object.keys(P.ok).filter(k => k.startsWith(c.id+'|') && k.split('|').length === 2).length : 0;
      return '<details class="blk"><summary>'+barRow(c.icon+' '+pad(c.id)+' · '+c.title, a, (T.r+T.w)+' жауап')+'</summary>'
        + (blk ? '<p class="muted" style="font-size:14px;margin:6px 0">Банктегі сұрақтардан меңгерілгені: <b>'+cov+' / '+tot+'</b></p><div class="bars">'
          + blk.banks.map((bk,b) => { const x = T.b[b]; return x ? barRow(bk.name, Math.round(x[0]/(x[0]+x[1])*100), x[0]+'/'+(x[0]+x[1])) : '<div class="brow"><span class="bl">'+esc(bk.name)+'</span><span class="bv muted">әлі жоқ</span></div>'; }).join('')+'</div>' : '')
        + '</details>';
    });
    h += rows.length ? rows.join('') : '<p class="muted">Әзірге дерек жоқ.</p>';
    h += '<h3 class="h3">🏅 Марапаттар ('+Object.keys(P.ach).length+' / '+ACH.length+')</h3><div class="achgrid">'
      + ACH.map(a => '<span class="ach'+(P.ach[a.id] ? ' on' : '')+'" title="'+esc(a.d)+'"><i>'+a.icon+'</i><b>'+esc(a.name)+'</b><small>'+esc(a.d)+'</small></span>').join('')+'</div>';
    if(P.exams.length) h += '<h3 class="h3">📝 Соңғы емтихандар</h3><div class="bars">'
      + P.exams.slice(-6).reverse().map(e => barRow(new Date(e.t).toLocaleDateString('kk-KZ')+' · '+e.n+' сұрақ', e.pct, e.c+'/'+e.n)).join('')+'</div>';
    $('#profBox').innerHTML = h;
    show('prof');
    $$('#profBox [data-w]').forEach(b => b.onclick = () => {
      const t = weak[+b.dataset.w];
      const items = shuffle(refsOfBlock(t.bid).filter(it => it.bank === t.b)).slice(0,10);
      startDrill({kind:'topic', title:'Жаттығу: '+t.name, chip:'🎯 '+items.length+' сұрақ', items, back:'prof'});
    });
    $('#pCode').onclick = () => codeModal();
    $('#pRanks').onclick = () => openModal('<h2 class="h2">Атақтар</h2><p class="muted">Әр дұрыс жауап — 1 XP. Қысқа іс — +15, үлкен тергеу — +50, меңгерілген қате — +3, ҰБТ-араласта 80%+ — +10.</p><div class="bars">'
      + GRANKS.map(g => '<div class="brow"><span class="bl">'+g.icon+' '+esc(g.name)+(g === r ? ' ← сен' : '')+'</span><span class="bv">'+g.xp+' XP</span></div>').join('')+'</div><div class="row"><button class="btn primary" id="rOk">Жабу</button></div>');
  });
}
$('#profBack').onclick = () => show('map');

/* ---------- Куратор коды ---------- */
function b64u(s){ return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function summary(){
  const b = CATALOG.filter(c => P.blocks[c.id] || P.topics[c.id]).map(c => {
    const r = P.blocks[c.id] || {}, T = P.topics[c.id] || {r:0, w:0};
    return [c.id, r.short && r.short.solved ? 1 : 0, r.full && r.full.solved ? 1 : 0, T.r + T.w ? Math.round(T.r/(T.r+T.w)*100) : -1, T.r + T.w];
  });
  const best = P.exams.reduce((m,e) => (!m || e.pct > m.pct || (e.pct === m.pct && e.n > m.n)) ? e : m, null);
  const last = P.exams.length ? P.exams[P.exams.length-1] : null;
  return {v:1, n:P.name, g:P.group || '', t:Date.now(), xp:P.xp, a:P.st.answered ? Math.round(P.st.correct/P.st.answered*100) : 0, q:P.st.answered,
    b, e:best ? [best.pct, best.n] : null, le:last ? [last.pct, last.n, last.t] : null, m:Object.keys(P.mis).length, ms:P.st.mastered, h:Object.keys(P.ach).length, s:streak(),
    d:P.days.length ? P.days[P.days.length-1] : 0};
}
function codeModal(){
  const code = 'DL1.'+b64u(JSON.stringify(summary()));
  const msg = 'Детектив-Light нәтижем ('+P.name+'):\n'+code;
  openModal('<h2 class="h2">🧑‍🏫 Куратор коды</h2><p class="muted" style="margin-top:0">Бұл кодта сенің прогресің бар: ашылған істер, блоктар бойынша дәлдік, емтихан нәтижесі, атағың. Оны көшіріп, кураторға жібер. Куратор оны «Куратор беті» арқылы оқиды.</p>'
    + '<textarea class="codebox" id="cCode" readonly>'+esc(code)+'</textarea>'
    + (window.SHEET_URL ? '<p class="muted" style="font-size:14px">Әр іс пен емтиханның нәтижесі куратор кестесіне автоматты түрде де жіберіледі.</p>' : '')
    + '<div class="row"><button class="btn primary" id="cCopy">📋 Көшіру</button><a class="btn" id="cWa" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(msg)+'">WhatsApp</a><button class="btn" id="rOk">Жабу</button></div>');
  $('#cCopy').onclick = () => {
    const ta = $('#cCode'); ta.select();
    (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => toast('Код көшірілді'), () => { try{ document.execCommand('copy'); toast('Код көшірілді'); }catch(e){ toast('Кодты қолмен көшір'); } });
  };
}
