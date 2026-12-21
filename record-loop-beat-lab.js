(() => {
 'use strict';
 const app=$('app'),quick=$('ripperQuick')?.querySelector('.rq-controls'),studio=$('recOut');
 if(!app||!studio||!quick)return;
 const q=document.createElement('button');q.id='rqRecordLoop';q.type='button';quick.append(q);
 const controls=[q,studio];
 const notice=document.createElement('div');notice.id='rrecNotice';notice.hidden=true;
 notice.innerHTML='<span role="status" aria-live="polite"></span> <a id="rrecDownload" hidden download>Save again</a>';
 app.querySelector('.header').after(notice);
 let msg=notice.querySelector('span'),download=notice.querySelector('a');
 let task=null,lastURL=null;
 const mp4=['video/mp4;codecs=avc1.4d4028,mp4a.40.2','video/mp4;codecs=avc1.42e028,mp4a.40.2','video/mp4'];
 const webm=['video/webm;codecs=vp8,opus','video/webm'];
 const outW=1280,outH=720;
 const frameStyle=document.createElement('style');
 frameStyle.textContent=`
 [data-rrec-frame]{position:fixed!important;inset:auto!important;left:var(--rrec-left)!important;top:var(--rrec-top)!important;
  width:var(--rrec-w)!important;height:var(--rrec-h)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;
  margin:0!important;padding:0!important;border:0!important;box-sizing:border-box!important;flex:none!important;z-index:2147483645!important;
  isolation:isolate!important;overflow:hidden!important;background:#000!important;pointer-events:none!important;}
 [data-rrec-frame]:not(.solo){grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-template-rows:repeat(2,minmax(0,1fr))!important}
 [data-rrec-frame] .monitor-tile{min-width:0;min-height:0}
 [data-rrec-frame] .monitor-tile > span{display:none!important}
 #rrecShade{position:fixed;inset:0;background:#000;z-index:2147483644}
 #rrecFrameBar{position:fixed;bottom:5px;left:8px;right:8px;min-height:38px;display:flex;align-items:center;justify-content:center;gap:12px;
  color:#fff;background:#10171b;z-index:2147483646;font:13px system-ui}
 #rrecFrameBar button{padding:4px 10px}
 `;
 document.head.append(frameStyle);
 function frameForExport(t){
  const host=document.fullscreenElement||document.body;
  const shade=document.createElement('div');shade.id='rrecShade';shade.setAttribute('aria-hidden','true');
  const bar=document.createElement('div');bar.id='rrecFrameBar';
  const label=document.createElement('span');label.setAttribute('role','status');
  const button=document.createElement('button');button.type='button';button.textContent='Cancel';
  button.onclick=()=>cancel('Loop recording cancelled.');
  bar.append(label,button);host.append(shade,bar);t.frameLabel=label;t.frameCancel=button;
  const keys=['--rrec-left','--rrec-top','--rrec-w','--rrec-h'];
  const layout=()=>{
   const unit=Math.floor(Math.min((innerWidth-16)/16,(innerHeight-62)/9));
   const w=Math.max(unit,1)*16,h=Math.max(unit,1)*9;
   const box=[Math.round((innerWidth-w)/2),Math.round((innerHeight-48-h)/2),w,h];
   keys.forEach((key,i)=>t.output.style.setProperty(key,box[i]+'px'));
  };
  const full=()=>cancel('Fullscreen changed. Start Record loop again.');
  const escape=e=>{if(e.key==='Escape'&&task===t&&t.phase!=='saving'){e.preventDefault();e.stopImmediatePropagation();cancel('Loop recording cancelled.');}};
  t.restoreFrame=()=>{
   window.removeEventListener('resize',layout);
   document.removeEventListener('fullscreenchange',full);
   window.removeEventListener('keydown',escape,true);
   t.output.removeAttribute('data-rrec-frame');keys.forEach(k=>t.output.style.removeProperty(k));
   shade.remove();bar.remove();t.frameLabel=null;t.frameCancel=null;t.restoreFrame=null;
  };
  layout();t.output.setAttribute('data-rrec-frame','');
  window.addEventListener('resize',layout);
  document.addEventListener('fullscreenchange',full);
  window.addEventListener('keydown',escape,true);
 }
 function hasExportRatio(width,height){
  // The bounding box is exact 16:9 in CSS; allow capture pixel rounding at HiDPI.
  return width>0&&height>0&&Math.abs(width-height*outW/outH)<=Math.max(3,width*.006);
 }
 const inspect=document.createElement('canvas');inspect.width=48;inspect.height=27;
 const inspectCtx=inspect.getContext('2d',{willReadFrequently:true});
 function greenBand(image){
  inspectCtx.drawImage(image,0,0,48,27);
  const rgba=inspectCtx.getImageData(0,0,48,27).data;
  let green=0;
  for(let i=0;i<rgba.length;i+=4)if(rgba[i]<48&&rgba[i+1]>92&&rgba[i+2]<48&&rgba[i+1]>2*Math.max(rgba[i],rgba[i+2]))green++;
  return green/(48*27);
 }
 function say(text){msg.textContent=text;if(task?.frameLabel)task.frameLabel.textContent=text;notice.hidden=!text&&!lastURL;}
 function buttons(){
  const phase=task?.phase;
  if(task?.frameCancel)task.frameCancel.disabled=phase==='saving';
  for(const b of controls){
   b.textContent=phase==='permission'?'Choose Ripper tab…':phase==='armed'?'Cancel armed recording':phase==='recording'?'Cancel recording':phase==='saving'?'Saving loop…':'● Record loop';
   b.disabled=phase==='permission'||phase==='saving';
   b.classList.toggle('rec-active',phase==='recording');
   b.title='Save one pass of the selected play range from this tab';
  }
 }
 function clearTimers(t){clearTimeout(t.arm);clearTimeout(t.end);clearTimeout(t.finalize);}
 function stopTracks(stream){for(const track of stream?.getTracks?.()||[])track.stop();}
 function closeCapture(t){t.bridge?.close();stopTracks(t.stream);t.restoreFrame?.();}
 function stopEncoders(t){for(const x of t.encoders||[])if(x.rec.state==='recording'){try{x.rec.stop();}catch{}}}
 function cancel(text){
  const t=task;
  if(t){
   task=null;t.discard=true;clearTimers(t);
   stopEncoders(t);closeCapture(t);
  }
  buttons();if(text)say(text);
 }
 function normalFinish(t){
  if(task!==t||t.phase!=='recording')return;
  clearTimers(t);t.phase='saving';buttons();say('Saving this loop…');
  stopEncoders(t);
  t.finalize=setTimeout(()=>{if(task===t)cancel('Your browser did not finish saving the recording. Try again.');},10000);
 }
 function nameFor(t,ext){
  const stem=t.pattern.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'remix';
  return 'ripper-'+stem+'-steps-'+(t.start+1)+'-'+(t.start+t.count)+'.'+ext;
 }
 function createEncoder(t,mimes){
  for(const mime of mimes){
   if(!MediaRecorder.isTypeSupported(mime))continue;
   try{return {rec:new MediaRecorder(t.bridge.stream,{mimeType:mime,videoBitsPerSecond:5800000,audioBitsPerSecond:160000}),mime,parts:[],done:false};}
   catch{}
  }
  return null;
 }
 function playbackVideo(track){
  const element=document.createElement('video');element.muted=true;element.playsInline=true;
  element.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1';
  document.body.append(element);element.srcObject=new MediaStream([track]);
  return element;
 }
 function release(element){element.pause();element.srcObject=null;element.removeAttribute('src');element.remove();}
 async function stableStream(t,videoTrack){
  const reader=playbackVideo(videoTrack);
  const canvas=document.createElement('canvas');canvas.width=outW;canvas.height=outH;
  const g=canvas.getContext('2d',{alpha:false});
  let stable,timer=null,closed=false,lastShape='',lastActive=-1,lastActiveAt=-Infinity;
  const close=()=>{if(closed)return;closed=true;clearInterval(timer);stopTracks(stable);release(reader);};
  try{
   await Promise.race([reader.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error('No output frame arrived.')),2400))]);
   const draw=()=>{
    if(!reader.videoWidth||!reader.videoHeight||reader.readyState<2)return;
    const scale=Math.min(outW/reader.videoWidth,outH/reader.videoHeight);
    const w=Math.round(scale*reader.videoWidth),h=Math.round(scale*reader.videoHeight);
    const x=Math.floor((outW-w)/2),y=Math.floor((outH-h)/2),only=t.output.classList.contains('solo'),box=t.output.getBoundingClientRect();
    const shape=String(only)+':'+w+':'+h;
    if(shape!==lastShape){lastShape=shape;g.fillStyle='#000';g.fillRect(0,0,outW,outH);t.videoPainted=false;}
    if(state.blackout){g.fillStyle='#000';g.fillRect(x,y,w,h);t.videoPainted=true;return;}
    function ready(index){
     const d=videoDecks[index];
     if(!d)return false;
     if(d.kind!=='youtube')return !!d.el&&d.el.readyState>=2;
     const r=d.players.get(t.output.id);
     try{return !!r?.ready&&r.player.getPlayerState()===1&&performance.now()-t.lastSeek[index]>=95;}
     catch{return false;}
    }
    const painted=()=>{
     t.videoPainted=true;
     if(t.phase==='recording')t.playableFrames++;
    };
    if(only){
     if(lastActive!==state.source){lastActive=state.source;lastActiveAt=performance.now();}
     // Tab capture has its own frame queue: do not paint a delayed frame from the previous source immediately after a visual cut.
     if(ready(state.source)&&performance.now()-lastActiveAt>=140){g.drawImage(reader,x,y,w,h);painted();}
    }else if(box.width>0&&box.height>0){
     for(const tile of t.output.querySelectorAll('[data-monitor]')){
      const index=Number(tile.dataset.monitor),rect=tile.getBoundingClientRect();
      const left=Math.max(0,(rect.left-box.left)/box.width),top=Math.max(0,(rect.top-box.top)/box.height);
      const right=Math.min(1,(rect.right-box.left)/box.width),bottom=Math.min(1,(rect.bottom-box.top)/box.height);
      const u=right-left,v=bottom-top;
      if(u<=0||v<=0)continue;
      if(!videoDecks[index]){g.fillStyle='#000';g.fillRect(x+w*left,y+h*top,w*u,h*v);continue;}
      if(!ready(index))continue;
      g.drawImage(reader,left*reader.videoWidth,top*reader.videoHeight,u*reader.videoWidth,v*reader.videoHeight,x+w*left,y+h*top,w*u,h*v);
      painted();
     }
    }
    window.ripperOutputBrand?.paint(g,t.output,x,y,w,h);
    if(t.phase==='recording'&&(!t.sampledAt||performance.now()-t.sampledAt>150)){
     t.sampledAt=performance.now();t.inputGreen=Math.max(t.inputGreen,greenBand(canvas));
    }
   };
   draw();
   stable=canvas.captureStream(30);
   timer=setInterval(draw,1000/30);
   return {stream:new MediaStream([...stable.getVideoTracks(),...t.stream.getAudioTracks()]),close};
  }catch(e){close();throw e;}
 }
 function blobFor(x){
  const mime=x?.parts[0]?.type||x?.rec.mimeType||x?.mime;
  return !x?.failed&&x?.parts.length?new Blob(x.parts,{type:mime}):null;
 }
 function waitMedia(media,ev,ms){
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>end(false),ms);
   function end(ok){clearTimeout(timer);media.removeEventListener(ev,yes);media.removeEventListener('error',no);ok?resolve():reject(Error('Video could not be decoded.'));}
   const yes=()=>end(true),no=()=>end(false);
   media.addEventListener(ev,yes,{once:true});media.addEventListener('error',no,{once:true});
  });
 }
 async function mp4LooksUsable(blob,t){
  const el=document.createElement('video'),url=URL.createObjectURL(blob);
  el.muted=true;el.playsInline=true;el.preload='auto';
  try{
   const ready=waitMedia(el,'loadeddata',1700);el.src=url;await ready;
   if(el.videoWidth!==outW||el.videoHeight!==outH)return false;
   const duration=Number.isFinite(el.duration)?el.duration:t.duration/1000;
   const expected=t.duration/1000;
   if(duration<Math.max(.09,expected*.75)||duration>expected*1.35+.15)return false;
   for(const at of [.17,.52,.79]){
    const seeking=waitMedia(el,'seeked',900);el.currentTime=duration*at;await seeking;
    if(greenBand(el)>.27&&t.inputGreen<.09)return false;
   }
   return !el.error;
  }catch{return false;}
  finally{release(el);URL.revokeObjectURL(url);}
 }
 async function finishFile(t){
  if(task!==t||t.discard||t.verifying)return;
  t.verifying=true;clearTimers(t);closeCapture(t);
  if(!t.playableFrames&&!t.beganOnPicture&&!state.blackout){
   task=null;buttons();say('There was no playable video during that loop. Play the sources once and try again.');return;
  }
  let file=blobFor(t.encoders[0]),fallback=false;
  if(file?.type.startsWith('video/mp4')){
   say('Checking the MP4 before saving…');
   if(!await mp4LooksUsable(file,t)){file=blobFor(t.encoders[1]);fallback=true;}
  }
  if(task!==t||t.discard)return;
  task=null;buttons();
  if(!file?.size){say(fallback?'The MP4 did not pass the video check, and there is no backup. Nothing was saved.':'No video data was captured. Keep Output visible and try again.');return;}
  const ext=/^video\/mp4\b/i.test(file.type)?'mp4':/^video\/webm\b/i.test(file.type)?'webm':null;
  if(!ext){say('The browser returned an unsupported recording format.');return;}
  if(lastURL)URL.revokeObjectURL(lastURL);
  lastURL=URL.createObjectURL(file);
  download.href=lastURL;download.download=nameFor(t,ext);download.hidden=false;
  download.textContent='Save '+ext.toUpperCase()+' again';
  const note=ext==='mp4'?'One loop ready as MP4.':fallback?'The MP4 did not pass the video check. Saved a WebM backup instead.':'One loop ready as WebM. MP4 recording is unavailable in this browser.';
  say(note+(t.captureChannels===1?' The browser provided mono tab audio.':''));
  download.click();
 }
 function install(t){
  for(const x of t.encoders){
   x.rec.ondataavailable=e=>{if(!t.discard&&e.data?.size)x.parts.push(e.data);};
   x.rec.onerror=()=>{if(task===t){x.failed=true;x.done=true;if(t.phase==='saving'&&t.encoders.every(r=>r.done))void finishFile(t);}};
   x.rec.onstop=()=>{x.done=true;if(task===t&&!t.discard&&t.phase==='saving'&&t.encoders.every(r=>r.done))void finishFile(t);};
  }
 }
 function rangeMatches(t){
  return state.rangeStart===t.start&&state.range===t.count&&getMasterBpm()===t.bpm&&activeMonitor()===t.output&&outputVisible(t.output)&&
   (t.isolated||(!document.querySelector('dialog[open],#rlPanel:not([hidden]),.slot-link-popover:popover-open')));
 }
 function outputVisible(element){
  return !!element&&element.ownerDocument===document&&element.isConnected&&getComputedStyle(element).visibility==='visible'&&element.getBoundingClientRect().height>35;
 }
 function tick(position,missed=0){
  const t=task;if(!t||!['armed','recording'].includes(t.phase))return;
  if(!rangeMatches(t)){cancel('Recording cancelled because the play range, BPM or output changed.');return;}
  if(t.phase==='armed'){
   if(position!==t.start)return;
   if(!t.videoPainted&&!state.blackout){say('Waiting for playable picture. The recorder will start at the next loop.');return;}
   clearTimeout(t.arm);
   t.beganOnPicture=t.videoPainted;
   for(const x of t.encoders){try{x.rec.start();}catch{x.done=true;}}
   if(t.encoders.every(x=>x.done)){cancel('Your browser could not start this recording.');return;}
   t.phase='recording';t.steps=0;
   // Backup for a throttled tab. Normally the sequencer stops recording just before the first repeat step.
   t.end=setTimeout(()=>normalFinish(t),t.duration+Math.min(80,6000/t.bpm));
   buttons();say('Recording steps '+(t.start+1)+'–'+(t.start+t.count)+'…');
   return;
  }
  t.steps+=1+Math.max(0,missed);
  if(t.steps>=t.count)normalFinish(t);
 }
 function transport(on){if(!on&&['armed','recording'].includes(task?.phase))cancel('Recording cancelled when playback stopped.');}
 // Read a restricted frame before handing the track to MediaRecorder.
 // This video uses the same track (not a clone) and never connects tab audio.
 function frameSize(track){
  return new Promise((resolve,reject)=>{
   const preview=document.createElement('video');preview.muted=true;preview.playsInline=true;
   preview.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1';
   let settled=false,callback;
   const done=(okay,w,h)=>{
    if(settled)return;settled=true;clearTimeout(timer);
    if(callback!=null)preview.cancelVideoFrameCallback?.(callback);
    preview.pause();preview.srcObject=null;preview.remove();
    if(okay&&w>0&&h>0)resolve({width:w,height:h});else reject(Error('No output frame received.'));
   };
   const timer=setTimeout(()=>done(false),2800);
   document.body.append(preview);preview.srcObject=new MediaStream([track]);
   if(typeof preview.requestVideoFrameCallback==='function'){
    callback=preview.requestVideoFrameCallback((_,frame)=>done(true,frame.width||preview.videoWidth,frame.height||preview.videoHeight));
   }else{preview.onloadeddata=()=>done(true,preview.videoWidth,preview.videoHeight);}
   preview.play().catch(()=>done(false));
  });
 }
 async function isolateOutput(track,target){
  const before=track.getSettings();
  if(window.RestrictionTarget?.fromElement&&typeof track.restrictTo==='function'){
   await track.restrictTo(await RestrictionTarget.fromElement(target));
   const size=await frameSize(track);
   if(!hasExportRatio(size.width,size.height))throw Error('Output is not framed at 16:9.');
   return true;
  }
  if(!window.CropTarget?.fromElement||typeof track.cropTo!=='function'||!before.width||!before.height)throw Error('This browser cannot verify output-only capture.');
  await track.cropTo(await CropTarget.fromElement(target));
  const size=await frameSize(track), box=target.getBoundingClientRect();
  const maxW=Math.max(0,Math.min(innerWidth,box.right)-Math.max(0,box.left))/innerWidth*before.width;
  const maxH=Math.max(0,Math.min(innerHeight,box.bottom)-Math.max(0,box.top))/innerHeight*before.height;
  if(!hasExportRatio(size.width,size.height)||(maxW<before.width-20&&size.width>=before.width-10)||(maxH<before.height-20&&size.height>=before.height-10)||
    size.width>Math.ceil(maxW*1.05+9)||size.height>Math.ceil(maxH*1.05+9))throw Error('Cropping did not remove the rest of the tab.');
  return false;
 }
 async function askForCapture(){
  if(task){if(task.phase!=='permission'&&task.phase!=='saving')cancel('Loop recording cancelled.');return;}
  if(!navigator.mediaDevices?.getDisplayMedia||(!window.RestrictionTarget&&!window.CropTarget)||typeof MediaRecorder!=='function'){
   say('Output-only recording needs a desktop browser with tab cropping, such as a recent Chrome or Edge.');return;
  }
  if(window.ripperPopout?.active()){
   say('Select Return to Ripper in the pop-out before recording so picture and sound are in the same tab.');return;
  }
  if(!activeMonitor())switchView(app.classList.contains('ripper-quick')?'perform':'sequence',true);
  const target=activeMonitor();
  if(!outputVisible(target)){say('Show the Output panel in Layout before recording.');return;}
  if(!videoDecks.some(Boolean)){say('Load a video into the Output before recording.');return;}
  const t={phase:'permission',output:target,stream:null,bridge:null,encoders:[],inputGreen:0,videoPainted:false,playableFrames:0,lastSeek:Array(4).fill(-Infinity),pattern:state.pattern,
   start:state.rangeStart,count:state.range,bpm:getMasterBpm()};
  t.duration=15000/t.bpm*t.count;
  task=t;frameForExport(t);buttons();say('Choose this Ripper tab and turn on tab audio. The picker previews the tab; the saved video includes only Output.');
  wakeSynth();
  try{
   t.stream=await navigator.mediaDevices.getDisplayMedia({preferCurrentTab:true,selfBrowserSurface:'include',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude',systemAudio:'exclude',audio:{suppressLocalAudioPlayback:false,channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:{displaySurface:'browser',frameRate:{ideal:30,max:30}}});
   if(task!==t){stopTracks(t.stream);return;}
   const video=t.stream.getVideoTracks()[0];
   if(!video||video.getSettings().displaySurface!=='browser'){
    cancel('Select the Ripper tab, not a window or screen. No footage was saved.');return;
   }
   const audioTrack=t.stream.getAudioTracks()[0];
   if(!audioTrack){cancel('Tab audio was not shared. Try Record loop again with Share tab audio enabled.');return;}
   // Tab audio is the mix, not microphone speech; avoid acoustic processing.
   try{await audioTrack.applyConstraints({channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false});}catch{}
   if(task!==t){stopTracks(t.stream);return;}
   t.captureChannels=audioTrack.getSettings().channelCount||0;
   try{t.isolated=await isolateOutput(video,target);}
   catch{cancel('Could not verify an output-only video. Nothing was saved. Select this Ripper tab in up-to-date Chrome or Edge.');return;}
   if(task!==t){stopTracks(t.stream);return;}
   if(!rangeMatches(t)){cancel('The play range or layout changed. Start Record loop again.');return;}
   try{t.bridge=await stableStream(t,video);}
   catch{cancel('Could not prepare a stable recording frame. No file was saved.');return;}
   if(task!==t){closeCapture(t);return;}
   const primary=createEncoder(t,mp4)||createEncoder(t,webm);
   if(!primary){cancel('This browser does not support a suitable video encoder.');return;}
   t.encoders=[primary];
   if(/^video\/mp4/i.test(primary.mime)){
    const backup=createEncoder(t,webm);
    if(backup)t.encoders.push(backup);
   }
   install(t);
   t.stream.getTracks().forEach(track=>track.addEventListener('ended',()=>{if(task===t&&t.phase!=='saving')cancel('Tab sharing ended before the loop finished. No file was saved.');},{once:true}));
   t.phase='armed';buttons();say('Waiting for the start of steps '+(t.start+1)+'–'+(t.start+t.count)+'…');
   t.arm=setTimeout(()=>{if(task===t&&t.phase==='armed')cancel('No playable Output arrived. Start the mix, let the videos load, and try again.');},Math.max(6500,t.duration*2+2200));
   if(!state.playing){state.playhead=t.start;togglePlay();}
  }catch(e){if(task===t)cancel(e.name==='NotAllowedError'?'Tab capture cancelled. Nothing was recorded.':'Could not start tab capture. Try selecting the current Ripper tab with tab audio.');}
 }
 controls.forEach(b=>b.onclick=askForCapture);buttons();
 window.ripperRecorder={tick,transport,isBusy:()=>!!task,markSeek(index){if(task)task.lastSeek[index]=performance.now();}};
 window.addEventListener('pagehide',()=>{cancel();if(lastURL)URL.revokeObjectURL(lastURL);});
})();
