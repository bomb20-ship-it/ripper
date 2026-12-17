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
 const update=()=>{
  const quickActive=app.classList.contains('ripper-quick'), compact=quickActive&&!expanded;
  app.classList.toggle('rmq-full',quickActive&&expanded);
  simple.setAttribute('aria-pressed',String(compact));
  more.setAttribute('aria-pressed',String(quickActive&&expanded));
  if(compact){
   if(main.parentElement!==toolbar)el('rqStop').after(main);
   if(status.parentElement!==quick)toolbar.after(status);
  }else{
   if(main.parentElement===toolbar)mainHome.after(main);
   if(status.parentElement===quick)statusHome.after(status);
  }
  emergency.hidden=!compact||!app.classList.contains('rpop-detached');
 };
 app.classList.add('rmq-ready');
 new MutationObserver(update).observe(app,{attributes:true,attributeFilter:['class']});
 update();
})();
