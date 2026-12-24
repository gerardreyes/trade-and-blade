// HUD, panels, dialogue and the making game.
import {JOBS,ITEMS,RECIPES,RANKS,SKILLS,SHOP,QUESTS} from './data.js';
import * as L from './logic.js';
import {icon,JOB_ICON} from './icons.js';
import {SKINS,HAIRS,STYLES} from './models.js';
import {sfx} from './audio.js';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const it=id=>icon(ITEMS[id].i),stars=q=>q?'★'.repeat(q):'';
const SK_ICON={bash:['shield','#cfe0ff','#3f6fd1'],whirl:['whirl','#fff','#ffcf3a'],triple:['triple','#fff','#ffcf3a'],leap:['leap','#fff','#ffcf3a'],frost:['frost','#dff6ff','#fff'],meteor:['meteor','#ffcf3a','#fff']};

export function makeUI(G){
  const ui={_o:null,get open(){return this._o},set open(v){this._o=v;document.body.classList.toggle('ui',!!v)}};let S;const set=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h}};
  $('bset').innerHTML=icon(['gear','#a9d8cf']);$('bjob').innerHTML=icon(['people','#ffd23f','#f2553d']);$('bbag').innerHTML=icon(['bag','#e8a23a','#fff']);$('dodge').innerHTML=icon(['roll','#fff']);$('swap').innerHTML=icon(['swap','#fff']);$('purse').firstChild.innerHTML=icon(['coin','#ffd23f','#e8a23a']);
  $('hp').firstChild.style.transition=$('xp').firstChild.style.transition='transform .2s';
  ui.hud=()=>{S=G.S;const j=S.job,J=JOBS[j];$('badge').style.background=J.c;set($('badge'),icon(JOB_ICON[j]));$('jobn').textContent=`${J.n} Lv ${S.jobs[j].lv}`;
    $('hp').firstChild.style.transform=`scaleX(${Math.max(0,S.hp/L.maxHp(S))})`;$('xp').firstChild.style.transform=`scaleX(${S.jobs[j].lv>=15?1:S.jobs[j].xp/L.xpNeed(S.jobs[j].lv)})`;
    $('purse').lastChild.textContent=S.coins;const q=L.storyOf(S);
    set($('goal'),q?`${esc(q.t)}${q.n>1?` <b>${q.have}/${q.n}</b>`:''}`:'Free play: <b>earn the Master rank</b> in every job');
    SKILLS[S.fight].forEach((k,i)=>{const b=$('s'+i);set(b,icon(SK_ICON[k.id])+'<span class="cd"></span>');b.setAttribute('aria-label',k.n)});
    const f=L.have(S,S.food)?S.food:Object.keys(S.bag).find(k=>ITEMS[k].k==='food');G.food=f;$('eat').hidden=!f;if(f)set($('eat'),it(f)+`<em>${S.bag[f]}</em>`);
    $('bjob').classList.toggle('dot',Object.keys(JOBS).some(k=>L.questOf(S,k)?.done))};
  ui.frame=(energy,cds,combat)=>{$('en').firstChild.style.transform=`scaleX(${energy/100})`;SKILLS[G.S.fight].forEach((k,i)=>{const b=$('s'+i),c=b.lastChild;if(!c)return;c.style.setProperty('--k',Math.max(0,cds[i]/k.cd*100)+'%');b.classList.toggle('low',energy<k.e)});$('swap').hidden=combat};
  ui.action=c=>{const S=G.S,a=$('act');let i,t,col='#f2553d',warm='';
    if(G.fishing){const f=G.fishing;i=JOB_ICON.angler;t={cast:'Cast',wait:'Wait',bite:'Hook!',fight:f.run?'Let go!':'Hold'}[f.st]||'Fish';col=f.st==='fight'&&f.run?'#a3261a':JOBS.angler.c}
    else if(c.type==='node'){const n=c.ref;if(n.D.pick){i=['hand','#ffe0c4'];t='Pick';col='#3f9a48'}else{i=JOB_ICON[n.D.job];t=JOBS[n.D.job].verb;col=JOBS[n.D.job].c;warm=G.sweetOff<.5?'hot':G.sweetOff<1.25?'warm':''}}
    else if(c.type==='station'){i=JOB_ICON[c.ref.job];t=JOBS[c.ref.job].verb;col=JOBS[c.ref.job].c}
    else if(c.type==='npc'){i=['talk','#fff'];t=c.ref.id==='shop'?'Shop':'Talk';col='#22877f'}
    else if(c.type==='water'){i=JOB_ICON.angler;t='Fish';col=JOBS.angler.c}
    else{i=JOB_ICON[S.fight];t=JOBS[S.fight].verb;col=JOBS[S.fight].c}
    set(a,icon(i)+`<span>${t}</span>`);if(a._c!==col)a.style.background=a._c=col;if(a._w!==warm){a._w=warm;a.classList.toggle('hot',warm==='hot');a.classList.toggle('warm',warm==='warm')}};
  ui.got=(id,n)=>{const d=document.createElement('div');d.innerHTML=`<span>${it(id)}</span>`;d.append(`${ITEMS[id].n} +${n}`);const g=$('got');for(const o of g.children)if(o._id===id){n+=o._n;d.lastChild.textContent=`${ITEMS[id].n} +${n}`;clearTimeout(o._t);o.remove()}d._id=id;d._n=n;g.append(d);while(g.children.length>4)g.firstChild.remove();d._t=setTimeout(()=>d.remove(),2200)};
  let bt;ui.banner=(t,s='',ms=1900)=>{$('ban')?.remove();clearTimeout(bt);const d=document.createElement('div');d.id='ban';d.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;d.append(m)}$('hud').append(d);bt=setTimeout(()=>d.remove(),ms)};
  ui.boss=(n,k)=>{const b=$('boss');b.hidden=!n;if(n){b.firstChild.textContent=n;b.lastChild.firstChild.style.transform=`scaleX(${Math.max(0,k)})`}};
  ui.fish=f=>{const e=$('fish');e.hidden=!f;if(!f)return;e.classList.toggle('run',f.st==='fight'&&f.run);$('fmsg').textContent={cast:'Casting…',wait:'Wait for a bite…',bite:'A bite! Tap now!',fight:f.run?'It runs! Let go!':'Hold to reel it in'}[f.st];$('fp').style.transform=`scaleX(${Math.min(1,f.p/f.need||0)})`;$('ft').style.transform=`scaleX(${Math.min(1,f.ten/100||0)})`};

  /* ---- panels ---- */
  const P=$('panel');
  ui.close=()=>{if(!ui.open)return;ui.open=null;P.hidden=$('talk').hidden=$('make').hidden=$('veil').hidden=true;P.innerHTML='';making=null;G.onClose?.();G.save();ui.hud()};
  const show=(name,h)=>{ui.open=name;$('talk').hidden=true;P.hidden=false;const scr=P.querySelector('.keep')?.scrollTop;P.innerHTML=h;if(scr&&P.querySelector('.keep'))P.querySelector('.keep').scrollTop=scr;P.querySelector('.x')?.addEventListener('click',()=>{sfx('tap');ui.close()})};
  P.addEventListener('pointerdown',e=>{if(e.target===P&&ui.open!=='result')ui.close()});
  const on=(sel,fn,root=P)=>root.querySelectorAll(sel).forEach(b=>b.addEventListener('click',()=>{sfx('tap');fn(b.dataset.v,b)}));
  const head=(t,x='')=>`<header><h2>${t}</h2>${x}<button class="x" aria-label="Close">✕</button></header>`;
  const gearLine=g=>{const i=ITEMS[g.id];return i.slot?`Defense ${Math.round(i.def*L.QM_(g.q))}, health +${Math.round(i.hp*L.QM_(g.q))}`:`Power ${Math.round(i.pw*L.QM_(g.q))}`};

  let tab='mat',sel=null;
  ui.bag=(t=tab)=>{S=G.S;tab=t;let cells='',info='<p class="note">Tap something to see what it is for.</p>';
    if(t==='gear'){const L2=[...S.gear].sort((a,b)=>Object.keys(JOBS).indexOf(ITEMS[a.id].job)-Object.keys(JOBS).indexOf(ITEMS[b.id].job)||L.gearScore(b)-L.gearScore(a));if(!L2.some(g=>'g'+g.u===sel))sel='g'+L2[0].u;
      cells=L2.map(g=>`<button class="cell ${sel==='g'+g.u?'sel':''}" data-v="g${g.u}"><i>${stars(g.q)}</i><span>${it(g.id)}</span><b>${S.equip[L.slotOf(g.id)]===g.u?'In use':'&nbsp;'}</b></button>`).join('');
      const g=S.gear.find(g=>'g'+g.u===sel),i=ITEMS[g.id],on=S.equip[L.slotOf(g.id)]===g.u;info=`<div class="big">${it(g.id)}</div><b>${i.n} ${stars(g.q)}</b><p class="note">${i.slot?'Worn by every fighter':JOBS[i.job].n}<br>${gearLine(g)}</p><br style="clear:both">${on?'<p class="note">You are using this.</p>':`<button class="cta" id="eq">Use this</button> ${i.sell?`<button class="cta alt" id="sg">Sell ${Math.round(i.sell*L.QM_(g.q))}</button>`:''}`}`}
    else{const ids=Object.keys(S.bag).filter(k=>t==='food'?ITEMS[k].k==='food':ITEMS[k].k!=='food');if(!ids.includes(sel))sel=ids[0];cells=ids.map(k=>`<button class="cell ${sel===k?'sel':''}" data-v="${k}"><span>${it(k)}</span><b>${S.bag[k]}</b></button>`).join('')||'<p class="note">Nothing here yet.</p>';
      if(sel&&ITEMS[sel]){const i=ITEMS[sel],used=Object.keys(RECIPES).filter(k=>RECIPES[k].use[sel]).map(k=>ITEMS[k].n);info=`<div class="big">${it(sel)}</div><b>${i.n}</b><p class="note">${i.d||(used.length?'Used for: '+used.slice(0,6).join(', '):'')}</p><br style="clear:both">${t==='food'?`<button class="cta" id="ea">Eat</button> <button class="cta alt" id="fq">Put on button</button>`:`<p class="note">Wick buys these for ${i.sell} coins each.</p>`}`}}
    show('bag',`<div class="sheet">${head('Bag',`<div class="tabs">${[['mat','Materials'],['food','Food'],['gear','Gear']].map(([k,n])=>`<button data-v="${k}" class="${t===k?'sel':''}">${n}</button>`).join('')}</div>`)}<div class="two"><div class="keep"><div class="grid">${cells}</div></div><div>${info}</div></div></div>`);
    on('.tabs button',v=>{sel=null;ui.bag(v)});on('.cell',v=>{sel=v;ui.bag()});on('#eq',()=>{L.equip(S,+sel.slice(1));sfx('swap');G.refreshHero();ui.bag()});on('#sg',()=>{L.sellGear(S,+sel.slice(1));sfx('coin');sel=null;ui.bag()});on('#ea',()=>{const id=sel;ui.close();G.eat(id)});on('#fq',()=>{S.food=sel;ui.close()})};

  ui.jobs=()=>{S=G.S;show('jobs',`<div class="sheet">${head('Your nine jobs')}<div class="body keep"><div class="jobs">${[0,3,6].flatMap(()=>[]).concat(['miner','blacksmith','guardian','woodcutter','carpenter','archer','angler','cook','mage']).map(j=>{const q=L.questOf(S,j),x=S.jobs[j];return `<div class="job" style="--c:${JOBS[j].c}"><div><span>${icon(JOB_ICON[j])}</span><b>${JOBS[j].n} Lv ${x.lv}<small>${RANKS[S.rank[j]]}</small></b></div><div class="bar"><i style="transform:scaleX(${x.lv>=15?1:x.xp/L.xpNeed(x.lv)})"></i></div>${q?(q.done?`<p class="ok">See ${JOBS[j].master} for your new rank</p>`:`<p>${q.t} <b>${q.have}/${q.n}</b></p>`):'<p class="ok">You are the master now.</p>'}</div>`}).join('')}</div></div></div>`)};

  let reset=false;ui.settings=()=>{S=G.S;show('set',`<div class="sheet">${head('Settings')}<div class="body"><p><button class="cta alt small" data-v="mute">Sound: ${S.mute?'off':'on'}</button> <button class="cta alt small" data-v="home">Go back to the fountain</button> <button class="cta alt small" data-v="reset">${reset?'Tap again to erase this save':'Start over'}</button></p>
    <p><b>Touch:</b> left thumb moves, drag on the right side turns the camera, hold the big button to repeat.</p><p><b>Keyboard:</b> WASD move, Space action, Shift dodge, K and L skills, Q change fighter, F eat, B bag, C jobs, M sound. Drag the mouse to look.</p><p class="note">Your game saves by itself. Made by Talentless Prompt with Claude Opus 5.6.</p><claude-share></claude-share></div></div>`);
    on('[data-v]',v=>{if(v==='mute'){G.toggleMute();ui.settings()}if(v==='home'){ui.close();G.goHome()}if(v==='reset'){if(reset)G.reset();else{reset=true;ui.settings();setTimeout(()=>reset=false,4000)}}})};

  /* ---- making ---- */
  let cj,cs,cn=1;
  ui.craft=(job,station)=>{S=G.S;if(cj!==job){cj=job;cs=null;cn=1}const ids=Object.keys(RECIPES).filter(k=>RECIPES[k].job===job);if(!cs)cs=ids.find(k=>L.planCraft(S,k).ok)||ids[0];
    const R=RECIPES[cs],I=ITEMS[cs],gear=I.k==='gear',mx=gear?1:Math.max(1,L.maxCraft(S,cs));cn=Math.min(cn,mx);const p=L.planCraft(S,cs,cn);
    const rows=ids.map(k=>{const r=RECIPES[k],lock=S.jobs[job].lv<r.lv,ok=L.planCraft(S,k).ok;return `<button class="row ${k===cs?'sel':''} ${ok?'':'dim'}" data-v="${k}"><span>${it(k)}</span><span><b>${ITEMS[k].n}</b><small>${lock?`${JOBS[job].n} Lv ${r.lv}`:ITEMS[k].k==='gear'?(ITEMS[k].slot?'Armor':JOBS[ITEMS[k].job].n):L.have(S,k)?`You have ${L.have(S,k)}`:ITEMS[k].k==='food'?'Food':'Material'}</small></span><b>${ok?'✓':''}</b></button>`}).join('');
    const needs=Object.keys(R.use).map(k=>{const n=R.use[k]*cn,h=L.have(S,k),made=p.parts[k]||0,bad=h<n&&(p.missing[k]||(made&&!p.ok));return `<div class="need ${bad?'bad':''}"><span>${it(k)}</span>${ITEMS[k].n}<b>${h}/${n}</b></div>`}).join('');
    const parts=Object.keys(p.parts).map(k=>`${p.parts[k]} ${ITEMS[k].n.toLowerCase()}${p.parts[k]>1?'s':''}`),miss=Object.keys(p.missing).map(k=>`${p.missing[k]} ${ITEMS[k].n.toLowerCase()}`);
    let cmp='';if(gear){const e=L.equipped(S,L.slotOf(cs));cmp=`<br>${gearLine({id:cs,q:0})}. Now using: ${gearLine(e).toLowerCase()}`}
    const why=p.locked.length?p.locked.map(l=>l.id===cs?`Needs ${JOBS[l.job].n} Lv ${l.lv}`:`${ITEMS[l.id].n} needs ${JOBS[l.job].n} Lv ${l.lv}`).join('. '):miss.length?'Still missing '+miss.join(', '):'';
    show('craft',`<div class="sheet">${head(station+`: ${JOBS[job].n} Lv ${S.jobs[job].lv}`)}<div class="two"><div class="keep">${rows}</div><div><div class="big">${it(cs)}</div><b style="font-size:18px">${I.n}</b><p class="note">${I.d||''}${gear?(I.slot?'For every fighter':'For the '+JOBS[I.job].n):''}${cmp}</p><div style="clear:both">${needs}</div>${parts.length&&p.ok?`<p class="note">You will also make ${parts.join(' and ')} right here.</p>`:''}${why?`<p class="note warn">${why}</p>`:''}${gear?'':`<div class="stepper"><button data-s="-1" aria-label="Fewer">−</button><b>${cn}</b><button data-s="1" aria-label="More">+</button><button data-s="99" style="width:auto;padding:0 12px;font-size:16px">Max ${mx}</button></div>`}<button class="cta" id="go" ${p.ok?'':'disabled'}>${JOBS[job].verb}</button></div></div></div>`);
    on('.row',v=>{cs=v;cn=1;ui.craft(job,station)});P.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sfx('tap');cn=Math.max(1,Math.min(mx,cn+ +b.dataset.s));ui.craft(job,station)});on('#go',()=>startMaking(cs,cn,job,station))};

  // Forge: tap as the hammer mark crosses gold. Saw: hold, let go on gold. Pan: tap as the spoon passes gold.
  let making=null;const mk=$('make'),mc=mk.querySelector('canvas'),mg=mc.getContext('2d');
  function startMaking(id,n,job,station){P.hidden=true;P.innerHTML='';ui.open='make';mk.hidden=$('veil').hidden=false;const mode={blacksmith:'tap',carpenter:'hold',cook:'spin'}[job],beats=ITEMS[id].k==='gear'?3:job==='cook'?3:2;
    making={id,n,job,station,mode,beats,i:0,sc:[],wait:.55,x:0,dir:1,hold:false,msg:'',mt:0,w:.085+.022*(L.toolTier(G.S,job)-1),sp:.85+.05*ITEMS[id].k.length*(ITEMS[id].tier||1)*.4};mc.width=mode==='spin'?300:840;mc.height=mode==='spin'?300:150;mc.style.width=mode==='spin'?'128px':'100%';zone();
    mk.querySelector('b').textContent=`${JOBS[job].verb}: ${ITEMS[id].n}`;mk.querySelector('small').textContent={tap:'Tap on the gold',hold:'Hold, let go on the gold',spin:'Tap on the gold'}[mode];G.onMake?.(job)}
  function zone(){const m=making;m.z=m.mode==='hold'?.6+Math.random()*.27:m.mode==='spin'?.35+Math.random()*.5:.2+Math.random()*.6;m.x=0;m.dir=1}
  function score(){const m=making,d=Math.abs(m.x-m.z),s=d<m.w/2?1:d<m.w*1.25?.68:.15;m.sc.push(s);m.msg=s===1?'Perfect!':s>.5?'Good':'Miss';m.mt=.55;m.wait=.6;m.hold=false;sfx(s===1?'sweet':s>.5?{tap:'forge',hold:'saw',spin:'stir'}[m.mode]:'miss');G.onStrike?.(s);m.i++}
  ui.press=d=>{const m=making;if(!m||m.wait>0)return !!m;if(m.mode==='hold'){if(d)m.hold=true;else if(m.hold)score()}else if(d)score();return true};
  $('veil').addEventListener('pointerdown',()=>ui.press(true));mk.addEventListener('pointerdown',()=>ui.press(true));addEventListener('pointerup',()=>{if(making)ui.press(false)});
  ui.tick=dt=>{const m=making;if(!m)return;m.mt-=dt;if(m.wait>0){m.wait-=dt;if(m.wait<=0){if(m.i>=m.beats)return finish();zone()}}
    else if(m.mode==='tap'){m.x+=m.dir*dt*m.sp;if(m.x>1){m.x=1;m.dir=-1}if(m.x<0){m.x=0;m.dir=1}}else if(m.mode==='spin')m.x=(m.x+dt*m.sp*.72)%1;else if(m.hold){m.x+=dt*m.sp*.8;m.st=(m.st||0)-dt;if(m.st<0){sfx('saw');m.st=.24}if(m.x>=1){m.x=1;score()}}
    const g=mg,W=mc.width,Hh=mc.height;g.clearRect(0,0,W,Hh);g.lineJoin='round';
    if(m.mode==='spin'){const cx=W/2,cy=Hh/2,R=118,A=v=>v*6.283-1.571;g.lineWidth=30;g.strokeStyle='#2a1c33';g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.lineWidth=22;g.strokeStyle='#5d8f8a';g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.strokeStyle='#7ed05a';g.beginPath();g.arc(cx,cy,R,A(m.z-m.w*1.25),A(m.z+m.w*1.25));g.stroke();g.strokeStyle='#ffd23f';g.beginPath();g.arc(cx,cy,R,A(m.z-m.w/2),A(m.z+m.w/2));g.stroke();
      g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(cx+Math.cos(A(m.x))*66,cy+Math.sin(A(m.x))*66);g.lineTo(cx+Math.cos(A(m.x))*136,cy+Math.sin(A(m.x))*136);g.stroke()}
    else{const x0=20,w=W-40,y=62,h=44,B=(a,b,c)=>{a=Math.max(0,a);b=Math.min(1,b);g.fillStyle=c;g.fillRect(x0+a*w,y,(b-a)*w,h)};g.fillStyle='#2a1c33';g.beginPath();g.roundRect(x0-8,y-8,w+16,h+16,18);g.fill();B(0,1,'#5d8f8a');B(m.z-m.w*1.25,m.z+m.w*1.25,'#7ed05a');B(m.z-m.w/2,m.z+m.w/2,'#ffd23f');if(m.mode==='hold'){g.globalAlpha=.55;B(0,m.x,'#fff');g.globalAlpha=1}
      const X=x0+m.x*w;g.fillStyle='#fff';g.strokeStyle='#2a1c33';g.lineWidth=6;g.beginPath();g.moveTo(X,y+6);g.lineTo(X-24,y-40);g.lineTo(X+24,y-40);g.closePath();g.stroke();g.fill();g.fillRect(X-4,y,8,h)}
    for(let i=0;i<m.beats;i++){const spin=m.mode==='spin',X=W/2+(i-(m.beats-1)/2)*(spin?30:40),Y=spin?Hh/2+26:Hh-14;g.beginPath();g.arc(X,Y,11,0,7);g.fillStyle=m.sc[i]===undefined?'#0b3838':m.sc[i]===1?'#ffd23f':m.sc[i]>.5?'#7ed05a':'#f2553d';g.fill()}
    if(m.mt>0){g.font=`900 ${m.mode==='spin'?52:44}px Grandstander,sans-serif`;g.textAlign='center';g.lineWidth=10;g.strokeStyle='#2a1c33';g.fillStyle=m.msg==='Perfect!'?'#ffd23f':m.msg==='Good'?'#b9f29a':'#ffb0a0';const Y=m.mode==='spin'?Hh/2:44;g.strokeText(m.msg,W/2,Y);g.fillText(m.msg,W/2,Y)}};
  function finish(){const m=making;making=null;mk.hidden=$('veil').hidden=true;S=G.S;const r=L.craft(S,m.id,m.n,m.sc.reduce((a,b)=>a+b,0)/m.sc.length);G.onMade?.(r);if(!r){ui.craft(m.job,m.station);return}
    sfx('done');const I=ITEMS[r.id],xp=Object.keys(r.xp).map(j=>`${JOBS[j].n} +${Math.round(r.xp[j])} xp`).join(', ');
    show('result',`<div class="sheet" style="width:min(430px,100%);height:auto;overflow-y:auto;text-align:center;padding:14px 18px 16px"><div style="width:96px;height:96px;margin:0 auto">${it(r.id)}</div><h2>${['','Good ','Great '][r.q]}${r.q?I.n.toLowerCase():I.n}${r.n>1?' ×'+r.n:''}</h2><p class="note" style="font-size:16px">${r.gear?gearLine(r.gear)+(r.equippedNow?'. You are using it now.':''):r.bonus?`${r.bonus} extra for good work.`:(I.d||'Ready for the next recipe.')}<br>${xp}</p><p style="margin:10px 0 0"><button class="cta" id="more">Make more</button> <button class="cta alt" id="ok">Done</button></p></div>`);
    on('#more',()=>ui.craft(m.job,m.station));on('#ok',()=>ui.close())}

  /* ---- talking ---- */
  const T=$('talk');
  const say=(n,p,extra,btn)=>{ui.open='talk';P.hidden=true;T.hidden=false;T.innerHTML=`<h3>${esc(n)}</h3><p>${esc(p)}</p>${extra}<footer>${btn}</footer>`;};
  ui.talk=n=>{S=G.S;const close=()=>ui.close();
    if(n.id==='mayor'){const q=L.storyOf(S),first=!S.count['talk:mayor'];const t=first?'Welcome to Hearthwick! Everyone here lives by nine trades, and you may try them all. Touch a tree and you are a Woodcutter. Step to the anvil and you are a Blacksmith. Start with wood and copper, then make yourself a proper blade.':!q?'Old Tusker beaten! The logs on the forest road will be cleared in time. Until then, nine masters are watching you.':{oak:'The oaks by the east road give good logs. Look for the glint on the trunk.',copper:'Copper sits on the west ridge, past Dorrin.',forge:'Brunna lets anyone use her anvil. She pretends not to.',blob:'Dewblobs are harmless until you poke them. Poke a few.',pond:'Pell says the silverfin are biting.',kitchen:'Mimsy needs a taster. Bring fish and herbs, or a few berries.',hog:'Snufflehogs have been at our cabbages. Step aside when they charge.',boss:'Old Tusker sleeps in the stone circle, north. Eat first. Let him run into the stones.'}[q.at]||'Lovely day for it.';
      say(n.n,t,'','<button class="cta">On my way</button>');if(first){L.count(S,'talk:mayor');G.checkStory()}return T.querySelector('.cta').onclick=close}
    if(n.id==='shop')return ui.shop();
    const j=n.job,Q=L.questOf(S,j),J=JOBS[j],nm=`${J.master}, ${J.n} master`;
    if(!Q)say(nm,'Nothing left to teach. Come teach me something.','','<button class="cta">Bye</button>');
    else if(Q.done)say(nm,'Look at that. You have earned it.',`<div class="q">${Q.t} <b>Done</b><br>New rank: <b>${J.n} ${RANKS[S.rank[j]+1]}</b>, ${Q.coin} coins, and 5% more power</div>`,'<button class="cta">Rank up</button>');
    else say(nm,Q.say,`<div class="q">${Q.t}: <b>${Q.have}/${Q.n}</b></div>`,'<button class="cta">Got it</button>');
    T.querySelector('.cta').onclick=()=>{if(Q?.done){L.claimRank(S,j);G.ranked(j)}close()}};
  let st='sell';ui.shop=()=>{S=G.S;const list=st==='sell'?Object.keys(S.bag).filter(k=>ITEMS[k].sell):Object.keys(SHOP);
    show('shop',`<div class="sheet">${head(`Wick's shop: ${S.coins} coins`,`<div class="tabs"><button data-v="sell" class="${st==='sell'?'sel':''}">Sell</button><button data-v="buy" class="${st==='buy'?'sel':''}">Buy</button></div>`)}<div class="body keep">${list.map(k=>`<div class="row"><span>${it(k)}</span><span><b>${ITEMS[k].n}</b><small>You have ${L.have(S,k)}</small></span><span>${st==='sell'?`<button class="cta alt small" data-a="1" data-k="${k}">Sell 1 for ${ITEMS[k].sell}</button> <button class="cta alt small" data-a="all" data-k="${k}">All</button>`:`<button class="cta alt small" data-a="b1" data-k="${k}" ${S.coins<SHOP[k]?'disabled':''}>${SHOP[k]} coins</button> <button class="cta alt small" data-a="b5" data-k="${k}" ${S.coins<SHOP[k]*5?'disabled':''}>5</button>`}</span></div>`).join('')||'<p class="note">Your bag has nothing to sell.</p>'}</div></div>`);
    on('.tabs button',v=>{st=v;ui.shop()});P.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,a=b.dataset.a;(a==='1'?L.sellItem(S,k,1):a==='all'?L.sellItem(S,k,L.have(S,k)):L.buy(S,k,a==='b5'?5:1))?sfx('coin'):sfx('no');ui.shop()})};

  /* ---- title ---- */
  ui.title=(save,cb)=>{const t=$('title'),b=$('tbody');t.hidden=false;$('hud').hidden=true;const look={skin:1,hair:0,style:0};
    const create=()=>{cb.preview(look);const sw=(k,a,l)=>`<div class="sw"><label>${l}</label>${a.map((c,i)=>`<button type="button" data-k="${k}" data-i="${i}" aria-label="${l} ${i+1}" class="${look[k]===i?'sel':''} ${k==='style'?'w':''}" ${k==='style'?'':`style="background:${c}"`}>${k==='style'?c:''}</button>`).join('')}</div>`;const nm=b.querySelector('input')?.value||'';
      b.innerHTML=`<form><input id="pname" maxlength="14" placeholder="Your name" autocomplete="off" aria-label="Your name">${sw('skin',SKINS,'Skin')}${sw('hair',HAIRS,'Hair')}${sw('style',STYLES,'Style')}<button class="cta">Start in Hearthwick</button></form>`;b.querySelector('input').value=nm;
      b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{look[x.dataset.k]=+x.dataset.i;sfx('tap');create()});b.querySelector('form').onsubmit=e=>{e.preventDefault();t.hidden=true;$('hud').hidden=false;document.activeElement?.blur();cb.start(look,b.querySelector('input').value.trim())}};
    if(save){b.innerHTML=`<p>${esc(save.name)}, ${save.coins} coins</p><button class="cta" id="cont">Continue</button> <button class="cta alt" id="new">New game</button>`;cb.preview(save.look);$('cont').onclick=()=>{t.hidden=true;$('hud').hidden=false;cb.cont()};$('new').onclick=()=>{b.innerHTML=`<p>Start over? Your current game will be replaced.</p><button class="cta" id="yes">New game</button> <button class="cta alt" id="back">Go back</button>`;$('yes').onclick=create;$('back').onclick=()=>ui.title(save,cb)}}else create()};
  ui.ask=(txt,yes,no,fn)=>{ui.open='talk';T.hidden=false;T.innerHTML=`<p>${esc(txt)}</p><footer><button class="cta alt">${no}</button><button class="cta">${yes}</button></footer>`;T.querySelector('.alt').onclick=()=>ui.close();T.querySelector('.cta:not(.alt)').onclick=()=>{ui.close();fn()}};
  ui.isMaking=()=>!!making;ui.mk=()=>making;
  return ui}
