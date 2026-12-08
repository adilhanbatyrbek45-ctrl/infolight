/* Логика ядросы: өрнекті талдау, бағалау, ақиқат кестесі, әр түрлі белгілеу жүйелері */
(function(){
'use strict';
/* Өрнек жазу тілі (деректер үшін): A–D айнымалылар, ! — ЕМЕС, & — ЖӘНЕ, | — НЕМЕСЕ, ^ — XOR,
   > — импликация, = — эквиваленция, @ — NAND (Шеффер), # — NOR (Пирс), жақшалар. */
const LEVELS=[['='],['>'],['|','#'],['^'],['&','@']];
const SYM2OP={'&':'and','|':'or','^':'xor','>':'imp','=':'eq','@':'nand','#':'nor'};
function parse(src){
  const s=src.replace(/\s+/g,'');let i=0;
  function prim(){
    const c=s[i];
    if(c==='!'){i++;return {t:'not',a:prim()}}
    if(c==='('){i++;const e=lvl(0);if(s[i]!==')')throw new Error(') күтілді: '+src);i++;return e}
    if(/[A-Z]/.test(c)){i++;return {t:'v',n:c}}
    if(c==='0'||c==='1'){i++;return {t:'c',v:+c}}
    throw new Error('Күтпеген таңба «'+c+'» ішінде: '+src);
  }
  function lvl(k){
    if(k>=LEVELS.length)return prim();
    let a=lvl(k+1);
    while(i<s.length&&LEVELS[k].includes(s[i])){const op=SYM2OP[s[i++]];const b=lvl(k+1);a={t:op,a,b}}
    return a;
  }
  const e=lvl(0);if(i!==s.length)throw new Error('Артық таңба: '+src);return e;
}
const OPF={and:(a,b)=>a&b,or:(a,b)=>a|b,xor:(a,b)=>a^b,imp:(a,b)=>(!a|b)?1:0,eq:(a,b)=>a===b?1:0,nand:(a,b)=>(a&b)?0:1,nor:(a,b)=>(a|b)?0:1};
function ev(e,env){
  if(typeof e==='string')e=parse(e);
  switch(e.t){case 'v':return env[e.n]?1:0;case 'c':return e.v;case 'not':return ev(e.a,env)?0:1;default:return OPF[e.t](ev(e.a,env),ev(e.b,env))}
}
function vars(e,set){set=set||new Set();if(typeof e==='string')e=parse(e);if(e.t==='v')set.add(e.n);else if(e.a){vars(e.a,set);if(e.b)vars(e.b,set)}return [...set].sort()}
function rows(vs){const n=vs.length,out=[];for(let m=0;m<(1<<n);m++){const env={};vs.forEach((v,k)=>env[v]=(m>>(n-1-k))&1);out.push(env)}return out}
function table(e,vs){if(typeof e==='string')e=parse(e);vs=vs||vars(e);return rows(vs).map(env=>({env,f:ev(e,env)}))}
function same(e1,e2,vs){vs=vs||[...new Set(vars(e1).concat(vars(e2)))].sort();return rows(vs).every(env=>ev(e1,env)===ev(e2,env))}
const PREC={v:9,c:9,not:8,and:6,nand:6,xor:5,or:4,nor:4,imp:3,eq:2};
/* Белгілеу жүйелері */
const NOT_STY={
  math:a=>'¬'+a,kaz:a=>'ЕМЕС '+a,prog:a=>'NOT '+a,tech:null,amp:a=>'!'+a
};
const NOTATIONS={
  math:{name:'Математикалық',short:'∧ ∨ ¬',and:'∧',or:'∨',xor:'⊕',imp:'→',eq:'↔',nand:'↑',nor:'↓'},
  kaz:{name:'Қазақша сөзбен',short:'ЖӘНЕ, НЕМЕСЕ',and:'ЖӘНЕ',or:'НЕМЕСЕ',xor:'ҚАТАҢ НЕМЕСЕ',imp:'→',eq:'↔',nand:'ЖӘНЕ-ЕМЕС',nor:'НЕМЕСЕ-ЕМЕС'},
  prog:{name:'Бағдарламалау',short:'AND, OR, NOT',and:'AND',or:'OR',xor:'XOR',imp:'IMP',eq:'EQV',nand:'NAND',nor:'NOR'},
  tech:{name:'Техникалық (Буль)',short:'· + ¯',and:'·',or:'+',xor:'⊕',imp:'⇒',eq:'≡',nand:'|',nor:'↓'},
  amp:{name:'Символдық',short:'& | !',and:'&',or:'|',xor:'^',imp:'⇒',eq:'⇔',nand:'NAND',nor:'NOR'}
};
function render(e,sty){
  if(typeof e==='string')e=parse(e);sty=sty||'math';const N=NOTATIONS[sty];
  function r(e,parentP,side,pop){
    let s,p=PREC[e.t];
    if(e.t==='v')return e.n;
    if(e.t==='c')return String(e.v);
    if(e.t==='not'){
      if(sty==='tech')return '<span class="ov">'+r(e.a,0)+'</span>';
      const inner=r(e.a,PREC.not,'r');s=NOT_STY[sty](inner);
      if(sty==='kaz'||sty==='prog')p=PREC.not; /* сөзбен ЕМЕС — жақшамен */
      return s;
    }
    const a=r(e.a,p,'l',e.t),b=r(e.b,p,'r',e.t);
    s=a+' '+N[e.t]+' '+b;
    const need=parentP>0&&(p<parentP||pop!==e.t||(side==='r'&&!(e.t==='and'||e.t==='or'||e.t==='xor')));
    return need?'('+s+')':s;
  }
  return r(e,0);
}
/* Кестеден СДНФ (жетілдірілген дизъюнктивті қалыпты түр) */
function sdnf(tbl,vs){
  const ones=tbl.filter(r=>r.f);
  if(!ones.length)return '0';
  if(ones.length===tbl.length)return '1';
  return ones.map(r=>'('+vs.map(v=>r.env[v]?v:'!'+v).join('&')+')').join('|');
}
/* Кездейсоқ өрнек (тренажер үшін) */
function random(vs,depth,ops){
  ops=ops||['and','or','not','imp','eq','xor'];
  const pick=a=>a[Math.random()*a.length|0];
  function g(d){
    if(d<=0||Math.random()<.18)return {t:'v',n:pick(vs)};
    const op=pick(ops);
    if(op==='not'){const a=g(d-1);return a.t==='not'?a:{t:'not',a}}
    return {t:op,a:g(d-1),b:g(d-1)};
  }
  let e,tries=0;
  do{e=g(depth);tries++}while((vars(e).length<Math.min(2,vs.length)||e.t==='v'||e.t==='not'&&e.a.t==='v')&&tries<50);
  return e;
}
function toSrc(e){
  const S={and:'&',or:'|',xor:'^',imp:'>',eq:'=',nand:'@',nor:'#'};
  if(e.t==='v')return e.n;if(e.t==='c')return String(e.v);
  if(e.t==='not')return '!'+(e.a.t==='v'?e.a.n:'('+toSrc(e.a)+')');
  return '('+toSrc(e.a)+S[e.t]+toSrc(e.b)+')';
}
window.LG={parse,ev,vars,rows,table,same,render,sdnf,random,toSrc,NOTATIONS,OPF};
})();
