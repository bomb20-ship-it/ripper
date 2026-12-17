(() => {
 'use strict';
 const app=$('app'), sm=$('monitor'), pm=$('bigMonitor');
 if(!app||!sm||!pm)return;
 const popupID='ripperExternalMonitor';
 let out=null, monitor=null, guard=null, api=null, wanted=null;
 let closing=false;
 function active(){return out&&!out.closed&&monitor?monitor:null;}
 function targetWindow(tile){return tile.ownerDocument.defaultView||window;}
 function monitorInPage(){return state.view==='sequence'?sm:state.view==='perform'?pm:null;}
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
   if(!monitorInPage())switchView('perform',true);
   inPageMessage(false);renderMonitor();resumeLocals(snapshot);
   if(wanted){const rec=old.entry.players.get(activeMonitor()?.id);if(rec?.ready)resumeYT(old.entry,old.index,rec,activeMonitor().id);}
   toast('Video output returned here.');
  }
  if(closeWindow&&!child.closed)child.close();
  closing=false;
 }
 const style=':root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;height:100dvh;background:#050707;color:#e4eeed;font:13px system-ui;display:flex;flex-direction:column;overflow:hidden}header{background:#121b1e;padding:8px 12px;display:flex;align-items:center;gap:8px;min-height:44px;flex-wrap:wrap}strong{margin-right:auto;letter-spacing:.08em}button{font:inherit;color:inherit;background:#25343b;border:1px solid #536a74;border-radius:5px;padding:4px 8px;cursor:pointer}#rpopNote{font-size:11px;color:#c1d9e3}#rpopNote:empty{display:none}.monitor-view{flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:2px}.monitor-view.solo{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}.monitor-view.solo .monitor-tile:not(.active){position:absolute!important;width:240px;height:135px;visibility:hidden;pointer-events:none}.monitor-view.blackout .monitor-tile{visibility:hidden}.monitor-tile{position:relative;min-width:0;min-height:0;background:#030505;overflow:hidden}.monitor-tile>span{position:absolute;top:8px;left:8px;pointer-events:none;z-index:1;background:#000a;border-radius:3px;padding:3px 6px;color:var(--deck,#ddd);font:11px monospace}.monitor-tile:has(iframe)>span{display:none}.monitor-tile video,.monitor-tile iframe{width:100%;height:100%;border:0;display:block;object-fit:contain}.video-empty{height:100%;display:grid;align-content:center;justify-items:center;gap:5px;color:#9eb4bf;text-align:center;padding:12px}.video-empty p{margin:0}';
 function open(){
  if(active()){restore({closeWindow:true});return;}
  if(out)restore();
  const old=monitorInPage();
  const yt=current(old), files=locals();
  const child=window.open('','_blank','popup=yes,width=1050,height=650');
  if(!child||child.closed){toast('The browser blocked the output window. Allow pop-ups for Ripper and try again.');return;}
  try{
   const d=child.document;
   d.title='Ripper · Live output';
   const css=d.createElement('style');css.textContent=style;d.head.append(css);
   d.body.innerHTML='<header><strong>RIPPER · LIVE OUTPUT</strong><span id="rpopNote" role="status"></span><button type="button" id="rpopLayout">4-up</button><button type="button" id="rpopFull">Fullscreen</button><button type="button" id="rpopReturn">Return to Ripper</button></header><main id="'+popupID+'" class="monitor-view" aria-label="Live video output"></main>';
   out=child;monitor=d.getElementById(popupID);
   child.addEventListener('pagehide',()=>{if(child===out)restore();},{once:true});
   guard=setInterval(()=>{if(out===child&&child.closed)restore();},350);
   d.getElementById('rpopReturn').onclick=()=>restore({closeWindow:true});
   d.getElementById('rpopFull').onclick=()=>{if(d.fullscreenElement){d.exitFullscreen()?.catch(()=>{});return;}monitor?.requestFullscreen?.()?.catch(()=>panelStatus('Fullscreen is unavailable in this window.'));};
   d.getElementById('rpopLayout').onclick=()=>{state.layout=!state.layout;state.solo=false;renderMonitor();};
   wanted=yt;inPageMessage(true);renderMonitor();resumeLocals(files);child.focus();
   toast('Video output moved. Ripper still controls playback.');
  }catch{
   if(out===child)restore({closeWindow:true});else child.close();
   toast('Could not open the output window. Playback stayed here.');
  }
 }
 function labelLayout(){
  const button=out&&!out.closed?out.document.getElementById('rpopLayout'):null;
  if(button)button.textContent=state.layout?'Single view':'4-up';
 }
 window.ripperPopout={active,targetWindow,requestAPI,resumeYT,cancelResume,labelLayout};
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
