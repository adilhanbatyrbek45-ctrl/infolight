/* Код академиясы — интерфейс: сөйлеу жолағы, терезелер, HUD, сақтау */
import {W,V,C,clamp,screen,spark,shot} from './world.js';import * as AU from './audio.js';import {codeBox,esc,hl,PN} from './tasks.js';import {RU,emblem} from './rooms.js';import {cv} from './world.js';
export const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
/* ---- сақтау ---- */
const KEY='akademia-v1';const ZERO=()=>({ru:null,ch:{},th:{},end:{},best:{},intro:0,ded:0,cer:0,pt:0,rv:0,wk:{k:'',p:0},day:{d:''},dn:{},er:0,met:{},lb:0,cls:null});export const S=(()=>{let o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}return Object.assign({...ZERO(),set:{}},o)})();
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
export const wipe=()=>{const k=S.set;for(const q in S)delete S[q];Object.assign(S,{...ZERO(),set:k});save()};
export const prof=()=>{try{return JSON.parse(localStorage.getItem('infolight-v1')||'{}')||{}}catch(e){return{}}};
export const stars=()=>Object.values(S.ch).reduce((a,b)=>a+(+b||0),0);
/* ---- ру ұпайы ---- */
export const wkey=()=>{const d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7+3);const y=t.getUTCFullYear(),f=new Date(Date.UTC(y,0,4));return y+'-W'+String(1+Math.round(((t-f)/864e5-3+(f.getUTCDay()+6)%7)/7)).padStart(2,'0')};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const dayN=(k,n=0)=>{if(S.day.d!==today())S.day={d:today()};if(n){S.day[k]=(S.day[k]||0)+n;save()}return S.day[k]||0};
export function addPt(n){if(S.ru==null||!n)return;const w=wkey();if(!S.wk||S.wk.k!==w)S.wk={k:w,p:0};S.pt=(S.pt||0)+n;S.wk.p+=n;save();badge(n)}
export function badge(n){const b=document.querySelector('#ru');if(!b)return;if(S.ru==null){b.className='';return}b.style.setProperty('--c',RU[S.ru][1]);if(b.dataset.k!==String(S.ru)){b.dataset.k=S.ru;b.innerHTML=`<img src="${ruImg(S.ru)}" alt="${RU[S.ru][0]} руы"><b></b><em></em>`}b.className='on';b.querySelector('b').textContent=S.pt||0;if(n){const e=b.querySelector('em');e.textContent='+'+n;e.className='';void e.offsetWidth;e.className='go'}}
export const rival=()=>((S.ru||0)+2)%4;
/* төрт рудың есебі: сынып коды болса соныкі, әйтпесе қамалдағы ойын */
export const standing=()=>{if(S.cls&&S.cls.w===wkey())return{b:S.cls.b.slice(),cls:1,n:S.cls.n};const c=Object.keys(S.ch).length,B=c*56,b=[0,1,2,3].map(k=>Math.round(B*[.9,.84,.88,.8][k])+[9,6,12,4][k]*(c?1:0));if(S.ru!=null){b[S.ru]=S.pt||0;b[rival()]=B+(S.rv||0)}return{b}};
/* ---- үзуге болатын сценарий ---- */
let tok=0;export const cut=()=>{tok++;AU.hush();sub(null);};export const G=p=>{const my=tok;return new Promise((r,j)=>Promise.resolve(p).then(v=>{if(my===tok)r(v)},e=>{if(my===tok)j(e)}))};
export const wait=ms=>G(new Promise(r=>setTimeout(r,window.FAST?ms/30:ms)));
/* ---- репликалар ---- */
export const cast={};let skip=null;const SB=()=>$('#sub');const HU={s:'#8fe6ff',d:'#5fd0c4',a:'#f0a6d6',e:'#ffc46b',t:'#ff9a7a',b:'#dff3ff'};
export function sub(k,t){const b=SB();if(!k){b.className='';return}b.innerHTML=`<b style="color:${HU[k]}">${WHO[k]}</b><p>${esc(t)}</p><i></i>`;b.className='on'}
export async function say(id,o={}){const L=VO[id],who=L[0],c=cast[who];sub(who,L[1]);if(window.HOLD){if(c&&c.o&&W.player&&o.face!==false&&who!=='t')c.face(o.face||W.player.o.position);window.SAYID=id;await G(new Promise(r=>{const k=setInterval(()=>{if(window.GOON===id){clearInterval(k);window.GOON=window.SAYID=0;r()}},40)}))}let end;const p=new Promise(r=>end=r);skip=()=>{AU.hush();end()};const mine=skip;AU.say(id,L[1].length).then(d=>{if(skip!==mine)return;if(c&&c.o)c.talk=d;setTimeout(end,window.FAST?20:d*1000+(o.gap==null?260:o.gap))});if(c&&c.o&&W.player&&o.face!==false&&who!=='t')c.face(o.face||W.player.o.position);if(c&&o.act)c.play(o.act,{once:true});await G(p);if(skip===mine)skip=null;if(c&&c.o)c.talk=0;if(!o.keep)sub(null)}
export const says=async(...a)=>{for(const x of a)await say(x)};
export const bark=async id=>{const L=VO[id];sub(L[0],L[1]);const b=SB();b.classList.add('bk');const d=await AU.say(id,L[1].length);setTimeout(()=>{if(b.textContent.includes(L[1])&&b.classList.contains('bk'))sub(null)},d*1000+300)};
export const skipLine=()=>{if(skip){AU.fx('click');const f=skip;skip=null;f();return true}return false};
/* ---- терезе ---- */
let mdl=null;export const modalOn=()=>!!mdl;
export function modal(html,cls='',o={}){const m=$('#modal');W.ui=true;m.innerHTML=`<div class="card ${cls}" role="dialog" aria-modal="true">${html}</div>`;m.hidden=false;requestAnimationFrame(()=>m.classList.add('on'));const f=$('[autofocus]',m)||$('.bt',m)||$('input',m);f&&f.focus({preventScroll:true});mdl=o;return new Promise(r=>{mdl.r=v=>{if(mdl!==o)return;mdl=null;m.classList.remove('on');if(!PN.open)W.ui=false;setTimeout(()=>{if(!mdl){m.hidden=true;m.innerHTML=''}},260);r(v)};$$('[data-v]',m).forEach(b=>b.onclick=()=>{AU.fx('click');mdl&&mdl.r&&mdl.r(b.dataset.v)});o.init&&o.init(m,v=>mdl&&mdl.r&&mdl.r(v))})}
export const shut=v=>{if(mdl&&mdl.r)mdl.r(v)};
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mdl){if(mdl.esc!==false)shut('esc')}else hud.onpause&&hud.onpause()}else if((e.code==='Space'||e.key==='Enter')&&!mdl&&!PN.open){if(skipLine()){e.preventDefault();return}if(act&&!W.ui&&!W.cine){e.preventDefault();act.fn()}}else if(e.code==='KeyE'&&!mdl&&!PN.open&&act&&!W.cine)act.fn();else if(e.code==='KeyF'&&!mdl&&!PN.open)hud.oncast&&hud.oncast()});
/* ---- HUD ---- */
export const hud={onpause:null,oncast:null,show(v){document.body.classList.toggle('play',!!v)},title(t,c){const h=$('#where');h.textContent=t||'';h.style.setProperty('--c',c||'#ffc46b')},goal(t){const h=$('#goal');h.textContent=t||'';h.classList.toggle('on',!!t)},
  prog(i,n){$('#prog').innerHTML=n?Array.from({length:n},(_,k)=>`<i class="${k<i?'y':k===i?'c':''}"></i>`).join(''):''}};
