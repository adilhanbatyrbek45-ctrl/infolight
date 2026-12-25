/* 23:47 — дыбыс: синтез (WebAudio) + voice.bin */
(function(){'use strict';
let C=null,M,S,V,MU,buf=null,ready=null,cur=null,ringT=0,tm=null,nt=0,st=0,lvl=0;const cache={},opt={music:true,sfx:true,voice:true};
function boot(){if(C){if(C.state==='suspended')C.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();M=C.createDynamicsCompressor();M.connect(C.destination);const g=v=>{const x=C.createGain();x.gain.value=v;x.connect(M);return x};S=g(.6);V=g(1.2);MU=g(opt.music?.24:0);
 ready=fetch('voice.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{buf=b}).catch(()=>{});sync()}
const now=()=>C.currentTime;let NB;
function nz(){if(!NB){NB=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=C.createBufferSource();s.buffer=NB;s.loop=true;return s}
function T(f,t,d,o){o=o||{};const a=C.createOscillator(),g=C.createGain();a.type=o.type||'sine';a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.3,t+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0008,t+d);a.connect(g);g.connect(o.out||S);a.start(t);a.stop(t+d+.03)}
function H(t,d,f,q,v,o){o=o||{};const n=nz(),b=C.createBiquadFilter(),g=C.createGain();b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(b);b.connect(g);g.connect(o.out||S);n.start(t);n.stop(t+d)}
const FX={tap(t){T(1100,t,.04,{v:.09})},pop(t){T(520,t,.09,{v:.22,to:880})},sent(t){T(700,t,.08,{v:.16,to:1200})},
 buzz(t){for(let i=0;i<2;i++){T(92,t+i*.24,.17,{type:'square',v:.13});H(t+i*.24,.17,170,2,.3)}},
 ring(t){[[659,0],[784,.13],[988,.26],[784,.39],[1175,.52],[988,.65]].forEach(([f,d])=>{T(f,t+d,.3,{v:.2,type:'triangle'});T(f*2,t+d,.12,{v:.05})});T(88,t,.35,{type:'square',v:.07});T(88,t+.5,.35,{type:'square',v:.07})},
 pick(t){T(440,t,.1,{v:.18});T(660,t+.09,.14,{v:.18})},hang(t){for(let i=0;i<3;i++)T(425,t+i*.3,.18,{v:.15})},
 ok(t){T(784,t,.12,{v:.2,type:'triangle'});T(1175,t+.1,.26,{v:.2,type:'triangle'})},bad(t){T(210,t,.2,{type:'sawtooth',v:.13});T(155,t+.17,.35,{type:'sawtooth',v:.13})},
 glitch(t){for(let i=0;i<9;i++)T(80+Math.random()*1500,t+i*.045,.04,{type:'square',v:.08});H(t,.45,2500,.5,.32,{to:300})},
 lock(t){H(t,.05,1800,2,.6);T(190,t+.05,.12,{v:.5,to:80})},tick(t){T(2300,t,.025,{v:.12,type:'square'})},
 boom(t){T(70,t,1.5,{v:1,to:30});H(t,.8,150,.6,.5,{type:'lowpass'})},hb(t){T(62,t,.13,{v:.7,to:40});T(56,t+.22,.15,{v:.5,to:36})},
 clue(t){[523,622,784,1047].forEach((f,i)=>T(f,t+i*.12,.5,{v:.15,type:'triangle'}))},win(t){[392,523,659,784,1047].forEach((f,i)=>T(f,t+i*.13,.6,{v:.18,type:'triangle'}))},lose(t){[330,277,233,196].forEach((f,i)=>T(f,t+i*.22,.6,{v:.14,type:'triangle'}))},del(t){H(t,.25,900,1,.5,{to:200});T(300,t,.2,{v:.2,to:90})},bell(t){[523.3,1046.5,1318,1568].forEach((f,i)=>T(f,t,3-i*.4,{v:.2/(i+1)}))}};
function fx(n){if(!opt.sfx||!C)return;try{FX[n](now()+.005);if(navigator.vibrate&&(n==='buzz'||n==='ring'||n==='bad'))navigator.vibrate(n==='bad'?60:[120,80,120])}catch(e){}}
function ring(on){clearInterval(ringT);if(on){fx('ring');ringT=setInterval(()=>fx('ring'),1500)}}
/* түнгі музыка: баяу пад + сирек пернелер; lvl өскен сайын импульс қосылады */
const CH=[[110,130.8,164.8,246.9],[87.3,130.8,174.6,220],[98,146.8,174.6,233.1],[82.4,123.5,164.8,207.7]],ME=[659,587,523,494,440,392,523,587];
function beat(){if(!C||!opt.music)return;const s8=60/72/2;while(nt<now()+.5){const b=Math.floor(st/16)%4,i=st%16,t=nt;if(i===0)CH[b].forEach((f,k)=>T(f,t,s8*17,{v:.17,a:1.2,out:MU,type:k?'triangle':'sine'}));if((i*5+b*3)%7===0&&Math.random()<.75){const f=ME[(st*3+b)%8];T(f,t,1.6,{v:.2,out:MU});T(f,t+s8*1.5,1.3,{v:.07,out:MU})}
  if(lvl>0&&i%2===0)T(CH[b][0]/(i%8===0?2:1),t,.22,{v:.42,out:MU,type:'triangle'});if(lvl>1&&i%8===4)H(t,.12,1500,.7,.3,{out:MU});if(lvl>1)H(t,.03,7000,1,.1,{out:MU});nt+=s8;st++}}
function sync(){if(!C)return;clearInterval(tm);if(opt.music){nt=now()+.1;tm=setInterval(beat,120)}MU.gain.setTargetAtTime(opt.music?.24:0,now(),.1)}
document.addEventListener('visibilitychange',()=>{if(!C)return;if(document.hidden){C.suspend();clearInterval(tm)}else C.resume().then(sync)});
function stop(){say.n=(say.n||0)+1;if(cur){try{cur.stop()}catch(e){}cur=null}}
function say(k){stop();const v=VO[k],c=CAST[v[0]],est=(window.VOICE&&VOICE[k]?VOICE[k][2]:v[1].length/14)/c[1],my=say.n;if(!C||!opt.voice||!window.VOICE)return Promise.resolve({dur:est,on:false});
 return (ready||Promise.resolve()).then(()=>{if(!buf)return null;const [o,l]=VOICE[k];return cache[k]||(cache[k]=C.decodeAudioData(buf.slice(o,o+l)))}).then(b=>{if(!b||my!==say.n)return{dur:est,on:false};const s=C.createBufferSource();s.buffer=b;s.playbackRate.value=c[1];let n=s;const F=(t,f,q,g)=>{const x=C.createBiquadFilter();x.type=t;x.frequency.value=f;if(q)x.Q.value=q;if(g)x.gain.value=g;n.connect(x);n=x};const m=c[2];
  if(m==='tel'||m==='fake'){F('highpass',330);F('lowpass',3400);F('peaking',1500,1,5)}else if(m==='msg'){F('highpass',160);F('peaking',2200,1,3)}else F('highpass',80);
  if(m==='tun'||m==='fake'){const d=C.createDelay();d.delayTime.value=m==='tun'?.031:.012;const g=C.createGain();g.gain.value=m==='tun'?.6:.45;n.connect(d);d.connect(g);g.connect(V);if(m==='fake'){const l=C.createOscillator(),lg=C.createGain();l.frequency.value=5.5;lg.gain.value=.02;l.connect(lg);lg.connect(s.playbackRate);l.start();l.stop(now()+20)}}
  n.connect(V);s.start();cur=s;MU.gain.setTargetAtTime(opt.music?.1:0,now(),.08);s.onended=()=>{if(cur===s){cur=null;MU.gain.setTargetAtTime(opt.music?.24:0,now(),.3)}};return{dur:b.duration/c[1],on:true}}).catch(()=>({dur:est,on:false}))}
window.AU={boot,fx,say,stop,ring,opt,level(x){lvl=x},set(k,v){opt[k]=v;if(k==='music')sync();if(k==='voice'&&!v)stop()}};})();
