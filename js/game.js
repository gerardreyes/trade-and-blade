// The game itself: input, hero, gathering, fishing, fighting, camera, loop.
import * as T from 'three';
import {JOBS,ITEMS,NODES,FISH,MONSTERS,SKILLS,RANKS} from './data.js';
import * as L from './logic.js';
import {makePerson,posePerson,makeMonster,mesh,toolMesh,ball,cyl,cone,lump,flashMat,redMat,toon,fadeMat} from './models.js';
import {buildWorld,collide,H,TOWN,POND,ARENA,SPOTS} from './world.js';
import {makeFx} from './fx.js';
import {startAudio,sfx,setMute,setMood,musicTick,pauseAudio} from './audio.js';
import {makeUI} from './ui.js';
import {cloudLoad,cloudSave} from './cloud.js';

const $=id=>document.getElementById(id),KEY='trade-and-blade-save',TEST=/[?&]test/.test(location.search);
const PI=Math.PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,R=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(R(a,b+1));
const wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI},turn=(a,b,k)=>a+wrap(b-a)*Math.min(1,k),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),dirTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);

/* ---------- setup ---------- */
const gl=new T.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,320),world=buildWorld(scene),fx=makeFx(scene,H),over=$('over'),o2=over.getContext('2d');
let dprCap=2,VW=1,VH=1,od=1;
function resize(){VW=innerWidth;VH=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio||1,dprCap));gl.setSize(VW,VH,false);od=Math.min(devicePixelRatio||1,2);over.width=VW*od;over.height=VH*od;cam.aspect=VW/VH;cam.fov=VW<VH?62:50;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const G={S:L.newState(),ctx:{type:'free'},sweetOff:9,fishing:null,playing:false};
const hero={x:0,y:0,z:34,ry:PI,sp:0,act:null,inv:0,energy:100,cd:[0,0],combo:0,comboT:0,buffs:{},queue:false};
const camS={yaw:0,pitch:.48,d:8.6,manual:0,zoom:1,x:0,y:1,z:34,shake:0};
let time=0,day=.16,foes=[],shots=[],later=[],nums=[],combatT=0,idleT=0,person=null,personKey='',cheerT=0;
const cache=new Map(),npcs=[];

/* ---------- save ---------- */
let lastSave=0;
G.save=(force)=>{if(!G.playing)return;const S=G.S;S.at=Date.now();S.pos=[+hero.x.toFixed(1),+hero.z.toFixed(1)];lastSave=time;const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch{}cloudSave(j,force)};
const readLocal=()=>{try{return L.loadState(localStorage.getItem(KEY)||'')}catch{return null}};
G.reset=()=>{G.playing=false;ui.close();camS.zoom=1;G.ctx={type:'free'};ui.title(null,titleCb)};
G.toggleMute=()=>{G.S.mute=!G.S.mute;setMute(G.S.mute);G.save()};

/* ---------- hero look: job changes are only a model swap, so they are instant ---------- */
function look(job){const S=G.S,tool=L.equipped(S,job).id,armor=ITEMS[L.equipped(S,'armor').id].tier,key=[job,tool,JOBS[job].g==='fight'?armor:0,S.look.skin,S.look.hair,S.look.style].join();
  if(key===personKey)return;let p=cache.get(key);if(!p){p=makePerson({job,...S.look,armor,tool});cache.set(key,p);if(cache.size>24){const [k,v]=cache.entries().next().value;if(v!==person){cache.delete(k)}}}
  if(person)scene.remove(person);person=p;personKey=key;scene.add(p);placeHero()}
G.refreshHero=()=>{look(G.S.job);ui.hud()};
function setJob(job){const S=G.S;if(S.job===job)return;S.job=job;look(job);sfx('swap');fx.burst(hero.x,hero.y+.8,hero.z,[JOBS[job].c,'#ffffff'],12,{sp:2.4,up:2.2,g:2,life:.45});ui.hud()}
const placeHero=()=>{person.position.set(hero.x,hero.y,hero.z);person.rotation.y=hero.ry};
const groundY=(x,z)=>{const dx=x-(POND.x-14.5),dz=z-(POND.z+6),a=.36,u=dx*Math.cos(a)-dz*Math.sin(a),v=dx*Math.sin(a)+dz*Math.cos(a);return u>-.4&&u<5.4&&Math.abs(v)<1?.2:Math.max(H(x,z),-.45)};

/* ---------- rewards ---------- */
const COLS=id=>ITEMS[id].i[1];
function gain(id,n,at){L.gain(G.S,id,n);ui.got(id,n);if(at)for(let i=0;i<Math.min(n,5);i++)fx.fly(at.x,(at.y??H(at.x,at.z))+1,at.z,COLS(id),()=>hero);sfx('item')}
function xp(job,n){const S=G.S,up=L.addXp(S,job,n);if(up){levelUp(job)}}
function levelUp(job){const S=G.S;sfx('level');ui.banner(`${JOBS[job].n} Lv ${S.jobs[job].lv}`,JOBS[job].g==='fight'?'More health and power':JOBS[job].g==='make'?'New recipes may be open':'Stronger swings');fx.burst(hero.x,hero.y+1,hero.z,['#ffd23f','#fff',JOBS[job].c],34,{sp:4,up:6});fx.ring(hero.x,hero.y,hero.z,3,'#ffd23f',.6);S.hp=L.maxHp(S)}
G.ranked=j=>{sfx('rank');ui.banner(`${JOBS[j].n} ${RANKS[G.S.rank[j]]}`,'Rank up!',2600);fx.burst(hero.x,hero.y+1.2,hero.z,['#ffd23f','#ff9cc0','#6fe3d6'],50,{sp:5,up:7});act('cheer',1.2);G.save(1);ui.hud()};
G.checkStory=()=>{const S=G.S;let q;while(q=L.advanceStory(S)){if(q.coin){setTimeout(()=>sfx('coin'),300);ui.banner('Goal done',`${q.coin} coins`)}if(!L.storyOf(S))setTimeout(()=>ui.banner('Meadow cleared!','The forest road comes next. Nine Master ranks are waiting.',5000),2200)}ui.hud()};
const num=(x,y,z,t,c,big)=>nums.push({x,y,z,t,c,big,l:1});

/* ---------- actions ---------- */
function act(type,t,o={}){hero.act={type,t:0,dur:t,k:0,...o};return hero.act}
const busy=()=>hero.act&&hero.act.t<hero.act.dur*(hero.act.free??.86);
function pressAction(down){startAudio();
  if(ui.isMaking()){ui.press(down);return}if(!G.playing||ui.open)return;
  if(G.fishing){const f=G.fishing;if(down&&f.st==='bite'){f.st='fight';f.t=0;f.run=false;f.next=1;sfx('splash')}else if(down&&f.st==='wait'&&f.t>.4)endFish('Reeled in early');return}
  if(down){input.kind=G.ctx.type;doAction()}}
function doAction(){if(hero.ko)return;if(busy()){hero.queue=true;return}hero.queue=false;const c=G.ctx;
  if(c.type==='node')return c.ref.D.pick?pick(c.ref):swing(c.ref);
  if(c.type==='station'){hero.ry=dirTo(hero,c.ref);setJob(c.ref.job);G.at=c.ref;stop();sfx('tap');return ui.craft(c.ref.job,c.ref.n)}
  if(c.type==='npc'){hero.ry=dirTo(hero,c.ref);c.ref.face=dirTo(c.ref,hero);G.at=c.ref;stop();sfx('tap');return ui.talk(c.ref)}
  if(c.type==='water')return startFish();
  attack()}
