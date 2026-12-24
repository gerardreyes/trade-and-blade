// Particles, ground warnings and rings.
import * as T from 'three';
export function makeFx(scene,H){
  const N=280,im=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),N),P=[],m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3(),c=new T.Color();
  im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);for(let i=0;i<N;i++){P.push({l:0});m.makeScale(0,0,0);im.setMatrixAt(i,m);im.setColorAt(i,c)}scene.add(im);let next=0;
  const marks=[];
  const mark=(geo,color,o={})=>{const M=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:o.op??.5,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}));M.renderOrder=2;scene.add(M);const k={M,t:0,...o};marks.push(k);return k};
  const disc=new T.CircleGeometry(1,40).rotateX(-Math.PI/2),ring=new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),strip=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5);
  const fx={
    burst(x,y,z,col,n=10,o={}){const cols=Array.isArray(col)?col:[col];for(let i=0;i<n;i++){const p=P[next];next=(next+1)%N;const a=Math.random()*6.283,sp=(o.sp??3)*(.4+Math.random()*.8);Object.assign(p,{x,y,z,vx:Math.cos(a)*sp+(o.vx||0),vy:(o.up??3)*(.5+Math.random()*.8),vz:Math.sin(a)*sp+(o.vz||0),g:o.g??9,l:1,k:1/((o.life??.6)*(.7+Math.random()*.6)),r:(o.r??.09)*(.6+Math.random()*.8),to:null});im.setColorAt(P.indexOf(p),c.set(cols[i%cols.length]))}im.instanceColor.needsUpdate=true},
    fly(x,y,z,col,to){const p=P[next];const i=next;next=(next+1)%N;Object.assign(p,{x,y,z,vx:(Math.random()-.5)*5,vy:4+Math.random()*2,vz:(Math.random()-.5)*5,g:9,l:1,k:.9,r:.15,to});im.setColorAt(i,c.set(col));im.instanceColor.needsUpdate=true},
    // red shape that fills up; the hit lands when it is full
    warn(x,z,r,time){const e=mark(ring,'#ff3a2a',{life:time,op:.95,kind:'hold'});e.M.position.set(x,H(x,z)+.08,z);e.M.scale.setScalar(r);const f=mark(disc,'#ff3a2a',{life:time,op:.38,kind:'fill',r});f.M.position.set(x,H(x,z)+.07,z);f.M.scale.setScalar(.01);return [e,f]},
    lane(x,z,ang,len,w,time){const f=mark(strip,'#ff3a2a',{life:time,op:.4,kind:'lane',len,w});f.M.position.set(x,H(x,z)+.1,z);f.M.rotation.y=ang;f.M.scale.set(w,1,.01);return [f]},
    ring(x,y,z,r,col,life=.4){const e=mark(ring,col,{life,op:.9,kind:'ring',r});e.M.position.set(x,y+.1,z)},
    clear(list){for(const k of list||[])k.t=1e9},
    count:()=>marks.length,
    update(dt){for(let i=0;i<N;i++){const p=P[i];if(p.l<=0)continue;p.l-=dt*p.k;if(p.to&&p.l<.65){const t=p.to();const f=Math.min(1,dt*11);p.x+=(t.x-p.x)*f;p.y+=(t.y+.8-p.y)*f;p.z+=(t.z-p.z)*f;if(Math.hypot(t.x-p.x,t.z-p.z)<.35)p.l=0}else{p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const h=H(p.x,p.z)+.05;if(p.y<h){p.y=h;p.vy*=-.35;p.vx*=.6;p.vz*=.6}}
        const r=p.l<=0?0:p.r*Math.min(1,p.l*2.5);m.compose(v.set(p.x,p.y,p.z),q,s.set(r,r,r));im.setMatrixAt(i,m)}im.instanceMatrix.needsUpdate=true;
      for(let i=marks.length-1;i>=0;i--){const k=marks[i];k.t+=dt;const f=k.t/k.life;if(f>=1){scene.remove(k.M);k.M.material.dispose();marks.splice(i,1);continue}
        if(k.kind==='fill')k.M.scale.setScalar(Math.max(.01,k.r*f));if(k.kind==='lane')k.M.scale.set(k.w,1,Math.max(.01,k.len*Math.min(1,f*1.3)));if(k.kind==='ring'){k.M.scale.setScalar(k.r*(.2+.8*Math.sqrt(f)));k.M.material.opacity=.9*(1-f)}}}
  };return fx}
