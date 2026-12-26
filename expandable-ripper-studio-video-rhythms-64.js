(() => {
 'use strict';
 const toolbar=document.querySelector('#rpoControls .rpo-randomizers');
 if(!toolbar)return;
 const styles=[
  ['House',124,'1.3. 1.2. 1.3. 1.4. | 1.3. 1.2. 1.3. 1.34'],
  ['Detroit Techno',132,'1..3 1..2 1.3. 1..4 | 1..3 1.24 1.3. 1..4'],
  ['Boom Bap',91,'1... 2.3. ..4. 2... | 1.3. 2... .1.. 2.4.'],
  ['UK Garage',132,'1.3. .2.. ..1. 2.4. | 1..3 .2.1 ..3. 2..4'],
  ['Jungle',166,'1.3. 2..1 .4.1 2.34 | 1..3 2.1. .3.. 2.44'],
  ['Drum & Bass Two-Step',174,'1.3. 2.3. ..1. 2.4. | 1.3. 2.3. ..1. 2.34'],
  ['Dembow',96,'1..2 1.3. 1..2 1.4. | 1..3 1.3. 1..4 1.24'],
  ['Dancehall',102,'1.32 ...3 1..2 .4.. | 1..2 .3.1 ...2 .34.'],
  ['Jersey Club',145,'1.3. 2... 1.1. 1..4 | 1.3. 2.3. 1.1. 1.44'],
  ['Footwork',160,'1.31 .2.. 14.3 2..4 | 1..3 2.31 .1.. 2.44'],
  ['Trap Half-Time',140,'1.3. ..33 2.3. .1.4 | 1..3 .133 2.33 ..44'],
  ['Dub Halfstep',74,'1... ..3. 2... ...4 | 1... .3.. 2... ...4'],
  ['Electro',126,'1.3. 2.31 ..3. 2.4. | 1.31 2.3. .14. 2.34'],
  ['Breakbeat',134,'1..3 2.1. .34. 2... | 1.3. 2..1 ..13 2.4.'],
  ['Gqom',124,'1..2 ..3. 4... ..1. | 1..2 ...3 1..4 ...4'],
  ['Amapiano',112,'1... .3.. ..1. .2.4 | 1..3 ..1. .1.. 2.4.'],
  ['Baile Funk',135,'1.2. .13. 1.2. .14. | 1.3. .13. 1.4. .124'],
  ['3–3–2',116,'1..2 ..3. 1..2 ..4. | 1..2 ..3. 1..4 ..3.'],
  ['Minimal',121,'1... ...3 2... .4.. | 1... ...3 1..2 ...4'],
  ['Gabber',188,'1... 1..2 1... 4..3 | 1... 1..3 1.2. 1.44']
 ].map(([name,bpm,steps])=>({name,bpm,steps:steps.replace(/[\s|]/g,'')}));
 const detail=document.createElement('details');
 detail.className='rpo-video-rhythms';
 detail.style.cssText='position:relative;max-width:100%;';
 const summary=document.createElement('summary');summary.textContent='Video rhythms';
 summary.title='20 four-part video cuts with optional matched drum hits';
 summary.style.cssText='cursor:pointer;border:1px solid var(--line);border-radius:5px;padding:7px 10px;background:var(--panel2);';
 detail.append(summary);
 const panel=document.createElement('div');
 panel.style.cssText='display:flex;flex-wrap:wrap;gap:6px;max-width:100%;padding:6px 0 0;align-items:center;';
 const style=document.createElement('select');style.setAttribute('aria-label','Video rhythm style');style.style.width='auto';style.style.maxWidth='100%';
 style.append(new Option('Any style (shuffle)','any'),...styles.map((s,i)=>new Option(s.name+' · '+s.bpm+' BPM feel',String(i))));
 const apply=document.createElement('button');apply.type='button';apply.textContent='Apply video rhythm';
 const option=document.createElement('label');
 option.style.cssText='display:inline-flex;align-items:center;gap:4px;cursor:pointer;';
 const matched=document.createElement('input');matched.type='checkbox';matched.id='rvRhythmDrums';
 option.append(matched,document.createTextNode('Add matching drums'));
 const tip=document.createElement('small');
 function updateTip(){tip.textContent=matched.checked?
   '1 kick · 2 snare · 3 closed hat · 4 open hat. Your clips’ own audio and the current kit play together.':
   'Four video parts, no drum hits. Your clips, cues and tempo stay.';}
 matched.addEventListener('change',updateTip);updateTip();
 tip.style.cssText='display:block;color:var(--muted);flex-basis:100%';
 panel.append(style,option,apply,tip);detail.append(panel);toolbar.append(detail);
 let last=-1;
 function notify(message){
  const status=$('rqMessage');if(status)status.textContent=message;
  toast(message);
 }
 function load(){
  const decks=videoDecks.flatMap((v,i)=>v?[i]:[]);
  if(!decks.length){notify('Load at least one video, then apply a video rhythm.');return;}
  const lanes=new Map(), reassigned=[];
  for(const deck of decks){
   const lane=state.assign.findIndex((value,i)=>value===deck&&!state.mutes[i]);
   if(lane>=0) lanes.set(deck,lane);
  }
  for(const deck of decks){
   if(lanes.has(deck))continue;
   const lane=state.assign.findIndex((_,i)=>!state.mutes[i]&&![...lanes.values()].includes(i)&&
        !state.cueOverrides[i].some(Number.isFinite)&&!state.cueFractions[i].some(Number.isFinite));
   if(lane>=0){lanes.set(deck,lane);reassigned.push([lane,deck]);}
  }
  if(!lanes.size){notify('Unmute a video lane in Studio, then try again.');return;}
  const choices=styles.map((_,i)=>i).filter(i=>i!==last);
  const index=style.value==='any'?choices[Math.floor(Math.random()*choices.length)]:Number(style.value);
  const recipe=styles[index];
  if(!recipe)return;
  const order=[...lanes.keys()];
  // Match parts to their physical deck; only fold a missing role onto a populated slot.
  const roles=Array.from({length:4},(_,i)=>lanes.has(i)?i:order[i%order.length]);
  const grid=Array.from({length:trackCount},()=>blankSequence());
  const videoLanes=new Set(lanes.values());
  const openLanes=state.mutes.flatMap((muted,i)=>muted?[]:[i]);
  const drumLane=openLanes.find(i=>!videoLanes.has(i));
  // Signal Forge has an open hat on E; the stock synth kit has it on F.
  const drumMap=['A','B','C',audioBank[4]?.kind==='signal-forge-01'?'E':'F'];
  for(const [step,token] of [...recipe.steps,...recipe.steps].entries()){
   if(token==='.')continue;
   const lane=lanes.get(roles[Number(token)-1]);
   const hasCue=n=>Number.isFinite(state.cueOverrides[lane][n-1])||Number.isFinite(state.cueFractions[lane][n-1]);
   const preferred=token==='4'?3:token==='3'?2:1;
   grid[lane][step]=String(hasCue(preferred)?preferred:1);
   if(matched.checked){
    const drums=drumLane??openLanes.find(i=>i!==lane);
    if(drums==null){notify('Unmute another sequencer lane to add matching drums.');return;}
    grid[drums][step]=drumMap[Number(token)-1];
   }
  }
  for(let lane=0;lane<state.grid.length;lane++)for(let step=0;step<SEQUENCE_STEPS;step++){
   const event=state.grid[lane][step];
   if(!loopStep(event))continue;
   const dest=!grid[lane][step]?lane:grid.findIndex((row,r)=>!row[step]&&state.mutes[r]===state.mutes[lane]);
   if(dest<0){notify('No room for this rhythm without replacing a loop trigger.');return;}
   grid[dest][step]=event;
  }
  window.ripperBeatNav?.reset();
  checkpoint();
  for(const [lane,deck] of reassigned){state.assign[lane]=deck;state.pos[lane]=35;}
  // Silence any previous drum one-shot without removing the loaded sample bank.
  audioBank.forEach(item=>{if(item?.el)item.el.pause()});
  state.grid=grid;state.pattern='Video Rhythm · '+recipe.name+(matched.checked?' + Drums':'');
  last=index;renderAll();
  notify(recipe.name+(matched.checked?' · matching drums + clip audio':' · video only')+' · tempo unchanged');
 }
 function label(){apply.textContent=style.value==='any'?'Shuffle video rhythm':'Apply video rhythm';}
 style.addEventListener('change',label);apply.addEventListener('click',load);label();
})();