function pick(n){hero.ry=dirTo(hero,n);act('pick',.42,{hit:.2,fn(){if(n.dead)return;n.dead=n.D.time;n.g.visible=false;for(const k in n.D.drop)gain(k,ri(...n.D.drop[k]),n);xp('cook',n.D.xp)}})}
function swing(n){const job=n.D.job;setJob(job);hero.ry=dirTo(hero,n);act(job==='miner'?'chop':'side',.56,{hit:.3,node:n,fn(){if(!n.dead)hitNode(n,job)}});setTimeout(()=>sfx('swing'),150)}
const sweetGap=n=>Math.abs(wrap(dirTo(n,hero)-n.sweet));
function hitNode(n,job){const S=G.S,h=L.gatherHit(S,job,n.D.tier,sweetGap(n),hero.buffs.gather?hero.buffs.gather.v:1),before=n.hp;n.hp-=h.dmg;n.shake=1;const wood=job==='woodcutter',px=lerp(n.x,hero.x,.55),pz=lerp(n.z,hero.z,.55),y=n.g.position.y;
  sfx(h.weak?'weak':wood?'chop':'mine');fx.burst(px,y+1,pz,wood?['#e2b77c','#a06a34']:[ITEMS[Object.keys(n.D.drop)[0]].i[2],'#9a8f86','#fff'],h.grade===2?16:8,{sp:3});if(wood&&n.leaf)fx.burst(n.x,y+3*n.base,n.z,n.kind==='maple'?['#ee6b35','#f79a45']:['#57b34f','#7cc95a'],6,{sp:2,up:1,g:3,life:1.1,r:.11});
  num(px,y+1.7,pz,Math.round(h.dmg),h.grade===2?'#ffd23f':h.weak?'#b9b3c4':'#ffffff',h.grade===2);
  if(h.grade===2&&!h.weak){sfx('sweet');L.count(S,'sweet:'+job);camS.shake=Math.max(camS.shake,.12)}
  if(h.grade<2&&!h.weak&&!S.count['sweet:'+job]&&!n.told){n.told=1;ui.banner('Walk to the glint','Hits on the weak spot do three times more')}
  if(h.weak&&n.told!==2){n.told=2;ui.banner('Too hard for this tool',`Make a copper ${wood?'axe':'pickaxe'} at the forge`)}
  if(n.D.boss&&Math.floor(before/n.max*5)!==Math.floor(n.hp/n.max*5)&&n.hp>0){n.sweet=wrap(n.sweet+R(1.4,3.4));num(n.x,y+3,n.z,'The weak spot moved!','#ffd23f')}
  if(n.hp<=0){n.dead=n.D.time;n.fall=.001;n.fallA=dirTo(hero,n);n.solid.off=true;sfx('break');fx.burst(n.x,y+1,n.z,wood?['#e2b77c','#a06a34','#7cc95a']:['#9a8f86','#b7aca2',ITEMS[Object.keys(n.D.drop)[0]].i[2]],n.D.boss?60:20,{sp:4.5,up:5});for(const k in n.D.drop)gain(k,ri(...n.D.drop[k])+(h.grade===2&&!n.D.boss?1:0),n);L.count(S,'node:'+n.kind);xp(job,n.D.xp);if(n.D.boss){camS.shake=.6;ui.banner(n.D.n+' falls!','A rare find',3000)}G.checkStory()}ui.hud()}

/* ---------- fishing ---------- */
const bobber=mesh([[ball(.12,12,8),'#f2553d',[0,.05,0]],[ball(.115,12,8),'#ffffff',[0,-.02,0]],[cyl(.015,.015,.2,5),'#2a1c33',[0,.22,0]]]);bobber.visible=false;scene.add(bobber);
const lineG=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(36),3)),lineO=new T.Line(lineG,new T.LineBasicMaterial({color:'#ffffff'}));lineO.frustumCulled=false;lineO.visible=false;scene.add(lineO);
const swimmer=mesh([[ball(.3,12,8),'#ffb02e',[0,0,0],[0,0,0],[.6,.55,1.7]],[cone(.3,.5,6),'#fff0b8',[0,0,-.65],[PI/2,0,0],[.35,1,1]]]);swimmer.visible=false;scene.add(swimmer);
let kingT=0;
function startFish(){setJob('angler');stop();const S=G.S,lv=S.jobs.angler.lv,tier=L.toolTier(S,'angler');hero.ry=dirTo(hero,POND);const d=dist(hero,POND),k=Math.min(6,d-3.5),kind=lv>=5&&kingT<=0?'king_carp':(tier>=2||lv>=4)&&Math.random()<.5?'mooncarp':'silverfin';
  if(kind==='king_carp')kingT=240;G.fishing={st:'cast',t:0,kind,F:FISH[kind],p:0,need:FISH[kind].need,ten:0,bx:hero.x+Math.sin(hero.ry)*k,bz:hero.z+Math.cos(hero.ry)*k,wait:R(1.3,3),run:false,next:1};act('throw',.7);setTimeout(()=>sfx('swing'),250)}
function endFish(msg){G.fishing=null;bobber.visible=lineO.visible=swimmer.visible=false;ui.fish(null);hero.act=null;if(msg)ui.banner(msg,'',1100);hero.lock=.25}
function tickFish(dt){const f=G.fishing;if(!f)return;f.t+=dt;const S=G.S,F=f.F,moving=Math.hypot(input.x,input.y)>.5;
  if(f.st==='cast'&&f.t>.6){f.st='wait';f.t=0;sfx('splash');fx.burst(f.bx,-.3,f.bz,'#d5f6ff',10,{sp:1.6})}
  else if(f.st==='wait'){if(moving&&f.t>.3)return endFish();if(f.t>f.wait){f.st='bite';f.t=0;sfx('bite');fx.burst(f.bx,-.3,f.bz,'#ffffff',12,{sp:2});if(F.boss)ui.banner('The King Carp!','Hold on',1500)}}
  else if(f.st==='bite'){if(f.t>1.25)return endFish('It got away')}
  else if(f.st==='fight'){f.next-=dt;if(f.next<=0){f.run=!f.run;f.next=f.run?R(.8,1.5)*Math.sqrt(F.wild):R(1.1,2.2);if(f.run){sfx('splash');fx.burst(f.bx,-.3,f.bz,'#ffffff',9,{sp:2.4})}}
    const pow=(15+L.power(S,'angler')*.75)*(hero.buffs.gather?hero.buffs.gather.v:1),hold=input.act;f.p+=dt*(hold?(f.run?pow*.25:pow):f.run?-9:-3);f.p=Math.max(0,f.p);f.ten=clamp(f.ten+dt*(hold?(f.run?95*F.wild:16):-85),0,100);f.click=(f.click||0)-dt;if(hold&&f.click<0){sfx('reel');f.click=.09}
    if(f.ten>=100){sfx('snap');return endFish('The line snapped')}
    if(f.p>=f.need){sfx('done');const at={x:f.bx,y:0,z:f.bz};fx.burst(f.bx,-.2,f.bz,'#d5f6ff',22,{sp:3,up:5});endFish();gain(f.kind,1,at);L.count(S,'fish');xp('angler',F.xp);act('cheer',.9);if(F.boss)ui.banner('King Carp landed!','A dish fit for a feast',3000);G.checkStory();return}}
  ui.fish(f);const pull=f.st==='fight'?(input.act?.5:.15)+f.ten/220:0;if(f.st!=='cast')hero.act={type:'reel',t:0,dur:9,k:0,pull,free:0};
  const wob=f.st==='bite'||f.st==='fight',sw=f.st==='fight'?f.p/f.need:0,ex=lerp(f.bx,hero.x+Math.sin(hero.ry)*1.6,sw*.75)+(wob?Math.sin(time*(f.run?9:4))*(f.run?.7:.25):0),ez=lerp(f.bz,hero.z+Math.cos(hero.ry)*1.6,sw*.75);bobber.visible=lineO.visible=true;
  const tip=person.localToWorld(new T.Vector3(.27,f.st==='cast'?1.6:2.1+pull*.3,f.st==='cast'?.6:1.5-pull*.5));let k=1;if(f.st==='cast')k=clamp((f.t-.32)/.28,0,1);bobber.position.set(lerp(tip.x,ex,k),lerp(tip.y,-.36+(wob?-.12:Math.sin(time*2.5)*.04),k)+Math.sin(k*PI)*1.2,lerp(tip.z,ez,k));bobber.scale.setScalar(k?1:.01);
  swimmer.visible=f.st==='fight';swimmer.position.set(ex+.4,-.52,ez);swimmer.rotation.y=time*2;swimmer.scale.setScalar(F.boss?2.4:F.tier>1?1.2:.8);
  const a=lineG.attributes.position;for(let i=0;i<12;i++){const q=i/11;a.setXYZ(i,lerp(tip.x,bobber.position.x,q),lerp(tip.y,bobber.position.y,q)-Math.sin(q*PI)*(f.st==='fight'&&input.act?.05:.45),lerp(tip.z,bobber.position.z,q))}a.needsUpdate=true}

/* ---------- making: the hero really works the anvil ---------- */
G.onMake=job=>{const s=G.at;if(s){const d=Math.max(1.05,dist(hero,s));hero.x=s.x-Math.sin(hero.ry)*d;hero.z=s.z-Math.cos(hero.ry)*d}G.crafting=job};
G.onStrike=s=>{const a=G.at;if(a)fx.burst(a.x,H(a.x,a.z)+1.05,a.z,s===1?['#ffd23f','#fff']:['#ff9a3a','#e8c084'],s===1?22:8,{sp:3,up:4})};
G.onMade=r=>{G.crafting=null;if(!r)return;look(G.S.job);act('cheer',1);for(const j of r.ups)levelUp(j);G.checkStory();G.save()};
G.onClose=()=>{G.at=null;G.crafting=null;hero.lock=.15};
G.eat=id=>{const S=G.S,I=ITEMS[id];if(!id||hero.ko||!L.spend(S,id,1))return;S.hp=Math.min(L.maxHp(S),S.hp+I.heal);sfx('eat');act('eat',.6);num(hero.x,hero.y+1.9,hero.z,'+'+I.heal,'#8ff07a',1);if(I.buff){hero.buffs[I.buff[0]]={v:I.buff[1],t:I.buff[2],n:I.n};ui.banner(I.n,I.d.split(', ')[1])}ui.hud()};
G.goHome=()=>{if(G.fishing)endFish();Object.assign(hero,{x:0,z:35,ry:PI,act:null});camS.yaw=0;calm()};
const calm=()=>foes.forEach(m=>{m.angry=false;m.st='idle';fx.clear(m.marks)});

