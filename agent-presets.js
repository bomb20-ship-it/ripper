(() => {
'use strict';
const q=id=>document.getElementById(id);
let bank, pending, selected=null;
function read(){
 if(bank)return Promise.resolve(bank);
 if(!pending)pending=fetch('agent-presets.json').then(r=>{if(!r.ok)throw Error('The presets could not load.');return r.json()}).then(data=>{
  if(!Array.isArray(data)||data.length!==3)throw Error('The preset bank is incomplete.');
  return (bank=data);
 }).finally(()=>{pending=null});
 return pending;
}
function makeButton(label,action){
 const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=action;return el;
}
function show(){
 dialog('Agent Presets','<div id="agentBank" class="agent-bank"><p>Three editable cuts with different sounds, videos, and patterns. Loading one replaces the current pattern and four video slots. Your audio bank stays.</p><div id="agentList" aria-live="polite">Loading presets…</div></div>');
 const list=q('agentList');
 read().then(packs=>{
  if(q('agentList')!==list||!q('dialog').open)return;
  list.replaceChildren();
  for(const p of packs){
   const row=document.createElement('article');row.className='agent-card';
   const label=document.createElement('strong');label.textContent=p.name+' · '+p.bpm+' BPM · '+p.key;
   const detail=document.createElement('p');detail.textContent=p.desc;
   const btn=makeButton('Load & play',()=>load(p,{list,row,btn}));btn.setAttribute('aria-label','Load and play '+p.name);
   const preview=document.createElement('small');preview.textContent=p.clips.map(c=>c.name).join(' / ');
   row.append(label,detail,preview,btn);list.append(row);
  }
 }).catch(e=>{if(list===q('agentList'))list.textContent=e.message;});
}
async function load(p,{list,row,btn}){
 if(selected)return;
 if(videoDecks.some(d=>d?.kind==='file')&&!confirm('Replace the four video slots? To get your local videos back, reload their files.'))return;
 const mark={};selected=mark;list.querySelectorAll('button').forEach(b=>b.disabled=true);
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Getting four videos ready…';row.append(status);
 // Unlock the audio context in the explicit click; wait for all four bundled files.
 wakeSynth();
 const original=videoDecks.slice();
 let media=[];
 try{
  media=p.clips.map((c,i)=>makeAgentVideo({kind:'agent',id:p.id+'-agent-'+(i+1),title:c.name}));
  await Promise.all(media.map(v=>v.ready));
  if(!q('dialog').open||q('agentList')!==list||original.some((v,i)=>videoDecks[i]!==v))return;
  stop();checkpoint();
  for(let i=0;i<4;i++){
   disposeMedia(videoDecks[i]);videoDecks[i]=media[i];
   Object.assign(sources[i],{name:p.clips[i].name,detail:'Agent preset · '+p.name,bpm:p.bpm,mute:false,solo:false,thumb:'',duration:media[i].el.duration});
  }
  state.pattern=p.name;state.assign=[0,1,2,3,...state.assign.slice(4)];
  state.grid=Array.from({length:16},()=>Array(32).fill(''));
  state.cueOverrides=Array.from({length:16},()=>Array(10).fill(null));
  state.pos.splice(0,4,0,0,0,0);
  for(const [step,slot,cue] of p.hits)state.grid[slot-1][step]=String(cue+1);
  for(let i=0;i<4;i++)for(let j=0;j<p.cues.length;j++)state.cueOverrides[i][j]=p.cues[j]*media[i].el.duration;
  state.mutes.splice(0,4,false,false,false,false);
  Object.assign(state,{range:32,rangeStart:0,playhead:0,step:0,lane:0,source:0,segment:1,layout:true,solo:false,blackout:false});
  setMasterBpm(p.bpm);
  if(!activeMonitor())switchView(q('app').classList.contains('ripper-quick')?'perform':'sequence',true);
  syncMediaMix();renderAll();close();togglePlay();toast(p.name+' · '+p.bpm+' BPM');
 }catch(e){if(q('dialog').open&&q('agentList')===list)status.textContent=e.message||'One of the videos could not be loaded.'}
 finally{
  media.filter(v=>!videoDecks.includes(v)).forEach(disposeMedia);
  if(selected===mark)selected=null;
  list.querySelectorAll('button').forEach(b=>b.disabled=false);
 }
}
for(const [id,dest] of [['agentQuick','rqGenres'],['agentStudio','sourcePresets']]){
 const after=q(dest);if(!after)continue;
 const b=makeButton('Agent Presets',show);b.id=id;if(id==='agentStudio')b.className='small primary';after.after(b);
}
})();
