(() => {
 'use strict';
 const app=$('app'), sm=$('monitor'), pm=$('bigMonitor');
 if(!app||!sm||!pm)return;
 const popupID='ripperExternalMonitor';
 let out=null, monitor=null, guard=null, api=null, wanted=null;
 let closing=false;
 function active(){return out&&!out.closed&&monitor?monitor:null;}
 function targetWindow(tile){return tile.ownerDocument.defaultView||window;}
 function monitorInPage(){return lastVideoView==='perform'?pm:sm;}
 function panelStatus(text){const item=out?.document.getElementById('rpopNote');if(item)item.textContent=text;}
 function requestAPI(win){
  if(win===window)return;
  if(win!==out||win.closed||api||win.YT?.Player)return;
  const tag=win.document.createElement('script');
  api=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('YouTube is taking too long to start in this window.')),11000);
   win.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve();};
   tag.onerror=()=>{clearTimeout(timer);reject(Error('YouTube did not load in this window.'));};
   tag.src='https://www.youtube.com/iframe_api';win.document.head.append(tag);
  });
  api.then(()=>{if(win!==out||out.closed)return;panelStatus('');renderMonitor();},e=>{if(win===out&&!out.closed)panelStatus(e.message+' Local clips still work.');});
 }
 function current(target){
  if(!target)return null;
  const index=state.source, entry=videoDecks[index];
  if(entry?.kind!=='youtube')return null;
  const rec=entry.players.get(target.id);
  if(!rec?.ready)return null;
  try{
   const s=rec.player.getPlayerState();
   const time=rec.player.getCurrentTime?.();
   if((s!==1&&s!==3)||!Number.isFinite(time))return null;
   return {entry,index,time,transport:state.playing,deadline:performance.now()+12000};
  }catch{return null;}
 }
 function locals(){
  return videoDecks.filter(d=>d?.kind!=='youtube'&&d?.el&&!d.el.paused&&!d.el.ended).map(d=>({d,time:d.el.currentTime}));
 }
 function resumeLocals(items){
  for(const {d,time} of items)if(videoDecks.includes(d)&&d.el.paused&&!d.el.ended)playFrom(d.el,time,false);
 }
 function resumeYT(entry,index,rec,where){
  if(!wanted||!rec?.ready||wanted.entry!==entry||wanted.index!==index||activeMonitor()?.id!==where)return;
  const p=wanted;wanted=null;
  if(state.source!==index||state.blackout||performance.now()>p.deadline||(p.transport&&!state.playing))return;
  try{cutVideoCues(index,rec);syncMediaMix();rec.player.seekTo(p.time,true);rec.player.playVideo();}catch{}
 }
 function cancelResume(entry,index,where){
  if(wanted?.entry===entry&&wanted?.index===index&&activeMonitor()?.id===where)wanted=null;
 }
 function inPageMessage(open){
  app.classList.toggle('rpop-detached',open);
  document.querySelectorAll('[data-rpop-control]').forEach(b=>{b.textContent=open?'Return output here':'Pop out output';b.setAttribute('aria-pressed',String(open));});
  if($('outWindow')){
   $('outWindow').textContent=open?'↩ Return output here':'↗ Pop out output';$('outWindow').title=open?'Close the output window and show video here':'Open the live video output in a separate window';
  }
 }
 function restore({closeWindow=false,shuttingDown=false}={}){
  if(!out||closing)return;
  closing=true;
  const child=out, snapshot=locals(), old=monitor&&!child.closed?current(monitor):null;
  clearInterval(guard);guard=null;out=null;monitor=null;api=null;
  for(const entry of videoDecks)if(entry?.kind==='youtube'){
   const rec=entry.players.get(popupID);
   if(rec){entry.players.delete(popupID);try{rec.player?.pauseVideo?.();rec.player?.destroy?.();}catch{}rec.frame?.remove();}
  }
  wanted=old;
  if(!shuttingDown){
   inPageMessage(false);renderMonitor();resumeLocals(snapshot);
   if(wanted){const rec=old.entry.players.get(activeMonitor()?.id);if(rec?.ready)resumeYT(old.entry,old.index,rec,activeMonitor().id);}
   toast('Video output returned here.');
  }
  if(closeWindow&&!child.closed)child.close();
  closing=false;
 }
 function isMinimized(){return Boolean(active()&&out.document.body.dataset.rpopMinimized==='true');}
 function setMinimized(hide){
  const node=active();if(!node)return;
  const d=out.document,min=d.getElementById('rpopMinimize');if(!min)return;
  hide=Boolean(hide);if(hide&&d.fullscreenElement)d.exitFullscreen()?.catch(()=>{});d.body.dataset.rpopMinimized=String(hide);node.inert=hide;
  d.getElementById('rpopFull').disabled=hide;d.getElementById('rpopLayout').disabled=hide;
  min.textContent=hide?'Restore output':'Minimize';min.setAttribute('aria-expanded',String(!hide));
 }
 const outlet=new URL('output.html?v=panel-minimize',location.href);
 function open(){
  if(out&&!out.closed){if(active())restore({closeWindow:true});else out.focus();return;}
  if(out)restore();
  const child=window.open(outlet.href,'_blank','popup=yes,width=1050,height=650');
  if(!child||child.closed){toast('The browser blocked the output window. Allow pop-ups for Ripper and try again.');return;}
  out=child;
  const deadline=performance.now()+8000;
  let attached=false;
  const check=()=>{
   if(out!==child)return;
   if(child.closed){
    if(attached)restore();
    else{clearInterval(guard);guard=null;out=null;}
    return;
   }
   if(attached)return;
   try{
    if(child.location.origin===outlet.origin&&child.location.pathname===outlet.pathname){
     const d=child.document,node=d.getElementById(popupID);
     if(node&&d.getElementById('rpopReturn')){
      const yt=current(monitorInPage()),files=locals();
      attached=true;monitor=node;
      child.addEventListener('pagehide',()=>{if(child===out)restore();},{once:true});
      const back=d.getElementById('rpopReturn'),full=d.getElementById('rpopFull'),layout=d.getElementById('rpopLayout');
      [back,full,layout].forEach(b=>b.disabled=false);
      const min=d.getElementById('rpopMinimize');if(min){min.disabled=false;min.onclick=()=>setMinimized(!isMinimized());}
      back.onclick=()=>restore({closeWindow:true});
      full.onclick=()=>{if(d.fullscreenElement){d.exitFullscreen()?.catch(()=>{});return;}monitor?.requestFullscreen?.()?.catch(()=>panelStatus('Fullscreen is unavailable in this window.'));};
      layout.onclick=()=>{state.layout=!state.layout;state.solo=false;renderMonitor();};
      wanted=yt;panelStatus('');inPageMessage(true);renderMonitor();resumeLocals(files);child.focus();
      toast('Video output moved. Ripper still controls playback.');
      clearInterval(guard);guard=setInterval(()=>{if(child===out&&child.closed)restore();},350);
      return;
     }
    }
   }catch{ /* Wait for the expected same-origin page, never attach elsewhere. */ }
   if(performance.now()>deadline){
    clearInterval(guard);guard=null;out=null;
    if(!child.closed)child.close();
    toast('Could not open the output page. Playback stayed here.');
   }
  };
  guard=setInterval(check,110);check();
 }
 function embedError(where,code){if(where===popupID&&code===153)panelStatus('YouTube could not identify this embed. Return to Ripper or check browser privacy settings.');}
 function labelLayout(){
  const button=out&&!out.closed?out.document.getElementById('rpopLayout'):null;
  if(button)button.textContent=state.layout?'Single view':'4-up';
 }
 window.ripperPopout={active,targetWindow,requestAPI,resumeYT,cancelResume,labelLayout,embedError,setMinimized,isMinimized};
 if($('outWindow'))$('outWindow').onclick=open;
 const outbar=$('rpoControls')?.querySelector('.rpo-top');
 if(outbar){
  const button=document.createElement('button');button.type='button';button.className='rpop-action';button.setAttribute('data-rpop-control','');button.onclick=open;outbar.append(button);
 }
 for(const target of [sm,pm]){
  const banner=document.createElement('div');banner.className='rpop-banner';banner.hidden=false;
  banner.innerHTML='<span>Video is playing in the separate output window.</span> <button type="button">Return here</button>';
  banner.querySelector('button').onclick=()=>restore({closeWindow:true});target.after(banner);
 }
 window.addEventListener('pagehide',()=>restore({closeWindow:true,shuttingDown:true}));
 inPageMessage(false);
})();
