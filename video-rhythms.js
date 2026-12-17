(() => {
 'use strict';
 const toolbar=document.querySelector('#rpoControls .rpo-randomizers');
 if(!toolbar)return;
 const styles=[
  ['House',124,'1.3. 1.3. 1.3. 1.3. | 1.3. 1.3. 1.3. 1.34'],
  ['Detroit Techno',132,'1..3 1..3 1.3. 1..3 | 1..3 1.34 1.3. 1..4'],
  ['Boom Bap',91,'1... 2.3. ..1. 2... | 1.3. 2... .1.. 2.4.'],
  ['UK Garage',132,'1.3. .2.. ..1. 2.3. | 1..3 .2.1 ..3. 2..4'],
  ['Jungle',166,'1.3. 2..1 .3.1 2.34 | 1..3 2.1. .3.. 2.44'],
  ['Drum & Bass Two-Step',174,'1.3. 2.3. ..1. 2.3. | 1.3. 2.3. ..1. 2.34'],
  ['Dembow',96,'1..2 1.2. 1..2 1.2. | 1..2 1.2. 1..2 1.24'],
  ['Dancehall',102,'1.32 ...3 1..2 .3.. | 1..2 .3.1 ...2 .34.'],
  ['Jersey Club',145,'1.1. 2... 1.1. 1..4 | 1.1. 2.3. 1.1. 1.44'],
  ['Footwork',160,'1.31 .2.. 11.3 2..4 | 1..1 2.31 .1.. 2.44'],
  ['Trap Half-Time',140,'1.3. ..33 2.3. .1.3 | 1..3 .133 2.33 ..44'],
  ['Dub Halfstep',74,'1... ..3. 2... ...3 | 1... .3.. 2... ...4'],
  ['Electro',126,'1.3. 2.31 ..3. 2.3. | 1.31 2.3. .13. 2.34'],
  ['Breakbeat',134,'1..3 2.1. .31. 2... | 1.3. 2..1 ..13 2.4.'],
  ['Gqom',124,'1..1 ..3. 1... ..1. | 1..1 ...3 1..1 ...4'],
  ['Amapiano',112,'1... .3.. ..1. .2.3 | 1..3 ..1. .1.. 2.4.'],
  ['Baile Funk',135,'1.2. .12. 1.2. .12. | 1.2. .12. 1.2. .124'],
  ['3–3–2',116,'1..2 ..3. 1..2 ..3. | 1..2 ..3. 1..2 ..4.'],
  ['Minimal',121,'1... ...3 1... .2.. | 1... ...3 1..2 ...4'],
  ['Gabber',188,'1... 1..3 1... 1..3 | 1... 1..3 1.4. 1.44']
 ].map(([name,bpm,steps])=>({name,bpm,steps:steps.replace(/[\s|]/g,'')}));
 const detail=document.createElement('details');
 detail.className='rpo-video-rhythms';
 detail.style.cssText='position:relative;max-width:100%;';
 const summary=document.createElement('summary');summary.textContent='Video rhythms';
 summary.title='20 drum-inspired cut patterns, played by your videos instead of drum sounds';
 summary.style.cssText='cursor:pointer;border:1px solid var(--line);border-radius:5px;padding:7px 10px;background:var(--panel2);';
 detail.append(summary);
 const panel=document.createElement('div');
 panel.style.cssText='display:flex;flex-wrap:wrap;gap:6px;max-width:100%;padding:6px 0 0;align-items:center;';
 const style=document.createElement('select');style.setAttribute('aria-label','Video rhythm style');style.style.width='auto';style.style.maxWidth='100%';
 style.append(new Option('Any style (shuffle)','any'),...styles.map((s,i)=>new Option(s.name+' · '+s.bpm+' BPM feel',String(i))));
 const apply=document.createElement('button');apply.type='button';apply.textContent='Apply video rhythm';
 const tip=document.createElement('small');tip.textContent='Replaces sequencer steps, keeps your clips and cue points. No drum hits. Undo to go back.';
 tip.style.cssText='display:block;color:var(--muted);flex-basis:100%';
 panel.append(style,apply,tip);detail.append(panel);toolbar.append(detail);
 let last=-1, lastMapping='';
 function notify(message){
  const status=$('rqMessage');if(status)status.textContent=message;
  toast(message);
 }
 function shuffle(values){
  const list=values.slice();
  for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list;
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
  let roles=style.value==='any'?shuffle(order):order;
  if(style.value==='any'&&roles.length>1&&roles.join()===lastMapping)roles=[...roles.slice(1),roles[0]];
  lastMapping=roles.join();
  const grid=Array.from({length:16},()=>Array(32).fill(''));
  for(const [step,token] of [...recipe.steps].entries()){
   if(token==='.')continue;
   const lane=lanes.get(roles[(Number(token)-1)%roles.length]);
   const hasCue=n=>Number.isFinite(state.cueOverrides[lane][n-1])||Number.isFinite(state.cueFractions[lane][n-1]);
   const preferred=token==='4'?3:token==='3'?2:1;
   grid[lane][step]=String(hasCue(preferred)?preferred:1);
  }
  checkpoint();
  for(const [lane,deck] of reassigned){state.assign[lane]=deck;state.pos[lane]=35;}
  // Silence any previous drum one-shot without removing the loaded sample bank.
  audioBank.forEach(item=>{if(item?.el)item.el.pause()});
  state.grid=grid;state.pattern='Video Rhythm · '+recipe.name;
  last=index;renderAll();
  notify(recipe.name+' · video only'+' · tempo unchanged');
 }
 function label(){apply.textContent=style.value==='any'?'Shuffle video rhythm':'Apply video rhythm';}
 style.addEventListener('change',label);apply.addEventListener('click',load);label();
})();
