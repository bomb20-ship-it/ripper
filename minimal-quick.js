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
 const emergency=document.createElement('button');
 emergency.type='button';emergency.id='rmqReturn';emergency.textContent='Return output here';
 emergency.onclick=()=>el('outWindow')?.click();
 toolbar.append(emergency);
 simple.title='Minimal playback view';studio.title='Full Studio workspace';
 const update=()=>{
  const compact=app.classList.contains('ripper-quick');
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
