/* Логикалық электрик — ойын логикасы */
(function(){
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.random()*a.length|0];
const NOTA=LG.NOTATIONS,NKEYS=Object.keys(NOTA);
const TYPE_NAME={build:'Құрастыру',table:'Ақиқат кестесі',fill:'Вентильді тап',read:'Сызбаны оқу',calc:'Есепте',match:'Сәйкестендір'};
const GATES=['AND','OR','NOT','XOR','IMP','EQ','NAND','NOR'];

/* ================= КҮЙ ================= */
const KEY='logic-electric-v1';
const DEF={lv:{},style:'gost',names:true,unlock:false,mute:false,tr:{best:0,n:0},race:{best:0},qz:{best:0,runs:0},drafts:{}};
let S;try{S=Object.assign(JSON.parse(JSON.stringify(DEF)),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=JSON.parse(JSON.stringify(DEF))}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const stars=()=>Object.values(S.lv).reduce((a,b)=>a+b,0);
const RANKS=[[0,'Шәкірт электрик'],[15,'Монтажшы'],[40,'Электрик'],[75,'Бас электрик'],[105,'Инженер'],[120,'Жарықкент батыры']];
const rank=()=>{let r=RANKS[0][1];RANKS.forEach(x=>{if(stars()>=x[0])r=x[1]});return r};

/* ================= ДЫБЫС, ХАБАР ================= */
let AC=null;
function tone(seq){if(S.mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t0=AC.currentTime;seq.forEach(([f,d,st,ty])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t0+st);g.gain.exponentialRampToValueAtTime(.16,t0+st+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+st+d);o.connect(g).connect(AC.destination);o.start(t0+st);o.stop(t0+st+d+.05)})}catch(e){}}
const SND={ok:()=>tone([[660,.1,0],[990,.16,.08]]),bad:()=>tone([[170,.22,0,'square']]),win:()=>tone([[523,.14,0],[659,.14,.11],[784,.14,.22],[1046,.4,.33]]),tick:()=>tone([[1200,.03,0,'triangle']]),zap:()=>tone([[90,.25,0,'sawtooth'],[180,.15,.05,'square']])};
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)}
function sparks(){const c=document.createElement('div');c.className='spark';for(let i=0;i<46;i++){const s=document.createElement('i');const a=Math.random()*Math.PI*2,r=120+Math.random()*260;s.style.left='50%';s.style.top='45%';s.style.setProperty('--dx',Math.cos(a)*r+'px');s.style.setProperty('--dy',Math.sin(a)*r+'px');s.style.background=pick(['#FFB547','#5FE3BF','#FFF1C9','#9C8CFF']);c.appendChild(s)}document.body.appendChild(c);setTimeout(()=>c.remove(),1300)}
function modal(html,cb,wide){$('#mcard').className='card mcard'+(wide?' wide':'');$('#mcard').innerHTML=html;$('#modal').classList.add('on');$$('#mcard [data-m]').forEach(b=>b.onclick=()=>{$('#modal').classList.remove('on');cb&&cb(b.dataset.m)});const f=$('#mcard .btn.primary');f&&setTimeout(()=>f.focus(),50)}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').classList.remove('on')});
const starHTML=n=>'<span class="stars">'+[0,1,2].map(i=>i<n?'★':'<span class="off">★</span>').join('')+'</span>';

/* ================= ҚАЛА ================= */
function city(){
  /* тұрақты кездейсоқ қала */
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const W=600,H=440;let s=`<svg class="city" viewBox="0 0 ${W} ${H}" aria-label="Жарықкент"><defs><filter id="cglow"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
  s+=`<circle class="moon" cx="500" cy="70" r="26"/><circle cx="512" cy="62" r="24" fill="#17404E" opacity=".9"/>`;
  s+=`<path class="pole" d="M40,250 V170 M560,250 V160"/><path class="wire2" d="M40,175 Q300,120 560,165"/>`;
  const wins=[];let x=20;
  while(x<W-30){const w=40+rnd()*46|0,h=90+rnd()*200|0,y=H-40-h;s+=`<rect class="bld" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
    for(let yy=y+12;yy<H-52;yy+=18)for(let xx=x+8;xx<x+w-10;xx+=14)wins.push([xx,yy]);x+=w+6}
  s+=`<rect x="0" y="${H-40}" width="${W}" height="40" fill="#0A222A"/>`;
  const lit=Math.round(wins.length*stars()/(LEVELS.length*3));
  const order=wins.map((w,i)=>[w,(Math.sin(i*12.9898)*43758.5453)%1]).sort((a,b)=>Math.abs(a[1])-Math.abs(b[1])).map(x=>x[0]);
  order.forEach((w,i)=>s+=`<rect class="win${i<lit?' on':''}" x="${w[0]}" y="${w[1]}" width="7" height="9" rx="1"/>`);
  s+=`<text x="${W/2}" y="${H-14}" text-anchor="middle" fill="#9DBDB8" font-family="JetBrains Mono,monospace" font-size="13">ЖАРЫҚКЕНТ · ${Math.round(lit/wins.length*100)}% жарық</text></svg>`;
  return s;
}

/* ================= ТОП, НАВИГАЦИЯ ================= */
function done(d){return LEVELS.filter(l=>l.d===d&&S.lv[l.id]).length}
function unlocked(d){return d===1||S.unlock||done(d-1)>=5}
function header(){
  $('#tRank').innerHTML='🏅 <b>'+rank()+'</b>';$('#tStars').innerHTML='★ <b>'+stars()+'</b>/'+LEVELS.length*3;$('#tLv').innerHTML='<b>'+Object.keys(S.lv).length+'</b>/'+LEVELS.length;
  $('#mMap').textContent=Object.keys(S.lv).length+' / '+LEVELS.length+' тапсырма · 5 аудан';
  $('#mTr').textContent=S.tr.best?'рекорд: '+S.tr.best:'шексіз жаттығу';
  $('#mRace').textContent=S.race.best?'рекорд: '+S.race.best:'60 секунд';
  $('#mQz').textContent=S.qz.runs?'үздік '+S.qz.best+'/12':QUESTIONS.length+' сұрақ';
  $('#mSet').textContent=S.style==='gost'?'ГОСТ белгілері':'ANSI белгілері';
}
let cur='home',timers=[];
function clearTimers(){timers.forEach(t=>{clearInterval(t);clearTimeout(t)});timers=[]}
function go(id,arg){
  clearTimers();if(id!=='play')$('#pBody').innerHTML='';cur=id;$$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));window.scrollTo(0,0);
  ({home:()=>{$('#cityHost').innerHTML=city()},map:renderMap,trainer:startTrainer,race:startRace,lab:startLab,codex:renderCodex,quiz:startQuiz,settings:renderSettings}[id]||(()=>{}))(arg);
  header();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){e.preventDefault();go(b.dataset.go)}});

