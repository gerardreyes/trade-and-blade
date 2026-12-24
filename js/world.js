// The place: terrain, town, meadow, water, light. World units are metres, north is -z.
import * as T from 'three';
import {merge,mesh,box,cyl,ball,cone,tor,lump,shade,treeParts,rockParts,pickParts,toon} from './models.js';
import {NODES} from './data.js';

export const TOWN={x:0,z:30},POND={x:36,z:-20,r:13},ARENA={x:0,z:-73,r:15};
export const BOUND={x0:-62,x1:62,z0:-90,z1:54};
export const SPOTS={mayor:[2.6,27.2],oak:[19,-3],copper:[-36,-13],forge:[-13,20],blob:[4,-14],pond:[25.5,-12.5],kitchen:[-17,31],hog:[12,-42],boss:[0,-66]};
const W={x0:-95,z0:-120,w:190,h:200},SIZE=2048;
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20261);
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const dist=(x,z,o)=>Math.hypot(x-o.x,z-o.z);

export function H(x,z){
  let h=Math.sin(x*.07+1)*Math.cos(z*.06)*1.1+Math.sin(x*.023+z*.031)*1.3+.4;
  h*=ss(25,40,dist(x,z,TOWN))*ss(16,24,dist(x,z,ARENA));
  const p=dist(x,z,POND);h*=ss(13,24,p);
  if(p<16)h-=2.2*(1-ss(9,14.2,p));
  h+=ss(30,55,-x)*ss(-8,-34,z)*3.2; // west ridge
  const e=Math.max(BOUND.x0-x,x-BOUND.x1,BOUND.z0-z,z-BOUND.z1);
  if(e>-2)h+=ss(-2,16,e)*9;
  return h}
const PATHS=[[[0,30],[0,16],[1.500,2],[-1,-14],[2,-30],[-1,-46],[0,-60],[0,-73]],[[0,0],[-14,-4],[-26,-10],[-38,-20],[-48,-32]],[[0,-3],[12,-6],[22,-9],[26,-12]],[[-1,-44],[-14,-52],[-26,-58]],[[2,-40],[20,-48],[38,-54]],[[0,30],[-17,31]],[[0,30],[17,31]],[[0,30],[-12,21]],[[0,30],[12,21]],[[0,30],[0,44],[-11,43]],[[0,44],[11,43]]];
function pathDist(x,z){let m=99;for(const p of PATHS)for(let i=0;i<p.length-1;i++){const [ax,az]=p[i],[bx,bz]=p[i+1],dx=bx-ax,dz=bz-az,t=Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t))}return m}

function paintGround(){
  const c=document.createElement('canvas');c.width=c.height=SIZE;const g=c.getContext('2d'),kx=SIZE/W.w,kz=SIZE/W.h,X=x=>(x-W.x0)*kx,Z=z=>(z-W.z0)*kz;
  g.fillStyle='#7cc653';g.fillRect(0,0,SIZE,SIZE);
  const blob=(x,z,r,col,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();for(let i=0;i<=14;i++){const t=i/14*6.283,q=r*(.82+.3*Math.sin(i*2.3+x));g.lineTo(X(x+Math.cos(t)*q),Z(z+Math.sin(t)*q))}g.fill();g.globalAlpha=1};
  for(let i=0;i<520;i++)blob(W.x0+rnd()*W.w,W.z0+rnd()*W.h,1+rnd()*5,rnd()<.5?'#8ad25c':'#6dbb4b',.5);
  for(let i=0;i<60;i++)blob(-46+(rnd()-.5)*30,-32+(rnd()-.5)*34,2+rnd()*5,rnd()<.5?'#b8a98c':'#a79a82',.55);
  for(let i=0;i<46;i++)blob(-32+(rnd()-.5)*24,-62+(rnd()-.5)*20,1.500+rnd()*4,rnd()<.5?'#d89a4e':'#c98440',.42);
  for(let i=0;i<16;i++)blob(POND.x,POND.z,14.800-i*.05,'#ead79c',.3);
  g.lineCap=g.lineJoin='round';
  for(const [w,col] of [[4.600,'#6aa848'],[4,'#c99e63'],[3.200,'#e0bb7d']])for(const p of PATHS){g.strokeStyle=col;g.lineWidth=w*kx;g.beginPath();
    for(let i=0;i<p.length-1;i++){const [ax,az]=p[i],[bx,bz]=p[i+1],n=8;for(let k=0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t+Math.sin((i*n+k)*1.3)*.35,z=az+(bz-az)*t+Math.cos((i*n+k)*1.7)*.35;i+k?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z))}}g.stroke()}
  for(let i=0;i<900;i++){const x=W.x0+rnd()*W.w,z=W.z0+rnd()*W.h;if(pathDist(x,z)<1.500){g.fillStyle=rnd()<.5?'#cda468':'#efd096';g.beginPath();g.ellipse(X(x),Z(z),2+rnd()*3,1.500+rnd()*2,0,0,7);g.fill()}}
  // plaza: rings of cobbles
  const plaza=(cx,cz,R,cols,edge)=>{g.fillStyle=edge;g.beginPath();g.ellipse(X(cx),Z(cz),(R+.5)*kx,(R+.5)*kz,0,0,7);g.fill();
    for(let r=R;r>.4;r-=.82){const n=Math.max(4,Math.round(r*6.283/1.150));for(let i=0;i<n;i++){const a=(i+(Math.round(r*3)%2)*.5)/n*6.283;g.fillStyle=cols[(rnd()*cols.length)|0];g.save();g.translate(X(cx+Math.cos(a)*r),Z(cz+Math.sin(a)*r));g.rotate(a);g.beginPath();g.roundRect(-.35*kx,-.5*kz,.7*kx,1*kz,3);g.fill();g.restore()}}};
  plaza(TOWN.x,TOWN.z,9.500,['#e2d3c0','#d6c4b2','#eadfcf','#cfc0b4'],'#a8937f');
  plaza(ARENA.x,ARENA.z,13,['#a9a49a','#b7b2a6','#9b978f'],'#6f7a58');
  for(let i=0;i<34;i++){const a=rnd()*6.283,r=rnd()*13;blob(ARENA.x+Math.cos(a)*r,ARENA.z+Math.sin(a)*r,.5+rnd()*1.300,'#7fb455',.75)}
  return c}

