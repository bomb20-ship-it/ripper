(() => {
 'use strict';
 const main=$('rqShufflePlay'), chosen=$('rqMixMode'), tracks=$('rqTracks'), app=$('app');
 const quick=$('ripperQuick'), hero=quick?.querySelector('.rq-hero');
 const perform=$('performView'), stage=$('performStage'), sequence=$('sequenceView'), seqMonitor=$('monitor');
 if(!main||!chosen||!tracks||!hero||!perform||!stage||!sequence||!seqMonitor)return;
 const root=document.createElement('section');
 root.id='rpoControls';root.setAttribute('aria-label','Output controls');
 root.innerHTML='<div class="rpo-top"><strong>Output</strong><div class="rpo-randomizers" role="group" aria-label="Output randomizers"></div></div>'+
  '<div class="rpo-replace" role="group" aria-label="Video source drop slots"><span>Drop or load:</span></div>'+
  '<details class="rpo-details"><summary>Sources &amp; shuffle settings</summary><div class="rpo-detailbody"></div></details>';
 const buttons=root.querySelector('.rpo-randomizers'), slots=root.querySelector('.rpo-replace'), details=root.querySelector('.rpo-detailbody');
 const opt=chosen.closest('.rq-shuffle-modes');
 const secondary=hero.querySelector('.rq-secondary');
 const notes=[hero.querySelector('.rq-shuffle-group'),$('rqShuffleGroupHint')].filter(Boolean);
 const drophelp=tracks.parentElement.querySelector('.drop-help');
 const relink=$('quickRelinkNote');
 main.textContent='Shuffle & play';
 const clip=$('rqShuffleTracks'),cue=$('rqShuffleCues');
 clip.textContent='Shuffle clips';clip.title='Swap the video sources; keep the programmed timing and drums';
 cue.textContent='Shuffle cues';cue.title='Randomize where the current clips start';
 const drums=document.createElement('button');drums.id='rpoDrums';drums.type='button';drums.textContent='Shuffle drums';
 drums.title='Change the drum pattern; keep videos, cuts and BPM';
 drums.onclick=()=>{
  if(main.disabled)return;
  const before=chosen.value;
  const change=value=>{chosen.value=value;chosen.dispatchEvent(new Event('change',{bubbles:true}));};
  change('drums');
  try{main.click();}finally{change(before);}
 };
 buttons.append(main,clip,drums,cue);
 const status=$('rqMessage');
 if(status)root.insertBefore(status,root.querySelector('details'));
 details.append(...[opt,...notes,secondary,drophelp,relink,tracks].filter(Boolean));
 // Existing shuffle logic uses its parent data attribute to hide irrelevant options.
 details.dataset.mixMode=chosen.value;
 const chips=[];
 for(let i=0;i<4;i++){
  const b=document.createElement('button');b.type='button';b.dataset.quickDrop=String(i);
  b.className='rpo-drop';b.setAttribute('aria-label','Load or drop into Video '+(i+1));
  b.innerHTML='<strong>Video '+(i+1)+'</strong><span></span>';
  b.onclick=()=>chooseMedia('video',i);
  const group=document.createElement('div');group.className='rpo-slotpair';
  const random=document.createElement('button');random.type='button';random.className='rpo-dice';
  random.setAttribute('aria-label','Shuffle Video '+(i+1)+' only');
  random.title='Shuffle only Video '+(i+1)+' using the selected shuffle group';
  random.innerHTML='<span aria-hidden="true">⚄</span>';
  random.onclick=async()=>{
   if(!window.ripperCatalog?.shuffleOneSlot){toast('The video catalog did not load. Refresh Ripper and try again.');return;}
   if(main.disabled||clip.disabled){toast('Wait for the current shuffle to finish.');return;}
   random.disabled=true;random.setAttribute('aria-busy','true');
   if(status)status.textContent='Finding a new clip for Video '+(i+1)+'…';
   try{
    const hit=await window.ripperCatalog.shuffleOneSlot(i);
    if(status)status.textContent=hit?'Video '+(i+1)+': '+hit.artist+' · '+hit.title+' loaded.':'No change to Video '+(i+1)+'.';
   }catch(e){if(status)status.textContent=e.message||'Could not shuffle this slot.';else toast(e.message);}
   finally{random.disabled=false;random.removeAttribute('aria-busy');}
  };
  group.append(b,random);slots.append(group);chips.push(b);
 }
 function update(){
  chips.forEach((b,i)=>{
   const source=sources[i];
   const name=needsVideoRelink(i)?'Relink file':videoDecks[i]?source.name:'Empty slot';
   const label=b.querySelector('span');
   if(label.textContent!==name)label.textContent=name;
   b.title='Video '+(i+1)+' · '+name+' · Drop an MP4, WebM or YouTube link here';
   b.classList.toggle('rpo-active',state.source===i);
  });
  drums.disabled=main.disabled;
 }
 function position(){
  const target=state.view==='sequence'&&!app.classList.contains('ripper-quick') ? seqMonitor :stage;
  if(root.nextElementSibling!==target)target.before(root);
  root.hidden=state.view!=='sequence'&&state.view!=='perform';
  update();
 }
 position();
 new MutationObserver(position).observe(app,{attributes:true,attributeFilter:['class']});
 new MutationObserver(position).observe(perform,{attributes:true,attributeFilter:['class']});
 new MutationObserver(position).observe(sequence,{attributes:true,attributeFilter:['class']});
 new MutationObserver(update).observe($('decks'),{childList:true});
 new MutationObserver(update).observe(main,{attributes:true,attributeFilter:['disabled']});
 function linkDrag(e){const types=Array.from(e.dataTransfer?.types||[]);return types.includes('text/uri-list')&&!types.includes('Files');}
 document.addEventListener('dragover',e=>{
  if(!linkDrag(e))return;
  const t=slotDropTarget(e.target);
  if(t?.kind!=='video'){setDropHighlight(null);return;}
  e.preventDefault();e.dataTransfer.dropEffect='link';setDropHighlight(t.card);
 });
 document.addEventListener('drop',e=>{
  if(!linkDrag(e))return;
  const t=slotDropTarget(e.target);
  if(t?.kind!=='video')return;
  e.preventDefault();setDropHighlight(null);
  const url=e.dataTransfer.getData('text/uri-list').split(/\r?\n/).find(s=>s.trim()&&!s.startsWith('#'))?.trim()||'';
  let parsed=null;
  try{if(['http:','https:'].includes(new URL(url).protocol))parsed=parseYouTube(url);}catch{}
  if(!parsed){toast('Drop a YouTube link or a video file into this slot.');return;}
  loadYouTube(t.i,parsed,true);
 });
 document.addEventListener('DOMContentLoaded',()=>{
  const group=$('rqShuffleGroup')?.closest('.rq-shuffle-group'), hint=$('rqShuffleGroupHint');
  for(const node of [group,hint])if(node&&node.parentElement!==details)details.insertBefore(node,secondary);
  const moveRelink=$('quickRelinkNote');
  if(moveRelink&&moveRelink.parentElement!==details)tracks.before(moveRelink);
  const moveDrop=quick.querySelector('.drop-help');
  if(moveDrop&&moveDrop.parentElement!==details)tracks.before(moveDrop);
  update();
 });
 document.documentElement.classList.add('rpo-ready');
})();