/* ---------- fighting ---------- */
const near=(r,arc,ang=hero.ry)=>foes.filter(m=>!m.dead&&dist(m,hero)<r+m.r&&(!arc||Math.abs(wrap(dirTo(hero,m)-ang))<arc));
function target(range){let b=null,bs=1e9;for(const m of foes){if(m.dead)continue;const d=dist(m,hero)-m.r;if(d>range)continue;const s=d+(m.angry?0:4)+Math.abs(wrap(dirTo(hero,m)-hero.ry))*1.2;if(s<bs){bs=s;b=m}}return b}
const RANGE={guardian:2.4,archer:13,mage:11};
const atk=()=>L.power(G.S,G.S.fight)*(hero.buffs.atk?hero.buffs.atk.v:1);
function attack(){const S=G.S,f=S.fight;setJob(f);const t=target(f==='guardian'?4.6:RANGE[f]);if(t)hero.ry=dirTo(hero,t);
  if(f==='guardian'){const n=hero.comboT>0?hero.combo:0,last=n===2;hero.combo=(n+1)%3;hero.comboT=.9;const d=t?dist(t,hero)-t.r:0;
    act(last?'over':'slash',last?.56:.4,{n,hit:last?.24:.15,push:t&&d>1.1?Math.min(3,d-1)/.2:.8,pt:.2,fn(){let c=0;for(const m of near(last?2.7:2.3,1.25)){hurtFoe(m,atk()*(last?1.7:1),{kb:last?5:1.6});c++}if(last)fx.ring(hero.x+Math.sin(hero.ry)*1.4,hero.y,hero.z+Math.cos(hero.ry)*1.4,2.2,'#ffffff',.3);if(!c)return;camS.shake=Math.max(camS.shake,last?.2:.08)}});arcFx(last);setTimeout(()=>sfx('swing'),last?160:60)}
  else if(f==='archer')act('shoot',.46,{hit:.24,fn(){sfx('bow');shoot('arrow',t,1)}});
  else act('cast',.6,{hit:.28,fn(){sfx('magic');shoot('bolt',t,1.12)}})}
const slashM=new T.Mesh(new T.RingGeometry(1.1,2.3,24,1,-.95,1.9).rotateX(-PI/2).rotateY(PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));scene.add(slashM);slashM.visible=false;let slashT=0;
function arcFx(big){later.push({t:big?.2:.1,fn(){slashM.visible=true;slashT=.16;slashM.scale.setScalar(big?1.2:1);slashM.position.set(hero.x,hero.y+.85,hero.z);slashM.rotation.y=hero.ry-PI/2}})}
const arrowG=mesh([[cyl(.025,.025,.8,5),'#8a5a34',[0,0,0],[PI/2,0,0]],[cone(.07,.18,5),'#e6eef8',[0,0,.46],[PI/2,0,0]],[cone(.09,.2,4),'#f2553d',[0,0,-.38],[PI/2,0,0]]]).geometry,boltG=mesh([[lump(.2,1,.1,1),'#ffffff']]).geometry;
const boltM=new T.MeshBasicMaterial({color:'#b48af0'}),dustM=new T.MeshBasicMaterial({color:'#ff7ad0'});
function shoot(kind,t,mul,o={}){const a=(o.a||0)+(t?dirTo(hero,t):hero.ry),arrow=kind==='arrow',m=new T.Mesh(arrow?arrowG:boltG,arrow?toon:boltM);const s={kind,x:hero.x+Math.sin(a)*.6,y:hero.y+.9,z:hero.z+Math.cos(a)*.6,a,sp:arrow?24:14,l:arrow?.75:1.1,t:o.a?null:t,mul,m,mine:true,hit:new Set(),...o,a0:a};s.a=a;s.vy=t?((t.y+(t.D.fly?1.1:.6*(t.D.boss?2.4:1)))-s.y)/Math.max(.1,dist(t,hero)/s.sp):0;m.position.set(s.x,s.y,s.z);scene.add(m);shots.push(s)}
function skill(i){startAudio();if(!G.playing||ui.open||G.fishing||hero.ko)return;const S=G.S,f=S.fight,K=SKILLS[f][i];if(busy()&&hero.act.type!=='slash')return;if(hero.cd[i]>0||hero.energy<K.e){sfx('no');return}
  setJob(f);hero.cd[i]=K.cd;hero.energy-=K.e;L.count(S,'skill:'+f);const t=target(f==='guardian'?7:14);if(t)hero.ry=dirTo(hero,t);
  if(K.id==='bash')act('bash',.42,{push:15,pt:.24,hit:.2,inv:.3,fn(){sfx('big');fx.ring(hero.x,hero.y,hero.z,2.6,'#9fc0ff');for(const m of near(2.6,1.7))hurtFoe(m,atk()*1.9,{kb:4,stun:m.D.boss?.8:2.2});camS.shake=.25}});
  if(K.id==='whirl'){act('whirl',.8,{hit:.12,move:.7,fn(){}});for(const d of [.15,.4,.65])later.push({t:d,fn(){sfx('swing');fx.ring(hero.x,hero.y+.6,hero.z,3.4,'#ffffff',.25);for(const m of near(3.2))hurtFoe(m,atk()*1.1,{kb:1.5})}})}
  if(K.id==='triple')act('shoot',.5,{hit:.24,fn(){sfx('bow');shoot('arrow',t,1.25);shoot('arrow',t,1.25,{a:.16});shoot('arrow',t,1.25,{a:-.16})}});
  if(K.id==='leap')act('shoot',.62,{hit:.36,push:-13,pt:.32,hop:1,inv:.45,fn(){sfx('bow');sfx('big');shoot('arrow',t,3,{pierce:1,big:1})}});
  if(K.id==='frost')act('cast',.6,{hit:.26,fn(){sfx('ice');fx.ring(hero.x,hero.y,hero.z,5.5,'#bfefff',.5);fx.burst(hero.x,hero.y+.5,hero.z,['#bfefff','#ffffff'],40,{sp:8,up:2});for(const m of near(5.2))hurtFoe(m,atk()*1.3,{frz:m.D.boss?1:3})}});
  if(K.id==='meteor')act('cast',.7,{hit:.3,fn(){const p=t&&!t.dead?{x:t.x,z:t.z}:{x:hero.x+Math.sin(hero.ry)*6,z:hero.z+Math.cos(hero.ry)*6},m=mesh([[lump(.7,1,.2,2),'#ffcf3a'],[lump(.55,1,.2,3),'#ff8a3a',[.2,.5,0]]],null);sfx('magic');fx.ring(p.x,H(p.x,p.z),p.z,3.3,'#ffcf3a',.9);scene.add(m);let k=0;later.push({t:.85,tick(dt){k+=dt/.85;const y=H(p.x,p.z);m.position.set(p.x+(1-k)*7,y+(1-k)*15,p.z+(1-k)*5);m.rotation.x+=dt*9;fx.burst(m.position.x,m.position.y,m.position.z,['#ffcf3a','#ff8a3a'],2,{sp:.6,up:.5,g:1,life:.4,r:.2})},fn(){scene.remove(m);const y=H(p.x,p.z);sfx('boom');camS.shake=.5;fx.burst(p.x,y+.4,p.z,['#ffcf3a','#ff8a3a','#fff'],46,{sp:7,up:6});fx.ring(p.x,y,p.z,3.8,'#ffcf3a',.4);for(const q of foes)if(!q.dead&&dist(q,p)<3.4+q.r)hurtFoe(q,atk()*3.6,{kb:4,from:p})}})}});
  ui.hud()}
function dodge(){startAudio();if(!G.playing||ui.open||hero.ko)return;if(G.fishing)return endFish();if(hero.act?.type==='roll')return;if(hero.energy<18){sfx('no');return}hero.energy-=18;const m=moveDir();if(m.l>.2)hero.ry=m.a;act('roll',.46,{push:11,pt:.4,inv:.38});sfx('roll');fx.burst(hero.x,hero.y+.1,hero.z,'#e9dcc0',8,{sp:1.6,up:1})}
function hurtFoe(m,d,o={}){if(m.dead)return;const crit=Math.random()<.1;d=Math.max(1,Math.round(d*R(.92,1.08)*(crit?1.6:1)*(m.stun>0?1.25:1)));m.hp-=d;m.flash=.09;m.punch=1;m.angry=true;m.calmT=0;combatT=4;const y=m.y+(m.D.boss?3.2:1.4);num(m.x+R(-.3,.3),y,m.z,d,crit?'#ffd23f':'#ffffff',crit);fx.burst(m.x,y-.6,m.z,['#ffffff','#ffd0a0'],7,{sp:3.4});sfx(crit?'big':'hit');
  if(o.stun)m.stun=Math.max(m.stun,o.stun);if(o.frz){m.frz=o.frz}if(o.stun||o.frz){if(!m.D.boss||o.stun>1){fx.clear(m.marks);m.st='chase';m.cd=.6}}
  if(o.kb&&!m.D.boss){const a=o.from?dirTo(o.from,m):dirTo(hero,m);m.kx=Math.sin(a)*o.kb;m.kz=Math.cos(a)*o.kb}
  if(m.hp<=0)slay(m)}
