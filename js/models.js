// Every mesh in the game, built from simple shapes and merged into one draw each.
import * as T from 'three';
import {RoundedBoxGeometry} from '../vendor/RoundedBoxGeometry.js';
import {JOBS,ITEMS} from './data.js';

const grad=new T.DataTexture(new Uint8Array([120,120,120,255,190,190,190,255,255,255,255,255]),3,1,T.RGBAFormat);
grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
export const toon=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad});
export const fadeMat=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad,transparent:true,opacity:.22,depthWrite:false});
export const flashMat=new T.MeshBasicMaterial({color:'#ffffff'});
export const redMat=new T.MeshToonMaterial({vertexColors:true,gradientMap:grad,emissive:'#d02010',emissiveIntensity:.55});
export const glow=new T.MeshBasicMaterial({vertexColors:true});
const lineMat=w=>{const m=new T.MeshBasicMaterial({color:'#2a1c33',side:T.BackSide});
  m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 sn;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position+sn*${w.toFixed(3)};`)};m.customProgramCacheKey=()=>'o'+w;return m};
const lines={thin:lineMat(.014),mid:lineMat(.03),fat:lineMat(.055)};

const col=new T.Color(),mat=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler();
// parts: [geometry, colour, position, rotation, scale]
export function merge(parts){
  const P=[],N=[],C=[],S=[];
  for(const [g0,c,p=[0,0,0],r=[0,0,0],s=1] of parts){
    const g=(g0.index?g0.toNonIndexed():g0.clone());const sc=typeof s==='number'?[s,s,s]:s;
    g.applyMatrix4(mat.compose(new T.Vector3(...p),qt.setFromEuler(eu.set(...r)),new T.Vector3(...sc)));
    if(g0.userData.flat)g.computeVertexNormals();
    const a=g.attributes.position,n=g.attributes.normal,map=new Map(),key=i=>`${a.getX(i).toFixed(3)},${a.getY(i).toFixed(3)},${a.getZ(i).toFixed(3)}`;
    for(let i=0;i<a.count;i++){const k=key(i),v=map.get(k)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);map.set(k,v)}
    col.set(c);
    for(let i=0;i<a.count;i++){P.push(a.getX(i),a.getY(i),a.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(col.r,col.g,col.b);
      const v=map.get(key(i)),l=Math.hypot(...v)||1;S.push(v[0]/l,v[1]/l,v[2]/l)}
  }
  const o=new T.BufferGeometry();for(const [k,v] of [['position',P],['normal',N],['color',C],['sn',S]])o.setAttribute(k,new T.Float32BufferAttribute(v,3));
  o.computeBoundingSphere();return o;
}
export function mesh(parts,line='thin',m=toon){const g=parts.isBufferGeometry?parts:merge(parts);const o=new T.Mesh(g,m);o.castShadow=true;
  if(line){const l=new T.Mesh(g,lines[line]);l.userData.line=1;o.add(l)}return o}

// shape shortcuts
export const box=(x,y,z,r=.04)=>new RoundedBoxGeometry(x,y,z,2,Math.min(r,x/2.1,y/2.1,z/2.1));
export const cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);
export const ball=(r,w=18,h=12)=>new T.SphereGeometry(r,w,h);
export const cone=(r,h,n=12)=>new T.ConeGeometry(r,h,n);
export const tor=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,6,20,a);
const cap=(r,th)=>new T.SphereGeometry(r,20,10,0,Math.PI*2,0,th);
export function lump(r,d=1,j=.18,seed=1){const g=new T.IcosahedronGeometry(r,d),a=g.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=Math.sin(x*12.9+y*78.2+z*37.7+seed*9.1)*43758.5,f=1+((k-Math.floor(k))-.5)*2*j;a.setXYZ(i,x*f,y*f,z*f)}
  g.computeVertexNormals();g.userData.flat=1;return g}
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();

export const SKINS=['#ffe0c4','#f6c79d','#dca172','#b0764c','#7d5035'];
export const HAIRS=['#4a2f27','#1f1c28','#c9793a','#f0c558','#b03a3a','#e9e3f2','#3f7f8f','#d979a8'];
export const STYLES=['Short','Bob','Ponytail','Curly'];

/* ---------- tools: handle runs along +y, grip at the origin ---------- */
export function toolParts(id){
  const [shape,c,h]=ITEMS[id].i,t=ITEMS[id].tier,H=t>1?h:'#7a5534',big=1+.06*t;
  const stick=(l,o=0,r=.035)=>[cyl(r,r*1.1,l,8),H,[0,o+l/2,0]];
  switch(shape){
    case "pickaxe":return [stick(.85,-.2),[arcHead(big),c,[0,.6,0]],[box(.11,.15,.13),shade(c,.7),[0,.58,0]]];
    case 'axe':return [stick(.85,-.2),[box(.06,.26*big,.3*big,.02),c,[0,.52,.17]],[box(.075,.3*big,.07,.02),shade(c,1.25),[0,.52,.32*big]],[box(.1,.16,.12),shade(c,.7),[0,.52,0]]];
    case 'hammer':return [stick(.6,-.12),[box(.18*big,.18*big,.36*big,.03),c,[0,.48,0]],[box(.2*big,.2*big,.06,.02),shade(c,.75),[0,.48,.16*big]]];
    case 'saw':return [[box(.05,.16,.14),H,[0,0,0]],[box(.025,.6*big,.16,.01),c,[0,.36,.03]],...Array.from({length:7},(_,i)=>[cone(.035,.06,4),shade(c,.8),[0,.14+i*.08,.12],[Math.PI/2,0,0]])];
    case 'pan':return [stick(.4,-.1,.03),[cyl(.24*big,.2*big,.08,18),c,[0,.5,0],[Math.PI/2,0,0]],[cyl(.2*big,.18*big,.03,18),shade(c,.6),[0,.5,.035],[Math.PI/2,0,0]]];
    case 'rod':return [stick(.3,-.12,.035),[cyl(.012,.028,1.5,6),c,[0,.9,0]],[cyl(.07,.07,.06,10),'#4b4552',[0,.12,.07],[0,0,Math.PI/2]]];
    case 'sword':return [stick(.24,-.16,.035),[box(.34*big,.07,.09,.02),t>2?h:shade(c,.7),[0,.1,0]],[bladeG(big),c,[0,.1,0]],[box(.035,.6*big,.062,.01),shade(c,1.3),[0,.1+.34*big,0]],[ball(.05,8,6),t>2?h:shade(c,.7),[0,-.17,0]]];
    case 'staff':return [stick(1.25,-.5,.035),[tor(.13,.03,4.6),H,[0,.86,0],[0,0,-.75]],[ball(.1*big,12,8),t>1?h:'#9ab0c0',[0,.87,0]]];
    case 'bow':{const a=[];for(let i=-4;i<=4;i++){const y=i*.13,z=.16-(i*i)*.013;a.push([cyl(.028,.028,.15,6),c,[0,y,z],[-i*.2,0,0]])}
      a.push([box(.07,.2,.07),shade(c,.6),[0,0,.16]],[cyl(.006,.006,1.04,4),'#fff',[0,0,-.05]]);if(t>2)a.push([ball(.05,8,6),h,[0,.55,-.05]],[ball(.05,8,6),h,[0,-.55,-.05]]);return a}
  }
  return [];
}
function bladeG(b){const s=new T.Shape(),w=.08*b,h=.95*b;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w*1.1,h*.78);s.lineTo(0,h);s.lineTo(-w*1.1,h*.78);const g=new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:false});g.translate(0,0,-.0225);return g}
function arcHead(b){ // curved, pointed pick head in the y-z plane
  const s=new T.Shape(),n=10,R=.44*b;for(let i=0;i<=n;i++){const a=-1+2*i/n,z=a*R,y=-a*a*.16+.05*(1-Math.abs(a));i?s.lineTo(z,y):s.moveTo(z,y)}
  for(let i=n;i>=0;i--){const a=-1+2*i/n;s.lineTo(a*R,-a*a*.16-.05*(1-Math.abs(a)))}
  const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:false});g.translate(0,0,-.035);g.rotateY(-Math.PI/2);return g}
export const toolMesh=id=>mesh(toolParts(id),'thin');
const shieldParts=t=>{const c=['#8a7a68','#e8833a','#9fb4cf','#ffe08a'][t-1];return [[cyl(.29,.29,.05,20),c,[0,0,0],[0,0,Math.PI/2]],[tor(.28,.035),shade(c,.65),[-.01,0,0],[0,Math.PI/2,0]],[ball(.08,10,8),shade(c,1.25),[-.04,0,0]]]};

/* ---------- people ---------- */
const OUTFIT={ // shirt, trousers, boots, trim
  miner:['#e08a2e','#5b4a6a','#4a3a34','#ffd23f'],woodcutter:['#c8402f','#3f5a78','#4a3a34','#2b2140'],angler:['#2f9fc4','#e9dcc0','#6a4b36','#ffffff'],
  blacksmith:['#5d5566','#3a3444','#2c2633','#c2492f'],carpenter:['#f0c558','#3f6f9f','#6a4b36','#b9793a'],cook:['#ffffff','#6f7fa3','#3a3444','#e5678a'],
  guardian:['#3f6fd1','#38415f','#55607a','#cfd9ea'],archer:['#2f8f5b','#7a5a3a','#4a3a34','#cfe88a'],mage:['#8a55c9','#5a3a92','#3a2a5a','#ffcf3a'],
  folk:['#4fa39a','#6b5344','#4a3a34','#ffe9b0'],mayor:['#8c2f55','#3b3050','#2c2633','#ffcf3a']};
function hairParts(st,c,hat){const d=shade(c,.86);
  const a=[hat&&hat!=='wool'?[cap(.445,1.72),c,[0,-.03,-.045],[-.62,0,0],[1.03,.6,.97]]:[cap(.445,1.72),c,[0,.035,-.03],[-.62,0,0],[1.03,1,1]]];
  if(hat&&hat!=='wool')a.push([ball(.41,18,12),c,[0,-.06,-.07],[0,0,0],[1.04,.78,.95]]); // tilted back, so forehead and brows stay clear
  if(st===0&&!hat)a.push([cone(.1,.24,7),c,[.1,.46,.05],[.5,0,-.5]],[cone(.09,.22,7),d,[-.07,.47,-.02],[-.2,0,.4]],[cone(.09,.2,7),c,[0,.36,-.34],[-1.7,0,0]]);
  if(st===1)a.push([ball(.42,18,12),c,[0,-.09,-.12],[0,0,0],[1.06,hat==='brim'?.78:.86,.78]],...(hat?[]:[[ball(.14,10,8),d,[.2,.37,.16],[0,0,-.5],[1.5,.55,.8]]]));
  if(st===2)a.push([ball(.13,10,8),c,[0,hat==='brim'?.04:.22,-.48]],[ball(.17,12,8),d,[0,-.02,-.6],[.25,0,0],[.85,1.6,.75]],[tor(.08,.03),'#ffd23f',[0,hat==='brim'?.03:.2,-.42],[0,0,0]]);
  if(st===3)for(let i=0;i<15;i++){const t=i/15*6.28,y=hat?-.13+.08*Math.sin(i*2.4):.2+.18*Math.sin(i*2.4);if(hat&&Math.sin(t)>.35)continue;a.push([ball(.15,8,6),i%2?c:d,[Math.cos(t)*.33,y+.05,Math.sin(t)*.3-.14]])}
  return a}
function hatParts(job,c){const [s,,,t]=OUTFIT[job]||[];
  switch(job){
    case 'miner':return [[cap(.47,1.45),'#ffcf3a',[0,.07,-.02],[-.2,0,0]],[cyl(.5,.52,.05,20),'#e0a52a',[0,.13,0],[-.2,0,0]],[cyl(.1,.1,.09,12),'#5b5360',[0,.33,.4],[1.35,0,0]],[cyl(.07,.07,.1,12),'#fff7c8',[0,.33,.42],[1.35,0,0]]];
    case 'woodcutter':return [[cap(.47,1.4),'#c8402f',[0,.09,-.05],[-.3,0,0]],[tor(.44,.055),'#2b2140',[0,.17,-.02],[Math.PI/2-.3,0,0]],[ball(.09,8,6),'#fff',[0,.55,-.19]]];
    case 'angler':return [[cyl(.36,.44,.22,18),'#f2d27a',[0,.36,-.06],[-.2,0,0]],[cyl(.66,.72,.05,22),'#e8bf58',[0,.25,-.03],[-.2,0,0]],[cyl(.42,.445,.07,18),'#2f9fc4',[0,.3,-.045],[-.2,0,0]]];
    case 'blacksmith':return [[tor(.43,.045),'#c2492f',[0,.17,-.02],[Math.PI/2-.3,0,0]],[cyl(.1,.1,.07,12),'#8a98a8',[.14,.31,.35],[1.2,0,0]],[cyl(.1,.1,.07,12),'#8a98a8',[-.14,.31,.35],[1.2,0,0]],[cyl(.075,.075,.08,12),'#bff0ff',[.14,.31,.36],[1.2,0,0]],[cyl(.075,.075,.08,12),'#bff0ff',[-.14,.31,.36],[1.2,0,0]]];
    case 'carpenter':return [[cap(.465,1.35),'#3f6f9f',[0,.09,-.04],[-.25,0,0]],[cyl(.3,.3,.04,18),'#345d86',[0,.27,.32],[.12,0,0],[1,1,.8]],[cyl(.022,.022,.3,6),'#ffd23f',[.4,.2,.05],[1.4,0,0]]];
    case 'cook':return [[cyl(.32,.3,.22,18),'#ffffff',[0,.42,-.08],[-.15,0,0]],[ball(.2,12,8),'#fff',[.15,.62,-.1]],[ball(.2,12,8),'#fff',[-.15,.62,-.1]],[ball(.22,12,8),'#fff',[0,.65,-.2]],[ball(.2,12,8),'#fff',[0,.63,.02]]];
    case 'guardian':return [[tor(.42,.045),c||'#cfd9ea',[0,.21,-.015],[Math.PI/2-.06,0,0]],[cone(.09,.2,4),c||'#cfd9ea',[0,.33,.38],[-.15,.78,0],[1,1,.5]],[ball(.06,8,6),'#e8433a',[0,.23,.43]]];
    case 'archer':return [[cone(.44,.42,16),'#2f8f5b',[0,.42,-.1],[-.3,0,0]],[cyl(.52,.56,.045,20),'#26774b',[0,.24,-.03],[-.2,0,0]],[cone(.06,.45,6),'#f2553d',[.33,.5,-.16],[-.7,0,-.25],[.5,1,1]]];
    case 'mage':return [[cone(.4,.55,16),'#8a55c9',[0,.5,-.1],[-.25,0,0]],[cone(.2,.4,12),'#8a55c9',[.04,.86,-.28],[-.9,0,-.2]],[cyl(.62,.66,.05,22),'#7646b0',[0,.24,-.03],[-.2,0,0]],[cyl(.4,.42,.08,18),'#ffcf3a',[0,.29,-.04],[-.2,0,0]]];
    case 'mayor':return [[cyl(.3,.32,.42,18),'#3b3050',[0,.48,-.08],[-.15,0,0]],[cyl(.5,.52,.05,20),'#2c2440',[0,.26,-.03],[-.15,0,0]],[cyl(.325,.33,.08,18),'#ffcf3a',[0,.33,-.05],[-.15,0,0]]];
  }return []}
const headBase=skin=>[[ball(.42,24,18),skin,[0,0,0],[0,0,0],[1.02,.96,.95]]];
function faceParts(skin,brow){const ink='#2a1c33',a=[];
  for(const s of [-1,1])a.push([ball(.062,10,8),ink,[s*.155,-.02,.365],[0,s*.35,0],[.85,1.35,.5]],[ball(.02,6,5),'#fff',[s*.155+.018,.02,.4]],[box(.13,.03,.03,.012),brow,[s*.16,.13,.375],[-.2,s*.35,-s*.1]],[ball(.055,8,6),'#ff9c8a',[s*.255,-.12,.3],[0,s*.7,0],[1,.6,.3]]);
  a.push([tor(.05,.013,Math.PI),'#8a3a3a',[0,-.12,.392],[.1,0,Math.PI]],[ball(.03,8,6),shade(skin,.92),[0,-.055,.405]]);return a}

// opt: {job, skin, hair, style, armor tier, tool id, folk}
export function makePerson(o){
  const g=new T.Group(),body=new T.Group();g.add(body);const [s,p,b,t]=OUTFIT[o.job]||OUTFIT.folk;const skin=SKINS[o.skin??1],hair=HAIRS[o.hair??0];
  const fight=JOBS[o.job]?.g==='fight',arm=fight?o.armor||1:1,metal=[null,null,'#b07a50','#e8833a','#b9c6d8'][arm];
  const torso=[[cyl(.2,.27,.46,16),s,[0,.24,0],[0,0,0],[1,1,.82]],[cyl(.272,.275,.07,16),t,[0,.07,0],[0,0,0],[1,1,.83]],[cyl(.1,.12,.1,10),skin,[0,.48,0]],[cyl(.265,.25,.1,16),p,[0,0,0],[0,0,0],[1,1,.82]]];
  if(['blacksmith','carpenter','cook','miner'].includes(o.job))torso.push([box(.32,.42,.05),t,[0,.17,.205],[-.12,0,0]],[box(.18,.1,.04),shade(t,.85),[0,.12,.235],[-.12,0,0]]);
  if(o.job==='angler')torso.push([box(.13,.4,.05),'#e8a23a',[.13,.24,.17],[-.13,0,0]],[box(.13,.4,.05),'#e8a23a',[-.13,.24,.17],[-.13,0,0]]);
  if(o.job==='mage')torso.push([cyl(.27,.4,.34,16),s,[0,-.12,0],[0,0,0],[1,1,.85]],[cyl(.4,.41,.05,16),t,[0,-.28,0],[0,0,0],[1,1,.85]]);
  if(o.job==='archer')torso.push([cyl(.08,.07,.42,10),'#7a5a3a',[.1,.32,-.24],[0,0,-.35]],...[0,1,2].map(i=>[box(.03,.12,.03,.005),'#f2553d',[.17+i*.035-.02,.56,-.24+i*.02],[0,0,-.35]]));
  if(o.job==='mayor')torso.push([box(.07,.44,.03),t,[.06,.24,.21],[-.12,0,-.35]]);
  if(metal)torso.push([cyl(.225,.265,.32,16),metal,[0,.31,.005],[0,0,0],[1.05,1,.92]],[box(.12,.12,.04),shade(metal,1.25),[0,.33,.235],[-.1,0,.78]]);
  const hips=new T.Group();hips.position.y=.44;body.add(hips);hips.add(mesh(torso));
  const head=new T.Group();head.position.y=.86;hips.add(head);head.add(mesh([...headBase(skin),...hairParts(o.style??0,hair,['guardian','blacksmith','folk'].includes(o.job)?null:['miner','woodcutter','carpenter','cook','mayor'].includes(o.job)?'wool':'brim'),...hatParts(o.job,metal)]));
  const face=mesh(faceParts(skin,shade(hair,.8)),null);head.add(face);
  const limb=(x,y,parts)=>{const q=new T.Group();q.position.set(x,y,0);q.add(mesh(parts));return q};
  const sleeve=o.job==='blacksmith'?skin:s;
  const armParts=k=>[[cyl(.075,.085,.3,10),sleeve,[0,-.14,0]],[cyl(.09,.09,.06,10),o.job==='blacksmith'?'#4a3a34':t,[0,-.26,0]],[ball(.09,12,8),o.job==='guardian'?'#cfd9ea':skin,[0,-.34,0]],...(metal?[[ball(.13,12,8),metal,[k*.02,.0,0],[0,0,0],[1,.8,1]]]:[[ball(.095,10,8),sleeve,[0,0,0]]])];
  const aL=limb(-.27,.4,armParts(-1)),aR=limb(.27,.4,armParts(1));hips.add(aL,aR);
  const legParts=[[cyl(.095,.1,.26,10),p,[0,-.12,0]],[box(.19,.15,.29,.06),b,[0,-.345,.04]],[cyl(.1,.105,.12,10),b,[0,-.25,0]]];
  const lL=limb(-.13,.44,legParts),lR=limb(.13,.44,legParts);body.add(lL,lR);
  const handR=new T.Group();handR.position.set(0,-.34,0);handR.rotation.x=Math.PI/2;aR.add(handR);
  const handL=new T.Group();handL.position.set(0,-.34,0);aL.add(handL);
  if(o.tool){const w=toolMesh(o.tool);if(ITEMS[o.tool].i[0]==='bow'){handL.add(w);w.rotation.x=Math.PI/2;}else handR.add(w);
    if(o.job==='guardian'){const sh=mesh(shieldParts(ITEMS[o.tool].tier));sh.position.set(-.13,.08,.03);handL.add(sh)}
    g.userData.toolTip=ITEMS[o.tool].i[0]==='rod'?1.65:1}
  Object.assign(g.userData,{body,hips,head,face,aL,aR,lL,lR,handR,handL});return g}

// Poses a person. act: {type, k 0..1}
export function posePerson(g,t,sp,act){
  const u=g.userData,w=Math.min(1,sp/3),f=t*11,sw=Math.sin(f)*w;
  u.body.position.y=Math.abs(Math.cos(f))*.05*w;u.body.rotation.set(0,0,0);u.hips.rotation.set(w*.12,0,0);u.hips.position.y=.44;u.hips.scale.y=1+Math.sin(t*2.4)*.012;
  u.lL.rotation.set(sw*.85,0,0);u.lR.rotation.set(-sw*.85,0,0);u.aL.rotation.set(-sw*.7,0,-.12);u.aR.rotation.set(sw*.6,0,.12);u.head.rotation.set(-w*.08,Math.sin(t*.7)*.1*(1-w),0);
  u.face.scale.y=1;if((t*.31%1)>.975)u.face.scale.y=.6;
  if(!act)return;const k=act.k,ease=x=>x*x*(3-2*x);
  const windup=(a,b,c,p=.42)=>k<p?a+(b-a)*ease(k/p):k<p+.18?b+(c-b)*((k-p)/.18)**.6:c+(a-c)*ease((k-p-.18)/(1-p-.18));
  switch(act.type){
    case 'chop':{const a=windup(-.6,-2.7,-.75);u.aR.rotation.set(a,0,-.18);u.aL.rotation.set(a*.92,0,.5);u.hips.rotation.x=windup(0,-.22,.3);break}
    case 'side':{const a=windup(0,-.85,.7);u.hips.rotation.y=-a;u.aR.rotation.set(-1.35,0,.1);u.aL.rotation.set(-1.25,0,.55);break}
    case 'slash':{const d=act.n%2?-1:1,a=windup(0,d,-d*1.1,.28);u.hips.rotation.y=-a*.8;u.aR.rotation.set(-1.5,0,a*.8);u.aL.rotation.set(-.6,0,-.4);break}
    case 'over':{u.aR.rotation.set(windup(-.4,-2.8,-.9,.35),0,0);u.hips.rotation.x=windup(0,-.2,.35,.35);u.aL.rotation.set(-.5,0,-.4);break}
    case 'whirl':u.body.rotation.y=-ease(k)*Math.PI*4;u.aR.rotation.set(-1.5,0,.9);u.aL.rotation.set(-1.5,0,-.9);break;
    case 'bash':u.aL.rotation.set(-1.5,0,.2);u.hips.rotation.y=-.5;u.hips.rotation.x=.25;break;
    case 'shoot':{const p=k<.45?ease(k/.45):Math.max(0,1-(k-.45)*4);u.hips.rotation.y=-1.0;u.head.rotation.y=1.0;u.aL.rotation.set(-1.5,0,-1.0);u.aR.rotation.set(-1.5,0,-.75+p*1.5-.5);break}
    case 'cast':{const a=windup(-.5,-2.6,-1.4,.4);u.aR.rotation.set(a,0,.1);u.aL.rotation.set(-1.1,0,-.5);break}
    case 'throw':{u.aR.rotation.set(windup(-1.1,-2.7,-1.15,.5),0,0);u.aL.rotation.set(-1,0,.35);break}
    case 'reel':{const s=Math.sin(t*16)*.12;u.aR.rotation.set(-1.25-act.pull*.5,0,-.05);u.aL.rotation.set(-1.2+s,0,.45);u.hips.rotation.x=-.12-act.pull*.2;break}
    case 'hammer':{const s=Math.abs(Math.sin(t*4.2));u.aR.rotation.set(-1-s*1.3,0,-.1);u.aL.rotation.set(-1.05,0,.3);u.hips.rotation.x=.12;break}
    case 'saw':{const s=Math.sin(t*9)*.35;u.aR.rotation.set(-1+s,0,0);u.aL.rotation.set(-1.05,0,.2);u.hips.rotation.x=.18+s*.15;break}
    case 'stir':u.aR.rotation.set(-1.25+Math.sin(t*6)*.18,0,Math.cos(t*6)*.25);u.aL.rotation.set(-.4,0,-.3);break;
    case 'cheer':{const j=Math.abs(Math.sin(k*9.4));u.body.position.y=j*.22;u.aR.rotation.set(-2.9,0,.3);u.aL.rotation.set(-2.9,0,-.3);u.lL.rotation.x=-.3*j;break}
    case 'roll':u.hips.rotation.x=1;u.body.position.y=.55;u.body.rotation.x=ease(k)*Math.PI*2;u.body.position.y=.5*Math.sin(k*Math.PI)+.0;u.lL.rotation.x=u.lR.rotation.x=-1.4;u.aL.rotation.x=u.aR.rotation.x=-1.3;break;
    case 'pick':u.hips.rotation.x=Math.sin(k*Math.PI)*.9;u.aR.rotation.x=-1.1;u.aL.rotation.x=-1.1;break;
    case 'eat':u.aR.rotation.set(-2.1+Math.sin(t*20)*.08,0,-.5);u.head.rotation.x=.1;break;
    case 'ko':u.body.rotation.x=-Math.min(1,k*2)*1.5;u.body.position.y=.15*Math.min(1,k*2);break;
  }}

/* ---------- monsters: +z is forward ---------- */
export function makeMonster(kind){
  const g=new T.Group(),b=new T.Group();g.add(b);const u=g.userData;u.body=b;u.legs=[];const ink='#2a1c33';
  const leg=(x,z,y,parts)=>{const l=new T.Group();l.position.set(x,y,z);l.add(mesh(parts));b.add(l);u.legs.push(l)};
  if(kind==='blob')b.add(mesh([[ball(.55,22,14),'#59c7e8',[0,.44,0],[0,0,0],[1,.82,1]],[ball(.2,10,8),'#c8f4ff',[-.2,.7,.25],[0,0,.5],[1,.5,.6]],[cone(.09,.25,6),'#5aa83c',[0,.95,0]],[ball(.16,10,8),'#7ed05a',[.13,1.08,0],[0,0,-.5],[1,.35,.7]],[ball(.16,10,8),'#6bc04a',[-.13,1.08,0],[0,0,.5],[1,.35,.7]],
    ...[-1,1].flatMap(s=>[[ball(.07,10,8),ink,[s*.19,.5,.5],[0,0,0],[.8,1.4,.5]],[ball(.022,6,5),'#fff',[s*.19+.02,.55,.54]],[ball(.07,8,6),'#ff9cb0',[s*.33,.36,.43],[0,s*.6,0],[1,.6,.3]]]),[tor(.06,.017,Math.PI),ink,[0,.38,.535],[0,0,Math.PI]]],'thin'));
  if(kind==='hog'||kind==='tusker'){const B=kind==='tusker',c=B?'#6a4a3f':'#a8714a',d=shade(c,.72),m=B?'#5f9a3f':'#5a3a2a';
    const p=[[ball(.6,20,14),c,[0,.72,-.12],[0,0,0],[.92,.86,1.15]],[ball(.42,18,12),c,[0,.8,.52],[0,0,0],[1,.95,.9]],[cyl(.19,.22,.22,14),'#e59a86',[0,.7,.92],[Math.PI/2,0,0]],[ball(.045,8,6),ink,[.075,.72,1.03],[0,0,0],[1,1.3,.5]],[ball(.045,8,6),ink,[-.075,.72,1.03],[0,0,0],[1,1.3,.5]],[cone(.06,.3,6),'#e59a86',[0,.95,-.8],[-1.1,0,0]]];
    for(const s of [-1,1])p.push([cone(.14,.26,7),d,[s*.28,1.18,.42],[-.2,0,-s*.4]],[ball(.055,10,8),B?'#ff4a2a':ink,[s*.2,.92,.84],[0,s*.3,0],[.9,1.2,.5]],[box(.18,.045,.05,.015),ink,[s*.2,1.03,.83],[0,s*.3,s*.35]],[cone(.06,B?.5:.24,7),'#fff1d0',[s*.24,.66+(B?.12:.03),.86],[.55,0,-s*.5]]);
    for(let i=0;i<7;i++)p.push([cone(.12,.3,6),m,[0,1.2-.045*(i-2)**2*.5,.25-i*.16],[-.5,0,Math.sin(i*3)*.3]]);
    if(B)p.push([lump(.34,1,.2,3),'#5f9a3f',[.3,1.08,-.4],[0,0,0],[1,.6,1]],[lump(.28,1,.2,5),'#79b84e',[-.32,1.05,-.1],[0,0,0],[1,.6,1]],[cyl(.03,.04,.2,6),'#fff5e4',[.3,1.32,-.4]],[cap(.12,1.5),'#e8433a',[.3,1.38,-.4]],[box(.06,.5,.05),'#d9b0a0',[.38,.85,.62],[0,.5,.6]]);
    b.add(mesh(p,B?'thin':'thin'));const l=[[cyl(.13,.1,.34,9),d,[0,-.14,0]],[cyl(.11,.12,.1,9),ink,[0,-.32,0]]];
    leg(-.3,.3,.37,l);leg(.3,.3,.37,l);leg(-.3,-.5,.37,l);leg(.3,-.5,.37,l);if(B)b.scale.setScalar(2.3)}
  if(kind==='moth'){b.add(mesh([[ball(.26,14,10),'#7a62b8',[0,0,-.12],[0,0,0],[.85,.85,1.4]],[tor(.2,.07),'#fff0d8',[0,.03,.17],[0,0,0]],[ball(.24,16,12),'#8f78d0',[0,.08,.34]],
      ...[-1,1].flatMap(s=>[[ball(.1,12,8),'#ffd23f',[s*.12,.12,.5]],[ball(.045,8,6),ink,[s*.13,.12,.585]],[cyl(.015,.02,.34,5),ink,[s*.12,.4,.4],[.5,0,-s*.5]],[ball(.05,8,6),'#ffd23f',[s*.2,.54,.5]]])]));
    u.wings=[];for(const s of [-1,1]){const w=new T.Group();w.position.set(s*.16,.08,0);w.add(mesh([[cyl(.5,.5,.03,20),'#b48af0',[s*.52,.02,.14],[0,0,0],[1.1,1,.75]],[cyl(.36,.36,.03,18),'#9a70e0',[s*.4,0,-.36],[0,0,0],[1,1,.8]],[cyl(.2,.2,.05,16),'#ffcf3a',[s*.62,.02,.14]],[cyl(.1,.1,.07,12),ink,[s*.62,.02,.14]]]));b.add(w);u.wings.push(w)}}
  if(kind==='snap'){b.add(mesh([[lump(.85,1,.12,4),'#7f8f88',[0,.62,-.1],[0,0,0],[1.05,.72,1.1]],[cyl(.86,.8,.16,14),'#c8b48a',[0,.36,-.08],[0,0,0],[1,1,1.06]],[cone(.17,.5,5),'#9fd8c8',[.25,1.2,-.2],[-.2,0,-.35]],[cone(.13,.38,5),'#c8f0e4',[-.22,1.16,-.35],[-.4,0,.4]],[cone(.12,.34,5),'#9fd8c8',[-.05,1.22,.15],[.2,0,.1]]]));
    const h=new T.Group();h.position.set(0,.42,.72);h.add(mesh([[ball(.3,16,12),'#b9a070',[0,.03,.16],[0,0,0],[1,.9,1.1]],[cone(.12,.2,4),'#8a7448',[0,-.02,.5],[Math.PI/2,.78,0]],...[-1,1].flatMap(s=>[[ball(.055,8,6),ink,[s*.17,.14,.38]],[box(.16,.04,.05,.01),ink,[s*.16,.23,.38],[0,0,s*.35]]])]));b.add(h);u.head=h;
    const l=[[cyl(.17,.2,.32,9),'#b9a070',[0,-.1,0]]];leg(-.6,.45,.28,l);leg(.6,.45,.28,l);leg(-.6,-.55,.28,l);leg(.6,-.55,.28,l)}
  return g}

/* ---------- nature ---------- */
export function treeParts(kind,seed){ // [trunk parts, leaf parts]
  const r=i=>{const k=Math.sin(seed*91.7+i*47.3)*4375.5;return k-Math.floor(k)};
  const big=kind==='bigtree',m=kind==='maple',lc=big?['#4f9a3a','#66b548','#86cc58']:m?['#d8452c','#ee6b35','#f79a45']:['#3f9a48','#57b34f','#7cc95a'],tc=big?'#6d4c38':m?'#6f4438':'#7d5638';
  const h=2.2+r(1)*.5,t=[[cyl(.2,.36,h,9),tc,[0,h/2,0],[0,0,(r(2)-.5)*.1]],[cyl(.1,.13,.9,7),tc,[.32,h*.75,0],[0,0,-.75]],[cyl(.09,.12,.8,7),tc,[-.3,h*.85,.1],[.2,0,.7]]];
  for(let i=0;i<4;i++){const a=i*1.57+r(3);t.push([cone(.16,.5,6),tc,[Math.cos(a)*.32,.12,Math.sin(a)*.32],[Math.sin(a)*1.1,0,-Math.cos(a)*1.1]])}
  const l=[[lump(1.15,2,.07,seed),lc[1],[0,h+.75,0],[0,r(4)*6,0],[1.05,.9,1.05]]];
  for(let i=0;i<5;i++){const a=i*1.257+r(5)*2;l.push([lump(.68+r(i+9)*.2,1,.1,seed+i),lc[i%2?0:2],[Math.cos(a)*.95,h+.45+r(i+20)*.75,Math.sin(a)*.95]])}
  l.push([lump(.72,1,.1,seed+8),lc[2],[r(7)*.3,h+1.6,r(8)*.3]]);
  return [t,l]}
export function rockParts(kind,seed){const big=kind==='bigrock',fe=kind==='iron',c=big?'#8d7f8f':fe?'#77808f':'#9a8f86',o=big?'#ffcf3a':fe?'#d6e3f2':'#f0863a';
  const p=[[lump(1,1,.16,seed),c,[0,.55,0],[0,seed,0],[1.05,.85,1]],[lump(.55,1,.16,seed+2),shade(c,.9),[.7,.25,.35]],[lump(.45,1,.16,seed+3),shade(c,1.08),[-.65,.22,.4]]];
  for(let i=0;i<(big?14:7);i++){const a=i*2.4+seed,y=.25+((i*.37)%1)*.8,R=Math.sqrt(Math.max(.1,1-((y-.55)/.95)**2));p.push([new T.OctahedronGeometry(big?.21:.23),i%3?o:shade(o,1.25),[Math.cos(a)*R*1.03,y,Math.sin(a)*R*1],[a,i,0],big?[1,1.9,1]:1])}
  return p}
export const pickParts={
  berry:s=>[[lump(.55,1,.12,s),'#4f9a3b',[0,.38,0],[0,0,0],[1.1,.8,1]],[lump(.35,1,.12,s+1),'#69b34c',[.3,.55,.1]],...Array.from({length:9},(_,i)=>[ball(.095,8,6),'#e8344f',[Math.cos(i*2.4)*(.56-(i%4)*.07),.28+(i%4)*.14,Math.sin(i*2.4)*(.52-(i%4)*.07)]])],
  herb:()=>[...Array.from({length:6},(_,i)=>[ball(.2,8,6),i%2?'#5bbf4a':'#8fe06a',[Math.cos(i*1.05)*.18,.2,Math.sin(i*1.05)*.18],[Math.sin(i*1.05)*.9,0,-Math.cos(i*1.05)*.9],[.4,1.3,.4]]),[ball(.09,8,6),'#fff6a8',[0,.46,0]],[cyl(.02,.02,.4,5),'#4f9a3b',[0,.22,0]]],
  mushroom:()=>[[cyl(.07,.1,.28,9),'#fff5e4',[0,.14,0]],[cap(.22,1.6),'#e0a060',[0,.24,0]],[cyl(.05,.07,.2,9),'#fff5e4',[.24,.1,.1],[0,0,-.2]],[cap(.15,1.6),'#cf8a4a',[.26,.17,.1],[0,0,-.2]],[cyl(.04,.06,.16,9),'#fff5e4',[-.18,.08,.16]],[cap(.12,1.6),'#e8b878',[-.18,.13,.16]]]};
export {shade};