/* ================= КАРТА ================= */
function renderMap(){
  $('#mapStars').innerHTML='★ <b>'+stars()+'</b>/'+LEVELS.length*3;
  $('#distList').innerHTML=DISTRICTS.map(D=>{
    const ls=LEVELS.filter(l=>l.d===D.id),ok=unlocked(D.id),dn=done(D.id);
    return `<div class="card dist ${ok?'':'locked'}"><div class="dist-h"><span class="ic" style="background:${D.c}22">${D.ic}</span><div><h3>${D.id}. ${D.t}</h3><small>${D.d}</small></div>
      <div class="prog"><i style="width:${dn/ls.length*100}%;background:${D.c}"></i></div><span class="chip"><b>${dn}</b>/${ls.length}</span>${ok?'':'<span class="tag">🔒 '+(D.id-1)+'-ауданнан 5 тапсырма</span>'}</div>
      <div class="lvls">${ls.map(l=>`<button class="lv ${S.lv[l.id]?'done':''}" data-lv="${l.id}" ${ok?'':'disabled'}><span class="n">№${String(l.id).padStart(2,'0')}</span><b>${esc(l.t)}</b><span class="ty">${TYPE_NAME[l.type]}</span>${starHTML(S.lv[l.id]||0)}</button>`).join('')}</div></div>`}).join('');
  $$('#distList [data-lv]').forEach(b=>b.onclick=()=>openLevel(+b.dataset.lv));
}