const grass=()=>{const p=[];for(let i=0;i<5;i++){const a=i*1.256;p.push([new T.ConeGeometry(.045,.34+.1*(i%3),3,1,true),i%2?'#8fdc5e':'#5fae42',[Math.cos(a)*.09,.15,Math.sin(a)*.09],[Math.sin(a)*.35,0,-Math.cos(a)*.35]])}return merge(p)};
const flower=c=>merge([[new T.CylinderGeometry(.012,.015,.3,3,1,true),'#4f9a3b',[0,.15,0]],...Array.from({length:5},(_,i)=>[ball(.06,4,2),c,[Math.cos(i*1.257)*.07,.32,Math.sin(i*1.257)*.07],[0,0,0],[1,.6,1]]),[ball(.045,4,2),'#ffd23f',[0,.34,0]]]);

function house(w,d,h,wall,roof,o={}){
  const p=[[box(w,h,d,.06),wall,[0,h/2,0]],[box(w+.12,.35,d+.12,.05),'#a79c94',[0,.17,0]]];
  const s=new T.Shape();s.moveTo(-w/2-.05,0);s.lineTo(w/2+.05,0);s.lineTo(0,w*.42);const gab=new T.ExtrudeGeometry(s,{depth:d-.02,bevelEnabled:false});gab.translate(0,0,-d/2+.01);p.push([gab,wall,[0,h,0]]);
  const L=Math.hypot(w/2,w*.42)+.45,a=Math.atan2(w*.42,w/2);
  for(const k of [-1,1]){p.push([box(L,.2,d+.9,.05),roof,[k*(w/4+.1),h+w*.21-.0,0],[0,0,-k*a]]);for(let i=0;i<3;i++)p.push([box(.1,.08,d+.94,.02),shade(roof,.8),[k*(w/4+.1)+k*(i-1)*L*.3*Math.cos(a),h+w*.21-(i-1)*L*.3*Math.sin(a)+.13,0],[0,0,-k*a]])}
  p.push([box(.3,.24,d+1,.05),shade(roof,.72),[0,h+w*.42+.12,0]]);
  const beam='#7a5238';for(const x of [-w/2+.09,w/2-.09])p.push([box(.2,h,.1,.02),beam,[x,h/2,d/2+.03]]);p.push([box(w,.18,.1,.02),beam,[0,h-.05,d/2+.03]]);
  p.push([box(1.200,2,.14,.05),beam,[o.door??0,1,d/2+.04]],[box(.96,1.800,.14,.05),o.dc||'#4f8f86',[o.door??0,.92,d/2+.08]],[ball(.06,8,6),'#ffd23f',[(o.door??0)+.32,.95,d/2+.18]]);
  for(const x of o.win||[-w*.32,w*.32]){p.push([box(1.050,1.050,.1,.03),beam,[x,1.700,d/2+.04]],[box(.84,.84,.1,.02),'#ffe9a0',[x,1.700,d/2+.07]],[box(.84,.06,.1,.01),beam,[x,1.700,d/2+.09]],[box(.06,.84,.1,.01),beam,[x,1.700,d/2+.09]],[box(1.150,.2,.3,.04),'#8a5a34',[x,1.100,d/2+.16]]);
    for(let i=0;i<4;i++)p.push([ball(.12,7,5),['#f2553d','#ffd23f','#ff9cc0','#fff'][i],[x-.4+i*.27,1.260,d/2+.18]])}
  p.push([box(.6,1.500,.6,.04),'#b08a78',[w*.28,h+w*.36,-d*.2]],[box(.76,.16,.76,.03),'#8a6a5c',[w*.28,h+w*.36+.8,-d*.2]]);
  return p}
