/* IP-кеден: IP логикасы, өтініш берушілер генераторы, тәуелсіз тексеру, тергеу сұрақтары (DOM жоқ — node-та тексеріледі) */
(function(root){
'use strict';
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const toN=s=>s.split('.').reduce((a,b)=>a*256+(+b),0),toS=n=>[24,16,8,0].map(k=>Math.floor(n/2**k)%256).join('.');
const okIp=s=>{const p=String(s).split('.');return p.length===4&&p.every(x=>/^\d{1,3}$/.test(x)&&+x<=255)};
const maskN=p=>2**32-2**(32-p),maskS=p=>toS(maskN(p));
const bin=n=>(+n).toString(2).padStart(8,'0');
const okMask=s=>okIp(s)&&/^1*0*$/.test(s.split('.').map(bin).join(''));
const pfx=s=>s.split('.').map(bin).join('').replace(/0/g,'').length;
const netOf=(ip,p)=>{const z=2**(32-p);return Math.floor(toN(ip)/z)*z};
const priv=ip=>{const [a,b]=ip.split('.').map(Number);return a===10||(a===172&&b>=16&&b<=31)||(a===192&&b===168)};
const cls=ip=>{const a=+ip.split('.')[0];return a<128?'A':a<192?'B':a<224?'C':a<240?'D':'E'};
const RANGE={A:'0–127',B:'128–191',C:'192–223',D:'224–239',E:'240–247'};
const hm=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');

/* Ережелер: қай ауысымда ашылады */
const RULES=[
 {id:'oct',day:1,t:'Октет қатесі',r:'IPv4 — нүктемен бөлінген 4 сан, әрқайсысы 0-ден 255-ке дейін.'},
 {id:'mask',day:2,t:'Маска қате',r:'Маска екілік жазбада алдымен тек 1, кейін тек 0. Араласса — жалған.'},
 {id:'net',day:2,t:'Бөтен желі',r:'IP мен масканы көбейткенде (ЖӘНЕ) бүгінгі желінің адресі шығуы керек.'},
 {id:'srv',day:3,t:'Қызметтік адрес',r:'Желінің бірінші адресі — желі адресі, соңғысы — кең таратылатын. Құрылғыға берілмейді.'},
 {id:'zone',day:4,t:'Визасы сай емес',r:'«Сыртқы» визамен ішкі IP өтпейді. Ішкі: 10.x.x.x · 172.16–31.x.x · 192.168.x.x'},
 {id:'cls',day:4,t:'Сыныбы қате',r:'Бірінші октет: A 0–127 · B 128–191 · C 192–223 · D 224–239 · E 240–247'},
 {id:'dup',day:5,t:'IP бос емес',r:'IP бірегей. Журналда тұрған адреспен екінші құрылғы кіре алмайды.'},
 {id:'exp',day:5,t:'Мерзімі өткен',r:'Динамикалық IP уақытша беріледі. Мерзімін сағатпен салыстыр. Статикалық — тұрақты.'},
 {id:'pro',day:6,t:'Хаттама сай емес',r:'HTTP — сайт · FTP — файл · SMTP — хат жіберу · POP3, IMAP — хат алу'}
];
const DAYS=[null,
 {n:8,net:null,time:480},{n:9,net:['192.168.1.0',24],time:540},{n:9,net:['10.5.20.0',24],time:600},
 {n:10,net:['172.16.4.0',24],time:840},{n:10,net:['192.168.10.0',24],time:1020},
 {n:10,net:['192.168.5.64',26],time:1140},{n:12,net:['172.16.32.0',20],time:1320}];
const PURP=[['Сайт бетін ашу',['HTTP']],['Файл тасымалдау',['FTP']],['Электрондық хат жіберу',['SMTP']],['Электрондық хат алу',['POP3','IMAP']]];
const BADMASK=['255.0.255.0','255.255.0.255','0.255.255.0','255.255.250.0','255.255.255.10','255.253.0.0','255.255.245.0','255.255.255.200','0.0.0.255'];
const EDGE=[0,63,64,127,128,191,192,255]; /* дау тудырмас үшін жарамды түйінге берілмейді */

function hostIn(net){const b=toN(net[0]),z=2**(32-net[1]);for(;;){const h=b+ri(1,z-2);if(!EDGE.includes(h%256)&&h%256>1)return toS(h)}}
function pubIp(){for(;;){const a=ri(5,223);if([10,100,127,169,172,192,198,203].includes(a))continue;return [a,ri(1,250),ri(1,250),ri(2,250)].join('.')}}
function foreign(net){const z=2**(32-net[1]),b=toN(net[0]);
 for(;;){let nb=b+pick(net[1]>24?[-1,1,2]:net[1]<24?[-2,-1,1,2]:[-3,-2,-1,1,2,3,10])*z;
  if(net[1]>24&&(Math.floor(nb/256)!==Math.floor(b/256)))continue;
  const h=nb+ri(2,z-3);if(EDGE.includes(h%256))continue;const s=toS(h);if(priv(s))return s}}
/* ctx: {day,net,now,journal:[{ip,name}],used:Set} */
function make(ctx,viol){
 const d=ctx.day,a={viol:viol||null};
 a.visa=d<4?null:(viol==='zone'?'ext':['net','srv','mask','dup'].includes(viol)?'loc':(Math.random()<.68?'loc':'ext'));
 const local=d>1&&a.visa!=='ext';
 for(let k=0;k<200;k++){
  if(viol==='net')a.ip=foreign(ctx.net);
  else if(viol==='srv')a.ip=toS(toN(ctx.net[0])+pick([0,2**(32-ctx.net[1])-1]));
  else if(viol==='dup')a.ip=pick(ctx.journal.filter(j=>netOf(j.ip,ctx.net[1])===toN(ctx.net[0]))).ip;
  else if(viol==='zone')a.ip=pick([()=>`10.${ri(0,250)}.${ri(1,250)}.${ri(2,250)}`,()=>`172.${ri(16,31)}.${ri(1,250)}.${ri(2,250)}`,()=>`192.168.${ri(0,250)}.${ri(2,250)}`])();
  else if(local)a.ip=hostIn(ctx.net);
  else if(a.visa==='ext')a.ip=pubIp();
  else a.ip=Math.random()<.4?hostIn(['192.168.'+ri(0,9)+'.0',24]):pubIp();
  const u=ctx.used.has(a.ip);if(viol==='dup'||viol==='srv'||!u)break}
 if(viol==='oct'){const p=a.ip.split('.'),w=ri(0,9);
  if(w<6){const i=local?3:ri(1,3);p[i]=pick([256,260,275,288,300,312,345,400,512,999])}
  else if(w<8)p.splice(ri(1,2),1);else p.push(ri(1,99));
  a.ip=p.join('.')}
 if(local)a.mask=viol==='mask'?pick(BADMASK):maskS(ctx.net[1]);
 if(d>=4){const c=cls(a.ip);a.cls=viol==='cls'?pick(['A','B','C'].filter(x=>x!==c)):c}
 if(d>=5){a.dyn=viol==='exp'||Math.random()<.55;if(a.dyn)a.till=viol==='exp'?ctx.now-ri(12,140):ctx.now+ri(35,170)}
 if(d>=6){const p=pick(PURP);a.purp=p[0];a.proto=viol==='pro'?pick(['HTTP','FTP','SMTP','POP3','IMAP'].filter(x=>!p[1].includes(x))):pick(p[1])}
 a.now=ctx.now;return a}
/* Тәуелсіз тексеру: құжаттан барлық бұзушылықты табады */
function check(a,ctx){
 if(!okIp(a.ip))return ['oct'];const v=[];
 if(a.mask&&!okMask(a.mask))v.push('mask');
 if(a.visa==='ext'){if(priv(a.ip))v.push('zone')}
 else if(ctx.net){const n=netOf(a.ip,ctx.net[1]),b=toN(ctx.net[0]);if(n!==b)v.push('net');else if(toN(a.ip)===b||toN(a.ip)===b+2**(32-ctx.net[1])-1)v.push('srv')}
 if(a.cls&&a.cls!==cls(a.ip))v.push('cls');
 if(ctx.day>=5&&ctx.journal.some(j=>j.ip===a.ip))v.push('dup');
 if(a.dyn&&a.till<ctx.now)v.push('exp');
 if(a.proto&&!PURP.find(p=>p[0]===a.purp)[1].includes(a.proto))v.push('pro');
 return v}
function explain(a,ctx){const ip='<b>'+a.ip+'</b>';
 switch(a.viol){
 case 'oct':{const p=a.ip.split('.');if(p.length!==4)return `${ip}: мұнда ${p.length} сан бар. IPv4 адресте дәл 4 октет болады.`;const b=p.find(x=>+x>255);return `${ip}: ${b} саны 255-тен үлкен. Октет — 8 бит, сондықтан ең үлкен мәні 255.`}
 case 'mask':{const i=a.mask.split('.');return `Маска <b>${a.mask}</b> = ${i.map(bin).join('.')}. Мұнда 0-ден кейін қайта 1 келіп тұр, ондай маска болмайды.`}
 case 'net':return `${ip} ЖӘНЕ ${maskS(ctx.net[1])} = <b>${toS(netOf(a.ip,ctx.net[1]))}</b>. Бүгінгі желі — ${ctx.net[0]}, демек бұл бөтен желі.`;
 case 'srv':{const b=toN(a.ip)===toN(ctx.net[0]);return `${ip} — ${ctx.net[0]}/${ctx.net[1]} желісінің ${b?'өз адресі (түйін бөлігі толық 0)':'кең таратылатын адресі (түйін бөлігі толық 1)'}. Құрылғыға берілмейді.`}
 case 'zone':return `Визасы «сыртқы», ал ${ip} — ішкі диапазон. Ондай адрес интернетте көрінбейді.`;
 case 'cls':return `${ip}: бірінші октет ${a.ip.split('.')[0]}, ол ${cls(a.ip)} сыныбына жатады (${RANGE[cls(a.ip)]}). Құжатта ${a.cls} деп жазылған.`;
 case 'dup':{const j=ctx.journal.find(x=>x.ip===a.ip);return `${ip} журналда тұр: оны ${j?j.name:'басқа құрылғы'} алып қойған. Бір желіде екі бірдей IP болмайды.`}
 case 'exp':return `Динамикалық IP мерзімі <b>${hm(a.till)}</b>-де біткен, қазір ${hm(ctx.now)}.`;
 case 'pro':return `Мақсаты: «${a.purp}». Оған ${PURP.find(p=>p[0]===a.purp)[1].join(' не ')} керек, ал құжатта ${a.proto} тұр.`;
 }
 let s=`${ip} — бәрі дұрыс: `;const o=[];o.push('4 октет те 0–255 аралығында');
 if(a.visa==='ext')o.push('сыртқы адрес');else if(ctx.net)o.push(`желісі ${ctx.net[0]}`);
 if(a.cls)o.push(`сыныбы ${a.cls}`);if(a.dyn)o.push(`мерзімі ${hm(a.till)}-ге дейін`);if(a.proto)o.push(`${a.proto} мақсатына сай`);
 return s+o.join(', ')+'.'}
/* Ауысым жоспары: жаңа ереже 2 реттен, ескілері мен дұрыс құжаттар аралас */
function plan(day){const n=DAYS[day].n,nw=RULES.filter(r=>r.day===day).map(r=>r.id),old=RULES.filter(r=>r.day<day).map(r=>r.id);
 let v=[];if(day===7){v=shuf(old).slice(0,7)}
 else{nw.forEach(x=>v.push(x,x));if(day===1)v.push('oct','oct');shuf(old).slice(0,day<3?1:2).forEach(x=>v.push(x))}
 v=v.slice(0,Math.ceil(n*.62));const rest=Array(n-v.length).fill(null);
 let q=shuf(v.concat(rest));if(q[0]){const i=q.indexOf(null);q[i]=q[0];q[0]=null}return q}
function mkCtx(day,net){const D=DAYS[day],c={day,net:net||D.net,now:D.time+ri(0,14),journal:[],used:new Set()};
 if(day>=5){const nm=['Бас сервер','Кітапхана','Директор','Асхана'];for(let i=0;i<4;i++){let ip;do ip=hostIn(c.net);while(c.used.has(ip));c.used.add(ip);c.journal.push({ip,name:nm[i]})}}
 return c}

/* Тергеу: ҰБТ үлгісіндегі есептер */
const TH=[
 ['IPv4 адресінің ұзындығы неше бит?','32 бит',['128 бит','8 бит','64 бит'],'4 октет × 8 бит = 32 бит.'],
 ['IPv6 адресінің ұзындығы неше бит?','128 бит',['32 бит','64 бит','256 бит'],'IPv6 — 16 байт, яғни 128 бит.'],
 ['Компьютердің IP-адресін cmd терезесінде қай команда көрсетеді?','ipconfig',['format','dir','copy'],'Іске қосу → cmd → ipconfig.'],
 ['Провайдер әр қосылғанда бір ғана адрес береді. Бұл қандай IP?','Статикалық',['Динамикалық','Ішкі','Мультикаст'],'Статикалық (тұрақты) адрес уақыт өтсе де өзгермейді.'],
 ['Белгілі бір уақытқа ғана берілетін адрес қалай аталады?','Динамикалық',['Статикалық','Кең таратылатын','Маска'],'Динамикалық IP-дің қолданылу мерзімі шектеулі.'],
 ['Желіге қосылу мүмкіндігі бар кез келген құрылғы қалай аталады?','Түйін',['Маска','Октет','Хаттама'],'Телефон, принтер, маршрутизатор — бәрі түйін.'],
 ['Топтық хабар таратуға (мультикаст) арналған сынып қайсы?','D сыныбы',['A сыныбы','B сыныбы','C сыныбы'],'D сыныбы: 224–239.'],
 ['Ішкі қолдануға арналған корпоративтік IP-желі қалай аталады?','Intranet',['Internet','Провайдер','Домен'],'Intranet — ұйымның ішкі желісі.'],
 ['Деректерді толық әрі қатесіз беру үшін бекітілген ережелер —','Хаттама',['Маска','Түйін','Провайдер'],'Хаттама (протокол) — келісілген ережелер жиыны.'],
 ['Маскамен /24 деп жазу нені білдіреді?','Маскада 24 бірлік бар',['Маскада 24 нөл бар','Желіде 24 компьютер бар','24-октет'],'/n — маскадағы 1-лердің саны.'],
 ['C сыныбының әдепкі маскасы қандай?','255.255.255.0',['255.0.0.0','255.255.0.0','255.255.255.255'],'C: 24 бит желіге, 8 бит түйінге.'],
 ['Екі желілік картасы бар компьютерде неше IP болуы мүмкін?','Екі',['Тек бір','IP болмайды','Дәл төрт'],'IP компьютерге емес, интерфейске беріледі.']
];
function interro(day){
 const k=day<3?pick(['pre','th']):day<5?pick(['net','cnt','th','pre']):pick(['net','cnt','host','host','th','net']);
 const p=pick([25,26,27,28]),z=2**(32-p),m=256-z,base=`192.168.${ri(1,9)}`,h=(()=>{for(;;){const x=ri(3,252);if(x%z>0&&x%z<z-1&&x>=z)return x}})(),n=Math.floor(h/z)*z;
 if(k==='net')return {k,q:'Желі адресін тап. Соңғы октеті неше?',ip:`${base}.${h}`,mask:maskS(p),ans:n,show:`${base}.?`,ex:[`${h} = ${bin(h)}`,`${m} = ${bin(m)}`,`Көбейтеміз (ЖӘНЕ): ${bin(n)} = ${n}`,`Желі адресі: ${base}.${n}`]};
 if(k==='host')return {k,q:'Желідегі компьютер нөмірін тап.',ip:`${base}.${h}`,mask:maskS(p),ans:h-n,show:'№ ?',ex:[`Маска терістелсе: ${bin(m)} → ${bin(255-m)}`,`${bin(h)} ЖӘНЕ ${bin(255-m)} = ${bin(h-n)}`,`Не қысқасы: ${h} − ${n} = ${h-n}`]};
 if(k==='cnt'){const q=pick([22,23,24,25,26,27,28,29]),b=32-q;return {k,q:'Осы маскамен желіде ең көбі неше компьютер болады?',mask:maskS(q),ans:2**b-2,show:'K = ?',ex:[`Маскадағы нөлдер саны: ${b}`,`K = 2^${b} − 2 = ${2**b} − 2 = ${2**b-2}`,'2 адрес қызметтік: желі адресі және кең таратылатын.']}}
 if(k==='pre'){const q=pick([8,16,24,25,26,27,28]);return {k,q:'Маскада неше бірлік бар? (/n түріндегі n саны)',mask:maskS(q),ans:q,show:'/ ?',ex:[maskS(q).split('.').map(bin).join('.'),`Бірліктерді санаймыз: ${q}, яғни /${q}`]}}
 const t=pick(TH);return {k:'th',q:t[0],opts:shuf([t[1],...t[2]]),ans:t[1],ex:[t[3]]}}
const need=n=>{let b=2;while(2**b-2<n)b++;return 32-b};
root.NET={ri,pick,shuf,toN,toS,okIp,okMask,maskS,maskN,bin,pfx,netOf,priv,cls,RANGE,hm,RULES,DAYS,PURP,make,check,explain,plan,mkCtx,interro,need,hostIn,TH};
})(typeof window!=='undefined'?window:globalThis);
