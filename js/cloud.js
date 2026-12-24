// Synced private save when the page runs on claude.ai. Anywhere else this quietly does nothing.
let ref=null,busy=false,last=0,ready=false;
export async function cloudLoad(){
  try{const c=window.claude;if(!c?.use)return null;const [db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return null;
    const id=await user.id();if(!id)return null;ref=db.doc('data/users/'+id+'/save');const s=await ref.get();if(s.metadata?.fromCache)return null; // only write after a real answer
    ready=true;return s.exists?s.data().json||null:null}catch{return null}}
export async function cloudSave(json,force){if(!ready||busy||(!force&&Date.now()-last<20000))return;busy=true;last=Date.now();try{await ref.set({json})}catch{}busy=false}
