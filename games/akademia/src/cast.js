/* Код академиясы — кейіпкерлердің сыртқы түрі */
import {T,V,C,W,Build,Char} from './world.js';
const hue=(h,o={})=>(a,s,l)=>s<.12?[a,s,l]:[h,Math.min(1,s*(o.s||1)),l*(o.l||1)];
/* белгілі бір түс аралығын ғана ауыстыру */
const only=(a0,a1,h,o={})=>(a,s,l)=>(a0<a1?a>=a0&&a<=a1:a>=a0||a<=a1)&&s>.12?[h,Math.min(1,s*(o.s||1)),Math.min(1,l*(o.l||1))]:[a,s,l];
const HU=[[.105,1.15,1.15],[.56,.8,1.35],[.99,1.05,.95],[.47,.95,.95]];
export function pupil(ru=0,o={}){const[h,s,l]=HU[ru];const c=new Char('Mage',{show:['Mage_Hat','1H_Wand'],key:'p'+ru,col:{Cape:hue(h,{s,l}),Hat:only(.0,.14,h,{s,l}),Body:only(.86,.99,h,{s,l})},...o});return c}
export function saule(o={}){const g=only(.2,.5,.53,{s:.55,l:2.6});const c=new Char('Rogue',{noShadow:true,key:'s',col:{Body:g,ArmLeft:g,ArmRight:g,LegLeft:g,LegRight:g,Cape:(a,s,l)=>[.49,.62,Math.min(.8,l*2)]},...o});c.noSh=true;
  /* тақия, үкі, бұрым */
  const b=new Build(3);b.ao=()=>1;b.cyl(.46,.5,.26,0,.93,.02,'#1a8f98',{n:22,m:'gloss',j:0});b.cyl(.47,.47,.05,0,1.07,.02,'#e8b04a',{n:22,m:'gold',j:0});b.cyl(.515,.52,.06,0,.82,.02,'#e8b04a',{n:22,m:'gold',j:0});for(let i=0;i<8;i++){const a=i/8*6.283;b.sph(.045,Math.sin(a)*.5,.95,.02+Math.cos(a)*.5,'#ffe2a6',{m:'gold',n:7,n2:5})}for(let i=0;i<7;i++){const a=(i-3)*.24;b.add(new T.ConeGeometry(.055,.5,5),'#f4f7ff',{p:[a*.22,1.33,.02-Math.abs(a)*.05],r:[-.12,0,-a*1.1],j:.03})}
  const g2=new T.Group();b.done(g2);g2.traverse(m=>{if(m.isMesh)m.castShadow=false});c.bone('head').add(g2);c.cap=g2;
  const br=new Build(4);br.ao=()=>1;for(let i=0;i<8;i++)br.sph(.15-.008*i,.3+Math.sin(i*1.2)*.03,.2-i*.17,-.4-.05*Math.sin(i*.5),'#8a4a30',{n:8,n2:6,j:.05,s:[1,1.05,1]});br.sph(.09,.3,-1.16,-.42,'#e8b04a',{m:'gold',n:8,n2:6});const g3=new T.Group();br.done(g3);g3.traverse(m=>{if(m.isMesh)m.castShadow=false});c.bone('head').add(g3);c.name='s';return c}
export function dauren(o={}){const k=(a,s,l)=>s<.1?[a,s,l]:a>.48&&a<.7?[.52,.55,l*.62]:a<.12?[a,s,l]:[a,s,l];const c=new Char('Barbarian',{key:'d',hide:['Barbarian_Hat'],col:{Body:k,ArmLeft:k,ArmRight:k,Cape:()=>[.51,.6,.17]},...o});c.wear('Mage','Mage_Hat','head',{key:'d',col:(a,s,l)=>s<.12?[a,s,l]:a<.14?[.11,.75,l*1.1]:[.53,.55,l*.62]});c.wear('Mage','2H_Staff','handslot.r');c.name='d';return c}
export function aisulu(o={}){const k=only(.2,.5,.89,{s:.75,l:1.25});const c=new Char('Rogue_Hooded',{key:'a',col:{Body:k,ArmLeft:k,ArmRight:k,LegLeft:k,LegRight:k,Head_Hooded:k,Cape:()=>[.08,.75,.3]},...o});c.name='a';return c}
export function batyr(o={}){const k=(a,s,l)=>[.62,.12,Math.min(.5,.05+l*.55)];const c=new Char('Knight',{key:'t',show:['Knight_Helmet','1H_Sword','Badge_Shield'],s:1.5,col:{Body:k,ArmLeft:k,ArmRight:k,LegLeft:k,LegRight:k,Head:k,Cape:()=>[.99,.6,.12],Helmet:k,Sword:k,Shield:k},...o});
  const e=new T.Group();for(const s of[-1,1]){const m=new T.Mesh(new T.SphereGeometry(.075,10,8),new T.MeshBasicMaterial({color:C('#ff7a3a').multiplyScalar(3)}));m.position.set(s*.2,.42,.5);e.add(m)}c.bone('head').add(e);c.eye=e;c.name='t';return c}
