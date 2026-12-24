// Pure game rules: no three.js and no DOM, so Node can test them.
import {JOBS,ITEMS,RECIPES,QUESTS,STORY,MAX_LV,SHOP} from './data.js';
export const SAVE_V=1;
export const GATHER=['miner','woodcutter','angler'],MAKE=['blacksmith','carpenter','cook'],FIGHT=['guardian','archer','mage'];

export function newState(look={}){
  const s={v:SAVE_V,name:'Traveler',look:{skin:1,hair:0,style:0,...look},coins:20,bag:{bread:3},gear:[],jobs:{},rank:{},count:{},
    equip:{armor:0},job:'guardian',fight:'guardian',story:0,food:'bread',uid:1,at:0,hp:100,pos:null,mute:false};
  const give=id=>{s.gear.push({u:s.uid,id,q:0});return s.uid++};
  s.equip.armor=give('cloth');
  for(const j in JOBS){s.jobs[j]={lv:1,xp:0};s.rank[j]=0;s.equip[j]=give(JOBS[j].tool)}
  return s;
}
const num=(v,d,min=0,max=1e9)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):d;
// Rebuilds a safe state from anything: old saves, damaged saves, nonsense.
export function loadState(raw){
  let o=raw;if(typeof raw==='string'){try{o=JSON.parse(raw)}catch{return null}}
  if(!o||typeof o!=='object'||!o.jobs||typeof o.jobs!=='object')return null;
  const s=newState();
  if(typeof o.name==='string'&&o.name.trim())s.name=o.name.trim().slice(0,14);
  for(const k of ['skin','hair','style'])s.look[k]=num(o.look?.[k],s.look[k],0,9)|0;
  s.coins=num(o.coins,20)|0;s.story=num(o.story,0,0,STORY.length)|0;s.at=num(o.at,0,0,1e15);s.mute=!!o.mute;
  if(o.bag&&typeof o.bag==='object'){s.bag={};for(const k in o.bag)if(ITEMS[k]&&ITEMS[k].k!=='gear'&&o.bag[k]>0)s.bag[k]=num(o.bag[k],0)|0}
  if(o.count&&typeof o.count==='object')for(const k in o.count)s.count[k]=num(o.count[k],0);
  for(const j in JOBS){s.jobs[j]={lv:num(o.jobs[j]?.lv,1,1,MAX_LV)|0,xp:num(o.jobs[j]?.xp,0)};s.rank[j]=num(o.rank?.[j],0,0,4)|0}
  if(Array.isArray(o.gear)){
    const seen=new Set(s.gear.map(g=>g.id));
    for(const g of o.gear){if(!g||ITEMS[g.id]?.k!=='gear')continue;
      if(seen.has(g.id)&&ITEMS[g.id].tier===1){if(g.u!==undefined)alias.set(g.u,s.gear.find(x=>x.id===g.id).u);continue}
      const u=s.uid++;alias.set(g.u,u);s.gear.push({u,id:g.id,q:num(g.q,0,0,2)|0})}
    for(const slot in s.equip){const g=s.gear.find(x=>x.u===alias.get(o.equip?.[slot]));if(g&&slotOf(g.id)===slot)s.equip[slot]=g.u}
    alias.clear();
  }
  if(FIGHT.includes(o.fight))s.fight=o.fight;if(JOBS[o.job])s.job=o.job;
  if(ITEMS[o.food]?.k==='food')s.food=o.food;
  if(Array.isArray(o.pos)&&o.pos.length===2&&o.pos.every(Number.isFinite))s.pos=o.pos;
  s.hp=num(o.hp,100,1,maxHp(s));
  return s;
}
const alias=new Map();
export const slotOf=id=>ITEMS[id].slot||ITEMS[id].job;
export const equipped=(s,slot)=>s.gear.find(g=>g.u===s.equip[slot]);
export const QN=['','Good','Great'],QM=[1,1.12,1.25];
export const QM_=q=>QM[q];
export const gearScore=g=>{const i=ITEMS[g.id];return (i.pw||i.def*4+i.hp*.2+1)*QM[g.q]};
export const xpNeed=lv=>Math.round(30*lv**1.5);
export const jobLv=(s,j)=>s.jobs[j].lv;
export function addXp(s,job,n){const J=s.jobs[job];let ups=0;if(J.lv>=MAX_LV)return 0;J.xp+=n;
  while(J.lv<MAX_LV&&J.xp>=xpNeed(J.lv)){J.xp-=xpNeed(J.lv);J.lv++;ups++}if(J.lv>=MAX_LV)J.xp=0;return ups}
export function power(s,job){const g=equipped(s,job),i=ITEMS[g.id];return i.pw*QM[g.q]*(1+.06*(s.jobs[job].lv-1))*(1+.05*s.rank[job])}
export const toolTier=(s,job)=>ITEMS[equipped(s,job).id].tier;
const arm=s=>{const g=equipped(s,'armor');return [ITEMS[g.id],QM[g.q]]};
export const defense=s=>{const[i,q]=arm(s);return Math.round(i.def*q)};
export function maxHp(s){const[i,q]=arm(s);return Math.round(100+9*(s.jobs[s.fight].lv-1)+i.hp*q)}
export const count=(s,k,n=1)=>{s.count[k]=(s.count[k]||0)+n};
export const have=(s,id)=>s.bag[id]||0;
export function gain(s,id,n=1){s.bag[id]=have(s,id)+n;count(s,'get:'+id,n)}
export function spend(s,id,n){if(have(s,id)<n)return false;s.bag[id]-=n;if(!s.bag[id])delete s.bag[id];return true}

