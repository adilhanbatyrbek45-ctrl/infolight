/* InfoLight — платформаның ортақ логикасы: ойындар тізімі, прогрессті оқу, ұпай, дәреже, куратор коды */
(function(){
'use strict';
const R=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0);
const RU=['Бүркіт','Барыс','Тұлпар','Көкбөрі'];
/* ISO апта: Код академиясымен бірдей */
const week=()=>{const d=new Date(),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));t.setUTCDate(t.getUTCDate()-(t.getUTCDay()+6)%7+3);const y=t.getUTCFullYear(),f=new Date(Date.UTC(y,0,4));return y+'-W'+String(1+Math.round(((t-f)/864e5-3+(f.getUTCDay()+6)%7)/7)).padStart(2,'0')};
const GAMES=[
 {id:'akademia',t:'Код академиясы',ic:'🐍',c:'#FFC46B',kind:'3D оқиға · жаңа',blocks:'3–8',wide:1,
  d:'Хат 365 түн кешігіп жетті. Рух рәсімінен өтіп, төрт рудың біріне қосыл, Python тілінде арбау айт, неге таң атпайтынын біл. Кодың шынымен орындалады, кейіпкерлер қазақша сөйлейді.',
  read(){const p=R('akademia-v1');if(!p)return null;const st=sum(p.ch),n=Object.keys(p.ch||{}).length,b=Object.values(p.best||{}),d=b.length?Math.max(...b):0;if(!n&&!b.length)return null;const e=p.end&&p.end.return?1:0;
   return {pts:st*30+b.reduce((a,x)=>a+x*3,0)+(e?60:0),pct:(n+e)/7,line:'★ <b>'+st+'</b>/18 · тарау: <b>'+n+'</b>/6'+(p.ru!=null&&p.cer?' · '+RU[p.ru]+' руы: <b>'+(p.pt||0)+'</b>':''),sum:{stars:st,ch:n,end:e,duel:d,ru:p.ru!=null&&p.cer?p.ru:null,pt:p.pt||0,w:(p.wk||{}).k||'',wp:(p.wk||{}).p||0}}}},
 {id:'arhiv9',t:'Архив №9',ic:'🕯️',c:'#FFB13D',kind:'3D хоррор',blocks:'9',wide:1,
  d:'Қараусыз интернат, ескі терминал және базада жоқ 41-ші бала. Нағыз SQL сұраныстарымен жарық қос, есік жап, оның есімін тап. Құлаққаппен ойна.',
  read(){const p=R('arhiv9-v1');if(!p)return null;const st=sum(p.ch),n=Object.keys(p.ch||{}).length;if(!n)return null;
   return {pts:st*30+(p.end?60:0),pct:n/6,line:'★ <b>'+st+'</b>/18 · бөлме: <b>'+n+'</b>/6'+(p.end?' · соңы ✓':''),sum:{stars:st,rooms:n,end:p.end?1:0}}}},
 {id:'tun2347',t:'23:47',ic:'🌙',c:'#F2E3A8',kind:'Триллер',blocks:'17',wide:1,
  d:'Телефоныңды біреу бұзып жатыр. Қоңырауға жауап бер, жалған хабарды таны, шифрды аш, төрт күдіктінің ішінен «Түнді» тап. Барлық кейіпкер сөйлейді.',
  read(){const p=R('tun-2347-v1');if(!p)return null;const st=sum(p.ch),n=Object.keys(p.ch||{}).length;if(!n)return null;
   return {pts:st*25+(p.end?50:0),pct:(n+(p.end?1:0))/7,line:'★ <b>'+st+'</b>/18 · бөлім: <b>'+n+'</b>/6'+(p.end?' · финал ✓':''),sum:{stars:st,parts:n,end:p.end?1:0}}}},
 {id:'ipkeden',t:'IP-кеден',ic:'🛂',c:'#FF8A78',kind:'Сюжет',blocks:'16',wide:1,
  d:'Желі шекарасындағы инспектор: құрылғылардың паспортын тексер, жалған IP-ді ұста, Спуферді тап. 7 ауысым, радар, тұрақ, тергеу. Кейіпкерлер қазақша сөйлейді.',
  read(){const p=R('ip-keden-v1');if(!p)return null;const dn=Object.keys(p.day||{}).length,st=sum(p.day),op=sum(p.op);if(!dn&&!op&&!p.best)return null;
   return {pts:st*20+op*10+Math.round((p.best||0)/10),pct:dn/7,line:'★ <b>'+st+'</b>/21 · ауысым: <b>'+dn+'</b>/7',sum:{stars:st,days:dn,ops:op,best:p.best||0}}}},
 {id:'detektiv',t:'Детектив-Light',ic:'🕵️',c:'#9C8CFF',kind:'Детектив',blocks:'1–20',
  d:'20 тергеу ісі — ҰБТ информатиканың барлық тақырыбы. Қателер папкасы, емтихан, жетістіктер, куратор.',
  read(){const p=R('infolaktika-buro-v1');if(!p)return null;
   const solved=Object.values(p.blocks||{}).filter(b=>b&&((b.short&&b.short.solved)||(b.full&&b.full.solved))).length;
   const st=p.st||{},acc=st.answered?Math.round(st.correct/st.answered*100):0;
   return {pts:p.xp||0,pct:solved/20,line:'<b>'+(p.xp||0)+'</b> XP · іс: <b>'+solved+'</b>/20',sum:{xp:p.xp||0,solved,acc},name:p.name,group:p.group}}},
 {id:'logika',t:'Логикалық электрик',ic:'⚡',c:'#FFD48A',kind:'Сызбалар',blocks:'2',
  d:'Вентильдерден сызба құрастырып, қаланы жарықтандыр: 40 деңгей, ГОСТ және ANSI белгілері, бес түрлі жазылу.',
  read(){const p=R('logic-electric-v1');if(!p||!p.lv||!Object.keys(p.lv).length)return null;const st=sum(p.lv),n=Object.keys(p.lv).length;
   return {pts:st*12,pct:n/40,line:'★ <b>'+st+'</b>/120 · тапсырма: <b>'+n+'</b>/40',sum:{stars:st,lv:n,race:(p.race||{}).best||0}}}},
 {id:'pc',t:'ПК Шеберхана',ic:'🖥️',c:'#FFB547',kind:'3D құрастыру',blocks:'14',
  d:'3D корпус: компьютерді жина, BIOS-тан өткіз, жөнде. Компьютер құрылғылары мен жад түрлері.',
  read(){const p=R('pc-sheberkhana-v1');if(!p)return null;const st=sum(p.stars),rp=Object.keys(p.rep||{}).length,ord=Object.keys(p.stars||{}).length;
   return {pts:(st+rp)*15,pct:Math.min(1,(ord+rp)/24),line:'★ <b>'+st+'</b> · жөндеу: <b>'+rp+'</b>/10',sum:{stars:st,orders:ord,rep:rp}}}},
 {id:'atelier',t:'Сайт Ательесі',ic:'🧵',c:'#5FE3BF',kind:'Верстка',blocks:'10–11',
  d:'HTML және CSS: 36 тапсырыс, 25 баг, үш режим, ҰБТ емтиханы, портфолио.',
  read(){const p=R('atelier-v1');if(!p)return null;const lv=Object.keys(p.lv||{}).length;
   return {pts:p.xp||0,pct:lv/36,line:'<b>'+(p.xp||0)+'</b> XP · тапсырыс: <b>'+lv+'</b>/36',sum:{xp:p.xp||0,lv,bug:Object.keys(p.bug||{}).length,qz:(p.qz||{}).best||0,ex:(p.ex||{}).best||0},name:p.name,group:p.group}}},
 {id:'algoritm',t:'Алгоритм керуені',ic:'🐫',c:'#7FD4FF',kind:'Сюжет',blocks:'3–8',
  d:'Ұлы Жібек жолымен керуен: алгоритмдер мен Python бойынша сюжетті ойын.',
  read(){const p=R('algoritm-keruen-v1');if(!p)return null;const w=p.wins||0;
   return {pts:w*25,pct:Math.min(1,w/3),line:'Түркістанға жетті: <b>'+w+'</b> рет',sum:{wins:w,plays:p.plays||0},name:p.name}}},
 {id:'dalarun',t:'Дала Run',ic:'🏃',c:'#F7A8C4',kind:'3D раннер',blocks:'10–12',
  d:'3D раннер: дұрыс жауап тұрған жолаққа ауыс. HTML, CSS және JavaScript сұрақтары.',
  read(){const b=+localStorage.getItem('dala-run-best-v1')||0;if(!b)return null;
   return {pts:Math.round(b/10),pct:Math.min(1,b/1500),line:'үздік нәтиже: <b>'+b+'</b>',sum:{best:b}}}}
];
const RANKS=[[0,'Бастаушы'],[150,'Ізденуші'],[400,'Білгір'],[800,'Шебер'],[1500,'Информатик'],[2500,'ҰБТ чемпионы']];
function profile(){const p=R('infolight-v1')||{};p.visits=p.visits||{};return p}
function saveProfile(p){try{localStorage.setItem('infolight-v1',JSON.stringify(p))}catch(e){}}
function readAll(){
  const out={},p=profile();let pts=0;
  GAMES.forEach(g=>{const s=g.read();out[g.id]=s;if(s){pts+=s.pts;if(!p.name&&s.name){p.name=s.name;if(s.group)p.group=s.group}}});
  let ri=0;RANKS.forEach((r,i)=>{if(pts>=r[0])ri=i});
  return {games:out,pts,ri,rank:RANKS[ri][1],next:RANKS[ri+1]||null,prev:RANKS[ri][0],profile:p};
}
function b64(s){return btoa(unescape(encodeURIComponent(s)))}
function code(){
  const a=readAll(),gs={};GAMES.forEach(g=>{if(a.games[g.id])gs[g.id]=a.games[g.id].sum});
  const d=new Date();
  return 'IL1.'+b64(JSON.stringify({n:a.profile.name||'',g:a.profile.group||'',pts:a.pts,r:a.rank,gs,d:d.toISOString().slice(0,10)}));
}
function parse(c){c=c.trim();if(!c.startsWith('IL1.'))throw new Error('format');return JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))))}
window.IL={RU,week,GAMES,RANKS,readAll,profile,saveProfile,code,parse};
})();
