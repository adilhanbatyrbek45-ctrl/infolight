/* 23:47 — қозғалтқыш: телефон экраны, чат, қоңырау, мини-ойындар */
(function(){'use strict';
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)],A=ART,ic=A.ic;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='tun-2347-v1';let P={ch:{},clue:[],end:null,all:0,snd:{music:true,sfx:true,voice:true}};try{P=Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};Object.assign(AU.opt,P.snd);
addEventListener('pointerdown',()=>AU.boot());addEventListener('keydown',()=>AU.boot());
const NAME={aiym:'Айым',dana:'Дана',eras:'Ерасыл',sanj:'Санжар',tomi:'Томирис',mom:'Анам',fmom:'Белгісіз нөмір',tun:'Түн',kal:'Қалқан',bank:'Белгісіз нөмір'};
let run=0,mist=0,logs={},clock='23:47',batt=31;const AB={abort:1};
const G=p=>{const my=run;return p.then(v=>{if(my!==run)throw AB;return v})};
const wait=ms=>G(new Promise(r=>setTimeout(r,ms)));
const scr=(h,c)=>{const e=$('#scr');e.className=c||'';e.innerHTML=h;e.scrollTop=0;return e};
const sb=()=>{$('#sb').innerHTML=`<b>${clock}</b><span>${sndH()}<i class="bt"><i style="width:${batt}%"></i></i>${batt}%</span>`};
const sndH=()=>[['music','Музыка'],['sfx','Дыбыс'],['voice','Дауыс']].map(([k,t])=>`<button data-snd="${k}" class="${P.snd[k]?'':'off'}" aria-pressed="${P.snd[k]}" aria-label="${t}" title="${t}">${ic[k]}</button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(b){const k=b.dataset.snd;P.snd[k]=!P.snd[k];AU.set(k,P.snd[k]);save();sb()}});
const time=(t,b)=>{clock=t;if(b)batt=b;sb()};
/* жоғарыдан шығатын түсіндірме парағы */
const sheet=(h,c)=>G(new Promise(r=>{const s=$('#sh');s.className='on '+(c||'');s.innerHTML=`<div class="shp">${h}<button class="btn" id="shk">Түсіндім</button></div>`;$('#shk').focus({preventScroll:true});$('#shk').onclick=()=>{AU.fx('tap');s.className='';s.innerHTML='';r()}}));
async function err(w){mist++;AU.fx('bad');$('#ph').classList.add('shk');setTimeout(()=>$('#ph').classList.remove('shk'),350);side();await sheet(`<h3>Қателестің</h3><p>${w}</p>`,'bad')}
let tt;const toast=t=>{let e=$('#tst');if(!e){e=document.createElement('div');e.id='tst';e.setAttribute('role','status');$('#ph').append(e)}e.textContent=t;e.className='on';clearTimeout(tt);tt=setTimeout(()=>e.className='',2300)};
const ok=t=>{AU.fx('ok');if(t)toast(t)};
const glitch=async ms=>{AU.fx('glitch');const f=$('#fxl');f.className='gl';await wait(ms||600);f.className=''};
/* ---- чат ---- */
let cw=null;
function chat(w,sub){cw=w;const e=scr(`<header class="ah"><span class="av">${A.av(w)}</span><div><b>${NAME[w]}</b><small>${sub||'желіде'}</small></div></header><div class="ms" id="ms">${(logs[w]||[]).join('')}</div><div class="cp" id="cp"></div>`,'chat '+(w==='tun'?'dk':''));$('#ms').scrollTop=1e5;return e}
const add=h=>{(logs[cw]=logs[cw]||[]).push(h.replace(/ new"/,'"'));const m=$('#ms');m.insertAdjacentHTML('beforeend',h);m.scrollTop=1e5};
const wave=()=>`<i class="wv">${Array.from({length:22},(_,i)=>`<i style="height:${25+Math.abs(Math.sin(i*1.7)*60+Math.sin(i*.6)*15)|0}%"></i>`).join('')}</i>`;
async function msg(side,t,o){o=o||{};if(side==='in'){$('#ms').insertAdjacentHTML('beforeend','<div class="tp"><i></i><i></i><i></i></div>');$('#ms').scrollTop=1e5;await wait(o.fast?350:750);const x=$('.tp');x&&x.remove()}AU.fx(side==='in'?'pop':'sent');add(`<div class="b ${side} new">${t}${o.meta?`<small>${o.meta}</small>`:''}</div>`);await wait(o.fast?250:500)}
/* дауыстық хабарлама: мәтіні қатар көрінеді */
async function vmsg(id){await wait(500);AU.fx('pop');add(`<div class="b in vo new"><button class="pl" data-rp="${id}" aria-label="Қайта тыңдау">${ic.play}</button>${wave()}<p>${VO[id][1]}</p></div>`);const b=$$('.vo').pop();b.classList.add('on');const d=await G(AU.say(id));await skip(d.dur*1000+250);b.classList.remove('on')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rp]');if(b)AU.say(b.dataset.rp)});
/* күту, бірақ экранды түртсе өткізіп жібереді */
const skip=ms=>G(new Promise(r=>{let d=0;const f=()=>{if(d)return;d=1;clearTimeout(t);removeEventListener('pointerup',g);r()};const g=e=>{if(!e.target.closest('button,a'))f()};const t=setTimeout(f,ms);setTimeout(()=>{if(!d)addEventListener('pointerup',g)},500)}));
/* жауап таңдау: қате болса түсіндіреді, дұрысы табылғанша */
async function choose(op,el){const c=el||$('#cp'),L=shuf(op);c.innerHTML=L.map((o,i)=>`<button class="op" data-i="${i}">${o.t}</button>`).join('');const m=$('#ms');if(m)m.scrollTop=1e5;
 for(;;){const i=await G(new Promise(r=>$$('.op',c).forEach(b=>b.onclick=()=>r(+b.dataset.i))));const o=L[i];if(o.ok){c.innerHTML='';ok();if(o.say)await msg('out',o.say,{fast:1});return o}
  const b=$(`.op[data-i="${i}"]`,c);b.disabled=true;b.classList.add('no');await err(o.w)}}
/* ---- қоңырау ---- */
async function ringing(w,num,must){scr(`<div class="cl rg"><div class="pu">${A.av(w)}</div><h2>${NAME[w]}</h2><p>${num}</p><div class="cb"><button class="rd" id="dec" aria-label="Қабылдамау">${ic.x}<span>Қабылдамау</span></button><button class="gn" id="acc" aria-label="Жауап беру">${ic.call}<span>Жауап беру</span></button></div></div>`,'full');AU.ring(1);$('#ph').classList.add('vib');
 try{for(;;){const a=await G(new Promise(r=>{$('#acc').onclick=()=>r(1);$('#dec').onclick=()=>r(0)}));if(a)break;AU.ring(0);AU.fx('hang');toast(must||'Қайта шалып жатыр…');await wait(1100);AU.ring(1)}}finally{AU.ring(0);$('#ph').classList.remove('vib')}
 AU.fx('pick');scr(`<div class="cl in"><div class="pu sm">${A.av(w)}</div><h2>${NAME[w]}</h2><p id="ct">0:00</p><div class="tr" id="tr"></div><div class="cp" id="cp"></div></div>`,'full');const t0=Date.now(),my=run,iv=setInterval(()=>{const e=$('#ct');if(!e||my!==run){clearInterval(iv);return}const s=(Date.now()-t0)/1000|0;e.textContent=(s/60|0)+':'+String(s%60).padStart(2,'0')},500);await wait(400)}
async function line(id,me){const t=$('#tr');t.insertAdjacentHTML('beforeend',`<p class="${me?'me':''}" data-l="${id}">${VO[id][1]}</p>`);t.scrollTop=1e5;const p=$('.pu');p&&!me&&p.classList.add('tk');const d=await G(AU.say(id));await skip(d.dur*1000+280);p&&p.classList.remove('tk')}
/* Қалқан / Түн: толық экрандағы дауыс */
async function voice(id,btn){const w=VO[id][0];scr(`<div class="cl vc ${w}"><div class="pu big tk">${A.av(w)}</div><h2>${NAME[w]}</h2><p class="q"></p><div class="cp"><button class="btn" id="nx">${btn||'Әрі қарай'}</button></div></div>`,'full '+(w==='tun'?'dk':''));const t=VO[id][1],q=$('.q');q.innerHTML=t.split(' ').map((x,i)=>`<span style="animation-delay:${i*.13}s">${x}</span>`).join(' ');G(AU.say(id)).then(d=>wait(d.dur*1000)).then(()=>{const p=$('.pu');p&&p.classList.remove('tk')}).catch(()=>{});await G(new Promise(r=>$('#nx').onclick=r));AU.stop();AU.fx('tap')}
/* ---- мини-ойындар ---- */
const head=(t,q,n)=>`<header class="gh"><h2>${t}</h2><p>${q}</p>${n?`<div class="dt" id="dt">${Array(n).fill('<i></i>').join('')}</div>`:''}</header>`;
/* карталарды топтау: сүйреу (2 топ) немесе батырма */
async function sort(o){const bk=o.b,C=o.keep?o.c.slice():shuf(o.c),n=C.length;let i=0,dn=0;scr(head(o.t,o.q,n)+`<div class="dkz" id="dk"></div><div class="bk n${bk.length}">${bk.map((x,j)=>`<button data-b="${j}" class="c${bk.length===2?j:'x'}">${x}</button>`).join('')}</div>`,'gm');
 while(C.length){const c=C.shift(),d=$('#dk');d.innerHTML=`<article class="cd ${c.cls||''}">${c.h||`<p>${c.t}</p>`}</article>`;const el=$('.cd');AU.fx('pop');
  const a=await G(new Promise(r=>{$$('[data-b]').forEach(b=>b.onclick=()=>r(+b.dataset.b));if(bk.length===2){let x0=null,dx=0;el.onpointerdown=e=>{x0=e.clientX;el.setPointerCapture(e.pointerId);el.style.transition='none'};el.onpointermove=e=>{if(x0===null)return;dx=e.clientX-x0;el.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;$$('[data-b]').forEach((b,j)=>b.classList.toggle('hv',(dx<-60&&j===0)||(dx>60&&j===1)))};el.onpointerup=el.onpointercancel=()=>{if(x0===null)return;x0=null;$$('[data-b]').forEach(b=>b.classList.remove('hv'));if(Math.abs(dx)>85)r(dx<0?0:1);else{el.style.transition='';el.style.transform='';dx=0}}}}));
  $$('[data-b]').forEach(b=>b.onclick=null);el.style.transition='.25s';if(a===c.a){dn++;AU.fx('ok');el.style.transform=bk.length===2?`translateX(${a?430:-430}px) rotate(${a?18:-18}deg)`:'translateY(300px) scale(.4)';el.style.opacity=0;$('#dt').children[dn-1].className='y';if(c.ok)toast(c.ok);await wait(260)}else{await err(c.w);el.style.transform='scale(.8)';el.style.opacity=0;await wait(200);C.push(c)}}await wait(250)}
/* реттеу: дұрыс ретімен бас */
async function order(o){const L=shuf(o.c.map((t,i)=>({t,i})));let k=0;scr(head(o.t,o.q)+`<div class="od">${L.map(x=>`<button data-o="${x.i}"><b></b><span>${x.t}</span></button>`).join('')}</div>`,'gm');
 while(k<L.length){const i=await G(new Promise(r=>$$('[data-o]').forEach(b=>b.onclick=()=>r(+b.dataset.o))));const b=$(`[data-o="${i}"]`);if(i===k){b.className='y';b.disabled=true;$('b',b).textContent=++k;AU.fx('lock')}else await err(o.w[k])}ok(o.ok);await wait(900)}
/* тізімнен біреуін табу */
async function pick(o){scr(head(o.t,o.q)+(o.pre||'')+`<div class="pk ${o.cls||''}" id="pk"></div>`,'gm');const L=shuf(o.c);$('#pk').innerHTML=L.map((x,i)=>`<button data-p="${i}">${x.h}</button>`).join('');
 for(;;){const i=await G(new Promise(r=>$$('[data-p]').forEach(b=>b.onclick=()=>r(+b.dataset.p)))),b=$(`[data-p="${i}"]`);if(L[i].ok){b.classList.add('y');ok(o.ok);await wait(1100);return}b.classList.add('no');b.disabled=true;await err(L[i].w)}}
/* қызыл жалаулар: стенограммадан күдікті сөздерді табу */
async function flags(o){let n=o.f.length;const c=$('#cp');c.innerHTML=`<p class="hint">${o.q} <b id="fn">0/${n}</b></p>`;const all=$$('#tr p');all.forEach(p=>{p.tabIndex=0;p.setAttribute('role','button');p.classList.add('tapp')});let f=0;
 while(f<n){const id=await G(new Promise(r=>all.forEach(p=>{p.onclick=()=>r(p.dataset.l);p.onkeydown=e=>{if(e.key==='Enter')r(p.dataset.l)}})));const p=$(`#tr [data-l="${id}"]`),x=o.f.find(y=>y[0]===id);if(p.classList.contains('fl'))continue;if(x){f++;p.classList.add('fl');p.insertAdjacentHTML('beforeend',`<em>${x[1]}</em>`);$('#fn').textContent=f+'/'+n;AU.fx('ok')}else await err(o.w)}all.forEach(p=>{p.onclick=null;p.classList.remove('tapp')});await wait(500)}
/* құпиясөз құрастыру */
async function forge(){const T=[['Aiym',1,'есімің'],['2009',1,'туған жылың'],['12345',1,'ең жиі құпиясөз'],['qwerty',1,'ең жиі құпиясөз'],['Bult',0],['tas',0],['Koktem',0],['7',0],['!',0],['#',0],['41',0],['_',0]];let v=[];scr(head('Құпиясөз ұстаханасы','Бөліктерден мықты құпиясөз құра: кемі 12 таңба, бас және кіші әріп, сан, арнайы таңба. Жеке деректер болмасын.')+`<div class="pw" id="pw"></div><div class="mt"><i id="mb"></i></div><p class="ck" id="ck"></p><ul class="rq" id="rq"></ul><div class="ch">${shuf(T).map(x=>`<button data-t="${x[0]}">${x[0]}</button>`).join('')}</div><div class="row"><button class="btn gh" id="cl">Тазалау</button><button class="btn" id="go" disabled>Орнату</button></div>`,'gm');
 await G(new Promise(r=>{const dr=()=>{const s=v.join(''),bad=T.filter(x=>x[1]&&v.includes(x[0])),R=[['12 таңба',s.length>=12],['Бас және кіші әріп',/[A-Z]/.test(s)&&/[a-z]/.test(s)],['Сан',/\d/.test(s)],['Арнайы таңба',/[^A-Za-z0-9]/.test(s)],['Болжауға оңай бөлік жоқ',s&&!bad.length]];const sc=R.filter(x=>x[1]).length;$('#pw').textContent=s||'········';$('#rq').innerHTML=R.map(x=>`<li class="${x[1]?'y':''}">${x[0]}</li>`).join('');$('#mb').style.width=sc*20+'%';$('#mb').className='s'+sc;$('#ck').innerHTML=!s?'Бөлікті бас':bad.length?`Бірден ашылады: «${bad[0][0]}» — ${bad[0][2]}`:sc<3?'Бірнеше секундта ашылады':sc<5?'Бірнеше сағатта ашылады':'Мықты! Мұны жылдар бойы іріктеуге тура келеді';$('#go').disabled=sc<5;$$('[data-t]').forEach(b=>b.classList.toggle('on',v.includes(b.dataset.t)))};
  $$('[data-t]').forEach(b=>b.onclick=()=>{const t=b.dataset.t;v.includes(t)?v=v.filter(x=>x!==t):v.push(t);AU.fx('tap');dr()});$('#cl').onclick=()=>{v=[];AU.fx('del');dr()};$('#go').onclick=()=>{AU.fx('lock');r()};dr()}));ok('Құпиясөз орнатылды');await wait(900)}
/* вирус аулау */
async function hunt(){const F=[['foto.jpg.exe',1,'Екі кеңейтілім: сурет емес, іске қосылатын файл'],['referat.docm',1,'Ішінде макрос бар: макровирус болуы мүмкін'],['crack_game.exe',1,'Бұзылған программа — вирустың ең жиі көзі'],['bonus.bat',1,'Командалар файлы, бейтаныс адамнан келген'],['esse.docx',0],['konsert.mp3',0],['alma.png',0],['kitap.pdf',0],['video.mp4',0]];const L=shuf(F);let n=4,left=30;scr(head('Вирус аулау','Соңғы жүктелгендер. Зиянды 4 файлды тауып жой.')+`<div class="tl"><i id="tl"></i></div><div class="fg">${L.map((f,i)=>`<button data-f="${i}"><i class="fi x-${f[0].split('.').pop()}">${f[0].split('.').pop()}</i><span>${f[0]}</span></button>`).join('')}</div>`,'gm');
 const my=run,iv=setInterval(()=>{if(my!==run||!$('#tl')){clearInterval(iv);return}if($('#sh').className)return;left=Math.max(0,left-.25);$('#tl').style.width=left/30*100+'%';if(left&&left<8&&left%1===0)AU.fx('tick');if(left===0){left=-1;clearInterval(iv);err('Уақыт бітті, вирус файлдарды көшіре бастады. Бірақ әлі тоқтатуға болады: кеңейтіліміне қара.').catch(()=>{})}},250);
 while(n){const i=await G(new Promise(r=>$$('[data-f]').forEach(b=>b.onclick=()=>r(+b.dataset.f)))),f=L[i],b=$(`[data-f="${i}"]`);if(b.disabled)continue;if(f[1]){n--;b.disabled=true;b.classList.add('dl');AU.fx('del');toast(f[2])}else await err(`«${f[0]}» — қарапайым файл. Зияндысын кеңейтілімінен таны: .exe, .bat, .docm`)}clearInterval(iv);await wait(1300)}
/* Цезарь */
const AZ='АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ';const rot=(s,k)=>[...s].map(c=>{const i=AZ.indexOf(c);return i<0?c:AZ[(i+k+AZ.length*2)%AZ.length]}).join('');
async function dial(txt,key){const e=rot(txt,key);let k=0;scr(head('Түннің жазбасы','Дискіні бұрап, мағыналы сөйлем шыққанша әріптерді кері жылжыт.')+`<div class="nt"><small>Шифр</small><b>${e}</b><small>Кері қадам: <u id="ks">0</u></small><b class="pl" id="pl">${e}</b></div><div class="dl0"><button id="dm" aria-label="Азайту">−</button><div class="wh" id="wh"><i></i><span id="wn">0</span></div><button id="dp" aria-label="Көбейту">+</button></div><div class="row"><button class="btn" id="go">Осы дұрыс</button></div>`,'gm');
 const dr=()=>{$('#ks').textContent=$('#wn').textContent=k;$('#pl').textContent=rot(e,-k);$('#wh i').style.transform=`rotate(${k*36}deg)`;AU.fx('tick')};$('#dm').onclick=()=>{k=(k+9)%10;dr()};$('#dp').onclick=()=>{k=(k+1)%10;dr()};
 for(;;){await G(new Promise(r=>$('#go').onclick=r));if(k===key)break;await err('Сөйлем әлі мағынасыз. Шифрды ашу үшін әр әріпті дәл сол қадамға кері жылжыту керек.')}$('#pl').classList.add('y');ok('Кілт: '+key);await wait(1400)}
/* ---- бүйір панельдер (компьютерде) ---- */
const side=()=>window.SIDE&&SIDE();
Object.assign(window,{E:{$,$$,A,ic,P,save,NAME,shuf,G,wait,scr,sb,time,sheet,err,toast,ok,glitch,chat,msg,vmsg,choose,ringing,line,voice,sort,order,pick,flags,forge,hunt,dial,skip,AB,head,get mist(){return mist},set mist(v){mist=v},get run(){return run},abort(){run++;AU.ring(0);AU.stop();$('#ph').className='';$('#sh').className='';$('#sh').innerHTML='';$('#fxl').className=''},reset(){logs={}},get batt(){return batt}}});
})();