// Damage to a rock or tree. off = radians between you and the sweet spot.
export function gatherHit(s,job,tier,off,mul=1){const a=Math.abs(off),grade=a<.5?2:a<1.25?1:0,weak=toolTier(s,job)<tier;
  return {grade,weak,dmg:Math.max(1,power(s,job)*[.8,1.4,2.4][grade]*(weak?.25:1)*mul)}}

// Works out everything a recipe needs, making missing parts on the way.
export function planCraft(s,id,n=1){
  const left={...s.bag},uses={},missing={},parts={},locked=[];
  const R=RECIPES[id];if(jobLv(s,R.job)<R.lv)locked.push({id,job:R.job,lv:R.lv});
  const need=(item,q)=>{const t=Math.min(left[item]||0,q);if(t){left[item]-=t;uses[item]=(uses[item]||0)+t}
    const short=q-t;if(!short)return;const r=RECIPES[item];
    if(!r||ITEMS[item].k!=='part'){missing[item]=(missing[item]||0)+short;return}
    if(jobLv(s,r.job)<r.lv){if(!locked.some(l=>l.id===item))locked.push({id:item,job:r.job,lv:r.lv})}
    parts[item]=(parts[item]||0)+short;for(const k in r.use)need(k,r.use[k]*short)};
  for(const k in R.use)need(k,R.use[k]*n);
  return {ok:!locked.length&&!Object.keys(missing).length,uses,missing,parts,locked};
}
export function maxCraft(s,id,cap=20){let n=0;while(n<cap&&planCraft(s,id,n+1).ok)n++;return n}
// score 0..1 from the timing game. Returns what was made, or null when it can't be.
export function craft(s,id,n,score){
  const it=ITEMS[id],R=RECIPES[id];if(it.k==='gear')n=1;const p=planCraft(s,id,n);if(!p.ok)return null;
  for(const k in p.uses)spend(s,k,p.uses[k]);
  const xp={};const ups=[];const give=(j,x)=>{xp[j]=(xp[j]||0)+x};
  for(const k in p.parts){give(RECIPES[k].job,RECIPES[k].xp*p.parts[k]);count(s,'make:'+k,p.parts[k])}
  const adj=score+.05*(toolTier(s,R.job)-1),q=adj>=.84?2:adj>=.5?1:0;
  let bonus=0,gear=null,equippedNow=false;
  if(it.k==='gear'){gear={u:s.uid++,id,q};s.gear.push(gear);const slot=slotOf(id);
    if(gearScore(gear)>gearScore(equipped(s,slot))){s.equip[slot]=gear.u;equippedNow=true}
    count(s,'job:'+R.job);if(it.tier>=2&&FIGHT.includes(it.job))count(s,'weapon');if(it.tier>=(it.slot?4:3))count(s,'tier3');}
  else{bonus=q===2?Math.max(1,n>>1):q===1?n>>2:0;s.bag[id]=have(s,id)+n+bonus;if(it.k==='food')count(s,'job:'+R.job,n)}
  count(s,'make:'+id,n);if(q===2)count(s,'great:'+R.job);
  give(R.job,Math.round(R.xp*n*QM[q]));
  for(const j in xp){const u=addXp(s,j,xp[j]);if(u)ups.push(j)}
  return {id,n:n+bonus,bonus,q,gear,equippedNow,xp,ups,parts:p.parts};
}
export function equip(s,u){const g=s.gear.find(x=>x.u===u);if(!g)return false;s.equip[slotOf(g.id)]=u;s.hp=Math.min(s.hp,maxHp(s));return true}
export function sellItem(s,id,n){const v=ITEMS[id].sell||0;if(!v||!spend(s,id,n))return 0;s.coins+=v*n;return v*n}
export function sellGear(s,u){const i=s.gear.findIndex(g=>g.u===u);if(i<0)return 0;const g=s.gear[i],v=ITEMS[g.id].sell||0;
  if(!v||s.equip[slotOf(g.id)]===u)return 0;const c=Math.round(v*QM[g.q]);s.gear.splice(i,1);s.coins+=c;return c}
export function buy(s,id,n=1){const c=(SHOP[id]||1e9)*n;if(s.coins<c)return false;s.coins-=c;s.bag[id]=have(s,id)+n;return true}

export function questOf(s,job){const i=s.rank[job],Q=QUESTS[job][i];if(!Q)return null;const have=Math.min(Q.n,s.count[Q.key]||0);return {...Q,have,done:have>=Q.n}}
export function claimRank(s,job){const Q=questOf(s,job);if(!Q?.done)return null;s.rank[job]++;s.coins+=Q.coin;return Q}
export function storyOf(s){const Q=STORY[s.story];if(!Q)return null;const have=Math.min(Q.n,s.count[Q.key]||0);return {...Q,have,done:have>=Q.n}}
export function advanceStory(s){const Q=storyOf(s);if(!Q?.done)return null;s.story++;s.coins+=Q.coin;return Q}

// Decides what the big button does right now. This is what makes switching seamless.
// things: [{type:'node'|'station'|'npc'|'water'|'pick', d, reach, job, ref}]   foes: [{d, angry, ref}]
export function pickContext(things,foes,range=3){
  let foe=null;for(const f of foes)if(f.angry&&f.d<11&&(!foe||f.d<foe.d))foe=f;
  if(foe)return {type:'fight',ref:foe.ref};
  let best=null;for(const t of things){const gap=t.d-t.reach;if(gap<=0&&(!best||gap<best.gap))best={...t,gap}}
  if(best)return best;
  for(const f of foes)if(f.d<range+2.5&&(!foe||f.d<foe.d))foe=f;
  return foe?{type:'fight',ref:foe.ref}:{type:'free'};
}
export function takeHit(atk,def){return Math.max(1,Math.round(atk*(.9+Math.random()*.2)-def))}