export async function toast(t,ms=2600){const h=$('#toast');h.innerHTML=t;h.classList.add('on');clearTimeout(h.t);h.t=setTimeout(()=>h.classList.remove('on'),ms)}
/* ---- жақындағанда шығатын әрекет ---- */
export const spotsAll=()=>pts;
let pts=[],act=null;export const spots=l=>{pts=l||[];act=null;$('#act').classList.remove('on')};export const addSpot=s=>pts.push(s);export const dropSpot=s=>{pts=pts.filter(q=>q!==s);if(act===s){act=null;$('#act').classList.remove('on')}};
export function near(){const b=$('#act');if(!W.player||W.cine||W.ui||mdl){if(act){act=null;b.classList.remove('on')}return}const p=W.player.o.position;let m=null,md=1e9;for(const s of pts){const d=Math.hypot(p.x-s.x,p.z-s.z);if(d<(s.r||2)&&d<md){if(s.auto){dropSpot(s);s.fn();return}m=s;md=d}}if(m!==act){act=m;if(m){const l=typeof m.label==='function'?m.label():m.label;b.innerHTML=`<kbd>E</kbd><span>${l}</span>`;b.classList.add('on');AU.fx('hover')}else b.classList.remove('on')}}
/* ---- Ұшқын: жол көрсететін от ---- */
export const guide={p:V(0,2,0),t:null,on:false,to(x,z,y=1.6){this.t=V(x,y,z);this.on=true},off(){this.on=false},tick(dt){if(!this.on||!W.player||W.cine)return;const P=W.player.o.position,d=Math.hypot(this.t.x-P.x,this.t.z-P.z);const k=Math.min(1,2.6/Math.max(.1,d));const x=P.x+(this.t.x-P.x)*k,z=P.z+(this.t.z-P.z)*k;const q=V(x+Math.sin(W.time*2.1)*.3,(d<3?this.t.y+.6:P.y+1.9)+Math.sin(W.time*3.3)*.22,z+Math.cos(W.time*1.7)*.3);if(this.p.distanceTo(q)>12)this.p.copy(q);this.p.lerp(q,1-Math.exp(-dt*3.4));this.a=(this.a||0)+dt;if(this.a>.028){this.a=0;const c=C('#ffcf6b');spark(this.p.clone(),V((Math.random()-.5)*.25,-.25,(Math.random()-.5)*.25),c,.75,.13);spark(this.p.clone(),V(0,0,0),C('#fff2c8').multiplyScalar(1.6),.1,.34)}}};
/* ---- жазулар ---- */
export const chap=async(n,t,s,c)=>{const e=$('#chap');e.innerHTML=`<b style="color:${c}">${n}</b><h2>${t}</h2><p>${s}</p>`;e.classList.add('on');await wait(2900);e.classList.remove('on')};
export const black=async(html,ms=2600,cls='')=>{const e=$('#black');e.innerHTML=html;e.className='on '+cls;await wait(ms);e.className=cls;await wait(600)};
/* ---- беттер ---- */
export const PAGES=[
 ['Бүгін жұлдыз жауады. Әкем мені мұнараға шығармай қойды. Бәрібір шығамын.','С.'],
 ['Сыныпта отыз бір баламыз. Мен тізімнің соңындамын:',"С.",'esimder[-1]','Әкем айтады: соңғы тұрған бәрін көреді.'],
 ['Жұлдыздар құлап жатыр. Көпір шайқалды. Отыз бала ортасында қалды. Мен арбауды ұстап тұрмын. Қанша ұстайтынымды білмеймін: санаған жоқпын.','С.'],
 ['','Д.','while True:\n    tun()','Кешір мені. Таң атса, сен кетесің. Сондықтан таң атпайды.'],
 ['31. Сәуле Дәуренқызы','','','Көпірдегі отыз оқушыны жалғыз қыз құтқарды. Өзі көпірмен бірге құлаған. Таңға дейін іздеді, таппады.'],
 ['','Д.','def tan(esim):\n    habar = "31. " + esim','Осы жерге бір сөз жетпейді. Жаза алмадым.']];
