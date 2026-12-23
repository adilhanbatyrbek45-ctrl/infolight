/* IP-кеден: дыбыс — бәрі WebAudio-мен синтезделеді, реплика ғана voice.bin-нен */
(function(){
'use strict';
let C=null,M,S,V,MU,ready=null,buf=null,cur=null,nextT=0,step=0,tm=null,mood=0;
const cache={},opt={music:true,sfx:true,voice:true};
function boot(){if(C){if(C.state==='suspended')C.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;C=new A();
 M=C.createDynamicsCompressor();M.connect(C.destination);
 S=C.createGain();S.gain.value=.6;S.connect(M);V=C.createGain();V.gain.value=1.15;V.connect(M);MU=C.createGain();MU.gain.value=.2;MU.connect(M);
 if(window.VOICE)ready=fetch('voice.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{buf=b}).catch(()=>{});
 sync()}
const now=()=>C.currentTime;
let NB=null;function noise(){if(!NB){NB=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=C.createBufferSource();s.buffer=NB;s.loop=true;return s}
function tone(f,t,d,o){o=o||{};const a=C.createOscillator(),g=C.createGain();a.type=o.type||'sine';a.frequency.setValueAtTime(f,t);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.3,t+(o.a||.005));g.gain.exponentialRampToValueAtTime(.0008,t+d);a.connect(g);g.connect(o.out||S);a.start(t);a.stop(t+d+.02)}
function hiss(t,d,f,q,v,o){o=o||{};const n=noise(),b=C.createBiquadFilter(),g=C.createGain();b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);n.connect(b);b.connect(g);g.connect(o.out||S);n.start(t);n.stop(t+d)}
/* домбыра шегі: Karplus–Strong */
const pk={};function pluck(f,t,v){const k=Math.round(f);if(!pk[k]){const sr=C.sampleRate,N=Math.round(sr/f),L=sr*1.3|0,b=C.createBuffer(1,L,sr),d=b.getChannelData(0);for(let i=0;i<N;i++)d[i]=(Math.random()*2-1)*(i<N*.5?1:.5);for(let i=N;i<L;i++)d[i]=(d[i-N]+d[i-N+1])*.4975;pk[k]=b}
 const s=C.createBufferSource(),g=C.createGain(),l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;s.buffer=pk[k];g.gain.value=v;s.connect(l);l.connect(g);g.connect(MU);s.start(t)}
const FX={
 click(t){tone(900,t,.05,{type:'square',v:.06})},
 paper(t){hiss(t,.22,2400,.8,.35,{to:5200})},
 step(t){for(let i=0;i<4;i++)tone(130+i%2*22,t+i*.17,.07,{v:.22,to:70})},
 stampOk(t){tone(150,t,.18,{v:.9,to:45});hiss(t,.09,900,.6,.8);tone(660,t+.16,.12,{type:'triangle',v:.2});tone(990,t+.25,.22,{type:'triangle',v:.2})},
 stampNo(t){tone(130,t,.22,{v:1,to:38});hiss(t,.12,600,.6,1);tone(210,t+.16,.2,{type:'square',v:.09,to:150})},
 gate(t){hiss(t,.5,420,3,.3,{to:900});tone(90,t,.5,{type:'sawtooth',v:.05,to:180})},
 bad(t){tone(196,t,.24,{type:'sawtooth',v:.16});tone(147,t+.2,.4,{type:'sawtooth',v:.16})},
 alarm(t){for(let i=0;i<3;i++){tone(620,t+i*.34,.16,{type:'square',v:.11});tone(440,t+i*.34+.17,.16,{type:'square',v:.11})}},
 coin(t){tone(988,t,.08,{type:'square',v:.08});tone(1319,t+.07,.28,{type:'square',v:.08})},
 slip(t){for(let i=0;i<7;i++)hiss(t+i*.07,.05,3200,2,.25)},
 bark(t){tone(620,t,.09,{type:'square',v:.16,to:320});tone(720,t+.17,.1,{type:'square',v:.16,to:300})},
 ping(t){tone(1400,t,.6,{v:.2});tone(1400,t+.03,.9,{v:.06})},
 miss(t){tone(300,t,.3,{v:.18,to:140})},
 place(t){tone(260,t,.1,{type:'triangle',v:.4,to:390});hiss(t,.05,1500,1,.3)},
 win(t){[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.11,.35,{type:'triangle',v:.24}))},
 lose(t){[392,330,262,196].forEach((f,i)=>tone(f,t+i*.18,.4,{type:'sawtooth',v:.09}))},
 xray(t){tone(200,t,.5,{type:'sawtooth',v:.05,to:900})},
 thunder(t){hiss(t,1.8,120,.5,.9,{type:'lowpass',to:50})}};
function fx(n){if(!opt.sfx||!C)return;try{FX[n](now()+.005)}catch(e){}}
/* фондық бит: домбыра + бас + барабан, ля-минор пентатоника */
const SC=[220,261.6,293.7,329.6,392,440,523.3],PT=[[0,-1,2,-1,4,-1,3,2,0,-1,2,3,5,-1,4,-1],[1,-1,3,-1,5,4,-1,3,1,-1,3,-1,4,-1,2,-1],[0,-1,4,-1,5,-1,6,5,4,-1,3,-1,2,-1,1,-1],[2,-1,3,2,0,-1,-1,1,2,-1,4,3,2,-1,0,-1]],BS=[110,87.3,98,110];
function beat(){if(!C||!opt.music)return;const s16=60/(mood?96:84)/4;while(nextT<now()+.3){const b=Math.floor(step/16)%4,i=step%16,t=nextT+(i%2?s16*.14:0),n=PT[(b+Math.floor(step/64))%4][i];
  if(n>=0&&Math.random()<.86)pluck(SC[n]*(mood&&i%8===4?.5:1),t,.55+Math.random()*.25);
  if(i%8===0||i===10)tone(BS[b],t,.34,{v:.5,out:MU,type:'triangle'});
  if(i===0||i===8)tone(105,t,.16,{v:.75,to:42,out:MU});if(i===4||i===12)hiss(t,.12,1700,.7,.34,{out:MU});if(i%2===0)hiss(t,.03,7500,1,.13,{out:MU});
  nextT+=s16;step++}}
function sync(){if(!C)return;clearInterval(tm);if(opt.music){nextT=now()+.1;tm=setInterval(beat,90)}MU.gain.setTargetAtTime(opt.music?.2:0,now(),.1)}
document.addEventListener('visibilitychange',()=>{if(!C)return;if(document.hidden){C.suspend();clearInterval(tm)}else C.resume().then(sync)});
function stop(){if(cur){try{cur.stop()}catch(e){}cur=null}}
/* реплика; rate — кейіпкердің дауыс биіктігі. Дауыс кезінде музыка басылады */
function say(k,rate,kind){stop();if(!opt.voice||!C||!window.VOICE||!VOICE[k])return Promise.resolve(0);const my=say.n=(say.n||0)+1;
 return (ready||Promise.resolve()).then(()=>{if(!buf)return 0;const [o,l]=VOICE[k];return cache[k]||(cache[k]=C.decodeAudioData(buf.slice(o,o+l)))}).then(b=>{if(!b||my!==say.n)return 0;
  const s=C.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;let n=s;
  const h=C.createBiquadFilter();h.type='highpass';h.frequency.value=kind==='dev'?260:110;n.connect(h);n=h;
  if(kind==='dev'){const p=C.createBiquadFilter();p.type='peaking';p.frequency.value=1700;p.gain.value=5;n.connect(p);n=p}
  if(kind==='spoof'){const d=C.createDelay();d.delayTime.value=.026;const g=C.createGain();g.gain.value=.55;n.connect(d);d.connect(g);g.connect(V)}
  n.connect(V);s.start();cur=s;MU.gain.setTargetAtTime(opt.music?.09:0,now(),.08);
  const dur=b.duration/(rate||1);s.onended=()=>{if(cur===s){cur=null;MU.gain.setTargetAtTime(opt.music?.2:0,now(),.25)}};return dur}).catch(()=>0)}
window.AU={boot,fx,say,stop,opt,set(k,v){opt[k]=v;if(k==='music')sync();if(k==='voice'&&!v)stop()},mood(m){mood=m}};
})();
