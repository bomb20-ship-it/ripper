(() => {
 'use strict';
 const el=id=>document.getElementById(id);
 const app=el('app'),quick=el('ripperQuick'),studio=el('rqStudio'),simple=el('rqQuick');
 const toolbar=quick?.querySelector('.rq-controls'),main=el('rqShufflePlay'),status=el('rqMessage');
 const full=el('rpoControls'),output=el('performStage');
 if(!app||!toolbar||!main||!status||!full||!output||!studio||!simple)return;
 // Reuse the original controls and event handlers in both views.
 const mainHome=document.createComment('Studio shuffle home');
 const statusHome=document.createComment('Studio status home');
 main.before(mainHome);status.before(statusHome);
 const beat=window.ripperAutoBeat;
 const auto=document.createElement('div');auto.id='rmqBeatControl';auto.setAttribute('role','group');auto.setAttribute('aria-label','Beat controls');
 const button=(name,label,fn)=>{
  const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-label',label);b.onclick=fn;return b;
 };
 const previous=button('‹','Previous beat',()=>beat.step(-1));previous.title='Previous beat';
 const center=button('Beats','Beat styles menu',()=>showMenu(menu.hidden));center.id='rmqBeatMenu';center.setAttribute('aria-controls','rmqBeatPanel');center.setAttribute('aria-haspopup','dialog');center.setAttribute('aria-expanded','false');
 const next=button('›','Next beat',()=>beat.step(1));next.title='Next beat';
 auto.append(previous,center,next);
 const autoHome=document.createComment('Studio beat controls home');main.after(autoHome);autoHome.after(auto);
 const menu=document.createElement('section');menu.id='rmqBeatPanel';menu.hidden=true;menu.setAttribute('role','dialog');menu.setAttribute('aria-label','Beat styles');
 const title=document.createElement('strong');title.textContent='Beat styles';
 const hint=document.createElement('small');hint.textContent='Pick one or more. The arrows step through your picks; clips and tempo stay.';
 const autoToggle=button('Auto beat: Off','Toggle automatic beat cycling',()=>{beat.toggle();syncAuto();});autoToggle.id='rmqAutoBeat';
 const checks=document.createElement('div');checks.className='rmq-beat-options';
 const syncAuto=()=>{const on=beat.enabled();autoToggle.setAttribute('aria-pressed',String(on));autoToggle.textContent=on?'Auto beat: On':'Auto beat: Off';center.classList.toggle('rmq-beat-auto',on);center.textContent=on?'Beats · Auto':'Beats';};
 const syncChecks=()=>{const selected=beat.selected();[...checks.querySelectorAll('input')].forEach(input=>{input.checked=selected.includes(Number(input.value));input.disabled=input.checked&&selected.length===1;});};
 beat.styles().forEach((name,index)=>{
  const row=document.createElement('label'), check=document.createElement('input');check.type='checkbox';check.value=String(index);
  check.addEventListener('change',()=>{beat.select(index,check.checked);syncChecks();});
  row.append(check,document.createTextNode(name));checks.append(row);
 });
 menu.append(title,checks,autoToggle,hint);document.body.append(menu);
 function placeMenu(){
  const r=center.getBoundingClientRect();
  const top=Math.max(8,Math.min(r.bottom+6,window.innerHeight-menu.offsetHeight-8));
  menu.style.top=top+'px';
  menu.style.left=Math.max(8,Math.min(r.left,window.innerWidth-menu.offsetWidth-8))+'px';
 }
 function showMenu(open,focus=false){
  menu.hidden=!open;center.setAttribute('aria-expanded',String(open));
  if(open){syncChecks();syncAuto();placeMenu();const first=checks.querySelector('input:not(:disabled)');(first||autoToggle).focus();}
  else if(focus)center.focus();
 }
 document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!center.contains(e.target))showMenu(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.preventDefault();showMenu(false,true);}});
 window.addEventListener('resize',()=>{if(!menu.hidden)placeMenu();});
 syncAuto();
 const more=document.createElement('button');
 more.type='button';more.id='rqFullQuick';more.textContent='Full Quick';
 more.title='Quick playback with sources, presets and shuffle controls';
 studio.before(more);
 const key='ripper.quick.layout.v2';
 let expanded=false, forwarding=false;
 try{expanded=localStorage.getItem(key)==='full';}catch{}
 const choose=value=>{
  expanded=value;
  try{localStorage.setItem(key,value?'full':'minimal');}catch{}
 };
 simple.addEventListener('click',()=>{if(!forwarding)choose(false);queueMicrotask(update);});
 studio.addEventListener('click',()=>queueMicrotask(update));
 more.addEventListener('click',()=>{
  choose(true);
  forwarding=true;
  try{simple.click();}finally{forwarding=false;}
  update();
 });
 const emergency=document.createElement('button');
 emergency.type='button';emergency.id='rmqReturn';emergency.textContent='Return output here';
 emergency.onclick=()=>el('outWindow')?.click();
 toolbar.append(emergency);
 simple.title='Minimal playback view';studio.title='Full Studio workspace';
 let wasCompact;
 const update=()=>{
  const quickActive=app.classList.contains('ripper-quick'), compact=quickActive&&!expanded;
  app.classList.toggle('rmq-full',quickActive&&expanded);
  if(wasCompact!==compact&&!menu.hidden)showMenu(false);
  wasCompact=compact;
  simple.setAttribute('aria-pressed',String(compact));
  more.setAttribute('aria-pressed',String(quickActive&&expanded));
  if(compact){
   if(main.parentElement!==toolbar)el('rqStop').after(main);
   if(auto.parentElement!==toolbar)main.after(auto);
   if(status.parentElement!==quick)toolbar.after(status);
  }else{
   if(main.parentElement===toolbar)mainHome.after(main);
   if(auto.parentElement===toolbar)autoHome.after(auto);
   if(status.parentElement===quick)statusHome.after(status);
  }
  emergency.hidden=!compact||!app.classList.contains('rpop-detached');
 };
 app.classList.add('rmq-ready');
 new MutationObserver(update).observe(app,{attributes:true,attributeFilter:['class']});
 update();
})();