function slay(m){const S=G.S,D=m.D,f=S.fight;m.dead=D.time;m.die=.001;fx.clear(m.marks);sfx('break');fx.burst(m.x,m.y+.8,m.z,['#ffffff','#ffe9b0','#d9c0ff'],D.boss?80:18,{sp:D.boss?8:4,up:5});
  for(const k in D.drop){const [a,b,p]=D.drop[k];if(Math.random()<p)gain(k,ri(a,b),m)}S.coins+=D.lv*2+(D.boss?120:0);L.count(S,'kill:'+m.kind);L.count(S,'kill:'+f);if(D.boss){L.count(S,'boss:'+f);ui.banner(D.n+' is beaten!','',3200);camS.shake=.8;act('cheer',1.6);for(const x of foes)if(x.temp&&!x.dead){x.hp=0;x.dead=1e9;x.die=.001}}xp(f,D.xp);G.checkStory();ui.hud()}
function hurtHero(a,from,kb=5){const S=G.S;if(hero.inv>0||hero.ko||hero.lock>5)return;const d=L.takeHit(a,L.defense(S)+(hero.buffs.def?hero.buffs.def.v:0));S.hp-=d;hero.inv=.7;hero.red=.16;camS.shake=.3;combatT=4;sfx('hurt');num(hero.x,hero.y+1.9,hero.z,d,'#ff7a66',1);if(G.fishing)endFish();const A=dirTo(from,hero);hero.kx=Math.sin(A)*kb;hero.kz=Math.cos(A)*kb;
  if(S.hp<=0){S.hp=0;hero.ko=2.4;act('ko',2.4,{free:1});stop();sfx('ko');ui.banner('Knocked out','Hearthwick will patch you up. You keep everything.',2400);calm();later.push({t:1.7,fn(){$('fade').style.opacity=1}},{t:2.4,fn(){S.hp=L.maxHp(S);G.goHome();hero.ko=0;$('fade').style.opacity=0;G.save();ui.hud()}})}ui.hud()}

/* ---------- monsters ---------- */
function addFoe(kind,x,z,temp){const D=MONSTERS[kind],g=makeMonster(kind),m={kind,D,x,z,hx:x,hz:z,y:H(x,z),ry:R(-3,3),hp:D.hp,r:D.r,g,st:'idle',t:R(0,3),cd:1,stun:0,frz:0,flash:0,punch:0,kx:0,kz:0,dead:0,die:0,angry:!!temp,temp,marks:[],p:R(0,6),wx:x,wz:z};scene.add(g);foes.push(m);return m}
const SPAWN={blob:[[4,-13],[8,-17],[-5,-12],[-8,-19],[11,-24],[-3,-25],[6,-33]],hog:[[12,-40],[17,-46],[7,-49],[-10,-42],[-15,-46],[24,-45]],moth:[[-25,-61],[-32,-56],[-36,-66],[-26,-69],[-40,-58]],snap:[[-46,-28],[-52,-36],[-44,-38],[-55,-27]],tusker:[[0,-76]]};
for(const k in SPAWN)for(const [x,z] of SPAWN[k])addFoe(k,x,z);
const inTown=p=>Math.hypot(p.x-TOWN.x,p.z-TOWN.z)<25;
function warnHit(m,x,z,r,t,mul=1){m.marks=fx.warn(x,z,r,t);return ()=>{if(dist(hero,{x,z})<r+.2)hurtHero(m.D.atk*mul,m)}}
function tickFoe(m,dt){const D=m.D,u=m.g.userData;
  if(m.dead){m.dead-=dt;if(m.die){m.die+=dt*2.6;const k=Math.max(0,1-m.die);m.g.scale.set(1+m.die*.4,k,1+m.die*.4);if(m.die>=1){m.die=0;m.g.visible=false;if(m.temp){scene.remove(m.g);foes.splice(foes.indexOf(m),1);return}}}
    if(m.dead<=0&&(D.boss||dist(m,hero)>9||m.dead<-15)){Object.assign(m,{dead:0,hp:D.hp,x:m.hx,z:m.hz,st:'idle',angry:false,stun:0,frz:0,called:0,grow:.01});m.g.visible=true;m.g.scale.setScalar(1)}else if(m.dead<=0)m.dead-=0.001;return}
  const far=dist(m,hero);if(far>58&&!m.angry){m.g.visible=false;return}m.g.visible=true;
  m.flash-=dt;m.punch=Math.max(0,m.punch-dt*6);m.cd-=dt;const slow=m.frz>0?0:1;m.frz-=dt;m.stun-=dt;let sp=0;const go=(tx,tz,v)=>{const a=Math.atan2(tx-m.x,tz-m.z);m.ry=turn(m.ry,a,dt*7);m.x+=Math.sin(m.ry)*v*dt;m.z+=Math.cos(m.ry)*v*dt;sp=v};
  m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=1-Math.min(1,dt*7);m.kz*=1-Math.min(1,dt*7);
  if(!m.angry&&D.see&&far<D.see&&!inTown(hero)&&!hero.ko){m.angry=true;m.cd=.7;num(m.x,m.y+(D.boss?5:2),m.z,'!','#ff5a3a',1);if(D.boss){sfx('roar');camS.shake=.5}}
  if(m.angry){m.calmT=(m.calmT||0)+dt;if((inTown(m)||inTown(hero)||hero.ko||Math.hypot(m.x-m.hx,m.z-m.hz)>(D.boss?26:22)||far>24)&&m.st!=='charge'){m.angry=false;m.st='home';fx.clear(m.marks);if(m.temp){m.dead=1e9;m.die=.001}}else combatT=Math.max(combatT,1.2)}
  let hop=0;
  if(slow&&m.stun<=0){m.t-=dt;
    if(m.st==='wind'){if(m.track)m.ry=turn(m.ry,dirTo(m,hero),dt*3);if(m.t<=0){const f=m.fire;m.fire=null;m.st='chase';m.cd=D.boss?R(.9,1.6):R(1.2,2.1);f()}}
    else if(m.st==='charge'){m.x+=Math.sin(m.ca)*m.cs*dt;m.z+=Math.cos(m.ca)*m.cs*dt;m.ry=m.ca;sp=m.cs;if(Math.random()<.5)fx.burst(m.x,m.y+.1,m.z,'#d9c49a',1,{sp:1,up:1.4,r:.16});if(far<m.r+.65&&!m.struck){m.struck=1;hurtHero(D.atk*1.15,m,9)}
      const h=collide(world,m,m.r*.8);if(h?.pillar&&D.boss){m.st='chase';m.stun=4;m.cd=1;h.pillar.userData.shake=1;sfx('boom');camS.shake=.6;fx.burst(h.x,H(h.x,h.z)+1.5,h.z,['#8f8b84','#b7b2a6'],34,{sp:5,up:5});ui.banner('Old Tusker is dazed!','Hit him now',1500);m.again=0}else if(m.t<=0||h){m.st='chase';if(m.again>0){m.again--;boar(m,.55)}}}
    else if(m.angry){const a=dirTo(m,hero);
      if(m.kind==='blob'){if(far<2.6&&m.cd<=0){const hit=warnHit(m,hero.x,hero.z,1.15,.65);const jx=hero.x,jz=hero.z;m.st='wind';m.t=.65;m.leap={x:jx,z:jz};m.fire=()=>{m.leap=null;hit();sfx('stir')}}else if(far>1.8)go(hero.x,hero.z,D.sp);else m.ry=turn(m.ry,a,dt*6)}
      if(m.kind==='hog'){if(far<7.5&&m.cd<=0)boar(m,.75);else if(far>3)go(hero.x,hero.z,D.sp);else{m.ry=turn(m.ry,a,dt*5)}}
      if(m.kind==='moth'){m.ry=turn(m.ry,a,dt*6);if(far<9.5&&m.cd<=0){m.st='wind';m.track=1;m.t=.65;num(m.x,m.y+2.6,m.z,'!','#ff7ad0');m.fire=()=>{sfx('magic');const M=new T.Mesh(boltG,dustM);M.scale.setScalar(1.4);const A=dirTo(m,hero);scene.add(M);shots.push({kind:'dust',x:m.x,y:m.y+1.1,z:m.z,a:A,sp:8.5,l:1.6,m:M,vy:-.35,foe:m})}}else if(far>8.5)go(hero.x,hero.z,D.sp);else{const s=a+(m.p>3?1.4:-1.4)+(far<5?1.2*(m.p>3?1:-1):0);m.x+=Math.sin(s)*D.sp*.7*dt;m.z+=Math.cos(s)*D.sp*.7*dt}}
      if(m.kind==='snap'){if(far<3&&m.cd<=0){const hit=warnHit(m,m.x,m.z,3,.9);m.st='wind';m.t=.9;m.rear=1;m.fire=()=>{m.rear=0;hit();sfx('boom');camS.shake=Math.max(camS.shake,.2);fx.ring(m.x,m.y,m.z,3.1,'#fff');fx.burst(m.x,m.y+.2,m.z,'#c8b48a',16,{sp:4,up:2})}}else if(far>2)go(hero.x,hero.z,D.sp)}
      if(m.kind==='tusker'){const low=m.hp/D.hp;if((low<.65&&!m.called)||(low<.32&&m.called===1)){m.called=(m.called||0)+1;sfx('roar');ui.banner('He calls the herd!','',1200);for(const s of [-1,1])addFoe('hog',m.x+s*5,m.z+3,true)}
        if(m.cd<=0){if(far<5.2&&Math.random()<.6){const hit=warnHit(m,m.x,m.z,6,1.05,1.1);m.st='wind';m.t=1.05;m.rear=1;m.fire=()=>{m.rear=0;hit();sfx('boom');camS.shake=.5;fx.ring(m.x,m.y,m.z,6.2,'#fff',.5);fx.burst(m.x,m.y+.2,m.z,['#c8b48a','#fff'],36,{sp:7,up:3})}}else{m.again=low<.5?2:0;boar(m,1.05)}}else if(far>4)go(hero.x,hero.z,D.sp);else m.ry=turn(m.ry,a,dt*3)}}
    else{const hd=Math.hypot(m.x-m.hx,m.z-m.hz);if(m.st==='home'){m.hp=Math.min(D.hp,m.hp+D.hp*dt*.25);if(hd>2)go(m.hx,m.hz,D.sp*1.4);else m.st='idle'}else if(!D.boss){if(m.t<=0){m.t=R(2,5);const q=R(0,6.28),r=R(1,5);m.wx=m.hx+Math.sin(q)*r;m.wz=m.hz+Math.cos(q)*r}if(Math.hypot(m.wx-m.x,m.wz-m.z)>.5)go(m.wx,m.wz,D.sp*.45)}}
  }
  for(const o of foes)if(o!==m&&!o.dead){const dx=m.x-o.x,dz=m.z-o.z,q=m.r+o.r,d=Math.hypot(dx,dz);if(d<q&&d>.01){m.x+=dx/d*(q-d)*.5;m.z+=dz/d*(q-d)*.5}}
  if(m.st!=='charge')collide(world,m,m.r*.8,{fly:D.fly});m.y=H(m.x,m.z);
  // pose
  const g=m.g,b=u.body,w=Math.min(1,sp/2.5),ph=time*(m.kind==='tusker'?7:11)+m.p;
  if(m.kind==='blob'){if(m.leap){const k=1-clamp(m.t/.65,0,1);hop=Math.sin(k*PI)*1.6;m.x=lerp(m.x,m.leap.x,dt*4*k);m.z=lerp(m.z,m.leap.z,dt*4*k)}else hop=Math.abs(Math.sin(ph*.55))*.3*w;const q=1+Math.sin(ph*.8)*.05-(hop>.1?-.08:.04);b.scale.set(2-q,q,2-q)}
  if(m.kind==='moth'){hop=D.fly+Math.sin(time*3+m.p)*.18-(m.stun>0?.7:0);const f=Math.sin(time*(m.st==='wind'?26:15)+m.p)*.65*slow;u.wings[0].rotation.z=-f;u.wings[1].rotation.z=f;b.rotation.x=.1}
  u.legs.forEach((l,i)=>{l.rotation.x=Math.sin(ph+(i%3?0:PI))*.65*w});
  if(m.kind==='hog'||m.kind==='tusker'||m.kind==='snap'){b.rotation.x=m.rear?-.45*Math.sin(clamp(1-m.t,0,1)*PI*.5):m.st==='wind'?.13+Math.sin(time*30)*.03:m.st==='charge'?.12:0;b.position.y=Math.abs(Math.sin(ph))*.06*w}
  if(m.stun>0)b.rotation.z=Math.sin(time*9)*.07;else b.rotation.z=0;m.grow=m.grow?Math.min(1,m.grow+dt*2.5):0;const s=(m.grow||1)*(1+m.punch*.13);
  g.position.set(m.x,m.y+hop,m.z);g.rotation.y=m.ry;g.scale.setScalar(s);if(m.grow===1)m.grow=0;
  const mt=m.flash>0?flashMat:m.frz>0?iceMat:toon;if(m.mt!==mt){m.mt=mt;g.traverse(o=>{if(o.isMesh&&!o.userData.line)o.material=mt})}
  if(m.stun>0&&Math.random()<.2)fx.burst(m.x,m.y+(D.boss?4.2:1.7),m.z,'#ffd23f',1,{sp:1,up:1,g:1,r:.1})}
