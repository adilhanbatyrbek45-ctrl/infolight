/* IP-кеден: экрандар мен ойын барысы */
(function(){
'use strict';
const N=NET,D=DATA,A=ART,ic=A.ic,$=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const app=$('#app'),ov=$('#ov'),KEY='ip-keden-v1',wait=ms=>new Promise(r=>setTimeout(r,ms));
let P={day:{},op:{},coin:0,up:{},best:0,miss:{},seen:0,snd:{music:true,sfx:true,voice:true}};
try{P=Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
Object.assign(AU.opt,P.snd);
addEventListener('pointerdown',()=>AU.boot());addEventListener('keydown',()=>AU.boot());
let S=null,run=0;
const stars=()=>Object.values(P.day).reduce((a,b)=>a+b,0),rank=()=>D.RANKS.filter(r=>stars()>=r[0]).pop()[1];
const st3=n=>`<span class="st3" aria-label="${n} жұлдыз">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}">${ic.star}</i>`).join('')}</span>`;
function toast(t){const e=$('#toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',2400)}
const sndBtns=()=>`<div class="snd">${[['music','Музыка'],['sfx','Дыбыс'],['voice','Дауыс']].map(([k,t])=>`<button data-snd="${k}" class="${P.snd[k]?'':'off'}" aria-pressed="${P.snd[k]}" aria-label="${t}" title="${t}">${ic[k]}</button>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(b){const k=b.dataset.snd;P.snd[k]=!P.snd[k];AU.set(k,P.snd[k]);save();$$(`[data-snd="${k}"]`).forEach(x=>{x.classList.toggle('off',!P.snd[k]);x.setAttribute('aria-pressed',P.snd[k])})}
 const g=e.target.closest('[data-go]');if(g){AU.fx('click');go(g.dataset.go)}});

/* ---------- терезе және диалог ---------- */
function modal(html,cls){ov.innerHTML=`<div class="mod ${cls||''}" role="dialog" aria-modal="true">${html}</div>`;ov.className='on';const f=$('button.pri',ov);if(f)f.focus({preventScroll:true});return $('.mod',ov)}
function close(){ov.className='';ov.innerHTML=''}
const WHO={b:['Майор Шлюз',()=>A.boss(),1,''],s:['Спуфер',()=>A.spoof(),.84,'spoof'],r:['Сигнал · радар',()=>A.signal(),1.05,'']};
function talk(id){const my=run;return new Promise(res=>{const L=D.L[id];let i=0,tm,full,done;
 const next=()=>{if(my!==run){clearInterval(tm);return}
  if(i>=L.length){clearInterval(tm);AU.stop();close();res();return}
  const [w,t]=L[i],W=WHO[w];done=false;full=t;
  modal(`<div class="tk ${w}"><div class="por">${W[1]()}</div><div class="say"><b>${W[0]}</b><p></p><div class="row"><button class="lnk" id="tkSkip">Өткізу</button><button class="btn pri" id="tkN">${i<L.length-1?'Әрі қарай':'Түсінікті'}</button></div></div></div>`,'tkm');
  const p=$('.say p',ov);p.innerHTML='<span class="hid">'+t+'</span>';const por=$('.por',ov);por.classList.add('talking');let c=0;clearInterval(tm);
  tm=setInterval(()=>{c+=1;p.innerHTML=t.slice(0,c)+'<span class="hid">'+t.slice(c)+'</span>';if(c>=t.length){clearInterval(tm);done=true;setTimeout(()=>por.classList.remove('talking'),500)}},26);
  AU.say(id+'.'+i,W[2],W[3]);
  $('#tkN').onclick=()=>{if(!done){clearInterval(tm);p.textContent=full;done=true;return}AU.fx('click');i++;next()};
  $('#tkSkip').onclick=()=>{i=99;next()}};
 next()})}

/* ---------- бас бет ---------- */
function go(s){run++;S=null;AU.stop();AU.mood(0);close();document.body.className='v-'+s;({home,shop,codex,ops}[s]||home)();scrollTo(0,0)}
const top=(t)=>`<header class="top"><button class="ibtn" data-go="home" aria-label="Бас бет">${ic.back}</button><h1>${t}</h1><span class="cn">${ic.coin}<b>${P.coin}</b></span>${sndBtns()}</header>`;
const open=d=>d===1||P.day[d-1]||P.all;
function home(){const nx=[1,2,3,4,5,6,7].find(d=>!P.day[d])||7,all=!!P.day[7];
 app.innerHTML=`<main class="home"><div class="hs">${A.scene(['#17404E','#C4614A','#FFC46A'])}
  <div class="hb"><div class="ttl"><span class="plate">Желі шекарасы</span><h1>IP-КЕДЕН</h1><p>Құрылғылар кезекте тұр. Паспорттарын тексер, жалғандарын ұста, Спуферді желіге кіргізбе.</p>
   <div class="row"><button class="btn pri big" id="play">${all?'Ауысымды таңда':nx===1?'Қызметке кірісу':nx+'-ауысымды бастау'}</button><button class="btn big gh" id="endl">${ic.inf} Шексіз кезек</button></div></div>
   <div class="cast">${A.dev('fridge','c1')}${A.dev('phone','c2')}${A.dev('kettle','c3')}${A.dev('console','c4')}</div></div>
  <div class="hsnd"><span class="cn">${ic.coin}<b>${P.coin}</b></span>${sndBtns()}</div></div>
  <section class="cal" id="cal"><div class="hd"><h2>Ауысым күнтізбесі</h2><span>${rank()} · ${stars()}/21 жұлдыз</span></div>
  <div class="days">${D.DAYT.slice(1).map((x,i)=>{const d=i+1,o=open(d);return `<button class="dy ${o?'':'lk'} ${d===nx&&!all?'nx':''}" data-day="${d}" ${o?'':'aria-disabled="true"'}><span class="pin"></span><b>${d}</b><strong>${x.t}</strong><small>${x.s}</small>${o?st3(P.day[d]||0):`<i class="lkd">${ic.lock}</i>`}</button>`}).join('')}</div></section>
  <section class="mn"><button data-go="ops">${ic.radar}<span><b>Арнайы операциялар</b><small>Тұрақ, радар, тергеу</small></span></button><button data-go="shop">${ic.coin}<span><b>Жабдық дүкені</b><small>Рентген, Пинг-күшік, шай</small></span></button><button data-go="codex">${ic.book}<span><b>Инспектор кітабы</b><small>Барлық ереже мен формула</small></span></button></section>
  <footer>${P.all?'Барлық ауысым ашық':'<button class="lnk" id="uall">Мұғалімге: барлық ауысымды ашу</button>'}<span>Дауыстар: ISSAI KazakhTTS, CC BY 4.0</span></footer></main>`;
 $('#play').onclick=()=>{AU.fx('click');all?$('#cal').scrollIntoView({behavior:'smooth'}):startDay(nx)};$('#endl').onclick=startEndless;
 $$('[data-day]').forEach(b=>b.onclick=()=>{const d=+b.dataset.day;if(!open(d)){AU.fx('miss');toast('Алдымен '+(d-1)+'-ауысымды аяқта');return}AU.fx('click');startDay(d)});
 const u=$('#uall');if(u)u.onclick=()=>{P.all=1;save();home();toast('Барлық ауысым ашылды')}}
function shop(){app.innerHTML=top('Жабдық дүкені')+`<main class="pg"><p class="ld">Айлықты осында жұмсайсың. Байтты ауысымда және операцияларда табасың.</p><div class="shop">${D.SHOP.map(x=>{const h=P.up[x.id];return `<div class="it ${h?'has':''}"><span class="ii">${ic[x.ic]}</span><b>${x.t}</b><p>${x.d}</p><button class="btn ${h?'gh':'pri'}" data-buy="${x.id}" ${h?'disabled':''}>${h?'Сенде бар':x.p+' байт'}</button></div>`}).join('')}</div></main>`;
 $$('[data-buy]').forEach(b=>b.onclick=()=>{const x=D.SHOP.find(y=>y.id===b.dataset.buy);if(P.coin<x.p){AU.fx('miss');toast('Тағы '+(x.p-P.coin)+' байт керек');return}P.coin-=x.p;P.up[x.id]=1;save();AU.fx('coin');if(x.id==='ping')AU.fx('bark');shop();toast(x.t+' енді сенікі')})}
function ops(){const c=(id,i,t,d)=>`<div class="opc"><span class="ii">${i}</span><h2>${t}</h2><p>${d}</p>${st3(P.op[id]||0)}<div class="row"><button class="btn pri" data-op="${id}">Бастау</button></div></div>`;
 app.innerHTML=top('Арнайы операциялар')+`<main class="pg"><div class="opsg">${c('park',ic.grid,'Тұрақ','256 адрестік алаңды кабинеттерге бөл. Блок дәл сыюы керек.')}${c('radar',ic.radar,'Радар','Спуфердің серверін аймақты екіге бөліп ізде. Ол да сені іздеп жатыр.')}${c('inter',ic.lamp,'Тергеу','10 есеп қатарынан: желі адресі, компьютер саны мен нөмірі.')}</div></main>`;
 $$('[data-op]').forEach(b=>b.onclick=async()=>{AU.fx('click');const id=b.dataset.op,my=++run;let s=0;
  if(id==='inter')s=await interSet(10,my);else s=await (id==='park'?park(P.op.park===3):radar(P.op.radar===3));
  if(my!==run)return;opDone(id,s);const c=s*8;P.coin+=c;save();close();
  modal(`<h2>${s?'Операция орындалды':'Бұл жолы болмады'}</h2>${st3(s)}<p>${s?`+${c} байт`:'Қайтадан байқап көр: енді тәсілін білесің.'}</p><div class="row"><button class="btn pri" data-go="ops">Жарайды</button></div>`,'mid');AU.fx(s?'win':'lose')})}
function opDone(id,s){if(s>(P.op[id]||0))P.op[id]=s;save()}
function codex(){const X={oct:['192.168.0.13','172.16.300.1'],mask:['255.255.192.0','255.0.255.0'],net:['192.168.1.34 /24','192.168.2.34 /24'],srv:['192.168.1.34','192.168.1.255'],zone:['сыртқы: 95.56.12.7','сыртқы: 10.0.4.7'],cls:['130.4.5.6 — B','130.4.5.6 — C'],dup:['бос адрес','журналдағы адрес'],exp:['20:00-ге дейін','кеше біткен'],pro:['Хат жіберу — SMTP','Хат жіберу — FTP']};
 app.innerHTML=top('Инспектор кітабы')+`<main class="pg cdx"><div class="rl">${N.RULES.map(r=>`<article><h2>${r.t}</h2><p>${r.r}</p><div class="ex"><span class="y">${X[r.id][0]}</span><span class="n">${X[r.id][1]}</span></div></article>`).join('')}</div>
 <h2 class="big">ҰБТ-ның үш есебі</h2><div class="three">
 <article><h3>1. Желі адресі</h3><p>IP мен масканы екілік кодта көбейтеміз (ЖӘНЕ).</p><pre>129.130.131.120
255.255.192.0
131 = 10000011
192 = 11000000
ЖӘНЕ  10000000 = 128</pre><b>129.130.128.0</b></article>
 <article><h3>2. Компьютер саны</h3><p>Маскадағы нөлдерді санап, K = 2ⁿ − 2 формуласына қоямыз.</p><pre>255.255.192.0
нөлдер: 6 + 8 = 14
2^14 = 16384
16384 - 2</pre><b>16 382 компьютер</b></article>
 <article><h3>3. Компьютер нөмірі</h3><p>IP мен терістелген масканы көбейтеміз. Немесе IP-ден желі адресін азайтамыз.</p><pre>192.168.1.70 /26
желі: 192.168.1.64
70 - 64</pre><b>№ 6</b></article></div>
 <h2 class="big">Маска және блок</h2><div class="tb"><table><tr><th>Маска</th><th>Соңғы октет</th><th>Блок</th><th>Компьютер</th></tr>${[24,25,26,27,28,29,30].map(p=>`<tr><td>/${p}</td><td>${256-2**(32-p)}</td><td>${2**(32-p)}</td><td>${2**(32-p)-2}</td></tr>`).join('')}</table></div>
 <h2 class="big">Қысқаша</h2><ul><li><b>IPv4</b> — 32 бит (2³² адрес), <b>IPv6</b> — 128 бит (2¹²⁸ адрес).</li><li><b>Статикалық</b> IP өзгермейді, <b>динамикалық</b> IP уақытша беріледі.</li><li><b>Провайдер</b> — интернет қызметін ұсынатын компания. IP-ді сол тағайындайды.</li><li>Өз IP-іңді көру: <b>Іске қосу → cmd → ipconfig</b>.</li><li>IP компьютерге емес, интерфейске беріледі: екі желілік картада екі IP болады.</li></ul></main>`}

/* ---------- ауысым ---------- */
function shell(){const T=S.end?{sky:['#0B2630','#23606E','#FFB547'],w:''}:D.DAYT[S.day];document.body.className='play w-'+(T.w||'no');
 app.innerHTML=`<div class="stage">${A.scene(T.sky)}${T.w?'<div class="rain"></div>':''}
  <div class="hud"><button class="ibtn" id="quit" aria-label="Шығу">${ic.x}</button><div class="shd" id="shd"></div><div class="prg" id="prg"></div><span class="cn" id="cn"></span>${sndBtns()}</div>
  <div class="led"><small>${S.day===1?'Ереже':'Бүгінгі желі'}</small><b id="ledN"></b><span id="ledT"></span></div>
  ${P.up.neon?'<div class="neon">КЕДЕН 24/7</div>':''}
  <div class="que" id="que"></div><div class="act" id="act"></div><div class="bub" id="bub" hidden></div><div class="fl" id="fl"></div>${A.gate()}${P.up.ping?`<button class="dogb" id="dogb" aria-label="Пинг-күшікке иіскету">${A.dog()}<span id="dogn"></span></button>`:''}</div>
 <div class="desk"><div class="spd"><i id="spd"></i></div>
  <div class="dk"><div class="pwrap" id="pw"></div>
  <aside class="side"><div class="tabs" role="tablist"></div><div class="tabc" id="tabc"></div></aside></div>
  <div class="ctl" id="ctl"></div>${P.up.tulip?`<div class="tul">${ic.tulip}</div>`:''}</div>`;
 $('#quit').onclick=()=>{modal(`<h2>Ауысымды тоқтату керек пе?</h2><p>Осы ауысымның нәтижесі сақталмайды.</p><div class="row"><button class="btn gh" data-go="home">Шығу</button><button class="btn pri" id="stay">Жалғастыру</button></div>`,'mid');$('#stay').onclick=close};
 const db=$('#dogb');if(db)db.onclick=sniff;hud();tabs()}
function hud(){if(!S)return;$('#shd').innerHTML=Array.from({length:S.max},(_,i)=>`<i class="${i<S.sh?'on':''}"></i>`).join('');$('#shd').setAttribute('aria-label','Қорғаныс '+S.sh+'/'+S.max);
 $('#prg').innerHTML=S.end?`<b>${S.score}</b> ұпай`:`<b>${Math.min(S.i+1,S.q.length)}</b>/${S.q.length}`;$('#cn').innerHTML=ic.coin+'<b>'+S.coin+'</b>';
 $('#ledN').textContent=S.ctx.net?S.ctx.net[0]+'/'+S.ctx.net[1]:'0–255 · 4 октет';$('#ledT').textContent=N.hm(S.ctx.now);
 $('#que').innerHTML=(S.q.slice(S.i+1,S.i+4)).map((x,i)=>`<span style="--i:${i}">${A.dev(x.k)}</span>`).join('');const dn=$('#dogn');if(dn)dn.textContent=S.dog}
function tabs(){const t=[['rule','Ережелер'],...(S.day>=5?[['jour','Журнал']]:[]),...(P.up.xray&&S.day>1?[['xray','Рентген']]:[])];if(!t.find(x=>x[0]===S.tab))S.tab='rule';
 $('.tabs').innerHTML=t.map(x=>`<button role="tab" aria-selected="${x[0]===S.tab}" data-tab="${x[0]}">${x[1]}</button>`).join('');
 $$('[data-tab]').forEach(b=>b.onclick=()=>{AU.fx(b.dataset.tab==='xray'?'xray':'paper');S.tab=b.dataset.tab;tabs()});const c=$('#tabc');c.className='tabc '+S.tab;
 if(S.tab==='rule')c.innerHTML=N.RULES.filter(r=>r.day<=S.day).reverse().map(r=>`<div class="ru ${r.day===S.day&&!S.end?'new':''}"><b>${r.t}</b><p>${r.r}</p></div>`).join('');
 else if(S.tab==='jour')c.innerHTML=`<p class="jh">Желідегі адрестер</p>`+S.ctx.journal.map(j=>`<div class="jr"><code>${j.ip}</code><span>${j.name}</span></div>`).reverse().join('');
 else{const a=S.a;if(!a||!N.okIp(a.ip)||!a.mask)c.innerHTML='<p class="jh">Рентген ішкі визасы бар, адресі дұрыс жазылған құрылғыға ғана істейді.</p>';
  else{const b=s=>s.split('.').map(N.bin),I=b(a.ip),K=b(a.mask),bt=(x,m)=>x.map((o,i)=>`<span>${[...o].map((q,j)=>`<i class="${m[i][j]==='1'?'n':'h'}">${q}</i>`).join('')}</span>`).join('');const R=I.map((o,i)=>[...o].map((q,j)=>q&K[i][j]).join('')),r=R.map(x=>parseInt(x,2)).join('.');
   c.innerHTML=`<div class="xr"><small>IP</small><div class="bt">${bt(I,K)}</div><small>Маска</small><div class="bt">${bt(K,K)}</div><small>ЖӘНЕ</small><div class="bt re">${bt(R,K)}</div><p><b>${r}</b></p><p class="jh"><i class="n">жасыл</i> — желі бөлігі, <i class="h">сары</i> — компьютер бөлігі</p></div>`}}}
function passport(a){const X=(l,v,c)=>`<div class="f ${c||''}"><small>${l}</small><b>${v}</b></div>`,f=[];
 if(a.visa)f.push(X('Визасы',a.visa==='loc'?'Ішкі':'Сыртқы','vz '+a.visa));if(a.cls)f.push(X('Сыныбы',a.cls));if(a.mask)f.push(X('Маска',a.mask,'mo'));
 if(a.dyn!==undefined)f.push(X('IP түрі',a.dyn?'Динамикалық':'Статикалық'),X('Мерзімі',a.dyn?N.hm(a.till)+'-ге дейін':'шектеусіз'));if(a.purp)f.push(X('Мақсаты',a.purp,'w2'),X('Хаттама',a.proto));
 const nm=a.fake?'Майор Шлюз':D.DEV[a.k].n,kd=a.fake?'Маршрутизатор':D.DEV[a.k].k,m=('P<NET<<'+(a.fake?'GATEWAY':a.k.toUpperCase())+'<<'+a.ip.replace(/\D/g,'')).padEnd(36,'<').slice(0,36);
 $('#pw').innerHTML=`<article class="pass">${A.guill()}<header><span>Желі паспорты</span><em>№ ${String(N.ri(1000,9999))}</em></header><div class="pb"><div class="ph">${a.fake?A.boss():A.dev(a.k)}</div><div class="nm"><strong>${nm}</strong><span>${kd}</span></div><div class="ip"><small>IP-адрес</small><b>${a.ip}</b></div><div class="fs">${f.join('')}</div></div><div class="mrz" aria-hidden="true">${m.replace(/</g,'&lt;')}</div><div class="stp" id="stp"></div></article>`;AU.fx('paper')}
function ctl(m){const c=$('#ctl');if(m==='off'){c.innerHTML='';return}
 if(m==='why'){const rs=N.RULES.filter(r=>r.day<=S.day);c.innerHTML=`<div class="why"><div class="wh"><b>Себебі қандай?</b><button class="lnk" id="wb">Артқа</button></div><div class="wc">${rs.map((r,i)=>`<button data-w="${r.id}"><kbd>${i+1}</kbd>${r.t}</button>`).join('')}</div></div>`;$('#wb').onclick=()=>ctl();$$('[data-w]').forEach(b=>b.onclick=()=>judge(b.dataset.w));c.scrollIntoView({block:'nearest'});return}
 c.innerHTML=`<button class="stamp ok" id="sOk"><i></i><b>КІРУ</b><small>рұқсат</small></button><button class="stamp no" id="sNo"><i></i><b>ТЫЙЫМ</b><small>себебін таңда</small></button>`;
 $('#sOk').onclick=()=>judge(null);$('#sNo').onclick=()=>{AU.fx('click');if(S.day===1)judge('oct');else ctl('why')}}
addEventListener('keydown',e=>{if(!S||!S.live||ov.className==='on')return;const w=$$('[data-w]');if(w.length){const i=+e.key-1;if(w[i])w[i].click();if(e.key==='Escape')ctl()}else if(e.key==='1')$('#sOk').click();else if(e.key==='2')$('#sNo').click()});
function bubble(t){const b=$('#bub');if(!t){b.hidden=true;return}b.textContent=t;b.hidden=false;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
function mood(m){const a=$('#act');a.classList.remove('idle','talk','ok','no');a.classList.add(m)}
function speak(t,k,r){mood('talk');bubble(t);AU.say(k,r,'dev').then(d=>{const a=S&&S.a;setTimeout(()=>{if(S&&S.a===a&&S.live)mood('idle')},Math.max(900,(d||1.4)*1000))})}
function newRun(day,q,ctx,x){run++;const mx=5+(P.up.shield?2:0);S=Object.assign({day,ctx,q,i:-1,sh:mx,max:mx,coin:0,right:0,tot:0,streak:0,log:[],tab:'rule',dog:2,score:0},x||{});return run}
function mkQ(vs){let last='';return vs.map(v=>{let k;do k=N.pick(A.KINDS);while(k===last);last=k;return {v,k}})}
async function startDay(d){const q=mkQ(N.plan(d)),ctx=N.mkCtx(d);
 if(d>1)q.splice(4,0,{inter:1,k:N.pick(A.KINDS)});if(d>4)q.splice(8,0,{inter:1,k:N.pick(A.KINDS)});
 if(d===7){ctx.journal[0].name='Майор Шлюз';q.push({v:'dup',k:'camera',fake:1})}
 const my=newRun(d,q,ctx);S.i=0;AU.mood(d===7?1:0);shell();if(D.DAYT[d].w==='storm')AU.fx('thunder');await talk('d'+d);if(my!==run)return;
 const nw=N.RULES.filter(r=>r.day===d);
 if(nw.length)await new Promise(r=>{modal(`<span class="tape">Бұйрық № ${d}</span><h2>${nw.length>1?'Жаңа ережелер':'Жаңа ереже'}</h2>${S.ctx.net?`<p class="nt">Бүгінгі желі <b>${S.ctx.net[0]}/${S.ctx.net[1]}</b><br>Маска <b>${N.maskS(S.ctx.net[1])}</b></p>`:''}${nw.map(x=>`<div class="ru"><b>${x.t}</b><p>${x.r}</p></div>`).join('')}<div class="row"><button class="btn pri" id="k">Қызметке кірісемін</button></div>`,'paper');AU.fx('slip');$('#k').onclick=()=>{AU.fx('click');close();r()}});
 if(my!==run)return;S.i=-1;next(my)}
async function next(my){if(my!==run)return;S.i++;
 if(S.end&&S.i>=S.q.length){S.ctx=endCtx();S.q=mkQ(endPlan());S.i=0;S.lap++;toast('Желі ауысты: '+S.ctx.net[0]+'/'+S.ctx.net[1]);tabs()}
 if(S.i>=S.q.length)return finish(my);
 const it=S.q[S.i];S.live=false;S.a=null;S.ctx.now+=N.ri(3,8);hud();ctl('off');if(innerWidth<761)scrollTo(0,0);$('#pw').innerHTML='<div class="empty">Келесі!</div>';bubble('');
 const ac=$('#act');ac.className='act in '+(it.k==='drone'||it.k==='vacuum'?'glide':'');ac.innerHTML=it.fake?A.boss():A.dev(it.k);AU.fx('step');await wait(850);if(my!==run)return;ac.classList.remove('in');
 if(it.inter){mood('idle');await interOne(my,it);if(my!==run)return;await leave(my,S.lastOk);return next(my)}
 const a=S.a=N.make(S.ctx,it.v);a.k=it.k;a.fake=it.fake;if(it.fake){a.ip=S.ctx.journal[0].ip;a.cls=N.cls(a.ip)}
 passport(a);if(S.tab!=='rule')tabs();
 S.live=true;ctl();S.t0=Date.now();S.tl=(S.day<4?22:34)*(P.up.tea?1.5:1)*1000;const sp=$('#spd');sp.style.transition='none';sp.style.width='100%';void sp.offsetWidth;sp.style.transition='width '+S.tl+'ms linear';sp.style.width='0%';
 if(it.fake){mood('talk');bubble(D.L.fake[0][1]);AU.say('fake.0',.92,'spoof')}else{const g=N.ri(0,1),v=D.DEV[it.k];speak(v.g[g],it.k+'.g'+g,v.r)}}
function flt(t,c){const f=$('#fl');f.innerHTML=`<b class="${c}">${t}</b>`}
async function judge(why){if(!S||!S.live)return;S.live=false;const my=run,a=S.a,allow=why===null,good=allow?!a.viol:why===a.viol,half=!allow&&a.viol&&why!==a.viol;ctl('off');S.tot++;
 const fast=Math.max(0,1-(Date.now()-S.t0)/S.tl);$('#spd').style.transition='none';
 $('#stp').className='stp on '+(allow?'ok':'no');$('#stp').innerHTML=`<b>${allow?'КІРУ':'ТЫЙЫМ'}</b><small>${N.hm(S.ctx.now)} · IP-КЕДЕН</small>`;AU.fx(allow?'stampOk':'stampNo');if(navigator.vibrate&&P.snd.sfx)navigator.vibrate(30);document.body.classList.add('thud');setTimeout(()=>document.body.classList.remove('thud'),200);
 await wait(420);if(my!==run)return;
 if(good){S.right++;S.streak++;const c=10+Math.round(fast*6)+Math.min(6,S.streak-1);S.coin+=c;S.score+=c;flt('+'+c+(S.streak>2?` · ${S.streak} қатар`:''),'g');AU.fx('coin')}
 else{S.streak=0;S.log.push({a,ctx:{net:S.ctx.net,now:a.now,journal:S.ctx.journal.slice()},why});if(a.viol)P.miss[a.viol]=(P.miss[a.viol]||0)+1;
  if(half){S.coin+=3;S.score+=3}else S.sh-=a.fake?2:1;if(allow){AU.fx('alarm');$('.stage').classList.add('alarm');setTimeout(()=>{const s=$('.stage');s&&s.classList.remove('alarm')},1300)}else AU.fx('bad')}
 S.sh=Math.max(0,S.sh);hud();
 if(!a.viol){S.ctx.used.add(a.ip);if(allow&&S.day>=5){S.ctx.journal.push({ip:a.ip,name:D.DEV[a.k].n});if(S.tab==='jour')tabs()}}
 if(a.fake){const id=allow?'fakeok':'fakeno';$('#act').innerHTML=A.spoof();AU.fx('thunder');bubble('');await wait(500);await talk(id);if(my!==run)return}
 else{const v=D.DEV[a.k];mood(allow?'ok':'no');bubble(allow?v.ok:v.no);AU.say(a.k+(allow?'.ok':'.no'),v.r,'dev')}
 if(!good){await wait(500);if(my!==run)return;await slip(a,half,allow);if(my!==run)return}else await wait(a.fake?0:900);
 await leave(my,allow);if(my!==run)return;if(S.sh<=0)return lost(my);next(my)}
function slip(a,half,allow){AU.fx('slip');const right=a.viol?N.RULES.find(r=>r.id===a.viol).t:'Құжат дұрыс еді';
 return new Promise(r=>{modal(`<span class="tape red">Ескерту қағазы</span><h2>${half?'Дұрыс тоқтаттың, бірақ себебі басқа':allow?'Жалған құжат өтіп кетті':'Адал құрылғыны қайтардың'}</h2><p class="rt">${right}</p><p>${N.explain(a,S.ctx)}</p><div class="row"><small>${half?'+3 байт, қорғаныс сақталды':'Қорғаныс −'+(a.fake?2:1)}</small><button class="btn pri" id="k">Есте сақтадым</button></div>`,'paper slip');$('#k').onclick=()=>{AU.fx('click');close();r()}})}
async function leave(my,allow){const ac=$('#act'),st=$('.stage');if(allow){st.classList.add('open');AU.fx('gate')}ac.classList.add(allow?'out':'back');AU.fx('step');await wait(850);if(my!==run)return;bubble('');st.classList.remove('open');$('#fl').innerHTML=''}
function sniff(){if(!S||!S.live)return;if(S.dog<1){toast('Пинг шаршады. Келесі ауысымда көмектеседі');return}S.dog--;AU.fx('bark');hud();const b=$('#dogb');b.classList.add('sn');setTimeout(()=>b.classList.remove('sn'),900);setTimeout(()=>toast(S&&S.a&&S.a.viol?'Пинг ырылдап тұр: бір жері дұрыс емес!':'Пинг құйрығын бұлғап тұр: таза'),500)}
async function lost(my){AU.fx('lose');await talk('lose');if(my!==run)return;S.end?endOver():report(true)}
async function finish(my){const op=D.DAYT[S.day].op;S.live=false;ctl('off');$('#pw').innerHTML='<div class="empty">Кезек бітті</div>';
 if(op){const hard=/2$/.test(op),id=op.replace('2','');let s=0;do{s=await (id==='park'?park(hard):radar(hard));if(my!==run)return;if(!s){const again=await ask('Спуфер озып кетті','Кеңес: әр жолы қалған аймақтың дәл жартысын тексер.','Қайта іздеу','Өткізіп жіберу');if(my!==run)return;if(!again)break}}while(!s);S.op=s;S.coin+=s*10;opDone(id,s)}
 await talk(S.day===7&&S.op?'end':'win');if(my!==run)return;report(false)}
const ask=(h,p,y,n)=>new Promise(r=>{modal(`<h2>${h}</h2><p>${p}</p><div class="row"><button class="btn gh" id="n">${n}</button><button class="btn pri" id="y">${y}</button></div>`,'mid');$('#y').onclick=()=>{close();r(true)};$('#n').onclick=()=>{close();r(false)}});
const logHtml=()=>S.log.length?`<details ${S.log.length<4?'open':''}><summary>Қателер талдауы (${S.log.length})</summary>${S.log.map(l=>l.txt?`<div class="lg"><b>Тергеу</b><p>${l.txt}</p></div>`:`<div class="lg"><b>${l.a.viol?N.RULES.find(r=>r.id===l.a.viol).t:'Құжат дұрыс еді'}</b><p>${N.explain(l.a,l.ctx)}</p></div>`).join('')}</details>`:'<p class="cl">Бірде-бір қате жоқ!</p>';
function report(fail){const acc=S.tot?S.right/S.tot:0,s=fail?0:acc>=.9?3:acc>=.7?2:1,d=S.day,c=fail?Math.round(S.coin/2):S.coin;P.coin+=c;if(s>(P.day[d]||0))P.day[d]=s;save();
 modal(`<span class="tape">${d}-ауысым есебі</span><h2>${fail?'Желі құлады':d===7?'Шекара қорғалды!':'Ауысым аяқталды'}</h2>${st3(s)}<div class="kp"><div><b>${Math.round(acc*100)}%</b><small>дәлдік</small></div><div><b>${S.right}/${S.tot}</b><small>дұрыс шешім</small></div><div><b>+${c}</b><small>байт айлық</small></div></div>${logHtml()}<div class="row"><button class="btn gh" data-go="home">Күнтізбе</button><button class="btn ${fail||d===7?'pri':'gh'}" id="ag">Қайталау</button>${!fail&&d<7?'<button class="btn pri" id="nx">Келесі ауысым</button>':''}</div>`,'paper rep');
 if(!fail)AU.fx('win');$('#ag').onclick=()=>{close();startDay(d)};const n=$('#nx');if(n)n.onclick=()=>{close();startDay(d+1)}}
/* ---------- шексіз кезек ---------- */
function endCtx(){const c=N.mkCtx(7,N.pick([['192.168.'+N.ri(0,99)+'.0',24],['10.'+N.ri(1,99)+'.'+N.ri(1,99)+'.0',24],['192.168.'+N.ri(1,99)+'.'+N.pick([64,128]),26],['192.168.'+N.ri(1,99)+'.128',25],['172.'+N.ri(16,31)+'.32.0',20]]));c.now=N.ri(480,1200);return c}
const endPlan=()=>N.shuf([...N.shuf(N.RULES.map(r=>r.id)).slice(0,5),null,null,null]);
function startEndless(){const my=newRun(7,mkQ(endPlan()),endCtx(),{end:1,lap:1});S.sh=S.max=3;AU.mood(1);shell();next(my)}
function endOver(){const rec=S.score>P.best;if(rec)P.best=S.score;const c=Math.round(S.coin/2);P.coin+=c;save();modal(`<span class="tape">Шексіз кезек</span><h2>${rec?'Жаңа рекорд!':'Кезек тоқтады'}</h2><div class="kp"><div><b>${S.score}</b><small>ұпай</small></div><div><b>${P.best}</b><small>рекорд</small></div><div><b>+${c}</b><small>байт</small></div></div>${logHtml()}<div class="row"><button class="btn gh" data-go="home">Бас бет</button><button class="btn pri" id="ag">Тағы бір рет</button></div>`,'paper rep');if(rec)AU.fx('win');$('#ag').onclick=()=>{close();startEndless()}}

/* ---------- тергеу ---------- */
function question(q,k,head){return new Promise(res=>{const num=q.k!=='th',b8=[128,64,32,16,8,4,2,1],on=Array(8).fill(0);let val='';
 const m=modal(`<div class="ih"><div class="sus">${A.dev(k)}</div><div><span class="tape">${head}</span><h2>${q.q}</h2></div></div>
 ${num?`<div class="giv">${q.ip?`<div><small>IP-адрес</small><b>${q.ip}</b></div>`:''}<div><small>Маска</small><b>${q.mask}</b></div></div>
 <div class="calc"><small>Екілік көмекші: шамды бас та, қосындысын көр</small><div class="lms">${b8.map((w,i)=>`<button data-b="${i}" aria-pressed="false"><i></i>${w}</button>`).join('')}<output>0</output></div></div>
 <div class="ans"><span>${q.show}</span><output id="av">&nbsp;</output></div><div class="kpd">${[1,2,3,4,5,6,7,8,9,'⌫',0].map(x=>`<button data-k="${x}" ${x==='⌫'?'aria-label="Өшіру"':''}>${x}</button>`).join('')}<button class="ent" data-k="ok">Жауап</button></div>`
 :`<div class="opts">${q.opts.map(o=>`<button data-o="${o}">${o}</button>`).join('')}</div>`}`,'inter');
 const fin=(ok,your)=>{removeEventListener('keydown',kd);AU.fx(ok?'coin':'bad');const e=document.createElement('div');e.className='sol '+(ok?'y':'n');e.innerHTML=`<b>${ok?'Дұрыс!':'Дұрыс жауабы: '+q.ans}</b><ol>${q.ex.map(x=>`<li>${x}</li>`).join('')}</ol><button class="btn pri" id="k">Әрі қарай</button>`;$$('.kpd,.calc,.ans',m).forEach(x=>x.remove());$$('[data-o]',m).forEach(b=>{b.disabled=true;if(b.dataset.o===q.ans)b.className='y';else if(b.dataset.o===your)b.className='n'});m.append(e);$('#k').focus({preventScroll:true});e.scrollIntoView({block:'end'});$('#k').onclick=()=>{AU.fx('click');close();res(ok)}};
 const key=x=>{if(x==='ok'){if(val==='')return;fin(+val===q.ans,val);return}AU.fx('click');if(x==='⌫')val=val.slice(0,-1);else if(val.length<6)val+=x;$('#av').textContent=val||'\u00a0'};
 const kd=e=>{if(!num||ov.className!=='on'||!$('.kpd',m)){if(!document.contains(m))removeEventListener('keydown',kd);return}if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace')key('⌫');else if(e.key==='Enter'){e.preventDefault();key('ok')}};addEventListener('keydown',kd);
 $$('[data-k]',m).forEach(b=>b.onclick=()=>key(b.dataset.k));$$('[data-b]',m).forEach(b=>b.onclick=()=>{const i=+b.dataset.b;on[i]^=1;b.classList.toggle('on',!!on[i]);b.setAttribute('aria-pressed',!!on[i]);AU.fx('click');$('.lms output',m).textContent=b8.reduce((s,w,j)=>s+w*on[j],0)});
 $$('[data-o]',m).forEach(b=>b.onclick=()=>fin(b.dataset.o===q.ans,b.dataset.o))})}
async function interOne(my,it){if(!P.seen){P.seen=1;save();await talk('inter');if(my!==run)return}const q=N.interro(S.day),ok=await question(q,it.k,'Тергеу бөлмесі');if(my!==run)return;S.tot++;S.lastOk=ok;if(ok){S.right++;S.coin+=20;flt('+20','g')}else{S.streak=0;S.log.push({txt:q.q+(q.ip?' '+q.ip:'')+(q.mask?' · '+q.mask:'')+' → <b>'+q.ans+'</b>. '+q.ex.join(' · ')})}mood(ok?'ok':'no');hud()}
async function interSet(n,my){let r=0;for(let i=0;i<n;i++){const ok=await question(N.interro(i<3?2:i<6?4:6),N.pick(A.KINDS),`Тергеу ${i+1}/${n} · дұрыс ${r}`);if(my!==run)return 0;if(ok)r++}return r>=9?3:r>=7?2:r>=4?1:0}

/* ---------- 256 адрестік тор ---------- */
const gridHtml=()=>`<div class="grid" id="grid">${Array.from({length:16},(_,r)=>`<span class="gl" style="grid-row:${r+1}">.${r*16}</span>`).join('')}${Array.from({length:256},(_,i)=>`<i data-c="${i}" style="grid-row:${(i>>4)+1};grid-column:${(i&15)+2}"></i>`).join('')}</div>`;
const cellAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.dataset&&t.dataset.c!==undefined?+t.dataset.c:-1};
function gridUi(pf,onTap,lab){const g=$('#grid'),cs=$$('[data-c]',g);const pv=c=>{cs.forEach(x=>x.classList.remove('pv'));if(c<0||!pf())return;const z=2**(32-pf()),s=Math.floor(c/z)*z;for(let i=s;i<s+z;i++)cs[i].classList.add('pv');lab(s,z)};
 g.onpointermove=e=>pv(cellAt(e));g.onpointerleave=()=>pv(-1);g.onclick=e=>{const c=cellAt(e);if(c<0)return;const p=pf();if(!p){toast('Алдымен маска өлшемін таңда');AU.fx('miss');return}const z=2**(32-p);pv(c);onTap(Math.floor(c/z)*z,z,c)};return cs}
async function park(hard){const my=run;await talk('park');if(my!==run)return 0;const NM=N.shuf(['Информатика кабинеті','Кітапхана','Мұғалімдер бөлмесі','Физика кабинеті','Асхана','Бақылау бөлмесі','Спортзал']),need=(hard?[[90,120],[40,60],[18,29],[8,13],[4,6],[2,2]]:[[70,120],[35,60],[16,29],[7,13]]).map(([a,b],i)=>({n:N.ri(a,b),t:NM[i],c:i}));
 const T=N.shuf(need),base='192.168.'+N.ri(1,20);let sel=0,pf=0,err=0;
 return new Promise(res=>{modal(`<div class="oph"><span class="tape">Операция «Тұрақ»</span><button class="lnk" id="hp">Қалай ойнаймын?</button></div><div class="opw"><div class="opl"><div class="tks" id="tks"></div><div class="pfs"><small>Блок өлшемі</small><div id="pfs">${[25,26,27,28,29,30].map(p=>`<button data-p="${p}"><b>/${p}</b><span>${2**(32-p)}</span></button>`).join('')}</div></div><p class="opi" id="opi" aria-live="polite">Кабинетті таңда, өлшемін бас, сосын алаңға қой.</p></div>${gridHtml()}</div>`,'op');
  const inf=(t,c)=>{const e=$('#opi');e.innerHTML=t;e.className='opi '+(c||'')};
  const cs=gridUi(()=>pf,(s,z,c)=>{const own=T.find(t=>t.at!==undefined&&c>=t.at&&c<t.at+t.z);if(own){for(let i=own.at;i<own.at+own.z;i++)cs[i].className='';delete own.at;sel=T.indexOf(own);AU.fx('paper');inf(own.t+' алаңнан алынды.');dr();return}
    const t=T[sel];if(!t||t.at!==undefined)return;const want=N.need(t.n);
    if(pf>want){err++;AU.fx('bad');inf(`/${pf} блогында ${z-2} компьютерге ғана орын бар (${z} − 2). Керегі ${t.n}.`,'n');return}
    if(pf<want){err++;AU.fx('bad');inf(`Ысырап! /${pf} блогында ${z-2} орын, ал керегі ${t.n}. Кішірек блок та жетеді.`,'n');return}
    if(T.some(o=>o.at!==undefined&&s<o.at+o.z&&o.at<s+z)){AU.fx('miss');inf('Бұл жер бос емес. Блокты алу үшін үстінен бас.','n');return}
    t.at=s;t.z=z;for(let i=s;i<s+z;i++)cs[i].className='b b'+t.c+(i===s||i===s+z-1?' ed':'');AU.fx('place');inf(`<b>${base}.${s}/${pf}</b>: түйіндер .${s+1}–.${s+z-2}, кең таратылатын .${s+z-1}`,'y');sel=T.findIndex(o=>o.at===undefined);pf=0;dr();if(sel<0)setTimeout(()=>{if(my!==run)return;AU.fx('win');close();res(err===0?3:err<3?2:1)},1500)},(s,z)=>{if(pf)inf(`${base}.${s}/${pf} · ${z} адрес, ${z-2} компьютер`)});
  function dr(){$('#tks').innerHTML=T.map((t,i)=>`<button data-t="${i}" class="b${t.c} ${i===sel?'on':''} ${t.at!==undefined?'dn':''}"><b>${t.n}</b><span>${t.t}<small>${t.at!==undefined?'.'+t.at+'/'+N.need(t.n):'компьютер'}</small></span></button>`).join('');$$('[data-t]').forEach(b=>b.onclick=()=>{if(T[b.dataset.t].at===undefined){sel=+b.dataset.t;AU.fx('click');dr()}});$$('#pfs button').forEach(b=>b.classList.toggle('on',+b.dataset.p===pf))}
  $$('#pfs button').forEach(b=>b.onclick=()=>{pf=+b.dataset.p;AU.fx('click');dr();inf(`/${pf}: 2^${32-pf} = ${2**(32-pf)} адрес, оның 2-еуі қызметтік.`)});
  $('#hp').onclick=()=>toast('Блокта 2ⁿ адрес бар, компьютерге 2ⁿ − 2. Ең кіші жететінін таңда');dr()})}
async function radar(hard){const my=run;await talk('radar');if(my!==run)return 0;const h=N.ri(1,254),base='203.0.113';let live=new Set(Array.from({length:256},(_,i)=>i)),pf=0,n=0,riv=256,busy=false;
 return new Promise(res=>{modal(`<div class="oph"><span class="tape">Операция «Радар»</span><button class="lnk" id="hp">Қалай ойнаймын?</button></div><div class="opw"><div class="opl"><div class="duel"><div><small>Сенің ізің</small><b id="me">256</b><span>адрес қалды</span></div><div class="ri"><small>Спуфердің ізі</small><b id="rv">256</b><span>адрес қалды</span></div></div><div class="pfs"><small>Тексеретін аймақ</small><div id="pfs">${[25,26,27,28,29,30,31,32].map(p=>`<button data-p="${p}"><b>/${p}</b><span>${2**(32-p)}</span></button>`).join('')}</div></div><p class="opi" id="opi" aria-live="polite">Аймақ өлшемін таңда да, торды бас. Сервер сонда ма, білесің.</p></div><div class="rdw">${gridHtml()}<div class="sweep"></div></div></div>`,'op rad');
  const inf=(t,c)=>{const e=$('#opi');e.innerHTML=t;e.className='opi '+(c||'')};
  const end=async s=>{if(s){AU.fx('win');cs[h].className='hit';inf(`Табылды: <b>${base}.${h}</b>! ${n} сұрақ кетті.`,'y');await wait(1500);if(my!==run)return;await talk('rwin')}else{AU.fx('lose');cs[h].className='hit';await wait(900);if(my!==run)return;await talk('rlose')}if(my!==run)return;close();res(s)};
  const cs=gridUi(()=>pf,async(s,z)=>{if(busy)return;const inz=[...live].filter(i=>i>=s&&i<s+z);if(!inz.length){AU.fx('miss');inf('Бұл аймақ бұрын тексерілген: ол жерде жоқ.','n');return}if(inz.length===live.size&&live.size>1){AU.fx('miss');inf('Сервер осы аймақта екенін білесің. Кішірек блок таңда.','n');return}
    busy=true;n++;const yes=h>=s&&h<s+z;live=new Set(yes?inz:[...live].filter(i=>i<s||i>=s+z));cs.forEach((c,i)=>c.classList.toggle('off',!live.has(i)));AU.fx(yes?'ping':'miss');$('#me').textContent=live.size;
    inf(yes?`<b>Сигнал бар!</b> Сервер ${base}.${s}/${32-Math.log2(z)} ішінде.`:`<b>Бұл жерде жоқ.</b> .${s}–.${s+z-1} аймағы өшірілді.`,yes?'y':'n');
    if(live.size===1)return end(n<=8?3:n===9?2:1);
    if(Math.random()<(hard?.84:.7))riv/=2;await wait(420);if(my!==run)return;$('#rv').textContent=riv;$('.ri').classList.toggle('hot',riv<=8);if(riv<=1)return end(0);busy=false},(s,z)=>{if(!busy)inf(`${base}.${s}/${pf} · .${s}–.${s+z-1}`)});
  $$('#pfs button').forEach(b=>b.onclick=()=>{pf=+b.dataset.p;AU.fx('click');$$('#pfs button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#hp').onclick=()=>toast('Әр жолы қалғанның жартысын тексер: 256 → 128 → 64… 8 қадам жетеді')})}
window.__g={get S(){return S},P};
go('home');
})();