/* ================= ДЕҢГЕЙ ================= */
let L=null,BD=null,ST={};
const outsOf=l=>l.outs||[{n:'F',f:l.f,label:l.flabel||'Шам'}];
const styleOf=l=>l.style||S.style;
function formulaHTML(l,nota){
  return outsOf(l).map(o=>`<span class="fn">${o.n}</span> = ${LG.render(o.f,nota)}`).join('<br>');
}
function finish(st,extra){
  const prev=S.lv[L.id]||0;if(st>prev)S.lv[L.id]=st;save();header();
  SND.win();sparks();
  const nx=LEVELS.find(x=>x.id===L.id+1),canNext=nx&&unlocked(nx.d);
  const D=DISTRICTS[L.d-1],allD=done(L.d)===8&&prev===0;
  modal(`<h3>${allD?D.ic+' '+D.t+' жарықтанды!':'Жарық берілді!'}</h3><div class="bigst">${[0,1,2].map(i=>i<st?'★':'<span class="off">★</span>').join('')}</div>${extra?'<p>'+extra+'</p>':''}
    ${L.hint?'<p class="note">💡 '+esc(L.hint)+'</p>':''}
    <div class="acts"><button class="btn" data-m="map">Карта</button><button class="btn" data-m="again">Қайта</button>${canNext?'<button class="btn primary" data-m="next">Келесі →</button>':''}</div>`,
    a=>{if(a==='next')openLevel(nx.id);else if(a==='again')openLevel(L.id);else go('map')});
}
function openLevel(id){
  clearTimers();L=LEVELS.find(x=>x.id===id);ST={wrong:0,hint:false,sol:false};
  cur='play';$$('.screen').forEach(s=>s.classList.toggle('on',s.id==='play'));window.scrollTo(0,0);
  $('#pTitle').textContent='№'+L.id+'. '+L.t;$('#pDist').textContent=DISTRICTS[L.d-1].ic+' '+DISTRICTS[L.d-1].t;$('#pType').textContent=TYPE_NAME[L.type];
  $('#pBrief').textContent=' '+L.brief;
  /* формула жолағы */
  const fb=$('#pFormula');fb.hidden=false;
  if(L.type==='match'){fb.hidden=true}
  else if(L.type==='read'){fb.innerHTML='<span class="fx">F = <span style="color:var(--violet)">?</span></span><span class="muted">Сызбаны зертте де, формуланы таңда</span>'}
  else if(L.type==='calc'){fb.innerHTML='<span class="fx">'+Object.entries(L.env).map(([k,v])=>k+' = '+v).join(',&nbsp;&nbsp;')+'</span><span class="muted">Шамның мәнін есепте</span>'}
  else if(L.show==='table'){fb.innerHTML='<span class="fx">F = <span style="color:var(--violet)">кестеде</span></span><span class="muted">Формула берілмеген — оң жақтағы кестеге сай құрастыр</span>'}
  else{
    let nota=L.nota||'math';
    const draw=()=>{fb.innerHTML=`<span class="fx">${formulaHTML(L,nota)}</span><div class="notas" title="Басқа белгілеумен көру">${NKEYS.map(k=>`<button data-n="${k}" class="${k===nota?'on':''}" title="${NOTA[k].name}">${NOTA[k].short}</button>`).join('')}</div>`;
      fb.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{nota=b.dataset.n;draw()})};
    draw();
  }
  ({build:playBuild,table:playTable,fill:playFill,read:playRead,calc:playCalc,match:playMatch})[L.type]();
  header();
}
/* ---------- ақиқат кестесі панелі ---------- */
function ttPanel(l,cur){
  const outs=outsOf(l),vs=l.vars||LG.vars(outs[0].f),rows=LG.rows(vs);
  let okN=0;
  const body=rows.map(env=>{
    const now=BD?BD.evaluate(env):{};let rowOk=true;
    const cells=outs.map(o=>{const t=LG.ev(o.f,env),c=now[o.n];const good=c===t;if(!good)rowOk=false;return `<td class="f">${t}</td><td class="${c==null?'nil':good?'ok':'bad'}">${c==null?'·':c}</td>`}).join('');
    if(rowOk)okN++;
    const isCur=cur&&vs.every(v=>(cur[v]?1:0)===env[v]);
    return `<tr class="${isCur?'cur':''}">${vs.map(v=>`<td>${env[v]}</td>`).join('')}${cells}<td>${rowOk?'✓':'✗'}</td></tr>`}).join('');
  const head=`<tr>${vs.map(v=>`<th>${v}</th>`).join('')}${outs.map(o=>`<th title="керек">${o.n}</th><th title="сенің сызбаң">${o.n}′</th>`).join('')}<th></th></tr>`;
  return {html:`<table class="tt">${head}${body}</table>`,ok:okN,total:rows.length};
}
/* ---------- құрастыру ---------- */
function playBuild(){
  const outs=outsOf(L);
  $('#pBody').innerHTML=`<div class="play"><div class="card boardwrap"><div class="palette" id="pal"></div><div id="bHost"></div>
     <div class="acts" style="margin-top:8px"><button class="btn primary" id="bCheck">⚡ Ток беру (тексеру)</button><button class="btn" id="bHint">💡 Кеңес</button><button class="btn" id="bSol" hidden>Шешімді көру</button><button class="btn ghost" id="bClear">Тазалау</button></div><div class="msg" id="bMsg"></div></div>
    <div class="side"><div class="card"><h4><span>Ақиқат кестесі</span><span id="ttCnt"></span></h4><div id="tt"></div><p class="muted" style="font-size:12.5px;margin:8px 0 0">${outs.map(o=>o.n).join(', ')} — керек мән, ${outs.map(o=>o.n+'′').join(', ')} — сенің сызбаңдағы мән.</p></div>
     <div class="card"><h4>Вентильдер</h4><div class="meter"><span>Қолданылды</span><b id="gUsed">0</b></div><div class="meter"><span>★★ үшін (ең аз)</span><b>${L.best}</b></div><div class="meter"><span>★★★ үшін</span><b>кеңессіз, ≤1 қате</b></div></div>
     <div class="card"><h4>Қалай?</h4><p class="muted" style="margin:0;font-size:13.5px">${esc(L.how||'Вентильді үстіңгі панельден қос. Шығыс нүктесін (оң жақ) басып, кіріс нүктесіне (сол жақ) апар немесе екеуін кезекпен бас. Сымды басса — жойылады. Ауыстырғыштарды басып, шамды тексер.')}</p></div></div></div>`;
  BD=BOARD.create($('#bHost'),{vars:L.vars,labels:L.labels||{},outs:outs.map(o=>({n:o.n,label:o.label})),style:styleOf(L),allowed:L.gates,showNames:S.names,
    onChange:()=>{refresh();S.drafts[L.id]=BD.snapshot();save()}});
  if(S.drafts[L.id])BD.restore(S.drafts[L.id]);
  function pal(){
    const types=Object.keys(L.gates);
    $('#pal').innerHTML=(types.length?types.map(t=>{const r=BD.remaining(t);return `<button class="pl" data-t="${t}" ${r<=0?'disabled':''} title="${BOARD.FULL[t]}">${BOARD.icon(t,styleOf(L),66)}<small>${BOARD.NAMES[t]} · <b>${r===Infinity?'∞':r}</b></small></button>`}).join(''):'<span class="muted">Бұл деңгейде вентиль керек емес</span>')+`<span class="tip">Сызба белгілері: <b>${styleOf(L)==='gost'?'ГОСТ':'ANSI'}</b></span>`;
    $$('#pal [data-t]').forEach(b=>b.onclick=()=>{BD.addGate(b.dataset.t);SND.tick()});
  }
  function refresh(){
    const t=ttPanel(L,BD.inputs);$('#tt').innerHTML=t.html;$('#ttCnt').textContent=t.ok+'/'+t.total;$('#gUsed').textContent=BD.countGates();pal();
  }
  refresh();
  $('#bClear').onclick=()=>{BD.clear();delete S.drafts[L.id];save()};
  $('#bHint').onclick=()=>{ST.hint=true;$('#bMsg').className='msg info';$('#bMsg').textContent='💡 '+L.hint};
  $('#bSol').onclick=()=>{ST.sol=true;showSolution()};
  $('#bCheck').onclick=()=>{
    const vs=L.vars,rows=LG.rows(vs);let i=0;$('#bCheck').disabled=true;
    const saved=Object.assign({},BD.inputs);
    const t=setInterval(()=>{
      if(i<rows.length){BD.setInputs(rows[i]);refresh();SND.tick();i++;return}
      clearInterval(t);BD.setInputs(saved);refresh();$('#bCheck').disabled=false;
      const okAll=rows.every(env=>{const r=BD.evaluate(env);return outsOf(L).every(o=>r[o.n]===LG.ev(o.f,env))});
      if(!okAll){ST.wrong++;SND.zap();$('#bMsg').className='msg err';
        const any=rows.some(env=>Object.values(BD.evaluate(env)).some(v=>v==null));
        $('#bMsg').textContent=any?'Сызба толық емес: кейбір вентильдің кірісі бос немесе шам жалғанбаған.':'Қысқа тұйықталу! Кейбір жолдарда шам дұрыс жанбайды — кестедегі ✗ жолдарын қара.';
        if(ST.wrong>=2)$('#bSol').hidden=false;return}
      const g=BD.countGates();let st=1;if(g<=L.best)st++;if(!ST.hint&&!ST.sol&&ST.wrong<=1)st++;if(ST.sol)st=1;
      delete S.drafts[L.id];
      finish(st,'Вентильдер: <b>'+g+'</b> (ең азы — '+L.best+')'+(g>L.best?'. Аз вентильмен шешсең — тағы бір жұлдыз.':''));
    },Math.max(70,900/rows.length));
    timers.push(t);
  };
}
function showSolution(){
  modal(`<h3>Эталон шешім</h3><p>Бұл — ${L.best} вентильдік шешім. Енді оны өзің құрастыр (бұл деңгейде ең көбі ★).</p><div id="solHost" class="card" style="padding:8px;margin-top:10px"></div><div class="acts"><button class="btn primary" data-m="ok">Түсіндім</button></div>`,null,true);
  const outs=outsOf(L),sols=Array.isArray(L.sol)?L.sol:[L.sol];
  const b=BOARD.create($('#solHost'),{vars:L.vars,labels:L.labels||{},outs:outs.map(o=>({n:o.n,label:o.label})),style:styleOf(L),locked:true,showNames:true});
  b.buildFrom(outs.map((o,i)=>({n:o.n,e:LG.parse(sols[i])})));
}
/* ---------- кесте толтыру ---------- */
function tableEditor(host,expr,nota,onDone,opt){
  opt=opt||{};
  const vs=LG.vars(expr),rows=LG.rows(vs),val=rows.map(()=>null);
  host.innerHTML=`<div class="card tbl-edit"><p class="muted" style="margin-top:0">Ұяшықты бас: бос → 1 → 0. Пернетақта: ұяшықта тұрып 1 немесе 0 бас.</p><table><tr>${vs.map(v=>`<th>${v}</th>`).join('')}<th>F = ${LG.render(expr,nota)}</th></tr>${rows.map((env,i)=>`<tr>${vs.map(v=>`<td>${env[v]}</td>`).join('')}<td><button class="cell" data-i="${i}" aria-label="${i+1}-жол">?</button></td></tr>`).join('')}</table>
    <div class="acts" style="margin-top:14px"><button class="btn primary" id="tCheck">Тексеру</button>${opt.hint?'<button class="btn" id="tHint">💡 Кеңес</button>':''}<button class="btn ghost" id="tFill0">Бәрін 0</button></div><div class="msg" id="tMsg"></div></div>`;
  const cells=$$('.tbl-edit .cell');
  const paint=()=>cells.forEach((c,i)=>{c.textContent=val[i]==null?'?':val[i];c.className='cell'+(val[i]==null?'':' v'+val[i])});
  cells.forEach((c,i)=>{c.onclick=()=>{val[i]=val[i]==null?1:val[i]===1?0:1;SND.tick();paint()};
    c.onkeydown=e=>{if(e.key==='1'||e.key==='0'){val[i]=+e.key;paint();(cells[i+1]||c).focus()}}});
  $('#tFill0').onclick=()=>{val.fill(0);paint()};
  if(opt.hint)$('#tHint').onclick=()=>{opt.onHint&&opt.onHint();$('#tMsg').className='msg info';$('#tMsg').textContent='💡 '+opt.hint};
  $('#tCheck').onclick=()=>{
    if(val.some(v=>v==null)){$('#tMsg').className='msg err';$('#tMsg').textContent='Барлық ұяшықты толтыр.';return}
    const bad=rows.map((env,i)=>LG.ev(expr,env)!==val[i]?i:-1).filter(i=>i>=0);
    if(bad.length){bad.forEach(i=>{cells[i].classList.remove('bad');void cells[i].offsetWidth;cells[i].classList.add('bad')});SND.bad();$('#tMsg').className='msg err';$('#tMsg').textContent=bad.length+' жолда қате бар.';onDone(false,bad.length);return}
    cells.forEach(c=>c.classList.add('good'));onDone(true,0);
  };
  return {reveal(){rows.forEach((env,i)=>{val[i]=LG.ev(expr,env)});paint();cells.forEach(c=>c.classList.add('good'))}};
}
function playTable(){
  BD=null;
  tableEditor($('#pBody'),L.f,L.nota||'math',(ok)=>{
    if(!ok){ST.wrong++;return}
    const st=ST.wrong===0&&!ST.hint?3:ST.wrong<=1?2:1;finish(st);
  },{hint:L.hint,onHint:()=>ST.hint=true});
}
/* ---------- вентильді тап ---------- */
function playFill(){
  $('#pBody').innerHTML=`<div class="play"><div class="card boardwrap"><div id="bHost"></div><div class="acts" style="margin-top:8px"><button class="btn primary" id="fCheck">⚡ Тексеру</button><button class="btn" id="fHint">💡 Кеңес</button></div><div class="msg" id="fMsg"></div></div>
    <div class="side"><div class="card"><h4><span>Ақиқат кестесі</span><span id="ttCnt"></span></h4><div id="tt"></div></div><div class="card"><h4>Қалай?</h4><p class="muted" style="margin:0;font-size:13.5px">«?» вентильді басып, оның түрін таңда. Ауыстырғыштарды басып тексеруге болады.</p></div></div></div>`;
  BD=BOARD.create($('#bHost'),{vars:LG.vars(L.f),outs:[{n:'F',label:'Шам'}],style:styleOf(L),showNames:S.names,locked:true,
    onChange:()=>refresh(),
    onPick:(n)=>{
      const two=L.picks.filter(t=>t!=='NOT');
      modal(`<h3>Вентиль түрі</h3><p>Осы орынға қай вентиль тұруы керек?</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px">${two.map(t=>`<button class="btn" data-m="${t}" style="flex-direction:column;padding:8px">${BOARD.icon(t,styleOf(L),80)}<small>${BOARD.NAMES[t]}</small></button>`).join('')}</div>`,t=>{n.pick=t;SND.tick();BD.draw();refresh()});
    }});
  BD.buildFrom([{n:'F',e:LG.parse(L.f)}],{hide:L.hide==='all'?'all':null});
  if(L.hide==='bin')BD.nodes.filter(n=>n.k==='G'&&n.type!=='NOT').forEach(n=>{n.type='?';n.pick=null});
  BD.draw();
  function refresh(){const t=ttPanel(L,BD.inputs);$('#tt').innerHTML=t.html;$('#ttCnt').textContent=t.ok+'/'+t.total}
  refresh();
  $('#fHint').onclick=()=>{ST.hint=true;$('#fMsg').className='msg info';$('#fMsg').textContent='💡 '+L.hint};
  $('#fCheck').onclick=()=>{
    if(BD.picks().some(n=>!n.pick)){$('#fMsg').className='msg err';$('#fMsg').textContent='Барлық «?» вентильге түр таңда.';return}
    const ok=LG.rows(LG.vars(L.f)).every(env=>BD.evaluate(env).F===LG.ev(L.f,env));
    if(!ok){ST.wrong++;SND.zap();$('#fMsg').className='msg err';$('#fMsg').textContent='Шам кестеге сай жанбайды. ✗ жолдарын қарап, вентильдерді ауыстыр.';return}
    finish(ST.wrong===0&&!ST.hint?3:ST.wrong<=1?2:1);
  };
}
/* ---------- сызбаны оқу ---------- */
function playRead(){
  const nota=L.nota||'math',opts=shuf(L.opts);
  $('#pBody').innerHTML=`<div class="play"><div class="card boardwrap"><div id="bHost"></div><p class="muted" style="margin:6px 4px 0;font-size:13px">Ауыстырғыштарды басып, шамның қалай жанатынын бақыла.</p></div>
    <div class="side"><div class="card"><h4>Қай өрнек?</h4><div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}"><b>${'ABCD'[i]}</b><span>F = ${LG.render(o,nota)}</span></button>`).join('')}</div><div class="acts" style="margin-top:10px"><button class="btn sm" id="rHint">💡 Кеңес</button></div><div class="msg" id="rMsg"></div></div></div></div>`;
  BD=BOARD.create($('#bHost'),{vars:LG.vars(L.f),outs:[{n:'F',label:'Шам'}],style:styleOf(L),locked:true,showNames:S.names});
  BD.buildFrom([{n:'F',e:LG.parse(L.f)}]);
  $('#rHint').onclick=()=>{ST.hint=true;$('#rMsg').className='msg info';$('#rMsg').textContent='💡 '+L.hint};
  $$('#pBody .opt').forEach(b=>b.onclick=()=>{
    const o=opts[+b.dataset.i];
    if(LG.same(o,L.f)){b.classList.add('ok');SND.ok();setTimeout(()=>finish(ST.wrong===0&&!ST.hint?3:ST.wrong<=1?2:1),500)}
    else{ST.wrong++;b.classList.add('bad');SND.bad();$('#rMsg').className='msg err';$('#rMsg').textContent='Жоқ. Ауыстырғыштарды басып, осы өрнекпен салыстырып көр.'}
  });
}
/* ---------- есепте ---------- */
function playCalc(){
  $('#pBody').innerHTML=`<div class="play"><div class="card boardwrap"><div id="bHost"></div></div>
    <div class="side"><div class="card"><h4>Шам жана ма?</h4><div class="opts row"><button class="opt" data-v="1">1 · жанады</button><button class="opt" data-v="0">0 · сөнік</button></div><div class="acts" style="margin-top:10px"><button class="btn sm" id="cHint">💡 Кеңес</button></div><div class="msg" id="cMsg"></div></div>
    <div class="card"><h4>Формула</h4><p style="margin:0;font:700 16px var(--mono)">F = ${LG.render(L.f,L.nota||'math')}</p></div></div></div>`;
  BD=BOARD.create($('#bHost'),{vars:LG.vars(L.f),outs:[{n:'F',label:'?'}],style:styleOf(L),locked:true,showNames:S.names});
  BD.o.lockInputs=true;BD.setInputs(L.env);
  BD.buildFrom([{n:'F',e:LG.parse(L.f)}]);
  /* жауапқа дейін сымдар сұр болсын */
  const real=BD.evaluate;BD.evaluate=()=>({F:null});
  BD.svg.classList.add('hideval');BD.draw();
  $('#cHint').onclick=()=>{ST.hint=true;$('#cMsg').className='msg info';$('#cMsg').textContent='💡 '+L.hint};
  const ans=LG.ev(L.f,L.env);
  $$('#pBody .opt').forEach(b=>b.onclick=()=>{
    if(+b.dataset.v===ans){b.classList.add('ok');BD.evaluate=real;BD.svg.classList.remove('hideval');BD.draw();SND.ok();setTimeout(()=>finish(ST.wrong===0&&!ST.hint?3:2),900)}
    else{ST.wrong++;b.classList.add('bad');SND.bad();$('#cMsg').className='msg err';$('#cMsg').textContent='Жоқ. Әр вентильдің шығысын солдан оңға қарай есепте.'}
  });
}
/* ---------- сәйкестендіру ---------- */
function playMatch(){
  let left,right;
  if(L.pairsIcons){left=L.pairsIcons.map(t=>({k:t,h:BOARD.icon(t,'gost',92)}));right=L.pairsIcons.map(t=>({k:t,h:BOARD.icon(t,'ansi',92)}))}
  else{left=L.pairs.map(p=>({k:p[0],h:esc(p[0])}));right=L.pairs.map(p=>({k:p[0],h:'<span style="font-size:30px">'+esc(p[1])+'</span>'}))}
  left=shuf(left);right=shuf(right);
  let sel=null,ok=0;
  $('#pBody').innerHTML=`<div class="card" style="padding:18px;max-width:860px"><div class="match"><div class="col">${left.map((x,i)=>`<button class="mt" data-s="l" data-i="${i}">${x.h}</button>`).join('')}</div><div class="col">${right.map((x,i)=>`<button class="mt big" data-s="r" data-i="${i}">${x.h}</button>`).join('')}</div></div>
    <div class="acts" style="margin-top:12px"><button class="btn sm" id="mHint">💡 Кеңес</button></div><div class="msg" id="mMsg"></div></div>`;
  $('#mHint').onclick=()=>{ST.hint=true;$('#mMsg').className='msg info';$('#mMsg').textContent='💡 '+L.hint};
  $$('#pBody .mt').forEach(b=>b.onclick=()=>{
    if(b.classList.contains('done'))return;
    if(!sel||sel.dataset.s===b.dataset.s){if(sel)sel.classList.remove('sel');sel=b;b.classList.add('sel');SND.tick();return}
    const a=sel.dataset.s==='l'?left[+sel.dataset.i]:right[+sel.dataset.i],c=b.dataset.s==='l'?left[+b.dataset.i]:right[+b.dataset.i];
    if(a.k===c.k){[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.add('done')});ok++;SND.ok();if(ok===left.length)setTimeout(()=>finish(ST.wrong===0&&!ST.hint?3:ST.wrong<=2?2:1),400)}
    else{ST.wrong++;SND.bad();[sel,b].forEach(x=>{x.classList.remove('sel');x.classList.remove('bad');void x.offsetWidth;x.classList.add('bad')})}
    sel=null;
  });
}

/* ================= ТРЕНАЖЕР ================= */
let TR={lvl:1};
function startTrainer(){
  $('#trStreak').textContent=TR.streak||0;$('#trBest').textContent=S.tr.best;
  $('#trLvl').innerHTML=[[1,'Жеңіл'],[2,'Орта'],[3,'Қиын']].map(([k,n])=>`<button data-k="${k}" class="${TR.lvl===k?'on':''}">${n}</button>`).join('');
  $$('#trLvl button').forEach(b=>b.onclick=()=>{TR.lvl=+b.dataset.k;startTrainer()});
  const cfg={1:[['A','B'],2,['and','or','not']],2:[['A','B','C'],2,['and','or','not','imp','eq']],3:[['A','B','C'],3,['and','or','not','imp','eq','xor']]}[TR.lvl];
  const e=LG.random(cfg[0],cfg[1],cfg[2]),src=LG.toSrc(e),nota=pick(NKEYS);
  $('#trBody').innerHTML=`<div class="card formula"><span class="fx">F = ${LG.render(e,nota)}</span><span class="tag violet">${NOTA[nota].name}</span><div class="notas">${NKEYS.map(k=>`<button data-n="${k}">${NOTA[k].short}</button>`).join('')}</div></div><div id="trT"></div>`;
  $$('#trBody .notas button').forEach(b=>b.onclick=()=>{$('#trBody .fx').innerHTML='F = '+LG.render(e,b.dataset.n)});
  let first=true;
  const ed=tableEditor($('#trT'),src,nota,(ok)=>{
    if(ok){if(first){TR.streak=(TR.streak||0)+1;S.tr.n++;if(TR.streak>S.tr.best){S.tr.best=TR.streak;toast('Жаңа рекорд: '+TR.streak)}save()}SND.ok();
      $('#tMsg').className='msg ok';$('#tMsg').innerHTML='Дұрыс! <button class="btn sm primary" id="trNext" style="margin-left:8px">Келесі →</button>';$('#trNext').onclick=startTrainer;$('#trNext').focus()}
    else{if(first){TR.streak=0}first=false;$('#tMsg').innerHTML+=' <button class="btn sm" id="trShow" style="margin-left:8px">Жауапты көрсету</button>';$('#trShow').onclick=()=>{ed.reveal();$('#tMsg').innerHTML='<button class="btn sm primary" id="trNext">Келесі →</button>';$('#trNext').onclick=startTrainer}}
    $('#trStreak').textContent=TR.streak||0;$('#trBest').textContent=S.tr.best;header();
  });
}

/* ================= БЕЛГІЛЕР ЖАРЫСЫ ================= */
const OPS=[['AND','and','Конъюнкция (ЖӘНЕ)'],['OR','or','Дизъюнкция (НЕМЕСЕ)'],['NOT','not','Инверсия (ЕМЕС)'],['XOR','xor','Қатаң НЕМЕСЕ (XOR)'],['IMP','imp','Импликация'],['EQ','eq','Эквиваленция'],['NAND','nand','ЖӘНЕ-ЕМЕС (NAND)'],['NOR','nor','НЕМЕСЕ-ЕМЕС (NOR)']];
function raceQ(){
  const op=pick(OPS),kind=pick(['sym','sym','expr','icon','icon']);let h,tag;
  if(kind==='icon'){const st=pick(['gost','ansi']);h=BOARD.icon(op[0],st,150);tag=st==='gost'?'ГОСТ белгісі':'ANSI белгісі'}
  else if(kind==='expr'){const n=pick(NKEYS);h=LG.render(op[1]==='not'?'!A':'A'+{and:'&',or:'|',xor:'^',imp:'>',eq:'=',nand:'@',nor:'#'}[op[1]]+'B',n);tag=NOTA[n].name}
  else{const n=pick(NKEYS);if(op[1]==='not'){h={math:'¬',kaz:'ЕМЕС',prog:'NOT',tech:'<span class="ov">A</span>',amp:'!'}[n]}else h=NOTA[n][op[1]];tag=NOTA[n].name}
  const others=shuf(OPS.filter(o=>o!==op)).slice(0,3);
  return {op,h,tag,opts:shuf([op].concat(others))};
}
function startRace(){
  $('#rcBest').textContent=S.race.best;
  $('#rcBody').innerHTML=`<div class="card" style="padding:22px;max-width:720px;text-align:center"><div class="big-n">60</div><p class="muted">секунд · дұрыс жауап +1 · қате −3 секунд</p><button class="btn primary" id="rcGo">Бастау</button></div>`;
  $('#rcGo').onclick=()=>{
    let score=0,end=Date.now()+60000;
    const tick=setInterval(()=>{const left=Math.max(0,end-Date.now());const bar=$('#rcBar');if(bar)bar.style.width=left/600+'%';const t=$('#rcT');if(t)t.textContent=Math.ceil(left/1000);
      if(left<=0){clearInterval(tick);if(score>S.race.best){S.race.best=score;save();toast('Жаңа рекорд!')}header();
        $('#rcBody').innerHTML=`<div class="card" style="padding:22px;max-width:720px;text-align:center"><span class="eyebrow">Уақыт бітті</span><div class="big-n" style="margin:10px 0">${score}</div><p class="muted">рекорд: ${S.race.best}</p><button class="btn primary" id="rcAgain">Қайта</button></div>`;$('#rcAgain').onclick=startRace;SND.win()}},100);
    timers.push(tick);
    function q(){
      const Q=raceQ();
      $('#rcBody').innerHTML=`<div class="card" style="padding:18px;max-width:720px"><div style="display:flex;justify-content:space-between"><span class="chip">ұпай <b>${score}</b></span><span class="chip amber"><b id="rcT">${Math.ceil((end-Date.now())/1000)}</b> с</span></div><div class="timerbar"><i id="rcBar" style="width:${(end-Date.now())/600}%"></i></div>
        <div class="race-q"><div><span class="tag violet">${Q.tag}</span><div style="margin-top:12px;display:flex;justify-content:center">${Q.h}</div></div></div><div class="opts">${Q.opts.map((o,i)=>`<button class="opt" data-i="${i}" style="font-family:var(--disp)"><b>${'ABCD'[i]}</b>${o[2]}</button>`).join('')}</div></div>`;
      $$('#rcBody .opt').forEach(b=>b.onclick=()=>{
        if(Q.opts[+b.dataset.i]===Q.op){score++;SND.ok();q()}
        else{end-=3000;SND.bad();b.classList.add('bad');$$('#rcBody .opt').forEach((x,i)=>{if(Q.opts[i]===Q.op)x.classList.add('ok')});setTimeout(q,700)}
      });
    }
    q();
  };
}

/* ================= ЗЕРТХАНА ================= */
let LAB={n:2};
function startLab(){
  $('#labVars').innerHTML=[1,2,3,4].map(n=>`<button data-n="${n}" class="${LAB.n===n?'on':''}">${n} кіріс</button>`).join('');
  $$('#labVars button').forEach(b=>b.onclick=()=>{LAB.n=+b.dataset.n;S.drafts.lab=null;startLab()});
  const vs=['A','B','C','D'].slice(0,LAB.n);
  $('#labBody').innerHTML=`<div class="play"><div class="card boardwrap"><div class="palette" id="lpal"></div><div id="lHost"></div><div class="acts" style="margin-top:8px"><button class="btn ghost" id="lClear">Тазалау</button><button class="btn" id="lStyle">Белгілер: ${S.style==='gost'?'ГОСТ':'ANSI'}</button></div></div>
    <div class="side"><div class="card"><h4>Формула</h4><div id="lF" style="font:700 14px/1.9 var(--mono)"></div></div><div class="card"><h4><span>Ақиқат кестесі</span><span id="lG"></span></h4><div id="lT"></div></div><div class="card"><h4>Кестеден СДНФ</h4><div id="lS" style="font:600 13px/1.6 var(--mono);word-break:break-word"></div></div></div></div>`;
  BD=BOARD.create($('#lHost'),{vars:vs,outs:[{n:'F',label:'Шам'}],style:S.style,allowed:null,showNames:S.names,onChange:()=>{refresh();S.drafts.lab=BD.snapshot();save()}});
  if(S.drafts.lab)BD.restore(S.drafts.lab);
  $('#lpal').innerHTML=GATES.map(t=>`<button class="pl" data-t="${t}" title="${BOARD.FULL[t]}">${BOARD.icon(t,S.style,66)}<small>${BOARD.NAMES[t]}</small></button>`).join('');
  $$('#lpal [data-t]').forEach(b=>b.onclick=()=>{BD.addGate(b.dataset.t);SND.tick()});
  $('#lClear').onclick=()=>{BD.clear();S.drafts.lab=null;save()};
  $('#lStyle').onclick=()=>{S.style=S.style==='gost'?'ansi':'gost';save();startLab()};
  function refresh(){
    const e=BD.ast('F');$('#lG').textContent=BD.countGates()+' вентиль';
    if(!e){$('#lF').innerHTML='<span class="muted">Шамды сызбаға жалға.</span>';$('#lT').innerHTML='';$('#lS').textContent='—';return}
    $('#lF').innerHTML=NKEYS.map(k=>`<div><span class="muted" style="font:500 11px var(--mono)">${NOTA[k].name}</span><br>F = ${LG.render(e,k)}</div>`).join('');
    const rows=LG.rows(vs),tb=rows.map(env=>({env,f:LG.ev(e,env)}));
    $('#lT').innerHTML=`<table class="tt"><tr>${vs.map(v=>`<th>${v}</th>`).join('')}<th>F</th></tr>${tb.map(r=>`<tr>${vs.map(v=>`<td>${r.env[v]}</td>`).join('')}<td class="f">${r.f}</td></tr>`).join('')}</table>`;
    $('#lS').innerHTML=LG.render(LG.sdnf(tb,vs),'math');
  }
  refresh();
}

/* ================= АНЫҚТАМАЛЫҚ ================= */
const CX=[
 {g:'NOT',e:'!A',n:'Инверсия (теріске шығару)',w:'ЕМЕС',life:'Түнгі шам: күн жоқ болса жанады.',t:'Кірісті керісінше айналдырады.'},
 {g:'AND',e:'A&B',n:'Конъюнкция (логикалық көбейту)',w:'ЖӘНЕ',life:'Қақпа екі кілт те бұралса ашылады.',t:'Екі кіріс те 1 болғанда ғана 1.'},
 {g:'OR',e:'A|B',n:'Дизъюнкция (логикалық қосу)',w:'НЕМЕСЕ',life:'Қоңырау кез келген түймеден шалынады.',t:'Кемінде бір кіріс 1 болса — 1.'},
 {g:'XOR',e:'A^B',n:'Қатаң дизъюнкция (XOR)',w:'ҚАТАҢ НЕМЕСЕ',life:'Баспалдақ шамы: екі ауыстырғыш.',t:'Кірістер әртүрлі болса 1.'},
 {g:'IMP',e:'A>B',n:'Импликация (салдар)',w:'ЕГЕР … ОНДА',life:'Егер жаңбыр жауса, онда жол дымқыл.',t:'Тек 1 → 0 жағдайында жалған.'},
 {g:'EQ',e:'A=B',n:'Эквиваленция (тең мәнділік)',w:'СОНДА ЖӘНЕ ТЕК СОНДА',life:'Екі датчик бірдей көрсетсе — норма.',t:'Кірістер бірдей болса 1.'},
 {g:'NAND',e:'A@B',n:'Шеффер штрихы (ЖӘНЕ-ЕМЕС)',w:'ЖӘНЕ-ЕМЕС',life:'Әмбебап вентиль: одан бәрін жасауға болады.',t:'¬(A ∧ B).'},
 {g:'NOR',e:'A#B',n:'Пирс бағыттауышы (НЕМЕСЕ-ЕМЕС)',w:'НЕМЕСЕ-ЕМЕС',life:'Бұл да әмбебап вентиль.',t:'¬(A ∨ B).'}
];
const LAWS=[['Қос терістеу','¬¬A = A'],['Үшіншісі жоқ','A ∨ ¬A = 1'],['Қайшылық','A ∧ ¬A = 0'],['Де Морган (1)','¬(A ∧ B) = ¬A ∨ ¬B'],['Де Морган (2)','¬(A ∨ B) = ¬A ∧ ¬B'],['Импликацияны жою','A → B = ¬A ∨ B'],['Эквиваленцияны жою','A ↔ B = (A ∧ B) ∨ (¬A ∧ ¬B)'],['Идемпотенттік','A ∧ A = A,  A ∨ A = A'],['Жұтылу','A ∨ (A ∧ B) = A,  A ∧ (A ∨ B) = A'],['Дистрибутивтік','A ∧ (B ∨ C) = (A ∧ B) ∨ (A ∧ C)'],['Тұрақтылармен','A ∧ 1 = A,  A ∨ 0 = A,  A ∧ 0 = 0,  A ∨ 1 = 1'],['Коммутативтік','A ∧ B = B ∧ A,  A ∨ B = B ∨ A']];
function renderCodex(){
  $('#cxBody').innerHTML=`<p class="sub">Әр амалдың атауы, бес түрлі жазылуы, ГОСТ және ANSI белгілері, ақиқат кестесі.</p><div class="cx">${CX.map(c=>{
    const t=LG.table(c.e);
    return `<div class="card cc"><span class="tag">${c.w}</span><h3>${c.n}</h3><div class="syms"><figure>${BOARD.icon(c.g,'gost',96)}<figcaption>ГОСТ</figcaption></figure><figure>${BOARD.icon(c.g,'ansi',96)}<figcaption>ANSI</figcaption></figure></div>
      <table class="nt">${NKEYS.map(k=>`<tr><td>${NOTA[k].name}</td><td>${LG.render(c.e,k)}</td></tr>`).join('')}</table>
      <div class="mini-tt">${t.map(r=>`<span>${Object.values(r.env).join('')}→<b>${r.f}</b></span>`).join('')}</div><p class="muted" style="margin:0;font-size:14px">${c.t} ${c.life}</p></div>`}).join('')}</div>
    <h3 style="margin:26px 0 10px">Амалдардың орындалу реті (ҰБТ)</h3><div class="card law"><code>( ) → ¬ → ∧ → ∨ → → → ↔</code><span class="muted">Жақша, инверсия, конъюнкция, дизъюнкция, импликация, эквиваленция</span></div>
    <h3 style="margin:26px 0 10px">Логика алгебрасының заңдары</h3><div class="laws">${LAWS.map(l=>`<div class="card law"><b>${l[0]}</b><code>${l[1]}</code></div>`).join('')}</div>
    <h3 style="margin:26px 0 10px">Ақиқат кестесі</h3><div class="card law"><span>n айнымалы → <b>2ⁿ</b> жол: 1 айнымалы — 2, 2 — 4, 3 — 8, 4 — 16 жол. Жолдар екілік санау ретімен: 00, 01, 10, 11.</span></div>`;
}

/* ================= СЫНАҚ ================= */
let QZ=null;
function startQuiz(){
  QZ={list:shuf(QUESTIONS).slice(0,12).map(q=>({...q,o:shuf(q.a.map((x,i)=>({x,ok:i===0})))})),i:0,sc:0,wrong:[]};drawQ();
}
function drawQ(){
  const Z=QZ,box=$('#qzBody');
  if(Z.i>=Z.list.length){
    S.qz.runs++;S.qz.best=Math.max(S.qz.best,Z.sc);save();header();if(Z.sc>=10){sparks();SND.win()}
    $('#qzProg').textContent='аяқталды';
    box.innerHTML=`<div class="card qcard"><span class="eyebrow">Нәтиже</span><div class="big-n" style="margin:10px 0">${Z.sc} / ${Z.list.length}</div>${Z.wrong.map(w=>`<div class="qe"><b>${esc(w.q)}</b><br>Дұрыс жауап: <b style="color:var(--mint)">${esc(w.a)}</b><br>${esc(w.e)}</div>`).join('')}<div class="acts" style="margin-top:14px"><button class="btn primary" id="qAgain">Қайта</button><button class="btn" data-go="home">Басты бет</button></div></div>`;
    $('#qAgain').onclick=startQuiz;return;
  }
  const q=Z.list[Z.i];$('#qzProg').textContent=(Z.i+1)+' / '+Z.list.length;
  box.innerHTML=`<div class="qprog"><i style="width:${Z.i/Z.list.length*100}%"></i></div><div class="card qcard"><h3 class="qt">${esc(q.q)}</h3><div class="qs">${q.o.map((o,j)=>`<button class="qa" data-j="${j}"><b>${'ABCD'[j]}</b><span>${esc(o.x)}</span></button>`).join('')}</div><div id="qX"></div></div>`;
  let dn=false;
  $$('#qzBody .qa').forEach(b=>b.onclick=()=>{if(dn)return;dn=true;const j=+b.dataset.j,ok=q.o[j].ok;if(ok){Z.sc++;SND.ok()}else{SND.bad();Z.wrong.push({q:q.q,a:q.o.find(o=>o.ok).x,e:q.e})}
    $$('#qzBody .qa').forEach((x,k)=>{if(q.o[k].ok)x.classList.add('ok');else if(k===j)x.classList.add('bad')});
    $('#qX').innerHTML=`${q.e?'<div class="qe">'+esc(q.e)+'</div>':''}<div class="acts" style="margin-top:12px"><button class="btn primary" id="qN">${Z.i+1<Z.list.length?'Келесі →':'Нәтиже'}</button></div>`;$('#qN').onclick=()=>{Z.i++;drawQ()};$('#qN').focus()});
}

/* ================= БАПТАУЛАР ================= */
function renderSettings(){
  const seg=(k,opts)=>`<div class="seg" data-k="${k}">${opts.map(([v,n])=>`<button data-v="${v}" class="${String(S[k])===String(v)?'on':''}">${n}</button>`).join('')}</div>`;
  $('#setBody').innerHTML=`
   <div class="row"><div><b>Сызба белгілері</b><br><small class="muted">Деңгейде арнайы көрсетілмесе қолданылады</small></div>${seg('style',[['gost','ГОСТ (тіктөртбұрыш)'],['ansi','ANSI (пішінді)']])}</div>
   <div style="display:flex;gap:16px;justify-content:center">${['AND','OR','NOT','XOR'].map(t=>`<div style="text-align:center">${BOARD.icon(t,S.style,80)}<small class="muted">${BOARD.NAMES[t]}</small></div>`).join('')}</div>
   <div class="row"><div><b>Вентиль атауларын көрсету</b><br><small class="muted">Сызбада әр вентильдің астында ЖӘНЕ, НЕМЕСЕ…</small></div>${seg('names',[[true,'Иә'],[false,'Жоқ']])}</div>
   <div class="row"><div><b>Дыбыс</b></div>${seg('mute',[[false,'Қосулы'],[true,'Өшірулі']])}</div>
   <div class="row"><div><b>Мұғалім режимі</b><br><small class="muted">Барлық аудандарды бірден ашу</small></div>${seg('unlock',[[false,'Жоқ'],[true,'Бәрі ашық']])}</div>
   <div class="row"><div><b>Прогресті тазалау</b><br><small class="muted">Барлық жұлдыз бен рекордтар өшеді</small></div><button class="btn ghost" id="setReset">Тазалау</button></div>`;
  $$('#setBody .seg').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{let v=b.dataset.v;if(v==='true')v=true;else if(v==='false')v=false;S[g.dataset.k]=v;save();renderSettings();header()}));
  $('#setReset').onclick=()=>modal('<h3>Тазалау?</h3><p>Бұны қайтару мүмкін емес.</p><div class="acts"><button class="btn" data-m="no">Жоқ</button><button class="btn primary" data-m="yes">Тазалау</button></div>',v=>{if(v==='yes'){const keep={style:S.style,names:S.names};S=Object.assign(JSON.parse(JSON.stringify(DEF)),keep);save();header();toast('Прогресс тазаланды')}});
}

/* ================= ІСКЕ ҚОСУ ================= */
$('#cityHost').innerHTML=city();header();
window.__LE={S:()=>S,openLevel,go,BD:()=>BD};
})();
