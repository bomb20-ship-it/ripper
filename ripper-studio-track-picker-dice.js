(() => {
'use strict';
const $ = s => document.getElementById(s);
const slots = Array.from({length:4},()=>({genre:'',track:null}));
const GROUP_KEY='ripper.shuffle-group.v1', SLOT_KEY='ripper.shuffle-slot-genres.v1';
const sampled='WhoSampled · Most Sampled', remixed='WhoSampled · Most Remixed';
const shuffleGroups=[
 {id:'club',name:'Club & Dance',genres:['Dance and Electronic','Latin','Afrobeats']},
 {id:'rap',name:'Rap & R&B',genres:['Rap','R&B','R&B and Hip-Hop','Rhythmic']},
 {id:'pop',name:'Pop Mix',genres:['Pop','Adult Pop','Adult Contemporary']},
 {id:'rock',name:'Rock & Alternative',genres:['Rock and Alternative']},
 {id:'country',name:'Country',genres:['Country']},
 {id:'jazz',name:'Smooth Jazz',genres:['Smooth Jazz']},
 {id:'gospel',name:'Gospel & Christian',genres:['Gospel','Christian']},
 {id:'sampled',name:'Most Sampled (WhoSampled)',genres:[sampled]},
 {id:'remixed',name:'Most Remixed (WhoSampled)',genres:[remixed]},
 {id:'custom',name:'My Slot Genres'},
 {id:'all',name:'Full Library'}
];
let selectedGroup='club';
try{
 const id=localStorage.getItem(GROUP_KEY);
 if(shuffleGroups.some(g=>g.id===id))selectedGroup=id;
 const saved=JSON.parse(localStorage.getItem(SLOT_KEY)||'[]');
 if(Array.isArray(saved))slots.forEach((s,i)=>{if(typeof saved[i]==='string')s.genre=saved[i]});
}catch{}
function setShuffleGroup(id){
 selectedGroup=shuffleGroups.some(g=>g.id===id)?id:'club';
 try{localStorage.setItem(GROUP_KEY,selectedGroup)}catch{}
 const picker=$('rqShuffleGroup');
 if(picker)picker.value=selectedGroup;
 updateGroupHint();window.ripperSourceDice?.refreshVideoGroups?.();
}
function updateGroupHint(){
 const note=$('rqShuffleGroupHint');if(!note)return;
 const custom=slots.map(s=>s.genre).filter(Boolean);
 const group=shuffleGroups.find(g=>g.id===selectedGroup);
 const hint=group.id==='custom'?
   (custom.length?'Using your slot genres.':'Set at least one slot genre in Pick Genres.'):'';
 if(note.textContent!==hint)note.textContent=hint;
 note.hidden=!hint;
}
function onSlotGenreChanged(){
 try{localStorage.setItem(SLOT_KEY,JSON.stringify(slots.map(s=>s.genre)))}catch{}
 if(slots.some(s=>s.genre))setShuffleGroup('custom');
 else if(selectedGroup==='custom')setShuffleGroup('club');
}
function pickFromGroup(group,slotGenres,currentIds){
 const available=new Set(catalog.map(t=>t.genre));
 const specified=slotGenres.filter(g=>available.has(g));
 if(group.id==='custom'&&!specified.length)throw Error('Set at least one slot genre in Pick Genres first.');
 const candidates=slots.map((_,i)=>{
   const preferred=slotGenres[i];
   const allowed=group.id==='custom'?(available.has(preferred)?[preferred]:specified):group.genres;
   return unique(catalog.filter(t=>!allowed||allowed.includes(t.genre)));
 });
 // Try four fresh videos first. Relax only the recent-video exclusion, not the group.
 const fresh=candidates.map(row=>row.filter(t=>!currentIds.has(t.id)));
 const picks=matchFour(fresh)||matchFour(candidates);
 if(!picks)throw Error('Could not find four different tracks in '+group.name+'. Choose another group or change the slot genres.');
 return picks;
}
document.addEventListener('DOMContentLoaded',()=>{
 const button=$('rqShufflePlay');if(!button)return;
 const holder=document.createElement('label');
 holder.className='rq-shuffle-group';
 holder.innerHTML='<span>Shuffle from</span><select id="rqShuffleGroup" aria-label="Shuffle group"></select>';
 const select=holder.querySelector('select');
 for(const g of shuffleGroups)select.append(new Option(g.name,g.id));
 select.value=selectedGroup;
 select.onchange=()=>setShuffleGroup(select.value);
 const note=document.createElement('p');note.className='tiny muted';note.id='rqShuffleGroupHint';note.hidden=true;note.setAttribute('role','status');
 button.before(holder);holder.after(note);
 updateGroupHint();
});

let catalog, pending, hits=[], shown=40, current=0;
const chartGenre=g=>g===sampled||g===remixed;
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
const matching=(t,q)=>normalize(q).trim().split(/\s+/).every(w=>t.key.includes(w));
const unique=a=>[...new Map(a.map(t=>[t.id,t])).values()];
function parse(data){
 const rows=Object.entries(data).flatMap(([genre,entries])=>entries.filter(r=>Array.isArray(r)&&/^[\w-]{11}$/.test(r[0])&&typeof r[1]==='string'&&typeof r[2]==='string').map(([id,title,artist,ref])=>({id,title,artist,genre,ref:typeof ref==='string'&&ref.startsWith('https://www.whosampled.com/')?ref:null,key:normalize(title+' '+artist)})));
 if(!rows.length)throw Error('Empty catalog');
 return rows;
}
function pool(i,q='',fallback=''){const g=chartGenre(fallback)?fallback:(slots[i].genre||fallback);return unique(catalog.filter(t=>(!g||g===t.genre)&&matching(t,q)))}
function pick(i,t){if(!t||slots.some((s,j)=>j!==i&&s.track?.id===t.id))return false;slots[i].track=t;return true}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function matchFour(rows){
 const ids=new Map(), picks=[];
 const candidates=rows.map(row=>shuffle(row.slice()));
 function add(i,seen){
  for(const t of candidates[i]){
   if(seen.has(t.id))continue;
   seen.add(t.id);
   if(!ids.has(t.id)||add(ids.get(t.id),seen)){ids.set(t.id,i);picks[i]=t;return true}
  }
  return false;
 }
 for(let i=0;i<4;i++)if(!add(i,new Set()))return null;
 return picks;
}
function fill(q='',fallback=''){
 const picks=matchFour(slots.map((_,i)=>pool(i,q,fallback)));
 if(!picks)return false;
 picks.forEach((t,i)=>{slots[i].track=t});return true;
}
const el=(tag,txt)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;return a};
const button=(txt,fn,cls='small')=>{const b=el('button',txt);b.type='button';b.className=cls;b.onclick=fn;return b};
function link(t){const a=el('a','Watch on YouTube ↗');a.href='https://www.youtube.com/watch?v='+t.id;a.target='_blank';a.rel='noopener noreferrer';return a}
function options(sel,val){sel.replaceChildren(new Option('All genres',''),...Array.from(new Set(catalog.map(t=>t.genre))).map(g=>new Option(g,g)));sel.value=val}
function setStatus(s){$('rCatalogStatus').textContent=s}
function drawSlots(){
 const out=$('rCatalogSlots');out.replaceChildren();
 slots.forEach((s,i)=>{
  const box=el('div');box.className='rc-slot';const heading=el('strong','Slot '+(i+1));box.append(heading);
  const genre=el('select');genre.setAttribute('aria-label','Genre for slot '+(i+1));options(genre,s.genre);
  genre.onchange=()=>{s.genre=genre.value;onSlotGenreChanged();current=i;$('rCatalogAssign').value=String(i);drawSlots();drawResults(true);setStatus(selectedGroup==='custom'?'Quick Shuffle now uses My Slot Genres. Your current previews are unchanged.':'Custom genres cleared. Club & Dance is the default shuffle group.')};box.append(genre);
  const name=el('span',s.track?s.track.artist+' — '+s.track.title:'No preview selected');name.className='rc-track';box.append(name);
  if(s.track)box.append(link(s.track));
  const actions=el('div');actions.className='rc-actions';
  actions.append(button(current===i?'Choosing…':'Choose',()=>{current=i;$('rCatalogAssign').value=String(i);drawSlots();drawResults(true);$('rCatalogQuery').focus()}));
  actions.append(button('Random',()=>{const p=pool(i,$('rCatalogQuery').value,$('rCatalogGenre').value).filter(t=>!slots.some((s,j)=>j!==i&&s.track?.id===t.id));if(!pick(i,shuffle(p)[0]))return setStatus('No distinct matching track for slot '+(i+1)+'. Clear the search or change its genre.');drawSlots();drawResults();setStatus('Preview selected for slot '+(i+1)+'.')}));
  if(s.track)actions.append(button('Load URL…',()=>{document.getElementById('dialog').close();chooseMedia('video',i);$('mediaURL').value=link(s.track).href}));
  if(s.track)actions.append(button('Clear',()=>{s.track=null;drawSlots();drawResults();setStatus('Preview cleared from slot '+(i+1)+'.')}));
  box.append(actions);out.append(box);
 });
}
function drawResults(reset=false){
 if(reset)shown=40;
 const g=$('rCatalogGenre').value,q=$('rCatalogQuery').value;
 const all=catalog.filter(t=>(!g||t.genre===g)&&(chartGenre(g)||!slots[current].genre||t.genre===slots[current].genre)&&matching(t,q));
 hits=unique(all);const out=$('rCatalogResults');out.replaceChildren();
 for(const t of hits.slice(0,shown)){
  const row=el('div');row.className='rc-result';
  const label=el('span');label.append(el('strong',t.title),el('small',t.artist+' · '+t.genre));row.append(label,link(t));
  if(t.ref){
   const source=el('a','WhoSampled ↗');source.href=t.ref;source.target='_blank';source.rel='noopener noreferrer';row.append(source);
   const one=button('Load in Video '+(current+1),async()=>{
    const i=current;
    if(videoDecks[i]?.kind==='file'&&!confirm('Replace the local file in Video '+(i+1)+'? Your other sources and beat stay.'))return;
    if(pendingSlotLoads.has('video'+i)){setStatus('Wait for the current video load to finish.');return;}
    one.disabled=true;setStatus('Connecting to YouTube…');
    try{
     if(!pick(i,t)){setStatus('That clip is already picked for another slot.');return;}
     await loadYouTube(i,{id:t.id,start:0},true);
     if(videoDecks[i]?.id===t.id){
      Object.assign(sources[i],{name:t.title,detail:t.artist+' · '+t.genre+' · YouTube'});
      renderAll();close();
     }else if($('rCatalogStatus'))setStatus('The clip did not load. The other sources were not changed.');
    }finally{one.disabled=false;}
   });
   one.disabled=slots.some((slot,j)=>j!==current&&slot.track?.id===t.id);
   row.append(one);
  }
  const take=button('Pick',()=>{if(!pick(current,t))return;drawSlots();drawResults();setStatus('Preview selected for slot '+(current+1)+'.')});
  take.disabled=slots.some((s,j)=>j!==current&&s.track?.id===t.id);take.setAttribute('aria-label','Pick '+t.title+' for slot '+(current+1));row.append(take);out.append(row);
 }
 const more=$('rCatalogMore');more.hidden=shown>=hits.length;
 $('rCatalogCount').textContent=hits.length?('Showing '+Math.min(shown,hits.length)+' of '+hits.length+' tracks'):'No tracks match these filters.';
}

function open(initialGenre=''){
 const body=$('dialogBody');const d=$('dialog');
 $('dialogTitle').textContent='Genre presets';
 body.innerHTML=`<section class="rc"><p class="muted">Pick your tracks, or shuffle and load four YouTube sources at once. Loading replaces the four video sources and their cues; your audio bank and beat grid stay. Ripper tries to start Slot 1. YouTube may block an embed or require you to press play.</p><div id="rCatalogError" role="status">Loading track catalog…</div><div id="rCatalogUI" hidden><div class="rc-actions"><button type="button" class="small" id="rcMostSampled">Most Sampled</button><button type="button" class="small" id="rcMostRemixed">Most Remixed</button></div><div class="rc-filters"><label>Search artist or title<input id="rCatalogQuery" type="search" placeholder="Artist or title"></label><label>Browse genre<select id="rCatalogGenre"></select></label><label>Choose for<select id="rCatalogAssign"><option value="0">Slot 1</option><option value="1">Slot 2</option><option value="2">Slot 3</option><option value="3">Slot 4</option></select></label></div><div id="rCatalogSlots" class="rc-slots"></div><div class="rc-actions"><button id="rCatalogShuffle" type="button" class="primary">Shuffle &amp; load 4</button><button id="rCatalogLoad" type="button">Load chosen 4</button><button id="rCatalogFill" type="button" class="small">Fill 4 previews</button></div><p class="muted">The WhoSampled buttons browse only that chart. For other selections, slot genres override the browse genre. WhoSampled matches link to YouTube uploads; they do not have measured cues.</p><p id="rCatalogStatus" role="status"></p><p id="rCatalogCount" aria-live="polite"></p><div id="rCatalogResults"></div><button class="small" id="rCatalogMore" type="button">Show more</button></div></section>`;
 d.showModal();
 const marker=$('rCatalogUI');const prev=()=>d.open&&$('rCatalogUI')===marker;
 const load=readCatalog();
 load.then(()=>{if(!prev())return;$('rCatalogError').hidden=true;marker.hidden=false;
  options($('rCatalogGenre'),typeof initialGenre==='string'?initialGenre:'');$('rCatalogAssign').value=String(current);
  for(const [id,genre] of [['rcMostSampled',sampled],['rcMostRemixed',remixed]]){
   const tab=$(id);tab.disabled=!catalog.some(t=>t.genre===genre);
   tab.onclick=()=>{$('rCatalogGenre').value=genre;drawSlots();drawResults(true);setStatus('Showing '+genre+'. Saved shuffle settings are unchanged.');};
  }
  $('rCatalogQuery').oninput=()=>drawResults(true);$('rCatalogGenre').onchange=()=>drawResults(true);
  $('rCatalogAssign').onchange=e=>{current=Number(e.target.value);drawSlots();drawResults(true)};
  $('rCatalogFill').onclick=()=>{if(!fill($('rCatalogQuery').value,$('rCatalogGenre').value))return setStatus('Could not find four different tracks. Clear your search or broaden a slot genre. No selections changed.');drawSlots();drawResults();setStatus('Four different previews selected.')};
  const loadBtn=$('rCatalogLoad'),shuffleBtn=$('rCatalogShuffle');
  loadBtn.onclick=()=>loadPreset(marker,loadBtn,shuffleBtn);
  shuffleBtn.onclick=()=>{if(!fill($('rCatalogQuery').value,$('rCatalogGenre').value))return setStatus('No four distinct matches. Try clearing filters; no selections changed.');drawSlots();drawResults();loadPreset(marker,loadBtn,shuffleBtn)};
  $('rCatalogMore').onclick=()=>{shown+=40;drawResults()};drawSlots();drawResults(true);
 }).catch(()=>{if(prev())$('rCatalogError').textContent='The catalog could not be loaded. Close this panel and try again.'});
}
async function loadPreset(marker,...buttons){
 const tracks=slots.map(s=>s.track);
 if(tracks.some(t=>!t))return setStatus('Pick four tracks or use Shuffle & load 4.');
 if(videoDecks.some(d=>d&&d.kind==='file')&&!confirm('Replace all four video sources and their cue points? You will need to reload your local video files. Your beat grid and audio bank stay.'))return;
 const stillOpen=()=>$('dialog').open&&$('rCatalogUI')===marker;
 buttons.forEach(b=>b.disabled=true);setStatus('Connecting to YouTube…');
 try{
  await ensureYouTube();if(!stillOpen())return;
  stop();if(isVideoStarter()){const held=startVideoBuffer();replaceTracks(tracks,false);finishVideoBuffer(held,true);close();togglePlay();toast('Video Chops · starting when the videos are ready.');}
  else{replaceTracks(tracks,true);close();toast('Four genre sources loaded · Slot 1 starts when allowed.');}
 }catch(e){if(stillOpen())setStatus((e.message||'YouTube is unavailable.')+' Existing sources were not replaced if the connection failed.')}
 finally{buttons.forEach(b=>b.disabled=false)}
}
function readCatalog(){
 return catalog?Promise.resolve(catalog):pending||(pending=Promise.all([fetch('track-catalog.json').then(r=>{if(!r.ok)throw Error('The track library could not load.');return r.json()}),fetch('whosampled-clips.json?v=1').then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([base,charts])=>parse({...base,...charts})).then(rows=>catalog=rows).finally(()=>{pending=null}));
}
function replaceTracks(tracks,autoStart,followTransport=false){
 tracks.forEach((t,index)=>{
   disposeMedia(videoDecks[index]);
   videoDecks[index]={kind:'youtube',id:t.id,start:0,players:new Map(),catalogAutoStart:!isVideoStarter()&&autoStart&&index===0,catalogFollowTransport:followTransport};
   Object.assign(sources[index],{name:t.title,detail:t.artist+' · '+t.genre+' · YouTube',duration:0,thumb:'',bpm:getMasterBpm()});
 });
 Object.assign(state,{source:0,lane:Math.max(0,state.assign.indexOf(0)),segment:1,solo:false,layout:isVideoStarter(),blackout:false});
 if(!isVideoStarter())state.pos=state.pos.map(()=>0);state.cueOverrides=state.cueOverrides.map(()=>Array(10).fill(null));
 if(!activeMonitor())switchView(state.simple?'perform':'sequence');
 renderAll();
}
function buildDemo(index){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('video');el.preload='auto';el.controls=true;el.playsInline=true;
  const url='./video-chop-demo-'+(index+1)+'.mp4';
  const timer=setTimeout(()=>reject(Error('A built-in clip timed out.')),8000);
  el.onloadedmetadata=()=>{clearTimeout(timer);el.onloadedmetadata=el.onerror=null;resolve({kind:'bundled',el,url})};
  el.onerror=()=>{clearTimeout(timer);reject(Error('A built-in clip could not load.'))};
  el.src=url;
 });
}
let demoLoading;
async function loadDemo(expected){
 if(demoLoading)return demoLoading;
 demoLoading=(async()=>{
  const ready=await Promise.all([0,1,2,3].map(buildDemo));
  if(!state.playing||!isVideoStarter()||expected.some((e,i)=>e!==videoDecks[i]))return false;
  ready.forEach((v,i)=>{
   disposeMedia(videoDecks[i]);videoDecks[i]=v;
   Object.assign(sources[i],{name:['Copper Signal','Glass Current','Violet Relay','Green Module'][i],detail:'Built-in video clip',duration:v.el.duration,thumb:''});
   applyVideoTempo(i);
  });
  state.source=0;state.lane=0;state.layout=true;state.solo=false;state.blackout=false;
  state.cueOverrides=state.cueOverrides.map(()=>Array(10).fill(null));
  videoStarterHold=null;state.playhead=state.rangeStart;
  syncMediaMix();renderAll();toast('Using four built-in clips because YouTube did not start.');return true;
 })().finally(()=>demoLoading=null);
 return demoLoading;
}
function watchVideoAudio(entries){
 let tries=0;
 const watch=setInterval(()=>{
  if(!state.playing||!isVideoStarter()||entries.some((d,i)=>d!==videoDecks[i])){clearInterval(watch);return}
  if(entries.some(d=>[...d.players.values()].some(p=>p.ready&&p.player.getPlayerState?.()===1))){clearInterval(watch);return}
  if(++tries>=18){clearInterval(watch);loadDemo(entries).catch(e=>toast(e.message));}
 },300);
}
let shuffleInFlight;

