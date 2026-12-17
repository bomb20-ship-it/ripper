(() => {
'use strict';
const q=id=>document.getElementById(id);
let bank,pending,busy=false;
const get=file=>fetch(file).then(r=>{if(!r.ok)throw Error('The presets could not load.');return r.json()});
function read(){
 if(bank)return Promise.resolve(bank);
 if(!pending)pending=Promise.all([get('agent-presets.json'),get('agent-variations.json').catch(()=>[])]).then(([original,more])=>{
  if(!Array.isArray(original)||original.length!==3||!Array.isArray(more))throw Error('The preset bank is incomplete.');
  return (bank=[...original.map(x=>({...x,group:'Original three'})),...more]);
 }).finally(()=>{pending=null});
 return pending;
}
function makeButton(label,action){
 const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=action;return el;
}
function show(){
 dialog('Agent Presets','<div id="agentBank" class="agent-bank"><p>Load an editable pattern with its four video slots. YouTube plays in embeds; use <b>Audition with built-ins</b> if a video won’t play. YouTube cue positions are starting points, not verified musical cuts.</p><div class="agent-tools"><label>Find a preset <input id="agentSearch" type="search" placeholder="Name, style, or track"></label><label>Group <select id="agentGroup"><option value="">All groups</option></select></label></div><div id="agentList" aria-live="polite">Loading presets…</div></div>');
 const list=q('agentList'),search=q('agentSearch'),group=q('agentGroup');
 read().then(packs=>{
  if(q('agentList')!==list||!q('dialog').open)return;
  for(const name of new Set(packs.map(p=>p.group)))group.append(new Option(name,name));
  const draw=()=>{
   const words=search.value.toLowerCase().trim().split(/\s+/);
   const filtered=packs.filter(p=>(!group.value||p.group===group.value)&&words.every(x=>[p.name,p.group,p.desc,...(p.media||p.clips).map(x=>(x.title||x.name)+' '+(x.artist||''))].join(' ').toLowerCase().includes(x)));
   list.replaceChildren();if(!filtered.length){list.textContent='No matching presets.';return}
   for(const p of filtered){
    const row=document.createElement('article');row.className='agent-card';
    const label=document.createElement('strong');label.textContent=p.name+' · '+p.bpm+' BPM'+(p.key?' · '+p.key:'');
    const network=Boolean(p.media?.some(x=>x.kind==='youtube'));
    const detail=document.createElement('p');detail.textContent=p.desc;
    const actions=document.createElement('div');actions.className='agent-card-actions';
    const btn=makeButton('Load & play',()=>load(p,{list,row}));btn.setAttribute('aria-label','Load and play '+p.name);actions.append(btn);
    if(network){const b=makeButton('Audition with built-ins',()=>load(p,{list,row,built:true}));b.setAttribute('aria-label','Audition '+p.name+' with built-ins');actions.append(b);}
    const preview=document.createElement('small');preview.textContent=(p.media||p.clips).map(x=>x.kind==='youtube'?x.artist+' – '+x.title:x.title||x.name).join(' / ');
    row.append(label,detail,preview,actions);list.append(row);
   }
  };
  search.oninput=draw;group.onchange=draw;draw();
 }).catch(e=>{if(list===q('agentList'))list.textContent=e.message;});
}
function mapPreset(p,media){
 state.pattern=p.name;state.assign=[0,1,2,3,...state.assign.slice(4)];
 state.grid=Array.from({length:16},()=>Array(32).fill(''));
 state.cueOverrides=Array.from({length:16},()=>Array(10).fill(null));
 state.cueFractions=emptyCueFractions();state.pos.splice(0,4,0,0,0,0);
 if(p.events){
  const cueTables=Array.from({length:4},()=>[]);
  for(const [step,slot,fraction] of p.events){
   const lane=slot-1,table=cueTables[lane];let i=table.indexOf(fraction);
   if(i<0){i=table.length;table.push(fraction);state.cueFractions[lane][i]=fraction;}
   state.grid[lane][step]=String(i+1);
  }
 }else{
  for(const [step,slot,cue] of p.hits)state.grid[slot-1][step]=String(cue+1);
  for(let i=0;i<4;i++)for(let j=0;j<p.cues.length;j++)state.cueOverrides[i][j]=p.cues[j]*media[i].el.duration;
 }
 state.mutes.splice(0,4,false,false,false,false);
 Object.assign(state,{range:32,rangeStart:0,playhead:0,step:0,lane:0,source:0,segment:1,layout:true,solo:false,blackout:false});
}
async function load(p,{list,row,built=false}){
 if(busy)return;
 if(videoDecks.some(d=>d?.kind==='file')&&!confirm('Replace the four video slots? To get your local videos back, reload their files.'))return;
 busy=true;list.querySelectorAll('button').forEach(b=>b.disabled=true);
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Getting four videos ready…';row.append(status);
 wakeSynth();
 const original=videoDecks.slice(), refs=(built?p.fallback:p.media)||p.clips.map((c,i)=>({kind:'agent',id:p.id+'-agent-'+(i+1),title:c.name}));
 let media=[];
 try{
  media=refs.map(v=>v.kind==='youtube'?{kind:'youtube',id:v.id,start:0,players:new Map()}:makeAgentVideo(v));
  const external=media.some(v=>v.kind==='youtube');
  await Promise.all([...media.filter(v=>v.ready).map(v=>v.ready),...(external?[ensureYouTube()]:[])]);
  if(!q('dialog').open||q('agentList')!==list||original.some((v,i)=>videoDecks[i]!==v))return;
  stop();checkpoint();
  for(let i=0;i<4;i++){
   disposeMedia(videoDecks[i]);videoDecks[i]=media[i];
   Object.assign(sources[i],{name:safeName(refs[i].title),detail:refs[i].kind==='youtube'?safeName(refs[i].artist)+' · YouTube':'Agent preset · '+p.name,bpm:p.bpm,mute:false,solo:false,thumb:'',duration:media[i].el?.duration||0});
  }
  mapPreset(p,media);setMasterBpm(p.bpm);
  if(!activeMonitor())switchView(q('app').classList.contains('ripper-quick')?'perform':'sequence',true);
  syncMediaMix();renderAll();close();togglePlay();
  toast(p.name+' · '+p.bpm+' BPM'+(built?' · built-in audition':external?' · YouTube embeds can require Play':''));
 }catch(e){if(q('dialog').open&&q('agentList')===list)status.textContent=(e.message||'A video could not load.')+(p.fallback&&!built?' Try Audition with built-ins.':'')}
 finally{
  media.filter(v=>!videoDecks.includes(v)).forEach(disposeMedia);
  busy=false;list.querySelectorAll('button').forEach(b=>b.disabled=false);
 }
}
for(const [id,dest] of [['agentQuick','rqGenres'],['agentStudio','sourcePresets']]){
 const after=q(dest);if(!after)continue;
 const b=makeButton('Agent Presets',show);b.id=id;if(id==='agentStudio')b.className='small primary';after.after(b);
}
})();
