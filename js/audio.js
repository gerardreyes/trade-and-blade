// All sound is synthesised: no files to load.
let A=null,out,mus,mute=false,mood='town',step=0,nextT=0,noiseB;
export function startAudio(){if(A){A.resume();return}try{A=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  out=A.createGain();out.gain.value=mute?0:.6;const lim=A.createDynamicsCompressor();out.connect(lim).connect(A.destination);mus=A.createGain();mus.gain.value=.32;mus.connect(out);
  noiseB=A.createBuffer(1,A.sampleRate*.6,A.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nextT=A.currentTime+.1}
export const setMute=m=>{mute=m;if(A)out.gain.setTargetAtTime(m?0:.6,A.currentTime,.03)};
export const setMood=m=>{mood=m};
export const pauseAudio=h=>{if(A)h?A.suspend():A.resume()};
function tone(f,t,d,type='sine',v=.2,to,dst=out){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(dst);o.start(t);o.stop(t+d+.02)}
function hiss(t,d,f,v=.2,q=1,type='bandpass',to){const s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noiseB;b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.1);s.stop(t+d)}
const S={
  swing:t=>hiss(t,.16,900,.14,1.5,'bandpass',2600),chop:t=>{tone(190,t,.12,'triangle',.4,80);hiss(t,.07,1300,.28)},mine:t=>{tone(1150,t,.13,'square',.06,900);tone(2300,t,.18,'sine',.1);hiss(t,.05,3200,.24)},
  sweet:t=>{tone(880,t,.12,'triangle',.18);tone(1320,t+.05,.2,'triangle',.18)},break:t=>{hiss(t,.4,700,.4,.6,'lowpass',160);tone(120,t,.3,'triangle',.4,45)},weak:t=>tone(150,t,.12,'square',.08,110),
  item:t=>{tone(760,t,.09,'sine',.16);tone(1140,t+.06,.14,'sine',.16)},step:t=>hiss(t,.05,500,.05),swap:t=>{tone(520,t,.08,'triangle',.13);tone(780,t+.05,.11,'triangle',.13)},
  hit:t=>{tone(240,t,.1,'square',.13,90);hiss(t,.08,1800,.26)},big:t=>{tone(150,t,.25,'sawtooth',.2,50);hiss(t,.2,900,.35)},hurt:t=>tone(330,t,.2,'sawtooth',.16,140),bow:t=>{tone(420,t,.1,'triangle',.22,180);hiss(t,.1,2600,.1)},magic:t=>{tone(620,t,.22,'sine',.18,1240);tone(930,t+.03,.2,'triangle',.08,1800)},
  boom:t=>{tone(110,t,.55,'sine',.6,32);hiss(t,.5,600,.5,.5,'lowpass',90)},ice:t=>[1500,2000,2600].forEach((f,i)=>tone(f,t+i*.04,.25,'triangle',.09)),roll:t=>hiss(t,.2,500,.13,.8,'bandpass',1200),
  splash:t=>hiss(t,.4,1100,.3,.7,'bandpass',400),bite:t=>{tone(980,t,.08,'square',.12);tone(980,t+.12,.08,'square',.12)},reel:t=>tone(1500,t,.02,'square',.03),snap:t=>{hiss(t,.09,4000,.3);tone(500,t,.25,'triangle',.18,120)},
  forge:t=>{tone(1700,t,.3,'sine',.12);tone(2570,t,.22,'sine',.08);hiss(t,.04,3600,.25)},saw:t=>hiss(t,.2,1700,.13,2,'bandpass',900),stir:t=>tone(300,t,.09,'sine',.18,420),miss:t=>tone(200,t,.18,'square',.09,130),
  done:t=>[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.08,.28,'triangle',.18)),level:t=>[523,659,784,1047,1319].forEach((f,i)=>{tone(f,t+i*.09,.4,'triangle',.18);tone(f/2,t+i*.09,.3,'sine',.12)}),rank:t=>[392,523,659,784,1047,1319].forEach((f,i)=>tone(f,t+i*.1,.55,'square',.07)),
  tap:t=>tone(600,t,.05,'triangle',.12),no:t=>{tone(220,t,.09,'square',.08);tone(180,t+.09,.12,'square',.08)},coin:t=>{tone(1240,t,.06,'square',.07);tone(1660,t+.06,.2,'square',.07)},eat:t=>[0,.12,.24].forEach(d=>hiss(t+d,.05,1500,.2)),ko:t=>[440,370,311,233].forEach((f,i)=>tone(f,t+i*.16,.3,'triangle',.18)),roar:t=>{tone(95,t,.8,'sawtooth',.32,55);hiss(t,.7,300,.3,.8)}};
export const sfx=n=>{if(A&&!mute&&A.state==='running')S[n]?.(A.currentTime)};
// Music: a small generative tune per mood.
const M={town:{b:.30,ch:[[0,4,7,11],[5,9,12,16],[2,5,9,12],[7,11,14,17]],r:60,ld:[7,9,11,12,14,16],p:.55,w:'triangle'},
  meadow:{b:.26,ch:[[0,7,12,16],[9,12,16,21],[5,9,12,17],[7,11,14,19]],r:57,ld:[12,14,16,19,21,24],p:.42,w:'triangle'},
  fight:{b:.17,ch:[[0,3,7,12],[0,3,7,10],[8,12,15,20],[7,10,14,17]],r:50,ld:[12,15,17,19,22,24],p:.6,w:'square'},
  boss:{b:.145,ch:[[0,3,7,12],[1,5,8,13],[0,3,7,12],[10,13,17,20]],r:45,ld:[12,13,15,19,20,24],p:.75,w:'sawtooth'}};
const F=n=>440*2**((n-69)/12);let last=2;
export function musicTick(){if(!A||mute||A.state!=='running')return;const m=M[mood];if(nextT<A.currentTime-.5)nextT=A.currentTime+.05;
  while(nextT<A.currentTime+.25){const c=m.ch[(step>>4)%4],i=step%16,hot=mood==='fight'||mood==='boss';
    if(i%8===0)tone(F(m.r+c[0]-12),nextT,m.b*7,'sine',.34,null,mus);if(hot&&i%4===0){tone(120,nextT,.14,'sine',.5,45,mus)}if(hot&&i%2===0)tone(F(m.r+c[0]),nextT,m.b*1.5,'sawtooth',.09,null,mus);
    if(i%2===0||hot)tone(F(m.r+c[(i>>1)%4]),nextT,m.b*2.6,'triangle',.13,null,mus);
    if(Math.random()<m.p*(i%4===0?1:i%2===0?.55:.14)){last=Math.max(0,Math.min(5,last+((Math.random()*5|0)-2)));tone(F(m.r+m.ld[last]+(mood==='town'?0:0)),nextT,m.b*3.2,m.w,m.w==='triangle'?.17:.05,null,mus)}
    step++;nextT+=m.b}}