function shuffleAndLoad({start=true}={}){
 if(shuffleInFlight)return shuffleInFlight;
 if(videoDecks.some(d=>d&&d.kind==='file')&&!confirm('Replace the four video slots? You can load your local videos again. Your rhythm and audio samples stay.'))return Promise.resolve(false);
 const group=shuffleGroups.find(g=>g.id===selectedGroup), slotGenres=slots.map(s=>s.genre);
 if(group.id==='custom'&&!slotGenres.some(Boolean))return Promise.reject(Error('Set at least one slot genre in Pick Genres first.'));
 const previousIds=new Set(videoDecks.filter(d=>d?.kind==='youtube').map(d=>d.id));
 const canDemo=start&&isVideoStarter()&&videoDecks.every(d=>!d||d.kind==='bundled');
 const held=(start||state.playing)?startVideoBuffer():null;
 if(start&&!state.playing)togglePlay();
 toast('Shuffling '+group.name+'…');
 shuffleInFlight=(async()=>{
   try{
     await Promise.all([readCatalog(),ensureYouTube()]);
     const picks=pickFromGroup(group,slotGenres,previousIds);
     picks.forEach((t,i)=>{slots[i].track=t});
     replaceTracks(picks,state.playing,true);finishVideoBuffer(held,true);
     if(start&&isVideoStarter()&&state.playing)watchVideoAudio(videoDecks.slice());
     toast(group.name+' · Four tracks loaded. Press play on the video if YouTube asks.');
     return true;
   }catch(e){
     finishVideoBuffer(held,false);
     if(canDemo&&state.playing){try{if(await loadDemo(videoDecks.slice()))return true}catch{}}
     const message=(e.message||'Could not load the tracks.')+(state.playing&&!isVideoStarter()?' Your rhythm is still playing.':'');toast(message);throw Error(message);
   }finally{shuffleInFlight=null}
 })();
 return shuffleInFlight;
}
async function prepareArrangementShuffle(){
 const group=shuffleGroups.find(g=>g.id===selectedGroup), slotGenres=slots.map(s=>s.genre);
 const previousIds=new Set(videoDecks.filter(d=>d?.kind==='youtube').map(d=>d.id));
 await Promise.all([readCatalog(),ensureYouTube()]);
 const tracks=pickFromGroup(group,slotGenres,previousIds);
 return ()=>{
   tracks.forEach((t,i)=>{slots[i].track=t;});
   replaceTracks(tracks,false);
   state.cueFractions=emptyCueFractions();
 };
}
async function shuffleOneSlot(index,groupOverride=null){
 if(!Number.isInteger(index)||index<0||index>=4)throw Error('Pick Video 1 through 4.');
 if(shuffleInFlight||pendingSlotLoads.has('video'+index))throw Error('Wait for the current video load to finish.');
 const before=videoDecks[index];
 if(before?.kind==='file'&&!confirm('Replace the local file in Video '+(index+1)+'? You can load the file again later.'))return false;
 const requested=groupOverride??window.ripperSourceDice?.videoGroup(index)??null;
 const explicit=requested!=null;
 const group=shuffleGroups.find(g=>g.id===(explicit?requested:selectedGroup));
 if(!group)throw Error('Choose a valid shuffle group for this video.');
 const slotGenres=slots.map(s=>s.genre);
 const tx=beginSlotLoad('video',index,true);
 try{
  await Promise.all([readCatalog(),ensureYouTube()]);
  if(!tx.active())throw Error('Shuffle cancelled because this slot or pattern changed.');
  if((!explicit&&group.id!==selectedGroup)||((!explicit||group.id==='custom')&&slotGenres.some((genre,i)=>genre!==slots[i].genre)))throw Error('Shuffle cancelled because the genre settings changed.');
  const genres=group.id==='custom'?(slotGenres[index]?[slotGenres[index]]:slotGenres.filter(Boolean)):group.genres;
  if(group.id==='custom'&&!genres?.length)throw Error('Set a genre for this slot, or choose another shuffle group.');
  const occupied=new Set(videoDecks.filter(d=>d?.kind==='youtube').map(d=>d.id));
  const options=unique(catalog.filter(t=>(!genres||genres.includes(t.genre))&&!occupied.has(t.id)));
  if(!options.length)throw Error('No unused clips in this shuffle group. Choose another genre or group.');
  const pick=options[Math.floor(Math.random()*options.length)];
  disposeMedia(before);slots[index].track=pick;
  videoDecks[index]={kind:'youtube',id:pick.id,start:0,players:new Map()};
  Object.assign(sources[index],{name:pick.title,detail:pick.artist+' · YouTube · '+pick.genre,duration:0,thumb:'',bpm:getMasterBpm()});
  // Keep the grid and normalized cue positions. Absolute timestamps belonged to the old clip.
  for(let lane=0;lane<state.assign.length;lane++)if(state.assign[lane]===index)state.cueOverrides[lane]=Array(10).fill(null);
  renderAll();
  return pick;
 }finally{tx.finish();}
}
window.ripperCatalog={open,shuffleAndLoad,prepareArrangementShuffle,shuffleOneSlot,diceGroups:()=>shuffleGroups.map(({id,name})=>({id,name})),diceGlobalGroup:()=>selectedGroup};
document.addEventListener('DOMContentLoaded',()=>{if(window.ripperSourceDice)renderDecks();},{once:true});
const presets=document.querySelector('.legacy-presets');
if(presets){const b=button('Genre presets',open,'primary small');b.id='rCatalogOpen';presets.after(b)}
})();