const iceMat=new T.MeshToonMaterial({vertexColors:true,color:'#9fe4ff',emissive:'#2a8ac0',emissiveIntensity:.6});
function boar(m,t){const B=m.D.boss,len=B?22:9.5,sp=B?19:13.5;m.ry=dirTo(m,hero);m.st='wind';m.track=0;m.t=t;m.ca=m.ry;m.marks=fx.lane(m.x,m.z,m.ry,len,B?3.6:1.5,t);if(t>.6)sfx(B?'roar':'no');m.fire=()=>{m.st='charge';m.cs=sp;m.t=len/sp;m.struck=0}}

/* ---------- shots ---------- */
function tickShots(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.l-=dt;if(s.t&&!s.t.dead&&s.kind==='bolt')s.a=turn(s.a,dirTo(s,s.t),dt*9);s.x+=Math.sin(s.a)*s.sp*dt;s.z+=Math.cos(s.a)*s.sp*dt;s.y+=(s.vy||0)*dt;const gy=H(s.x,s.z)+.2;if(s.y<gy)s.y=gy;s.m.position.set(s.x,s.y,s.z);s.m.rotation.y=s.a;let end=s.l<=0;
    if(s.kind!=='arrow')fx.burst(s.x,s.y,s.z,s.kind==='dust'?'#ff9ae0':'#d0b0ff',1,{sp:.5,up:.4,g:0,life:.35,r:.09});else if(s.big)fx.burst(s.x,s.y,s.z,'#ffe9a0',1,{sp:.3,up:.3,g:0,life:.3,r:.1});
    if(s.mine){for(const m of foes)if(!m.dead&&!s.hit.has(m)&&dist(m,s)<m.r+.4&&Math.abs(s.y-m.y-(m.D.fly||0)-.6)<(m.D.boss?4:1.9)){s.hit.add(m);hurtFoe(m,atk()*s.mul,{kb:s.big?4:1.2});if(s.kind==='bolt'){fx.ring(s.x,m.y+.4,s.z,1.8,'#d0b0ff',.3);for(const o of foes)if(o!==m&&!o.dead&&dist(o,s)<1.8+o.r)hurtFoe(o,atk()*s.mul*.5)}if(!s.pierce){end=true;break}}}
    else if(dist(s,hero)<.65&&Math.abs(s.y-hero.y-.8)<1.1){hurtHero(s.foe.D.atk,s,3);end=hero.inv<=0||hero.inv>.6}
    if(!end)for(const q of world.solids)if(q.r>.5&&!q.water&&!q.off&&Math.hypot(q.x-s.x,q.z-s.z)<q.r*.8){end=true;break}
    if(end){scene.remove(s.m);fx.burst(s.x,s.y,s.z,s.kind==='arrow'?'#e2b77c':'#d0b0ff',5,{sp:2});shots.splice(i,1)}}}

/* ---------- input ---------- */
const input={x:0,y:0,act:false,keys:new Set(),stick:null,look:null};
const stop=()=>{input.act=false;input.stick=null;$('stick').hidden=true;$('act').classList.remove('on');input.keys.clear();input.x=input.y=0};
const view=$('view');
view.addEventListener('pointerdown',e=>{startAudio();if(!G.playing||ui.open)return;document.activeElement?.blur?.();
  if(e.pointerType!=='mouse'&&e.clientX<VW*.46&&!input.stick){input.stick={id:e.pointerId,x:e.clientX,y:e.clientY};const s=$('stick');s.hidden=false;s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform=''}
  else if(!input.look)input.look={id:e.pointerId,x:e.clientX,y:e.clientY};else return;try{view.setPointerCapture(e.pointerId)}catch{}});
view.addEventListener('pointermove',e=>{const s=input.stick,l=input.look;if(s&&e.pointerId===s.id){let dx=e.clientX-s.x,dy=e.clientY-s.y,d=Math.hypot(dx,dy),m=52;if(d>m){dx*=m/d;dy*=m/d}s.vx=dx/m;s.vy=dy/m;$('stick').firstChild.style.transform=`translate(${dx}px,${dy}px)`}
  else if(l&&e.pointerId===l.id){camS.yaw-=(e.clientX-l.x)*.0062;camS.pitch=clamp(camS.pitch+(e.clientY-l.y)*.0045,.14,1.15);l.x=e.clientX;l.y=e.clientY;camS.manual=2.5}});
