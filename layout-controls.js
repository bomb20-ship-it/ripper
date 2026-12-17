(() => {
 'use strict';
 const app=document.getElementById('app'),header=app?.querySelector('.header');
 const sequence=document.getElementById('sequenceView'),stage=sequence?.querySelector('.stage'),performStage=document.getElementById('performStage');
 const seq=sequence?.querySelector('.seq'),matrix=document.getElementById('matrix');
 if(!header||!stage||!seq||!matrix||!performStage)return;
 stage.id='rlStudioStage';seq.id='rlSequencer';
 const toggle=document.createElement('button');toggle.type='button';toggle.id='rlToggle';toggle.textContent='Layout';
 toggle.setAttribute('aria-haspopup','dialog');toggle.setAttribute('aria-label','Layout settings');toggle.setAttribute('aria-controls','rlPanel');toggle.setAttribute('aria-expanded','false');
 const share=document.getElementById('shareRemix');if(share)share.after(toggle);else header.append(toggle);
 const pop=document.createElement('section');pop.id='rlPanel';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Workspace layout');pop.hidden=true;
 pop.innerHTML='<div class="rl-head"><strong>Workspace layout</strong><button id="rlClose" type="button" class="icon" aria-label="Close layout settings">×</button></div>'+
  '<div class="rl-presets"><button type="button" data-rl-preset="output">Focus output</button><button type="button" data-rl-preset="grid" data-rl-studio>Focus sequencer</button><button type="button" data-rl-preset="reset">Reset layout</button></div>'+
  '<label class="rl-size" for="rlHeight"><span>Output height</span><output id="rlHeightText" for="rlHeight"></output><input id="rlHeight" type="range" min="220" max="820" step="10"></label>'+
  '<label class="rl-size" for="rlGrid" data-rl-studio><span>Step size</span><output id="rlGridText" for="rlGrid"></output><input id="rlGrid" type="range" min="80" max="200" step="5"></label>'+
  '<div class="rl-checks" role="group" aria-label="Visible panels">'+
  '<label data-rl-studio><input type="checkbox" data-rl-show="output"> Output</label><label data-rl-studio><input type="checkbox" data-rl-show="cue"> Cue map</label><label data-rl-studio><input type="checkbox" data-rl-show="grid"> Sequencer</label><label data-rl-studio><input type="checkbox" data-rl-show="sources"> Source sidebar</label><label data-rl-studio><input type="checkbox" data-rl-show="inspector"> Inspector</label><label><input type="checkbox" data-rl-show="tools"> Output controls</label></div>'+
  '<p id="rlStatus" aria-live="polite">Layout is saved on this browser, separately from your remix.</p>';
 document.body.append(pop);
 const range=pop.querySelector('#rlHeight'),step=pop.querySelector('#rlGrid'),status=pop.querySelector('#rlStatus');
 const key='ripper.workspace.layout.v1', defaults={height:0,zoom:100,output:true,cue:true,grid:true,sources:true,inspector:true,tools:true};
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const studioKeys=['output','cue','grid','sources','inspector'];
 function sanitize(o){
  const next={...defaults};
  for(const name of [...studioKeys,'tools'])if(typeof o?.[name]==='boolean')next[name]=o[name];
  if(o?.height>0&&Number.isFinite(o.height))next.height=clamp(o.height,220,820);
  if(Number.isFinite(o?.zoom))next.zoom=clamp(o.zoom,80,200);
  if(!next.output&&!next.cue&&!next.grid)next.grid=true;
  return next;
 }
 let prefs={...defaults};
 try{prefs=sanitize(JSON.parse(localStorage.getItem(key)||'null'));}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}};
 const bars=[];
 function makeHandle(target,label){
  const grip=document.createElement('div');grip.tabIndex=0;grip.className='rl-resize';grip.setAttribute('role','separator');grip.setAttribute('aria-label',label);
  grip.setAttribute('aria-orientation','horizontal');grip.setAttribute('aria-controls',target.id);
  grip.setAttribute('aria-valuemin','220');grip.setAttribute('aria-valuemax','820');grip.title='Drag up or down to resize the output. Arrow keys also work.';
  grip.innerHTML='<span aria-hidden="true"></span>';
  target.after(grip);bars.push(grip);
  let drag=null;
  grip.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   drag={start:e.clientY,height:target.getBoundingClientRect().height,id:e.pointerId};
   grip.setPointerCapture(e.pointerId);
   e.preventDefault();
  });
  grip.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   prefs.height=clamp(Math.round(drag.height+e.clientY-drag.start),220,820);apply(false);
  });
  const end=e=>{if(!drag||drag.id!==e.pointerId)return;drag=null;save();};
  grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);grip.addEventListener('lostpointercapture',end);
  grip.addEventListener('keydown',e=>{
   if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();
   const h=prefs.height||target.getBoundingClientRect().height;
   prefs.height=clamp(e.key==='Home'?220:e.key==='End'?820:h+(e.key==='ArrowDown'?20:-20),220,820);apply();
  });
 }
 makeHandle(stage,'Resize Studio output');makeHandle(performStage,'Resize playback output');
 function isQuick(){return app.classList.contains('ripper-quick');}
 function currentHeight(){
  const target=isQuick()||sequence.classList.contains('hidden')?performStage:stage;
  const h=target.getBoundingClientRect().height;
  return clamp(Math.round(h||360),220,820);
 }
 function position(){
  const r=toggle.getBoundingClientRect();
  const maxY=Math.max(8,window.innerHeight-110);
  pop.style.top=Math.min(r.bottom+7,maxY)+'px';
  pop.style.left=Math.max(8,Math.min(r.left,window.innerWidth-pop.offsetWidth-8))+'px';
  pop.style.maxHeight=Math.max(104,window.innerHeight-r.bottom-15)+'px';
 }
 function apply(write=true){
  const quick=isQuick();pop.dataset.mode=quick?'quick':'studio';
  app.classList.add('rl-ready');app.dataset.rlMode=quick?'quick':'studio';
  for(const name of [...studioKeys,'tools'])app.dataset['rl'+name[0].toUpperCase()+name.slice(1)]=prefs[name]?'on':'off';
  app.style.setProperty('--rl-step-width',Math.round(16*prefs.zoom/100)+'px');
  app.style.setProperty('--rl-step-height',Math.round(21*prefs.zoom/100)+'px');
  app.classList.toggle('rl-custom-height',prefs.height>0);
  if(prefs.height>0)app.style.setProperty('--rl-height',prefs.height+'px');else app.style.removeProperty('--rl-height');
  const h=prefs.height||currentHeight();
  range.value=String(h);step.value=String(prefs.zoom);
  pop.querySelector('#rlHeightText').textContent=prefs.height?Math.round(prefs.height)+' px':'Auto';
  pop.querySelector('#rlGridText').textContent=prefs.zoom+'%';
  pop.querySelectorAll('[data-rl-show]').forEach(x=>{x.checked=prefs[x.dataset.rlShow];});
  bars.forEach(b=>b.setAttribute('aria-valuenow',String(h)));
  if(!pop.hidden)position();
  if(write)save();
 }
 function display(open){
  pop.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(open){apply(false);range.focus();}else toggle.focus();
 }
 toggle.onclick=()=>display(pop.hidden);
 pop.querySelector('#rlClose').onclick=()=>display(false);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){e.preventDefault();display(false);}});
 document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!toggle.contains(e.target)){pop.hidden=true;toggle.setAttribute('aria-expanded','false');}});
 window.addEventListener('resize',()=>{if(!pop.hidden)position();});
 range.oninput=()=>{prefs.height=Number(range.value);apply();};
 step.oninput=()=>{prefs.zoom=Number(step.value);apply();};
 pop.querySelectorAll('[data-rl-show]').forEach(x=>{x.onchange=()=>{
  const which=x.dataset.rlShow;prefs[which]=x.checked;
  if(!prefs.output&&!prefs.cue&&!prefs.grid){prefs[which]=true;status.textContent='Keep at least one of Output, Cue map or Sequencer visible.';}
  else status.textContent='Layout saved. Your remix stays unchanged.';
  apply();
 };});
 pop.querySelectorAll('[data-rl-preset]').forEach(b=>{b.onclick=()=>{
  switch(b.dataset.rlPreset){
   case 'reset': prefs={...defaults};break;
   case 'output': prefs={...prefs,height:640,tools:false};if(!isQuick())Object.assign(prefs,{output:true,cue:false,grid:false,sources:false,inspector:false});break;
   case 'grid': Object.assign(prefs,{output:false,cue:false,grid:true,sources:false,inspector:false,zoom:130});break;
  }
  status.textContent=b.dataset.rlPreset==='reset'?'Default layout restored.':'Focus layout applied. Reset brings everything back.';
  apply();
 };});
 document.getElementById('rqQuick')?.addEventListener('click',()=>apply(false));
 document.getElementById('rqStudio')?.addEventListener('click',()=>apply(false));
 apply(false);
})();