function shed(w,d,roof,wall){const p=[],q='#7a5238';for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])p.push([box(.24,z>0?3:3.600,.24,.04),q,[x,(z>0?3:3.600)/2,z]]);
  p.push([box(w,2.400,.16,.04),wall,[0,1.200,-d/2]],[box(w+1,.2,d+1.300,.05),roof,[0,3.420,0],[.2,0,0]]);for(let i=0;i<5;i++)p.push([box(w+1.040,.08,.12,.02),shade(roof,.8),[0,3.550-(i-2)*.215*(d/4.200),(i-2)*(d+1)/5],[.2,0,0]]);
  p.push([box(w+.2,.2,.2,.04),q,[0,3,d/2]]);return p}
const sign=(c,x,z,y=0)=>[[cyl(.08,.1,2.400,8),'#7a5238',[x,1.200+y,z]],[box(1.300,.95,.14,.08),'#7a5238',[x,2.300+y,z+.05]],[box(1.120,.78,.14,.06),c,[x,2.300+y,z+.09]]];

export function buildWorld(scene){
  const solids=[],boxes=[],nodes=[],stations=[],npcs=[],lamps=[];
  const put=(o,x,z,ry=0,y)=>{o.position.set(x,y??H(x,z),z);o.rotation.y=ry;scene.add(o);return o};
  const solidBox=(x,z,hw,hd,h=5)=>boxes.push({x,z,hw,hd,h});
  // ground
  const canvas=paintGround(),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const pg=new T.PlaneGeometry(W.w,W.h,120,126);pg.rotateX(-Math.PI/2);pg.translate(W.x0+W.w/2,0,W.z0+W.h/2);const a=pg.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,H(a.getX(i),a.getZ(i)));pg.computeVertexNormals();
  const ground=new T.Mesh(pg,new T.MeshLambertMaterial({map:tex}));ground.receiveShadow=true;scene.add(ground);
  // sky
  const sky=new T.Mesh(new T.SphereGeometry(230,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color('#3fb4e8')},b:{value:new T.Color('#c9f0ee')}},vertexShader:'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying float y;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.45,y)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);
  const cloudM=new T.MeshBasicMaterial({color:'#ffffff',fog:false,transparent:true,opacity:.92}),clouds=[];
  for(let i=0;i<11;i++){const g=merge([[ball(5,10,8),'#fff',[0,0,0],[0,0,0],[1.300,.6,1]],[ball(4,10,8),'#fff',[5,-.4,1],[0,0,0],[1.200,.55,1]],[ball(3.500,10,8),'#fff',[-5,-.6,0],[0,0,0],[1.300,.5,1]]]),m=new T.Mesh(g,cloudM),q=i/11*6.283;m.position.set(Math.cos(q)*(110+i*5),34+(i%4)*9,Math.sin(q)*120-20);m.scale.setScalar(1+(i%3)*.4);scene.add(m);clouds.push(m)}
  // water
  const wm=new T.ShaderMaterial({transparent:true,uniforms:{t:{value:0},l:{value:1}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t,l;varying vec2 p;float n(vec2 q){return sin(q.x*1.3+t)+sin(q.y*1.7-t*.8)+sin((q.x+q.y)*.9+t*.6);}
    void main(){float d=length(p)+n(p*.6)*.12;vec3 c=mix(vec3(.13,.55,.72),vec3(.32,.8,.84),smoothstep(5.,12.5,d));float k=n(p*1.5);c=mix(c,vec3(.75,.96,.97),step(2.05,k)*.6);
    c=mix(c,vec3(1.),step(12.35+.18*sin(t*1.5),d)*.8);float s=length(p),w=sin(s*4.-t*4.+atan(p.y,p.x)*2.);c=mix(c,vec3(.9,1.,1.),step(.75,w)*step(s,2.2)*.75);gl_FragColor=vec4(c*l,.9);\n#include <colorspace_fragment>\n}`});
  const wg=new T.CircleGeometry(13.600,48);wg.rotateX(-Math.PI/2);const water=new T.Mesh(wg,wm);water.position.set(POND.x,-.42,POND.z);scene.add(water);
  solids.push({x:POND.x,z:POND.z,r:12.100,water:1});
  // pier
  const pier=[];for(let i=0;i<9;i++)pier.push([box(.58,.14,2,.03),i%2?'#b98552':'#a87444',[i*.62,.12,0]]);for(const x of [.3,2.600,4.900])for(const z of [-.9,.9])pier.push([cyl(.11,.13,2.200,8),'#7a5238',[x,-.5,z]]);
  put(mesh(pier),POND.x-14.500,POND.z+6,.36,0);

  // town
  const fountain=mesh([[cyl(2.500,2.700,.6,24),'#cbbfb4',[0,.3,0]],[tor(2.450,.17),'#e6dcd0',[0,.62,0],[Math.PI/2,0,0]],[cyl(2.300,2.300,.1,24),'#5fd0e6',[0,.55,0]],[cyl(.3,.42,1.600,12),'#cbbfb4',[0,1,0]],[cyl(1.100,.5,.3,18),'#e6dcd0',[0,1.800,0]],[cyl(1,1,.08,18),'#5fd0e6',[0,1.930,0]],[cyl(.12,.2,.6,10),'#cbbfb4',[0,2.200,0]],[lump(.26,0,0),'#ffcf3a',[0,2.660,0]]]);
  put(fountain,TOWN.x,TOWN.z);solids.push({x:TOWN.x,z:TOWN.z,r:2.900});
  const station=(id,job,x,z,ry,sx,sz,n)=>stations.push({id,job,x:sx,z:sz,ry,n});
  // forge
  put(mesh([...shed(6.400,4.200,'#c2492f','#8f8078'),[box(2,2.200,1.500,.08),'#8a7f7c',[-1.700,1.100,-1.050]],[box(1.200,.8,.3,.05),'#ff9a3a',[-1.700,.95,-.32]],[box(.8,.4,.3,.05),'#ffe07a',[-1.700,.8,-.27]],[cyl(.5,.7,3.400,10),'#8a7f7c',[-1.700,3.900,-1.050]],[cyl(.42,.36,.7,12),'#7a5238',[1.800,.35,-1]],[cyl(.37,.37,.06,12),'#5fb4d6',[1.800,.7,-1]],...sign('#c2492f',3.900,2.300)]),-14,17,0);solidBox(-14,16,3.500,1.200);
  put(mesh([[cyl(.42,.5,.55,10),'#7a5238',[0,.27,0]],[box(.95,.28,.42,.05),'#5d6472',[0,.75,0]],[box(.5,.2,.3,.03),'#4c5260',[0,.58,0]],[cone(.16,.5,8),'#5d6472',[-.7,.78,0],[0,0,Math.PI/2]],[box(.34,.07,.12,.02),'#ff9a3a',[.1,.92,0]]]),-13.500,19.600);solids.push({x:-13.500,z:19.600,r:.6});station('forge','blacksmith',0,0,Math.PI,-13.500,19.600,'Forge');
  // carpentry
  put(mesh([...shed(6.400,4.200,'#4f8fbf','#c99a63'),...Array.from({length:7},(_,i)=>[cyl(.2,.2,2.200,9),i%2?'#8a5a34':'#9c6a40',[-2+((i<4?i*.42:(i-4)*.42+.21)),.22+(i<4?0:.36),-1.200],[Math.PI/2,0,0]]),[box(.1,2.500,.8,.02),'#cf9a5c',[2,1.200,-1.500],[-.2,0,0]],[box(.1,2.200,.6,.02),'#e0b070',[2.250,1.100,-1.400],[-.2,0,.05]],...sign('#4f8fbf',-3.900,2.300)]),14,17,0);solidBox(14,16,3.500,1.200);
  put(mesh([[box(2.200,.16,.9,.04),'#cf9a5c',[0,.85,0]],...[-.9,.9].flatMap(x=>[-.3,.3].map(z=>[box(.14,.85,.14,.02),'#8a5a34',[x,.42,z]])),[box(1.300,.08,.26,.02),'#e8c084',[.1,.97,.1],[0,.1,0]],[box(.24,.2,.24,.03),'#5d6472',[-.9,1,0]]]),13.500,19.600);solids.push({x:13,z:19.600,r:.65},{x:14,z:19.600,r:.65});station('bench','carpenter',0,0,Math.PI,13.500,19.600,'Workbench');
  // kitchen, opening to the plaza
  put(mesh([...shed(5.600,4,'#e5678a','#f3e3cf'),[box(1.400,.9,1,.05),'#d9cfc4',[1.600,.45,-1.200]],[cyl(.3,.24,.3,12),'#d8344f',[1.300,1.050,-1.200]],[cyl(.22,.22,.36,12),'#ffcf3a',[1.900,1.080,-1.200]],[box(1.200,1,.9,.05),'#b9793a',[-1.700,.5,-1.200]],...[0,1,2,3].map(i=>[ball(.2,8,6),['#f2553d','#7ed05a','#ffcf3a','#f2553d'][i],[-2+i*.22,1.100,-1.200+(i%2)*.24]]),...sign('#e5678a',-3.500,2.200)]),-21,31,Math.PI/2);solidBox(-22,31,1.200,3.100);
  put(mesh([[box(1.500,.85,1.100,.08),'#b0a49a',[0,.42,0]],[box(.6,.4,.1,.03),'#ff9a3a',[0,.35,.54]],[cyl(.5,.38,.5,16),'#5d5566',[0,1.080,0]],[tor(.5,.05),'#46404e',[0,1.320,0],[Math.PI/2,0,0]],[cyl(.45,.45,.05,16),'#e8954a',[0,1.280,0]],[ball(.09,8,6),'#fff0c8',[.15,1.320,.1]],[ball(.08,8,6),'#d8344f',[-.15,1.320,-.08]]]),-18.200,31,Math.PI/2);solids.push({x:-18.200,z:31,r:.85});station('kitchen','cook',0,0,Math.PI*1.500,-18.200,31,'Kitchen');
  // shop
  put(mesh([...house(6,4.200,2.900,'#f7e8c9','#e8a23a',{door:-1.600,win:[1.300],dc:'#c2492f'}),[box(3,.9,.8,.05),'#b9793a',[1.300,.45,2.900]],[box(3.200,.1,1,.03),'#cf9a5c',[1.300,.93,2.900]],...[0,1,2,3,4].map(i=>[box(.66,.1,1.500,.03),i%2?'#fff':'#f2553d',[-.05+i*.66,2.450,2.700],[.35,0,0]]),...[0,1,2].map(i=>[cyl(.2,.16,.24,10),['#d8344f','#7ed05a','#ffcf3a'][i],[.4+i*.8,1.090,2.900]])]),21.500,31,-Math.PI/2);solidBox(21.500,31,2.200,3.100);solidBox(18.600,32.300,.5,1.500);
  // homes
  put(mesh(house(6,5,2.900,'#f4ead8','#5a7fc0',{dc:'#e8a23a'})),-13,48,Math.PI);solidBox(-13,48,3.100,2.600);
  put(mesh(house(7,5,3.200,'#ffe2d2','#8c4a7a',{dc:'#5a7fc0'})),0,51,Math.PI);solidBox(0,51,3.600,2.600);
  put(mesh(house(6,5,2.900,'#e6f0dc','#c2492f',{dc:'#8c4a7a'})),13,48,Math.PI);solidBox(13,48,3.100,2.600);
  put(mesh(house(5,4.600,2.700,'#f4ead8','#4fa39a',{dc:'#c2492f'})),-26,42,Math.PI*.75);solids.push({x:-26,z:42,r:3.200});
  put(mesh(house(5,4.600,2.700,'#fff0c8','#5f9a4a',{dc:'#5a7fc0'})),26,42,-Math.PI*.75);solids.push({x:26,z:42,r:3.200});
  // lamps, fences, barrels
  const lamp=merge([[cyl(.07,.11,2.600,8),'#46404e',[0,1.300,0]],[box(.36,.44,.36,.05),'#ffe9a0',[0,2.800,0]],[cone(.32,.26,4),'#46404e',[0,3.130,0],[0,.785,0]]]);
  for(const [x,z] of [[-8.500,24],[8.500,24],[-8.500,37],[8.500,37],[-3,11],[3,11],[-20,25],[20,24],[-6,45],[6,45]]){put(mesh(lamp),x,z);solids.push({x,z,r:.25});lamps.push([x,H(x,z)+2.800,z])}
  const fence=[];for(let i=0;i<4;i++)fence.push([box(.14,1,.14,.03),'#e9dcc6',[i*1.200-1.800,.5,0]],[cone(.1,.14,4),'#e9dcc6',[i*1.200-1.800,1.050,0],[0,.785,0]]);fence.push([box(4.800,.1,.08,.02),'#f7eedd',[.6,.4,0]],[box(4.800,.1,.08,.02),'#f7eedd',[.6,.75,0]]);const fg=merge(fence);
  for(let i=0;i<26;i++){const t=i/26*6.283,x=Math.cos(t)*29.500,z=TOWN.z-3+Math.sin(t)*25;if(z>46||pathDist(x,z)<4||z<4.500&&Math.abs(x)<6)continue;const f=put(mesh(fg),x,z,-t+Math.PI/2);for(const k of [-1.500,0,1.500,3])solids.push({x:x+Math.cos(-f.rotation.y)*k,z:z+Math.sin(-f.rotation.y)*k,r:.3})}
  const barrel=merge([[cyl(.34,.34,.9,12),'#a06a3c',[0,.45,0]],[tor(.36,.035),'#5d5566',[0,.22,0],[Math.PI/2,0,0]],[tor(.36,.035),'#5d5566',[0,.68,0],[Math.PI/2,0,0]]]),crate=merge([[box(.9,.9,.9,.04),'#c99355',[0,.45,0]],[box(.94,.14,.94,.02),'#9c6a3a',[0,.1,0]],[box(.94,.14,.94,.02),'#9c6a3a',[0,.8,0]]]);
  for(const [x,z,k] of [[-9.600,17.500,0],[-9.900,18.400,0],[18.600,18,1],[18,16.900,1],[-19,35.200,1],[18.500,27.600,0],[-9,46,0],[17,45,1]]){put(mesh(k?crate:barrel),x,z,x);solids.push({x,z,r:.5})}
  // arena stones: Old Tusker can crash into these
  const pillars=[];for(let i=0;i<7;i++){const t=(i+.5)/8*6.283+Math.PI/2+.39,x=ARENA.x+Math.cos(t)*11.500,z=ARENA.z+Math.sin(t)*11.500;const m=mesh([[lump(1,1,.08,i),'#8f8b84',[0,1.500,0],[0,i,0],[.95,1.900,.75]],[lump(.5,1,.2,i+3),'#6fa84a',[.1,3.100,0],[0,0,0],[1.500,.5,1.200]],[box(.5,.12,.1,.02),'#ffcf3a',[0,1.700,.72]],[box(.12,.6,.1,.02),'#ffcf3a',[0,1.600,.72]]],'mid');put(m,x,z,Math.atan2(ARENA.x-x,ARENA.z-z));const s={x,z,r:1.200,pillar:m};solids.push(s);pillars.push(s)}
  // gate to the next area
  put(mesh([[cyl(.4,.5,4.400,9),'#6d4c38',[-3,2.200,0]],[cyl(.4,.5,4.400,9),'#6d4c38',[3,2.200,0]],[box(7.400,.7,.5,.1),'#7a5638',[0,4.300,0]],[box(3.400,1,.3,.08),'#cf9a5c',[0,3.450,.2]],...[0,1,2,3].map(i=>[cyl(.3,.3,5.600,9),i%2?'#8a5a34':'#7a4c2c',[0,.4+i*.6,(i%2)*.2],[0,0,Math.PI/2+(i%2?.05:-.05)]])],'mid'),0,-89.500,0,H(0,-88.500));solidBox(0,-89.500,4,.8);

  // things to gather
  const free=(x,z,r)=>solids.every(s=>Math.hypot(s.x-x,s.z-z)>s.r+r)&&boxes.every(b=>Math.abs(b.x-x)>b.hw+r||Math.abs(b.z-z)>b.hd+r)&&nodes.every(n=>Math.hypot(n.x-x,n.z-z)>n.r+r)&&pathDist(x,z)>r+.9;
  let seed=1;const cache={};
  const addNode=(kind,x,z,scale=1)=>{const D=NODES[kind],s=seed++,g=new T.Group();let leaf=null;const v=kind+(s%4),bs=D.boss?(kind==='bigtree'?2.700:2.500):kind==='iron'?1.120:1;
    if(D.job==='woodcutter'){const p=cache[v]||(cache[v]=treeParts(kind,s%4+1).map(merge));g.add(mesh(p[0],D.boss?'thin':'mid'));leaf=mesh(p[1],D.boss?'thin':'mid');g.add(leaf)}
    else if(D.job==='miner')g.add(mesh(cache[v]||(cache[v]=merge(rockParts(kind,s%4+1))),D.boss?'thin':'mid'));
    else g.add(mesh(cache[v]||(cache[v]=merge(pickParts[kind](s%4))),'thin'));
    g.scale.setScalar(bs*scale);put(g,x,z,s*1.700,H(x,z)-(D.pick?0:.06));
    const n={kind,D,x,z,r:D.r,hp:D.hp,max:D.hp,sweet:rnd()*6.283-Math.PI,g,leaf,base:g.scale.x,dead:0,shake:0,id:nodes.length};nodes.push(n);
    if(!D.pick)solids.push(n.solid={x,z,r:D.r+(D.job==='miner'?.15:0)});return n};
  const scatter=(kind,cx,cz,rx,rz,n,gap)=>{let k=0,t=0;while(k<n&&t++<400){const x=cx+(rnd()-.5)*2*rx,z=cz+(rnd()-.5)*2*rz;if(Math.abs(x)<59&&z>-86&&z<50&&dist(x,z,POND)>17&&dist(x,z,ARENA)>18&&free(x,z,gap)){addNode(kind,x,z,.9+rnd()*.25);k++}}};
  addNode('bigrock',-53,-47);addNode('bigtree',46,-60);
  addNode('oak',17.500,-1.500);addNode('oak',21,-3.500);addNode('copper',-34,-11);addNode('copper',-37,-14);
  scatter('oak',20,1,10,6,5,2);scatter('oak',18,-42,16,12,8,2.200);scatter('copper',-38,-15,9,8,6,1.900);scatter('iron',-49,-33,9,9,7,2);scatter('maple',-32,-63,12,12,9,2.200);
  scatter('berry',-14,-20,14,18,7,1.500);scatter('berry',30,6,16,8,4,1.500);scatter('herb',6,-26,24,20,9,1);scatter('herb',30,-36,10,6,4,1);scatter('mushroom',18,-40,18,14,7,1);scatter('mushroom',-32,-60,12,12,4,1);
  // scenery
  const deco=(kind,n,at)=>{const m0=kind==='maple',lc=m0?['#d8452c','#ee6b35','#f79a45']:['#3f9a48','#57b34f','#7cc95a'],geo=merge([[cyl(.22,.34,2.400,6),'#7d5638',[0,1.200,0]],[lump(1.350,1,.1,2),lc[1],[0,3.100,0]],[lump(.85,1,.1,3),lc[0],[.95,2.700,.4]],[lump(.85,1,.1,4),lc[2],[-.7,3.300,-.5]],[lump(.8,1,.1,5),lc[2],[.2,4.200,.1]],[lump(.75,1,.1,6),lc[0],[-.6,2.600,.8]]]),im=new T.InstancedMesh(geo,toon,n),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);for(let i=0;i<n;i++){const [x,z]=at(i),s=1.100+rnd()*.7;m.compose(new T.Vector3(x,H(x,z)-.1,z),q.setFromAxisAngle(up,rnd()*6),new T.Vector3(s,s,s));im.setMatrixAt(i,m)}scene.add(im);return im};
  const rim=()=>{for(;;){const x=-84+rnd()*168,z=-112+rnd()*182,e=Math.max(BOUND.x0-x,x-BOUND.x1,BOUND.z0-z,z-BOUND.z1);if(e>2.500&&e<20&&!(Math.abs(x)<5&&z<-80&&z>-100))return [x,z]}};
  deco('oak',150,rim);deco('maple',26,()=>{for(;;){const p=rim();if(p[0]<-20&&p[1]<-40)return p}});
  const sway=new T.MeshLambertMaterial({vertexColors:true}),time={value:0};sway.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.x+=sin(uT*1.8+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.12*position.y;')};
  const strew=(geo,n,test,sc=1)=>{const im=new T.InstancedMesh(geo,sway,n),m=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);let k=0,t=0;while(k<n&&t++<n*8){const x=-66+rnd()*132,z=-94+rnd()*150;if(dist(x,z,TOWN)<12||dist(x,z,POND)<14.800||dist(x,z,ARENA)<13.500||pathDist(x,z)<2.300||!test(x,z)||boxes.some(b=>Math.abs(b.x-x)<b.hw+.5&&Math.abs(b.z-z)<b.hd+.5))continue;const s=(.8+rnd()*.9)*sc;m.compose(new T.Vector3(x,H(x,z)-.02,z),q.setFromAxisAngle(up,rnd()*6),new T.Vector3(s,s,s));im.setMatrixAt(k++,m)}im.count=k;scene.add(im)};
  const grassy=(x,z)=>!(x<-34&&z<-12&&z>-50);strew(grass(),2000,grassy,1.150);['#ff8fb0','#fff','#b79af5','#ffb03a'].forEach(c=>strew(flower(c),110,(x,z)=>grassy(x,z)&&Math.sin(x*.2+c.length)+Math.sin(z*.17+c.charCodeAt(1))>.2,1.250));

  // people
  const N=(id,job,x,z,o)=>npcs.push({id,job,x,z,ry:Math.atan2(TOWN.x-x,TOWN.z-z),...o});
  N('mayor',null,3.600,26.200,{n:'Mayor Linden',out:'mayor',skin:2,hair:5,style:0,ry:.2});
  N('blacksmith','blacksmith',-10.600,20.600,{skin:3,hair:4,style:2,ry:.3});N('carpenter','carpenter',10.600,20.600,{skin:0,hair:2,style:0,ry:-.3});N('cook','cook',-17.600,34,{skin:1,hair:7,style:1,ry:1.200});
  N('miner','miner',-22,-5,{skin:1,hair:2,style:3,ry:.4});N('woodcutter','woodcutter',12.500,-1,{skin:2,hair:0,style:2,ry:0});N('angler','angler',23.200,-9.500,{skin:0,hair:5,style:0,ry:.3});
  N('guardian','guardian',-4.500,13,{skin:1,hair:3,style:0,ry:.3});N('archer','archer',4.500,13.500,{skin:4,hair:1,style:1,ry:-.3});N('mage','mage',6.800,15,{skin:0,hair:6,style:2,ry:-.5});
  N('shop',null,17.300,32.300,{n:'Wick the shopkeeper',out:'folk',skin:1,hair:1,style:3,ry:-Math.PI/2});
  for(const n of npcs)solids.push({x:n.x,z:n.z,r:.45});

  // light
  const hemi=new T.HemisphereLight('#e8f6ff','#8fae78',1.900),sun=new T.DirectionalLight('#fff1d6',2.300);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const sc=sun.shadow.camera;sc.left=sc.bottom=-20;sc.right=sc.top=20;sc.near=1;sc.far=90;sun.shadow.bias=-.0015;sun.shadow.normalBias=.04;scene.add(hemi,sun,sun.target);
  scene.fog=new T.Fog('#c9f0ee',48,150);
  const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,225,140,.9)');q.addColorStop(.4,'rgba(255,200,90,.3)');q.addColorStop(1,'rgba(255,190,80,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
  const halo=lamps.concat([[-15.700,1,17.200]]).map(p=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(...p);s.scale.setScalar(5);scene.add(s);return s});
  // day keys: time, sky top, horizon, sun colour, sun power, sky light
  const KEYS=[[0,'#ff9f7a','#ffe2b0','#ffcf9a',1.700,1.500],[.12,'#3fb4e8','#c9f0ee','#fff1d6',2.300,1.900],[.55,'#3fb4e8','#d5f2e6','#fff1d6',2.300,1.900],[.68,'#f0785a','#ffd08a','#ffb070',1.900,1.500],[.76,'#2c3f86','#6a7fc4','#a9bfff',1.050,1.300],[.93,'#2c3f86','#6a7fc4','#a9bfff',1.050,1.300],[1,'#ff9f7a','#ffe2b0','#ffcf9a',1.700,1.500]].map(k=>[k[0],new T.Color(k[1]),new T.Color(k[2]),new T.Color(k[3]),k[4],k[5]]);
  const world={H,solids,boxes,nodes,stations,npcs,lamps,pillars,canvas,W,ground,water,sun,night:0,
    toMap:(x,z)=>[(x-W.x0)/W.w*SIZE,(z-W.z0)/W.h*SIZE],
    update(dt,t,day,f){time.value=t;wm.uniforms.t.value=t;clouds.forEach((c,i)=>{c.position.x+=dt*(.5+i*.04);if(c.position.x>170)c.position.x=-170});
      let i=0;while(KEYS[i+1][0]<day)i++;const A=KEYS[i],B=KEYS[i+1],k=(day-A[0])/(B[0]-A[0]);sky.material.uniforms.a.value.copy(A[1]).lerp(B[1],k);sky.material.uniforms.b.value.copy(A[2]).lerp(B[2],k);scene.fog.color.copy(sky.material.uniforms.b.value);
      sun.color.copy(A[3]).lerp(B[3],k);sun.intensity=A[4]+(B[4]-A[4])*k;hemi.intensity=A[5]+(B[5]-A[5])*k;const n=world.night=Math.max(0,(2-sun.intensity)/.95);wm.uniforms.l.value=1-n*.4;cloudM.opacity=.92-n*.5;
      halo.forEach((h,j)=>{h.material.opacity=j===halo.length-1?.8:n*.95});
      sky.position.set(f.x,0,f.z);sun.target.position.set(f.x,f.y,f.z-3);sun.position.set(f.x+14,f.y+26,f.z+12)}};
  return world}

// Pushes a circle out of everything solid. Returns the solid it touched, if any.
export function collide(world,p,r,opt={}){let hit=null;
  for(const s of world.solids){if(s.off||(opt.fly&&s.water))continue;const dx=p.x-s.x,dz=p.z-s.z,m=s.r+r,d2=dx*dx+dz*dz;if(d2<m*m){const d=Math.sqrt(d2)||.001;p.x=s.x+dx/d*m;p.z=s.z+dz/d*m;hit=s}}
  for(const b of world.boxes){const dx=p.x-b.x,dz=p.z-b.z,ox=b.hw+r-Math.abs(dx),oz=b.hd+r-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz)p.x+=dx<0?-ox:ox;else p.z+=dz<0?-oz:oz;hit=b}}
  p.x=Math.min(BOUND.x1,Math.max(BOUND.x0,p.x));p.z=Math.min(BOUND.z1,Math.max(BOUND.z0,p.z));return hit}