const up=e=>{if(input.stick?.id===e.pointerId){input.stick=null;$('stick').hidden=true}if(input.look?.id===e.pointerId)input.look=null};
for(const t of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(t,up);
view.addEventListener('wheel',e=>{camS.d=clamp(camS.d+e.deltaY*.006,5.5,15)},{passive:true});
const hold=(id,dn,upf)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('on');dn()});for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{b.classList.remove('on');upf?.()});b.addEventListener('keydown',e=>{if(e.code==='Enter')dn()})};
hold('act',()=>{input.act=true;pressAction(true)},()=>{input.act=false});hold('s0',()=>skill(0));hold('s1',()=>skill(1));hold('dodge',dodge);hold('eat',()=>{if(G.playing&&!ui.open&&!G.fishing)G.eat(G.food)});hold('swap',swapFighter);
$('bbag').onclick=()=>menu(()=>ui.bag());$('bjob').onclick=()=>menu(()=>ui.jobs());$('bset').onclick=()=>menu(()=>ui.settings());$('map').style.pointerEvents='none';
function menu(f){startAudio();if(!G.playing||hero.ko||ui.open==='make')return;if(G.fishing)endFish();stop();sfx('tap');f()}
function swapFighter(){startAudio();if(!G.playing||ui.open||G.fishing||hero.ko)return;if(combatT>0){ui.banner('Not in the middle of a fight','',900);return}const S=G.S;S.fight=L.FIGHT[(L.FIGHT.indexOf(S.fight)+1)%3];hero.cd=[0,0];setJob(S.fight);S.hp=Math.min(S.hp,L.maxHp(S));ui.hud();num(hero.x,hero.y+2,hero.z,JOBS[S.fight].n,'#ffffff',1)}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey)return;const k=e.code;if(/^(Space|Arrow|Tab)/.test(k)&&!(e.target.tagName==='BUTTON'&&k==='Space'&&ui.open&&!ui.isMaking()))e.preventDefault();if(e.repeat)return;
  if(k==='Escape'&&ui.open&&ui.open!=='make')return ui.close();if(!G.playing)return;input.keys.add(k);
  if(k==='Space'||k==='KeyJ'){if(ui.open&&!ui.isMaking())return;input.act=true;pressAction(true)}if(ui.open){if(k==='KeyB'&&ui.open==='bag'||k==='KeyC'&&ui.open==='jobs')ui.close();return}
  if(k==='KeyK')skill(0);if(k==='KeyL')skill(1);if(k==='ShiftLeft'||k==='ShiftRight')dodge();if(k==='KeyQ')swapFighter();if(k==='KeyF')G.eat(G.food);if(k==='KeyB')menu(()=>ui.bag());if(k==='KeyC')menu(()=>ui.jobs());if(k==='KeyM')G.toggleMute()});
addEventListener('keyup',e=>{input.keys.delete(e.code);if(e.code==='Space'||e.code==='KeyJ'){input.act=false;if(ui.isMaking())ui.press(false)}});
addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{stop();pauseAudio(document.hidden);if(document.hidden)G.save(1)});addEventListener('pagehide',()=>G.save(1));addEventListener('contextmenu',e=>e.preventDefault());
function readInput(){const k=input.keys,s=input.stick;let x=(k.has('KeyD')||k.has('ArrowRight')?1:0)-(k.has('KeyA')||k.has('ArrowLeft')?1:0),y=(k.has('KeyS')||k.has('ArrowDown')?1:0)-(k.has('KeyW')||k.has('ArrowUp')?1:0);if(s){x+=s.vx||0;y+=s.vy||0}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}input.x=x;input.y=y}
function moveDir(){const l=Math.hypot(input.x,input.y);return {l:l<.14?0:l,a:camS.yaw+Math.atan2(input.x,input.y)}}

// Holding the button after a rock breaks must not swing a sword at nothing, but an attacker always gets an answer.
function mayRepeat(){const c=G.ctx.type;return c==='node'?input.kind!=='npc':c==='fight'?input.kind!=='node'||G.ctx.ref.angry:c==='free'&&(input.kind==='free'||input.kind==='fight')}
/* ---------- hero tick ---------- */
function tickHero(dt){const S=G.S;for(const k of ['inv','red','comboT','lock'])hero[k]=Math.max(0,(hero[k]||0)-dt);hero.cd=hero.cd.map(c=>Math.max(0,c-dt));hero.energy=Math.min(100,hero.energy+dt*17);combatT=Math.max(0,combatT-dt);kingT-=dt;
  for(const k in hero.buffs)if((hero.buffs[k].t-=dt)<=0)delete hero.buffs[k];if(combatT<=0&&!hero.ko&&S.hp<L.maxHp(S)){S.hp=Math.min(L.maxHp(S),S.hp+dt*L.maxHp(S)*(inTown(hero)?.12:.02));if((hero.rt=(hero.rt||0)+dt)>.5){hero.rt=0;ui.hud()}}
  const a=hero.act;let mv=1;if(a){const was=a.t;a.t+=dt;a.k=Math.min(1,a.t/a.dur);if(a.fn&&was<a.hit&&a.t>=a.hit)a.fn();if(a.inv&&a.t<a.inv)hero.inv=Math.max(hero.inv,.05);if(a.push&&a.t<a.pt){hero.x+=Math.sin(hero.ry)*a.push*dt;hero.z+=Math.cos(hero.ry)*a.push*dt}
    mv=a.type==='reel'||a.type==='throw'||a.type==='ko'||a.type==='roll'||a.type==='bash'||a.type==='cheer'?0:a.node?.5:a.move??(S.fight==='archer'?.5:.35);if(a.t>=a.dur&&hero.act===a)hero.act=null;if(a.type==='cheer'&&(input.x||input.y))hero.act=null}
  if(ui.open||hero.ko||G.fishing||hero.lock>0)mv=0;const m=moveDir(),v=m.l*mv*6;let sp=0;
  if(v>.05){const ang=wrap(m.a);hero.x+=Math.sin(ang)*v*dt;hero.z+=Math.cos(ang)*v*dt;sp=v;if(a?.node)hero.ry=dirTo(hero,a.node);else if(!a||a.type==='pick'||a.type==='eat')hero.ry=turn(hero.ry,ang,dt*14)}
  hero.x+=(hero.kx||0)*dt;hero.z+=(hero.kz||0)*dt;hero.kx=(hero.kx||0)*(1-Math.min(1,dt*8));hero.kz=(hero.kz||0)*(1-Math.min(1,dt*8));
  collide(world,hero,.34);for(const f of foes)if(!f.dead&&f.D.r>.8&&f.st!=='charge'){const d=dist(f,hero),q=f.r*.85+.3;if(d<q&&d>.01){hero.x=f.x+(hero.x-f.x)/d*q;hero.z=f.z+(hero.z-f.z)/d*q}}
  hero.y=lerp(hero.y,groundY(hero.x,hero.z),Math.min(1,dt*16));hero.sp=lerp(hero.sp,sp,Math.min(1,dt*14));if(sp>2&&(hero.stepT=(hero.stepT||0)+dt*sp)>1.7){hero.stepT=0;sfx('step');fx.burst(hero.x,hero.y+.05,hero.z,'#e9dcc0',2,{sp:.7,up:.9,r:.06,life:.35})}
  if(!ui.open&&!hero.ko&&(input.act||hero.queue)&&!busy()&&!G.fishing&&hero.lock<=0&&mayRepeat())doAction();
  let pose=hero.act;if(G.crafting){pose={type:{blacksmith:'hammer',carpenter:'saw',cook:'stir'}[G.crafting],k:0}}
  placeHero();if(hero.act?.hop)person.position.y+=Math.sin(hero.act.k*PI)*1.3;posePerson(person,time,hero.sp,pose);
  person.visible=!(hero.inv>0&&!hero.act?.inv&&!hero.ko&&Math.sin(time*40)>.3);const rm=hero.red>0;if(person.userData.rm!==rm){person.userData.rm=rm;person.traverse(o=>{if(o.isMesh&&!o.userData.line)o.material=rm?redMat:toon})}}

/* ---------- what is the big button for? ---------- */
function findContext(){const th=[];for(const n of world.nodes)if(!n.dead){const d=dist(n,hero);if(d<n.r+2.2)th.push({type:'node',d,reach:n.r+(n.D.pick?1.2:1.45),ref:n})}
  for(const s of world.stations){const d=dist(s,hero);if(d<3)th.push({type:'station',d,reach:2.3,ref:s})}for(const n of npcs){const d=dist(n,hero);if(d<3)th.push({type:'npc',d,reach:2.1,ref:n})}
  const w=dist(hero,POND);if(w<15.4)th.push({type:'water',d:w,reach:15.2,ref:POND});
  const c=L.pickContext(th,foes.filter(m=>!m.dead).map(m=>({d:dist(m,hero)-m.r,angry:m.angry,ref:m})),RANGE[G.S.fight]);G.ctx=c;G.sweetOff=c.type==='node'&&!c.ref.D.pick?sweetGap(c.ref):9;return c}

