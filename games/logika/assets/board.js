/* Схема тақтасы: SVG редакторы, ГОСТ және ANSI белгілері, модельдеу */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const W=960,H=560,GW=100,GH=64;
const ONE=new Set(['NOT']);
const NAMES={AND:'ЖӘНЕ',OR:'НЕМЕСЕ',NOT:'ЕМЕС',XOR:'XOR',IMP:'ИМПЛ.',EQ:'ЭКВИВ.',NAND:'ЖӘНЕ-ЕМЕС',NOR:'НЕМЕСЕ-ЕМЕС','?':'?'};
const FULL={AND:'Конъюнкция (ЖӘНЕ)',OR:'Дизъюнкция (НЕМЕСЕ)',NOT:'Инверсия (ЕМЕС)',XOR:'Қатаң дизъюнкция (XOR)',IMP:'Импликация',EQ:'Эквиваленция',NAND:'Шеффер штрихы (ЖӘНЕ-ЕМЕС)',NOR:'Пирс бағыттауышы (НЕМЕСЕ-ЕМЕС)'};
const OP={AND:'and',OR:'or',XOR:'xor',IMP:'imp',EQ:'eq',NAND:'nand',NOR:'nor'};
const FROMOP={and:'AND',or:'OR',xor:'XOR',imp:'IMP',eq:'EQ',nand:'NAND',nor:'NOR',not:'NOT'};
function ports(type){return {ins:ONE.has(type)?[[0,32]]:[[0,18],[0,46]],out:[GW,32]}}
/* ---------- белгілер ---------- */
function gateSVG(type,style,opts){
  opts=opts||{};
  const st=(x1,y,x2)=>`<line class="stub" x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>`;
  const bub=(cx,cy)=>`<circle class="bub" cx="${cx}" cy="${cy}" r="6"/>`;
  const ins=ONE.has(type)?[32]:[18,46];
  let s='';
  if(type==='?'){
    return ins.map(y=>st(0,y,14)).join('')+st(86,32,GW)+`<rect class="body unk" x="14" y="2" width="72" height="60" rx="6"/><text class="glbl" x="50" y="42">?</text>`;
  }
  if(style==='gost'){
    const inv=type==='NAND'||type==='NOR'||type==='NOT';
    const L={AND:'&',OR:'1',XOR:'=1',EQ:'=',IMP:'→',NAND:'&',NOR:'1',NOT:'1'}[type];
    s+=ins.map(y=>st(0,y,14)).join('');
    s+=`<rect class="body" x="14" y="2" width="72" height="60" rx="3"/><text class="glbl" x="50" y="${L.length>1?40:41}">${L}</text>`;
    s+=inv?bub(92,32)+st(98,32,GW):st(86,32,GW);
    return s;
  }
  /* ANSI / IEC сызба пішіндері */
  const AND='M12,6 H50 A26,26 0 0 1 50,58 H12 Z';
  const OR='M10,6 Q40,6 60,16 Q74,24 82,32 Q74,40 60,48 Q40,58 10,58 Q24,32 10,6 Z';
  switch(type){
    case 'AND':return ins.map(y=>st(0,y,12)).join('')+`<path class="body" d="${AND}"/>`+st(76,32,GW);
    case 'NAND':return ins.map(y=>st(0,y,12)).join('')+`<path class="body" d="${AND}"/>`+bub(82,32)+st(88,32,GW);
    case 'OR':return ins.map(y=>st(0,y,18)).join('')+`<path class="body" d="${OR}"/>`+st(82,32,GW);
    case 'NOR':return ins.map(y=>st(0,y,18)).join('')+`<path class="body" d="${OR}"/>`+bub(88,32)+st(94,32,GW);
    case 'XOR':return ins.map(y=>st(0,y,10)).join('')+`<path class="arc" d="M3,6 Q17,32 3,58"/><path class="body" d="${OR}"/>`+st(82,32,GW);
    case 'EQ':return ins.map(y=>st(0,y,10)).join('')+`<path class="arc" d="M3,6 Q17,32 3,58"/><path class="body" d="${OR}"/>`+bub(88,32)+st(94,32,GW);
    case 'IMP':return st(0,18,7)+st(0,46,18)+`<path class="body" d="${OR}"/>`+`<circle class="bub" cx="13" cy="18" r="5"/>`+st(82,32,GW)+`<text class="glbl sm" x="44" y="37">→</text>`;
    case 'NOT':return st(0,32,14)+`<path class="body" d="M14,8 L72,32 L14,56 Z"/>`+bub(78,32)+st(84,32,GW);
  }
  return '';
}
/* шағын белгі (анықтамалық, сәйкестендіру үшін) */
function icon(type,style,w){
  w=w||110;
  return `<svg class="gicon" viewBox="-6 -6 ${GW+12} ${GH+12}" width="${w}" height="${Math.round(w*(GH+12)/(GW+12))}" aria-label="${FULL[type]||type}">${gateSVG(type,style)}</svg>`;
}
/* ---------- тақта ---------- */
function create(host,o){
  o=Object.assign({vars:['A','B'],labels:{},outs:[{n:'F'}],style:'gost',allowed:null,locked:false,showNames:true,onChange:null,onPick:null},o||{});
  host.innerHTML='';
  const mob=window.innerWidth<700;
  let W=o.w||(mob?720:960);const H=o.h||(mob?620:560),HR=mob?18:11;
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','board');svg.setAttribute('role','application');svg.setAttribute('aria-label','Логикалық сызба тақтасы');
  host.appendChild(svg);
  const B={nodes:[],wires:[],inputs:{},sel:null,o,svg,seq:0,pending:null};
  function place(){
    const n=o.vars.length;
    o.vars.forEach((v,i)=>{let nd=B.nodes.find(x=>x.id==='in:'+v);if(!nd){nd={id:'in:'+v,k:'IN',v,x:70,y:0,fixed:1};B.nodes.push(nd)}nd.y=Math.round(H*(i+1)/(n+1))});
    const m=o.outs.length;
    o.outs.forEach((u,i)=>{let nd=B.nodes.find(x=>x.id==='out:'+u.n);if(!nd){nd={id:'out:'+u.n,k:'OUT',v:u.n,x:0,y:0,fixed:1};B.nodes.push(nd)}nd.x=W-70;nd.y=Math.round(H*(i+1)/(m+1))});
    o.vars.forEach(v=>{if(!(v in B.inputs))B.inputs[v]=0});
  }
  place();
  const node=id=>B.nodes.find(n=>n.id===id);
  const gates=()=>B.nodes.filter(n=>n.k==='G');
  function outPort(n){if(n.k==='IN')return [n.x+34,n.y];return [n.x+GW,n.y-GH/2+32]}
  function inPort(n,p){if(n.k==='OUT')return [n.x-36,n.y];const q=ports(n.type).ins[p];return [n.x+q[0],n.y-GH/2+q[1]]}
  function used(type){return gates().filter(g=>g.type===type&&!g.fixed).length}
  function remaining(type){if(!o.allowed)return Infinity;const a=o.allowed[type];if(a==null)return 0;if(a==='∞')return Infinity;return a-used(type)}
  /* ---------- модельдеу ---------- */
  function val(n,env,seen){
    seen=seen||new Set();if(seen.has(n.id))return null;seen.add(n.id);
    if(n.k==='IN')return env[n.v]?1:0;
    const ins=[],cnt=n.k==='OUT'?1:ports(n.type).ins.length;
    for(let p=0;p<cnt;p++){const w=B.wires.find(w=>w.t===n.id&&w.p===p);if(!w)return null;const v=val(node(w.f),env,new Set(seen));if(v==null)return null;ins.push(v)}
    if(n.k==='OUT')return ins[0];
    const ty=n.type==='?'?n.pick:n.type;if(!ty)return null;
    if(ty==='NOT')return ins[0]?0:1;
    return LG.OPF[OP[ty]](ins[0],ins[1]);
  }
  function evaluate(env){const r={};o.outs.forEach(u=>r[u.n]=val(node('out:'+u.n),env||B.inputs));return r}
  function ast(n){
    if(n.k==='IN')return {t:'v',n:n.v};
    const cnt=n.k==='OUT'?1:ports(n.type).ins.length,ch=[];
    for(let p=0;p<cnt;p++){const w=B.wires.find(w=>w.t===n.id&&w.p===p);if(!w)return null;const a=ast(node(w.f));if(!a)return null;ch.push(a)}
    if(n.k==='OUT')return ch[0];
    const ty=n.type==='?'?n.pick:n.type;if(!ty)return null;
    if(ty==='NOT')return {t:'not',a:ch[0]};
    return {t:OP[ty],a:ch[0],b:ch[1]};
  }
  function reach(fromId,toId){ /* fromId-ден toId-ге (алға) жол бар ма */
    const st=[fromId],seen=new Set();
    while(st.length){const c=st.pop();if(c===toId)return true;if(seen.has(c))continue;seen.add(c);B.wires.filter(w=>w.f===c).forEach(w=>st.push(w.t))}
    return false;
  }
  function connect(f,t,p){
    if(f===t)return false;
    if(reach(t,f)){B.flash='Тұйық сызба жасауға болмайды';return false}
    const ex=B.wires.find(w=>w.t===t&&w.p===p);
    if(ex&&ex.fixed)return false;
    B.wires=B.wires.filter(w=>!(w.t===t&&w.p===p));
    B.wires.push({f,t,p});changed();return true;
  }
  function changed(){draw();o.onChange&&o.onChange(B)}
  /* ---------- салу ---------- */
  function wirePath(a,b){const dx=Math.max(40,Math.abs(b[0]-a[0])*.5);return `M${a[0]},${a[1]} C${a[0]+dx},${a[1]} ${b[0]-dx},${b[1]} ${b[0]},${b[1]}`}
  function draw(){
    const env=B.inputs,vals={};
    B.nodes.forEach(n=>{if(n.k!=='OUT')vals[n.id]=val(n,env)});
    let s=`<defs><filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="bulbOn" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#FFF4D6"/><stop offset=".55" stop-color="#FFC861"/><stop offset="1" stop-color="#F29A1F"/></radialGradient></defs>`;
    /* сымдар */
    B.wires.forEach((w,i)=>{
      const a=outPort(node(w.f)),b=inPort(node(w.t),w.p),v=vals[w.f];
      const cls=v==null?'nil':v?'on':'off',d=wirePath(a,b);
      s+=`<path class="wire ${cls}${w.fixed?' fixed':''}" d="${d}"/>`+(v===1?`<path class="flow" d="${d}"/>`:'')+`<path class="whit" d="${d}" data-wire="${i}"/>`;
    });
    if(B.pending&&B.pending.pt){const a=outPort(node(B.pending.f));s+=`<path class="wire temp" d="${wirePath(a,B.pending.pt)}"/>`}
    /* түйіндер */
    B.nodes.forEach(n=>{
      if(n.k==='IN'){
        const v=env[n.v],lab=o.labels[n.v];
        s+=`<g class="sw ${v?'on':''}" data-node="${n.id}" transform="translate(${n.x},${n.y})">
          <rect class="swb" x="-34" y="-17" width="56" height="34" rx="17"/><circle class="knob" cx="${v?5:-17}" cy="0" r="12"/>
          <text class="vname" x="-46" y="6" text-anchor="end">${n.v}</text>
          ${lab?`<text class="vlab" x="-6" y="-26" text-anchor="middle">${esc(lab)}</text>`:''}
          <text class="vbit" x="-6" y="34" text-anchor="middle">${v}</text>
          <line class="stub" x1="22" y1="0" x2="34" y2="0"/><circle class="port out" cx="34" cy="0" r="5"/><circle class="phit" data-port="out" data-n="${n.id}" cx="34" cy="0" r="${HR+1}"/></g>`;
      }else if(n.k==='OUT'){
        const v=val(n,env),u=o.outs.find(x=>x.n===n.v)||{};
        s+=`<g class="lamp ${v===1?'on':v===0?'off':'nil'}" transform="translate(${n.x},${n.y})">
          <line class="stub" x1="-36" y1="0" x2="-22" y2="0"/>
          ${v===1?'<circle class="halo" r="46" filter="url(#glow)"/>':''}
          <circle class="bulb" r="22" ${v===1?'fill="url(#bulbOn)"':''}/><path class="fil" d="M-7,4 Q-3,-8 0,4 Q3,-8 7,4"/><rect class="cap" x="-10" y="20" width="20" height="10" rx="2"/>
          <text class="vname" x="36" y="6">${n.v}</text>${u.label?`<text class="vlab" x="0" y="-32" text-anchor="middle">${esc(u.label)}</text>`:''}
          <text class="vbit" x="0" y="48" text-anchor="middle">${v==null?'?':v}</text>
          <circle class="port in" cx="-36" cy="0" r="5"/><circle class="phit" data-port="in" data-n="${n.id}" data-p="0" cx="-36" cy="0" r="${HR+1}"/></g>`;
      }else{
        const v=vals[n.id],ty=n.type==='?'?(n.pick||'?'):n.type,pk=n.type==='?';
        s+=`<g class="gate ${B.sel===n.id?'sel':''} ${pk?'pick':''} ${n.fixed?'fixed':''} st-${v==null?'nil':v?'on':'off'}" data-node="${n.id}" transform="translate(${n.x},${n.y-GH/2})">
          <rect class="ghit" x="10" y="-6" width="80" height="76" rx="10"/>${gateSVG(ty,o.style)}
          ${o.showNames&&ty!=='?'?`<text class="gname" x="50" y="80">${NAMES[ty]}</text>`:''}`;
        const P=ports(n.type==='?'&&n.pick?n.pick:n.type);
        P.ins.forEach((q,p)=>{s+=`<circle class="port in" cx="${q[0]}" cy="${q[1]}" r="4.5"/><circle class="phit" data-port="in" data-n="${n.id}" data-p="${p}" cx="${q[0]}" cy="${q[1]}" r="${HR}"/>`});
        s+=`<circle class="port out ${v===1?'on':''}" cx="${GW}" cy="32" r="4.5"/><circle class="phit" data-port="out" data-n="${n.id}" cx="${GW}" cy="32" r="${HR}"/>`;
        if(B.sel===n.id&&!n.fixed&&!o.locked)s+=`<g class="del" data-del="${n.id}" transform="translate(92,-8)"><circle r="11"/><path d="M-4,-4 L4,4 M4,-4 L-4,4"/></g>`;
        s+='</g>';
      }
    });
    if(B.flash){s+=`<text class="flash" x="${W/2}" y="30" text-anchor="middle">${esc(B.flash)}</text>`;setTimeout(()=>{if(B.flash){B.flash=null;draw()}},1600)}
    svg.innerHTML=s;
  }
  function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  /* ---------- басқару ---------- */
  function pt(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=svg.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:0,y:0}}
  let drag=null;
  svg.addEventListener('pointerdown',e=>{
    const t=e.target,P=pt(e);
    const del=t.closest('[data-del]');if(del){removeNode(del.dataset.del);return}
    const port=t.closest('[data-port]');
    if(port&&!o.locked){
      e.preventDefault();
      if(port.dataset.port==='out'){B.pending={f:port.dataset.n,pt:[P.x,P.y],x0:e.clientX,y0:e.clientY};svg.setPointerCapture(e.pointerId);draw();return}
      if(port.dataset.port==='in'&&B.pending){connect(B.pending.f,port.dataset.n,+port.dataset.p||0);B.pending=null;draw();return}
      if(port.dataset.port==='in'){ /* кіріс портын басса — сымды алып тастау */
        const w=B.wires.find(w=>w.t===port.dataset.n&&w.p===(+port.dataset.p||0));if(w&&!w.fixed){B.wires=B.wires.filter(x=>x!==w);changed()}return}
    }
    if(B.pending){B.pending=null;draw()}
    const wh=t.closest('[data-wire]');
    if(wh&&!o.locked){const w=B.wires[+wh.dataset.wire];if(w&&!w.fixed){B.wires.splice(+wh.dataset.wire,1);changed()}return}
    const g=t.closest('[data-node]');
    if(g){
      const n=node(g.dataset.node);
      if(n.k==='IN'){if(!o.lockInputs){B.inputs[n.v]=B.inputs[n.v]?0:1;changed()}return}
      B.sel=n.id;
      drag={n,dx:P.x-n.x,dy:P.y-n.y,x0:e.clientX,y0:e.clientY,moved:false};svg.setPointerCapture(e.pointerId);draw();return;
    }
    if(B.sel){B.sel=null;draw()}
  });
  svg.addEventListener('pointermove',e=>{
    if(B.pending&&B.pending.pt){const P=pt(e);B.pending.pt=[P.x,P.y];draw();return}
    if(drag){
      if(Math.abs(e.clientX-drag.x0)+Math.abs(e.clientY-drag.y0)>4)drag.moved=true;
      if(!drag.moved||drag.n.fixed&&drag.n.k!=='G'||o.locked||drag.n.pin)return;
      const P=pt(e);drag.n.x=Math.max(130,Math.min(W-220,Math.round((P.x-drag.dx)/10)*10));drag.n.y=Math.max(50,Math.min(H-40,Math.round((P.y-drag.dy)/10)*10));draw();
    }
  });
  svg.addEventListener('pointerup',e=>{
    if(B.pending&&B.pending.pt){
      const el=document.elementFromPoint(e.clientX,e.clientY),port=el&&el.closest&&el.closest('[data-port="in"]');
      if(port){connect(B.pending.f,port.dataset.n,+port.dataset.p||0);B.pending=null;draw();return}
      if(Math.abs(e.clientX-B.pending.x0)+Math.abs(e.clientY-B.pending.y0)<6){B.pending.pt=null;draw();return} /* тап режимі: келесі тап кіріске */
      B.pending=null;draw();return;
    }
    if(drag){const n=drag.n,moved=drag.moved;drag=null;if(!moved&&n.type==='?'&&o.onPick)o.onPick(n,B);else if(moved)o.onChange&&o.onChange(B)}
  });
  svg.addEventListener('pointercancel',()=>{drag=null;if(B.pending){B.pending=null;draw()}});
  function removeNode(id){const n=node(id);if(!n||n.fixed)return;B.nodes=B.nodes.filter(x=>x!==n);B.wires=B.wires.filter(w=>w.f!==id&&w.t!==id);B.sel=null;changed()}
  function freeSpot(){
    for(let x=230;x<=W-310;x+=140)for(let y=80;y<=H-60;y+=110){if(!B.nodes.some(n=>Math.abs(n.x-x)<120&&Math.abs(n.y-y)<100))return [x,y]}
    return [300+Math.random()*300|0,100+Math.random()*360|0];
  }
  function addGate(type,at){
    if(o.locked||remaining(type)<=0)return null;
    const [x,y]=at||freeSpot();const n={id:'g'+(++B.seq),k:'G',type,x,y};B.nodes.push(n);B.sel=n.id;changed();return n;
  }
  /* өрнектен автоматты сызба */
  function buildFrom(list,opt){ /* list: [{n:'F',e:ast}] */
    opt=opt||{};
    B.nodes=B.nodes.filter(n=>n.k!=='G');B.wires=[];B.seq=0;
    const made=[];let maxD=1;
    function depth(e){if(e.t==='v')return 0;return 1+Math.max(depth(e.a),e.b?depth(e.b):0)}
    list.forEach(u=>maxD=Math.max(maxD,depth(u.e)));
    const colW=Math.max(125,Math.min(170,(W-400)/Math.max(1,maxD)));
    const need=200+(maxD-1)*colW+100+190;if(need>W){W=Math.ceil(need);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);place()}
    const memo={};
    function mk(e){
      if(e.t==='v')return {id:'in:'+e.n,y:node('in:'+e.n).y};
      const key=LG.toSrc(e);if(memo[key])return memo[key];
      const a=mk(e.a),b=e.b?mk(e.b):null,d=depth(e);
      const type=e.t==='not'?'NOT':FROMOP[e.t];
      const n={id:'g'+(++B.seq),k:'G',type,x:Math.round(200+(d-1)*colW),y:Math.round(b?(a.y+b.y)/2:a.y),fixed:1,real:type};
      B.nodes.push(n);made.push(n);
      B.wires.push({f:a.id,t:n.id,p:0,fixed:1});if(b)B.wires.push({f:b.id,t:n.id,p:1,fixed:1});
      return memo[key]={id:n.id,y:n.y};
    }
    list.forEach(u=>{const r=mk(u.e);B.wires.push({f:r.id,t:'out:'+u.n,p:0,fixed:1})});
    /* баған ішінде қабаттаспау */
    const cols={};made.forEach(n=>(cols[n.x]=cols[n.x]||[]).push(n));
    Object.values(cols).forEach(c=>{c.sort((a,b)=>a.y-b.y);for(let i=1;i<c.length;i++)if(c[i].y-c[i-1].y<96)c[i].y=c[i-1].y+96;
      const over=c[c.length-1].y-(H-50);if(over>0)c.forEach(n=>n.y-=over);c.forEach(n=>n.y=Math.max(50,n.y))});
    if(opt.hide){made.forEach((n,i)=>{if(opt.hide==='all'||opt.hide.includes(i)){n.type='?';n.pick=null}})}
    if(opt.unfix){made.forEach(n=>delete n.fixed);B.wires.forEach(w=>delete w.fixed)}
    B.sel=null;changed();return made;
  }
  function clear(){B.nodes=B.nodes.filter(n=>n.k!=='G'||n.fixed);B.wires=B.wires.filter(w=>w.fixed);B.sel=null;changed()}
  function setVars(vs,labels){o.vars=vs;if(labels)o.labels=labels;B.nodes=B.nodes.filter(n=>n.k!=='IN'||vs.includes(n.v));B.wires=B.wires.filter(w=>node(w.f)&&node(w.t));place();changed()}
  Object.assign(B,{draw,evaluate,addGate,remaining,used,countGates:()=>gates().filter(g=>!g.fixed||g.type==='?').length,allGates:()=>gates().length,
    ast:name=>ast(node('out:'+name)),buildFrom,clear,setVars,
    setStyle:s=>{o.style=s;draw()},setNames:v=>{o.showNames=v;draw()},
    setInputs:env=>{Object.assign(B.inputs,env);draw()},
    picks:()=>gates().filter(g=>g.type==='?'),
    snapshot:()=>JSON.stringify({n:B.nodes.filter(n=>n.k==='G'),w:B.wires,s:B.seq}),
    restore:j=>{try{const d=JSON.parse(j);B.nodes=B.nodes.filter(n=>n.k!=='G').concat(d.n);B.wires=d.w.filter(w=>node(w.f)&&node(w.t));B.seq=d.s;draw()}catch(e){}}});
  draw();
  return B;
}
window.BOARD={create,icon,gateSVG,NAMES,FULL,OP,FROMOP};
})();
