/* InfoLight: әр ойынға қосылатын шағын скрипт.
   1) ортақ профильдегі атты ойынға береді, 2) соңғы ойынды есте сақтайды, 3) платформаға оралу батырмасын қосады. */
(function(){
  var me=document.currentScript,game=me&&me.getAttribute('data-game'),pos=(me&&me.getAttribute('data-pos'))||'bl';
  var KEY='infolight-v1',P={};
  try{P=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  P.visits=P.visits||{};
  if(game){P.last={g:game,t:Date.now()};P.visits[game]=(P.visits[game]||0)+1}
  /* ойындардың сақтау кілттері */
  var KEYS={detektiv:'infolaktika-buro-v1',atelier:'atelier-v1',algoritm:'algoritm-keruen-v1'};
  try{
    var k=KEYS[game];
    if(k){
      var o=JSON.parse(localStorage.getItem(k)||'null');
      if(P.name){ /* платформадағы атты ойынға беру */
        if(!o)o={};
        if(!o.name){o.name=P.name;if(P.group&&!o.group)o.group=P.group;localStorage.setItem(k,JSON.stringify(o))}
      }else if(o&&o.name){P.name=o.name;if(o.group)P.group=o.group}
    }
  }catch(e){}
  try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}
  function add(){
    if(document.getElementById('il-fab'))return;
    var a=document.createElement('a');a.id='il-fab';a.href='../../index.html';a.title='InfoLight — барлық ойындар';a.setAttribute('aria-label','InfoLight платформасына оралу');
    var v=pos.charAt(0)==='t'?'top:12px;':'bottom:14px;',h=pos.charAt(1)==='r'?'right:14px;':'left:14px;';
    a.style.cssText='position:fixed;'+v+h+'z-index:2147483000;display:flex;align-items:center;gap:8px;height:40px;padding:0 14px 0 6px;border-radius:999px;background:rgba(7,26,32,.88);border:1px solid rgba(150,226,214,.35);color:#E3F3F0;font:700 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;box-shadow:0 10px 30px -10px rgba(0,0,0,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:transform .15s,opacity .2s;opacity:.92';
    a.innerHTML='<span style="width:28px;height:28px;border-radius:50%;background:#FFB547;color:#17404E;display:grid;place-items:center;font:800 12px/1 system-ui,sans-serif;letter-spacing:-.5px">iL</span><span>InfoLight</span>';
    a.onmouseenter=function(){a.style.transform='translateY(-2px)';a.style.opacity='1'};a.onmouseleave=function(){a.style.transform='';a.style.opacity='.92'};
    document.body.appendChild(a);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