/* ---------- nodes ---------- */
const star=(()=>{const s=new T.Shape();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?.09:.34;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(r,0)}const g=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#fff6c0',transparent:true,depthTest:true}));g.visible=false;scene.add(g);return g})();
let faded=null;
function tickNodes(dt){let best=null,bd=6;for(const n of world.nodes){if(n.dead){n.dead-=dt;if(n.fall){n.fall+=dt*1.5;const k=Math.min(1,n.fall);if(n.D.job==='woodcutter'){n.g.rotation.set(0,0,0);n.g.rotateOnWorldAxis(new T.Vector3(Math.cos(n.fallA),0,-Math.sin(n.fallA)),k*k*1.5);if(k>.8)n.g.scale.setScalar(n.base*Math.max(.001,(1-k)*5))}else n.g.scale.setScalar(n.base*Math.max(.001,1-k*1.6));if(k>=1){n.fall=0;n.g.visible=false}}
      if(n.dead<=0){if(dist(n,hero)<n.r+1.5&&!n.D.pick){n.dead=2;continue}n.dead=0;n.hp=n.max;n.told=0;n.sweet=R(-PI,PI);n.g.visible=true;n.g.rotation.set(0,n.id*1.7,0);n.grow=.01;if(n.solid)n.solid.off=false}continue}
    if(n.grow){n.grow=Math.min(1,n.grow+dt*2);n.g.scale.setScalar(n.base*(n.grow<1?n.grow*(2-n.grow):1));if(n.grow>=1)n.grow=0}
    if(n.shake>0){n.shake=Math.max(0,n.shake-dt*4);const s=Math.sin(n.shake*24)*n.shake*.05;n.g.rotation.x=s;n.g.rotation.z=s*.7}
    if(!n.D.pick){const d=dist(n,hero)-n.r;if(d<bd){bd=d;best=n}}}
  if(best&&!ui.open){const r=best.r+(best.D.job==='miner'?.35:.12);star.visible=true;star.position.set(best.x+Math.sin(best.sweet)*r,best.g.position.y+(best.D.boss?1.2:.95),best.z+Math.cos(best.sweet)*r);star.quaternion.copy(cam.quaternion);star.rotateZ(time*1.5);star.scale.setScalar((best.D.boss?1.7:1)*(.75+.35*Math.sin(time*6)))}else star.visible=false;
  // see-through leaves when a tree stands between you and the camera
  let f=null;const cx=cam.position.x,cz=cam.position.z,dx=hero.x-cx,dz=hero.z-cz,L2=dx*dx+dz*dz;for(const n of world.nodes)if(n.leaf&&!n.dead){const t=((n.x-cx)*dx+(n.z-cz)*dz)/L2;if(t>.05&&t<1.02&&Math.hypot(n.x-cx-dx*t,n.z-cz-dz*t)<1.7*n.base){(f||(f=[])).push(n)}}
  for(const n of world.nodes)if(n.leaf){const on=!!f?.includes(n);if(n.fade!==on){n.fade=on;n.leaf.material=on?fadeMat:toon;n.leaf.castShadow=!on;n.leaf.children.forEach(c=>c.visible=!on)}}}

/* ---------- camera ---------- */
const v3=new T.Vector3();
function tickCam(dt){camS.manual-=dt;camS.shake=Math.max(0,camS.shake-dt*1.6);const m=moveDir(),fight=foes.find(f=>f.D.boss&&f.angry&&!f.dead);
  if(camS.manual<=0&&m.l>.3&&hero.sp>1&&!hero.act&&combatT<=0)camS.yaw+=wrap(hero.ry+PI-camS.yaw)*(Math.abs(wrap(hero.ry+PI-camS.yaw))>2.5?0:1)*dt*.75;
  const talk=ui.open==='talk'||ui.open==='make';if(talk)camS.yaw=turn(camS.yaw,hero.ry+PI+(ui.open==='make'?.85:.6),dt*3);camS.zoom=lerp(camS.zoom,talk?.55:fight?1.45:1,Math.min(1,dt*4));const k=Math.min(1,dt*9);camS.x=lerp(camS.x,hero.x,k);camS.y=lerp(camS.y,hero.y+1.15,k);camS.z=lerp(camS.z,hero.z,k);
  let d=camS.d*camS.zoom*(VW<VH?1.12:1);const p=talk?.32:camS.pitch,cy=Math.sin(p),cp=Math.cos(p),sx=Math.sin(camS.yaw),cz=Math.cos(camS.yaw);
  for(let t=1.2;t<d;t+=.3){const x=camS.x+sx*cp*t,z=camS.z+cz*cp*t,y=camS.y+cy*t;if(world.boxes.some(b=>Math.abs(b.x-x)<b.hw+.3&&Math.abs(b.z-z)<b.hd+.3&&y<H(b.x,b.z)+b.h)){d=Math.max(2.2,t-.3);break}}
  camS.rd=lerp(camS.rd??d,d,Math.min(1,dt*(d<(camS.rd??d)?14:4)));d=camS.rd;const s=camS.shake*.35;cam.position.set(camS.x+sx*cp*d+R(-s,s),camS.y+cy*d+R(-s,s),camS.z+cz*cp*d);cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+.6);cam.lookAt(camS.x,camS.y+(talk?-.75:.25),camS.z)}

/* ---------- overlay: numbers, names, bars, waypoint, map ---------- */
const proj=(x,y,z)=>{v3.set(x,y,z).project(cam);return v3.z>1?null:[(v3.x*.5+.5)*VW,(-v3.y*.5+.5)*VH]};
function text(t,x,y,s,c,w=4){o2.font=`900 ${s}px Grandstander,sans-serif`;o2.lineWidth=w;o2.strokeStyle='#2a1c33';o2.fillStyle=c;o2.strokeText(t,x,y);o2.fillText(t,x,y)}
function bar(x,y,w,k,c){o2.fillStyle='#2a1c33';o2.beginPath();o2.roundRect(x-w/2-2,y-2,w+4,11,5);o2.fill();o2.fillStyle=c;o2.beginPath();o2.roundRect(x-w/2,y,Math.max(2,w*clamp(k,0,1)),7,3);o2.fill()}
function goalSpot(){const q=L.storyOf(G.S);if(!q)return null;if(q.at==='pond')return SPOTS.pond;const live=a=>{let b=null,bd=1e9;for(const o of a){const d=dist(o,hero);if(d<bd){bd=d;b=o}}return b?[b.x,b.z]:null};
  if(q.at==='oak'||q.at==='copper')return live(world.nodes.filter(n=>n.kind===q.at&&!n.dead))||SPOTS[q.at];if(q.at==='blob'||q.at==='hog')return live(foes.filter(f=>f.kind===q.at&&!f.dead&&!f.temp))||SPOTS[q.at];return SPOTS[q.at]}