export const pageHTML=i=>{const p=PAGES[i];if(i===4)return`<div class="pg j"><p class="er">${p[0]}</p><div class="np"><h4>Таң шапағы</h4><p>${p[3]}</p></div></div>`;return`<div class="pg ${i===3||i===5?'d':''}">${p[0]?`<p>${p[0]}</p>`:''}${p[2]?codeBox(p[2],{cls:'ink'}):''}${p[3]?`<p>${p[3]}</p>`:''}<span class="sg">${p[1]}</span></div>`};
export const page=async(i,o={})=>{AU.fx('page');await G(modal(`${o.h?`<h3>${o.h}</h3>`:''}${pageHTML(i)}<button class="bt" data-v="1">Кітапқа салу</button>`,'paper'))};
export const book=async(k=0)=>{const n=Object.keys(S.ch).length;if(!n){await modal(`<h3>Ұлы арбау кітабы</h3><p>Кітап бос. Беттері қамалдың залдарына шашылып кеткен.</p><button class="bt" data-v="1">Жабу</button>`);return}const ids=[1,2,3,4,5,6].filter(c=>S.ch[c]).map(c=>c-1);k=clamp(k,0,ids.length-1);AU.fx('paper');const v=await modal(`<h3>${ids[k]+1}-бет</h3>${pageHTML(ids[k])}<div class="nav"><button data-v="p" ${k?'':'disabled'} aria-label="Алдыңғы бет">‹</button><span>${k+1} / ${ids.length}</span><button data-v="n" ${k<ids.length-1?'':'disabled'} aria-label="Келесі бет">›</button></div><button class="bt" data-v="x">Жабу</button>`,'paper');if(v==='p')return book(k-1);if(v==='n')return book(k+1)};
/* ---- арбау дәптері: 18 жазба ---- */
export const TH=[
 [1,'Төрт түр','<b>int</b> бүтін сан, <b>float</b> бөлшек сан, <b>str</b> жазу, <b>bool</b> ақиқат не жалған. Тырнақша ішіндегінің бәрі str.','print(type(7))      # int\nprint(type(7.0))    # float\nprint(type("7"))    # str\nprint(type(7 > 3))  # bool'],
 [1,'Бөлудің үш түрі','<b>/</b> әрқашан float береді, <b>//</b> бүтін бөлігін, <b>%</b> қалдығын береді. ** дәрежеге шығарады.','print(7 / 2)   # 3.5\nprint(7 // 2)  # 3\nprint(7 % 2)   # 1\nprint(2 ** 3)  # 8'],
 [1,'input жазу береді','input() не енгізсең де str қайтарады. Санмен есептеу үшін int() не float() ішіне сал.','a = int(input())\nb = int(input())\nprint(a + b)'],
 [2,'Индекс','Санау нөлден басталады. Теріс индекс соңынан санайды: -1 соңғы таңба.','s = "ДАЛА"\nprint(s[0])   # Д\nprint(s[-1])  # А'],
 [2,'Кесінді s[a:b:c]','a кіреді, b кірмейді, c қадам. Жазбасаң: басынан, соңына дейін, 1 қадаммен.','s = "жылқы"\nprint(s[1:3])   # ыл\nprint(s[::-1])  # ықлыж'],
 [2,'Тізім әдістері','append соңына қосады, insert(i, x) i орнына қояды, pop() соңғысын, pop(i) i-шісін алып тастайды, remove(x) мәні бойынша өшіреді.','a = [4, 9]\na.append(1)     # [4, 9, 1]\na.insert(0, 7)  # [7, 4, 9, 1]\na.pop()         # [7, 4, 9]'],
 [3,'if, elif, else','Жоғарыдан төмен бірінші ақиқат шарт қана орындалады. Қалғандары тексерілмейді.','if x > 10:\n    print("көп")\nelif x > 5:\n    print("орташа")\nelse:\n    print("аз")'],
 [3,'and, or, not','and екеуі де ақиқат болса, or кемінде біреуі ақиқат болса True береді. not кері айналдырады. Алдымен not, сосын and, соңында or.','print(5 > 3 and 2 > 4)  # False\nprint(5 > 3 or 2 > 4)   # True\nprint(not 5 > 3)        # False'],
 [3,'range(a, b, c)','a кіреді, b кірмейді, c қадам. Бір ғана сан жазсаң, ол соңы: range(5) 0-ден 4-ке дейін.','range(4)         # 0 1 2 3\nrange(2, 5)      # 2 3 4\nrange(6, 0, -2)  # 6 4 2'],
 [4,'while','Шарт ақиқат болғанша қайталайды. Шарттағы айнымалы өзгермесе, цикл шексіз.','n = 3\nwhile n > 0:\n    print(n)\n    n -= 1'],
 [4,'break пен continue','break циклден мүлде шығады. continue осы айналымды тастап, келесісіне өтеді.','for i in range(5):\n    if i == 1:\n        continue\n    if i == 3:\n        break\n    print(i)  # 0, 2'],
 [4,'Санның цифрлары','n % 10 соңғы цифр, n //= 10 оны алып тастайды. n нөл болғанша қайтала.','n = 572\ns = 0\nwhile n > 0:\n    s += n % 10\n    n //= 10\nprint(s)  # 14'],
 [5,'Кесте a[i][j]','Алдымен жол i, сосын баған j. Бас диагональ: i == j. Қосалқы диагональ: i + j == n - 1.','a = [[1, 2],\n     [3, 4]]\nprint(a[0][1])  # 2\nprint(a[1][0])  # 3'],
 [5,'Файл режимдері','"r" оқу, "w" жазу (ескісін өшіреді), "a" соңына қосу. readlines() жолдардың тізімін береді, strip() жол соңындағы \\n-ді алып тастайды.','f = open("a.txt", "a")\nf.write("сәлем\\n")\nf.close()'],
 [5,'Тізім өрнегі','Циклді бір жолға сыйдырады: алдымен не аламыз, сосын қайдан, соңында шарты.','a = [3, 8, 6]\nb = [x for x in a if x % 2 == 0]\nprint(b)  # [8, 6]'],
 [6,'def пен return','return мәнді шақырған жерге қайтарады. return жоқ болса, функция None қайтарады.','def eki(x):\n    return x * 2\n\nprint(eki(5))  # 10'],
 [6,'Көпіршікті сұрыптау','Көрші екеуін салыстырып, үлкенін оңға жылжытады. Әр өтімнен кейін ең үлкені соңында тұрады.','for i in range(n - 1):\n    for j in range(n - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]'],
 [6,'BFS және DFS','BFS кезекпен жүреді: алдымен барлық көршілер, сосын олардың көршілері. DFS стекпен жүреді: бір жолмен түбіне дейін.','# BFS: кезек (queue)\n# DFS: стек (stack)\n# Ең қысқа жол: BFS']];
export const thCard=(i,h)=>`<div class="th">${h||''}<h3>${TH[i][1]}</h3><p>${TH[i][2]}</p>${codeBox(TH[i][3])}</div>`;
export const notebook=async()=>{const N=TH.length,f=TH.filter((_,i)=>S.th[i]).length;const v=await modal(`<h3>Арбау дәптері</h3><p class="mut">${f} / ${N} жазба табылды. Қалғаны залдарда жатыр: көк жарқылды ізде.</p><div class="nb">${TH.map((t,i)=>`<button data-v="${i}" ${S.th[i]?'':'disabled'}><small>${t[0]+2}-апта</small>${S.th[i]?t[1]:'Табылмаған'}</button>`).join('')}</div><button class="bt" data-v="x">Жабу</button>`,'wide');if(v!=='x'&&v!=='esc'&&v!=null){await modal(thCard(+v)+'<button class="bt" data-v="x">Дәптерге</button>');return notebook()}};
export const ruImg=(k,c)=>cv(160,160,(g)=>{emblem(g,k,80,80,150,c||RU[k][1])}).toDataURL();
export {codeBox,esc,hl};