let mapT=0;
function overlay(dt){o2.setTransform(od,0,0,od,0,0);o2.clearRect(0,0,VW,VH);o2.textAlign='center';o2.lineJoin='round';if(!G.playing)return;
  if(!ui.open){for(const n of npcs){const d=dist(n,hero);if(d<11){const p=proj(n.x,n.y+2.15,n.z);if(p){const q=n.job&&L.questOf(G.S,n.job);if(q?.done){text('!',p[0],p[1]-16+Math.sin(time*5)*3,30,'#ffd23f',6)}if(d<6)text(n.n,p[0],p[1],15,'#ffffff')}}}
    for(const s of world.stations){const d=dist(s,hero);if(d<9&&d>2.2){const p=proj(s.x,H(s.x,s.z)+1.8,s.z);if(p)text(s.n,p[0],p[1],15,'#ffe9b0')}}
    for(const m of foes)if(!m.dead&&!m.D.boss&&(m.angry||m.hp<m.D.hp||dist(m,hero)<6)){const p=proj(m.x,m.y+(m.D.fly?2.7:1.85),m.z);if(p){text(m.D.n,p[0],p[1]-4,13,'#ffffff',3.5);bar(p[0],p[1],56,m.hp/m.D.hp,'#e0402c')}}
    const c=G.ctx;if(c.type==='node'&&!c.ref.D.pick&&!c.ref.D.boss){const n=c.ref,p=proj(n.x,n.g.position.y+(n.leaf?2.2:2.3),n.z);if(p){text(n.D.n,p[0],p[1]-5,14,'#ffffff');bar(p[0],p[1],72,n.hp/n.max,'#ffb03a')}}
    const w=goalSpot();if(w){const d=Math.hypot(w[0]-hero.x,w[1]-hero.z);if(d>4.5){const y=H(...w)+2.8+Math.sin(time*4)*.2;v3.set(w[0],y,w[1]).project(cam);let x=(v3.x*.5+.5)*VW,yy=(-v3.y*.5+.5)*VH;const back=v3.z>1;let off=back||x<40||x>VW-40||yy<60||yy>VH-50;
      if(off){let ax=back?-v3.x:v3.x,ay=back?-v3.y:v3.y;const s=1/Math.max(Math.hypot(ax/.46,ay/.56),.001);ax*=s;ay*=s;x=(ax*.5+.5)*VW;yy=(-ay*.5+.5)*VH;const A=Math.atan2(-ay*VH,ax*VW);o2.save();o2.translate(x,yy);o2.rotate(A);tri(16);o2.restore();text(Math.round(d)+' m',x,yy+32,14,'#ffd23f')}else{o2.save();o2.translate(x,yy);o2.rotate(PI/2);tri(14);o2.restore();text(Math.round(d)+' m',x,yy-20,14,'#ffd23f')}}}}
  for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.l-=dt*(typeof n.t==='string'&&n.t.length>4?.6:1.25);n.y+=dt*1.3*n.l;if(n.l<=0){nums.splice(i,1);continue}const p=proj(n.x,n.y,n.z);if(p){o2.globalAlpha=Math.min(1,n.l*2.5);text(n.t,p[0],p[1],n.big?26:19,n.c,5);o2.globalAlpha=1}}
  let y=VH-18;for(const k in hero.buffs){const b=hero.buffs[k];o2.textAlign='left';text(`${b.n} ${Math.ceil(b.t)}s`,16,y,14,'#ffe9b0');y-=20}
  if((mapT-=dt)<0){mapT=.12;const c=$('map').getContext('2d'),W=208,z=.36,[mx,mz]=world.toMap(hero.x,hero.z),s=W/z/2.6;c.clearRect(0,0,W,W);c.drawImage(world.canvas,mx-s/2,mz-s/2,s,s,0,0,W,W);const P=(x,q)=>{const [a,b]=world.toMap(x,q);return [(a-mx)/s*W+W/2,(b-mz)/s*W+W/2]},dot=(x,q,col,r=6)=>{const [a,b]=P(x,q);c.fillStyle='#2a1c33';c.beginPath();c.arc(a,b,r+2.5,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,7);c.fill()};
    c.fillStyle='#4fc4da';{const [a,b]=P(POND.x,POND.z);c.beginPath();c.arc(a,b,13/world.W.w*2048/s*W,0,7);c.fill()}for(const n of world.nodes)if(!n.dead&&!n.D.pick){dot(n.x,n.z,n.D.job==='miner'?(n.D.tier>1?'#c9d6e6':'#f0863a'):n.kind==='maple'?'#ee6b35':'#2f7d3a',n.D.boss?11:5)}for(const s2 of world.stations)dot(s2.x,s2.z,JOBS[s2.job].c,9);for(const m of foes)if(!m.dead)dot(m.x,m.z,'#ff3a2a',m.D.boss?11:5);
    const g=goalSpot();if(g){let [a,b]=P(...g);const q=Math.hypot(a-W/2,b-W/2),lim=88;if(q>lim){a=W/2+(a-W/2)/q*lim;b=W/2+(b-W/2)/q*lim}c.fillStyle='#ffd23f';c.strokeStyle='#2a1c33';c.lineWidth=4;c.beginPath();c.arc(a,b,10,0,7);c.stroke();c.fill()}
    c.save();c.translate(W/2,W/2);c.rotate(PI-hero.ry);c.fillStyle='#fff';c.strokeStyle='#2a1c33';c.lineWidth=5;c.beginPath();c.moveTo(0,-15);c.lineTo(11,11);c.lineTo(0,5);c.lineTo(-11,11);c.closePath();c.stroke();c.fill();c.restore()}}
function tri(r){o2.fillStyle='#ffd23f';o2.strokeStyle='#2a1c33';o2.lineWidth=5;o2.beginPath();o2.moveTo(r,0);o2.lineTo(-r*.7,r*.85);o2.lineTo(-r*.7,-r*.85);o2.closePath();o2.stroke();o2.fill()}

/* ---------- loop ---------- */
for(const n of world.npcs){const g=makePerson({job:n.out||n.job,skin:n.skin,hair:n.hair,style:n.style,tool:n.job?JOBS[n.job].tool:null,armor:3});g.position.set(n.x,H(n.x,n.z),n.z);scene.add(g);npcs.push({...n,n:n.n||JOBS[n.job].master,g,y:H(n.x,n.z),face:n.ry})}
const ui=makeUI(G);G.ui=ui;
let titleT=0;
function step(dt){time+=dt;const paused=ui.open;
  if(G.playing&&!paused)day=(day+dt/540)%1;readInput();
  if(G.playing){if(!paused){for(let i=later.length-1;i>=0;i--){const l=later[i];l.t-=dt;l.tick?.(dt);if(l.t<=0){later.splice(i,1);l.fn()}}tickFish(dt);findContext();for(const m of [...foes])tickFoe(m,dt);tickShots(dt)}
    ui.tick(dt);tickHero(dt);tickNodes(paused?0:dt);if(slashT>0){slashT-=dt;slashM.material.opacity=slashT*4.5;if(slashT<=0)slashM.visible=false}
    ui.action(G.ctx);ui.frame(hero.energy,hero.cd,combatT>0);const b=foes.find(m=>m.D.boss&&!m.dead&&m.angry),nb=G.ctx.type==='node'&&G.ctx.ref.D.boss?G.ctx.ref:null;b?ui.boss(b.D.n,b.hp/b.D.hp):nb?ui.boss(nb.D.n,nb.hp/nb.max):ui.boss(null);
    setMood(b?'boss':combatT>0?'fight':inTown(hero)?'town':'meadow');if(time-lastSave>6)G.save()}
  else{titleT+=dt;posePerson(person,time,0,null)}
  for(const n of npcs){if(dist(n,hero)<45){n.g.visible=true;const near=dist(n,hero)<5;n.g.rotation.y=turn(n.g.rotation.y,near?dirTo(n,hero):n.ry,dt*4);posePerson(n.g,time+n.x,0,n.job==='blacksmith'&&!near?{type:'hammer',k:0}:null)}else n.g.visible=false}
  for(const p of world.pillars){const m=p.pillar;if(m.userData.shake>0){m.userData.shake=Math.max(0,m.userData.shake-dt*2);m.rotation.z=Math.sin(time*50)*.05*m.userData.shake}}
  fx.update(dt);world.update(dt,time,day,hero);if(G.playing)tickCam(dt);else titleCam();musicTick()}
function titleCam(){const wide=VW>VH;hero.x=0;hero.z=36;hero.y=H(0,36);hero.ry=wide?.12:0;placeHero();cam.position.set(wide?-1.15:0,hero.y+1.5,hero.z+(wide?4.3:6.6));cam.lookAt(wide?-1.25:0,hero.y+(wide?.95:-.35),hero.z)}
const draw=dt=>{gl.render(scene,cam);overlay(dt)};
let prev=0,slow=0,frames=0,sum=0;
function loop(t){requestAnimationFrame(loop);const raw=(t-prev)/1000;prev=t;if(document.hidden||raw<=0)return;const dt=Math.min(.05,raw);step(dt);draw(dt);
  // lower the picture cost on slower phones instead of dropping frames
  if(raw<.3){sum+=raw;if(++frames>=90){const f=frames/sum;frames=sum=0;if(f<42&&G.playing&&++slow>=2){slow=0;if(dprCap>1){dprCap=dprCap>1.5?1.5:1;resize()}else if(gl.shadowMap.enabled){gl.shadowMap.enabled=false;world.sun.castShadow=false;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}else if(f>50)slow=0}}}

/* ---------- boot ---------- */
function begin(S){G.S=S;G.playing=true;hero.act=null;hero.ko=0;personKey='';look(S.job);const p=S.pos;Object.assign(hero,{x:p?p[0]:0,z:p?p[1]:35,ry:PI,energy:100,buffs:{},cd:[0,0]});collide(world,hero,.34);hero.y=groundY(hero.x,hero.z);Object.assign(camS,{yaw:0,x:hero.x,y:hero.y+1,z:hero.z,rd:undefined});setMute(S.mute);startAudio();ui.hud();G.save()}
const titleCb={preview(l){G.S.look={...l};personKey='';look(G.S.job)},cont(){begin(saved)},start(l,n){const S=L.newState(l);if(n)S.name=n.slice(0,14);begin(S);ui.banner('Hearthwick','Nine trades, one meadow',2600)}};
let saved=readLocal();if(saved)G.S=saved;look(G.S.job);
$('load').remove();ui.title(saved,titleCb);
if(window.claude?.hot){try{window.claude.hot.snapshot(()=>({play:G.playing}));if(window.claude.hot.data?.play&&saved){$('title').hidden=true;$('hud').hidden=false;begin(saved)}}catch{}}
cloudLoad().then(j=>{const c=j&&L.loadState(j);if(!c)return;if(!G.playing){if(!saved||c.at>saved.at){saved=c;G.S=L.loadState(j);ui.title(saved,titleCb)}}else if(c.at>G.S.at||(L.FIGHT.concat(L.GATHER,L.MAKE).reduce((a,k)=>a+c.jobs[k].lv,0)>L.FIGHT.concat(L.GATHER,L.MAKE).reduce((a,k)=>a+G.S.jobs[k].lv,0)&&!ui.open))ui.ask(`There is a saved game from another device (${c.name}, ${c.coins} coins). Load it?`,'Load it','Keep this one',()=>begin(c))});
if(TEST)window.__tb={G,hero,foes:()=>foes,world,camS,step,draw,input,L,begin,ui,fx,setDay:d=>day=d,gl,later,setCd:()=>{hero.cd=[0,0];hero.energy=100},pressAction,skill,dodge,setJob,kingReady:()=>kingT=0,nums};
else{draw(0);requestAnimationFrame(t=>{prev=t;loop(t)})}
