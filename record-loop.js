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
 const formats=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'];
 function say(text){msg.textContent=text;notice.hidden=!text&&!lastURL;}
 function buttons(){
  const phase=task?.phase;
  for(const b of controls){
   b.textContent=phase==='permission'?'Choose Ripper tab…':phase==='armed'?'Cancel armed recording':phase==='recording'?'Cancel recording':phase==='saving'?'Saving loop…':'● Record loop';
   b.disabled=phase==='permission'||phase==='saving';
   b.classList.toggle('rec-active',phase==='recording');
   b.title='Save one pass of the selected play range from this tab';
  }
 }
 function clearTimers(t){clearTimeout(t.arm);clearTimeout(t.end);clearTimeout(t.finalize);}
 function stopTracks(stream){for(const track of stream?.getTracks?.()||[])track.stop();}
 function cancel(text){
  const t=task;
  if(t){
   task=null;t.discard=true;clearTimers(t);
   if(t.recorder?.state==='recording'){try{t.recorder.stop();}catch{}}
   stopTracks(t.stream);
  }
  buttons();if(text)say(text);
 }
 function normalFinish(t){
  if(task!==t||t.phase!=='recording')return;
  clearTimers(t);t.phase='saving';buttons();say('Saving this loop…');
  try{t.recorder.stop();}catch{cancel('Recording could not be finalized. Try again.');return;}
  t.finalize=setTimeout(()=>{if(task===t)cancel('Your browser did not finish saving the recording. Try again.');},10000);
 }
 function nameFor(t,ext){
  const stem=t.pattern.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'remix';
  return 'ripper-'+stem+'-steps-'+(t.start+1)+'-'+(t.start+t.count)+'.'+ext;
 }
 function install(t){
  t.recorder.ondataavailable=e=>{if(!t.discard&&e.data?.size)t.chunks.push(e.data);};
  t.recorder.onerror=()=>{if(task===t)cancel('The video encoder stopped. Try recording a smaller Output.');};
  t.recorder.onstop=()=>{
   stopTracks(t.stream);clearTimers(t);
   if(task!==t||t.discard)return;
   task=null;buttons();
   const mime=t.chunks[0]?.type||t.recorder.mimeType||t.mime;
   if(!t.chunks.length){say('No video data was captured. Make sure the Output stays visible and try again.');return;}
   const ext=/^video\/mp4\b/i.test(mime)?'mp4':/^video\/webm\b/i.test(mime)?'webm':null;
   if(!ext){say('The browser returned an unsupported recording format.');return;}
   const blob=new Blob(t.chunks,{type:mime});
   if(lastURL)URL.revokeObjectURL(lastURL);
   lastURL=URL.createObjectURL(blob);
   download.href=lastURL;download.download=nameFor(t,ext);download.hidden=false;
   download.textContent='Save '+ext.toUpperCase()+' again';
   say(ext==='mp4'?'One loop ready as MP4.':'One loop ready as WebM. MP4 recording is unavailable in this browser.');
   download.click();
  };
 }
 function rangeMatches(t){
  return state.rangeStart===t.start&&state.range===t.count&&getMasterBpm()===t.bpm&&activeMonitor()===t.output&&outputVisible(t.output);
 }
 function outputVisible(element){
  return !!element&&element.ownerDocument===document&&element.isConnected&&getComputedStyle(element).visibility==='visible'&&element.getBoundingClientRect().height>35;
 }
 function tick(position,missed=0){
  const t=task;if(!t||!['armed','recording'].includes(t.phase))return;
  if(!rangeMatches(t)){cancel('Recording cancelled because the play range, BPM or output changed.');return;}
  if(t.phase==='armed'){
   if(position!==t.start)return;
   clearTimeout(t.arm);
   try{t.recorder.start();}catch{cancel('Your browser could not start this recording. Try a smaller Output.');return;}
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
 async function askForCapture(){
  if(task){if(task.phase!=='permission'&&task.phase!=='saving')cancel('Loop recording cancelled.');return;}
  if(!navigator.mediaDevices?.getDisplayMedia||!window.CropTarget||typeof MediaRecorder!=='function'){
   say('Output-only recording needs a desktop browser with tab cropping, such as a recent Chrome or Edge.');return;
  }
  if(window.ripperPopout?.active()){
   say('Select Return to Ripper in the pop-out before recording so picture and sound are in the same tab.');return;
  }
  if(!activeMonitor())switchView(app.classList.contains('ripper-quick')?'perform':'sequence',true);
  const target=activeMonitor();
  if(!outputVisible(target)){say('Show the Output panel in Layout before recording.');return;}
  if(!videoDecks.some(Boolean)){say('Load a video into the Output before recording.');return;}
  const t={phase:'permission',output:target,stream:null,recorder:null,chunks:[],pattern:state.pattern,
   start:state.rangeStart,count:state.range,bpm:getMasterBpm()};
  t.duration=15000/t.bpm*t.count;
  task=t;buttons();say('In the browser picker, select this Ripper tab and turn on tab audio. Only the Output will be recorded.');
  target.scrollIntoView({block:'nearest',inline:'nearest'});
  wakeSynth();
  try{
   t.stream=await navigator.mediaDevices.getDisplayMedia({preferCurrentTab:true,selfBrowserSurface:'include',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude',systemAudio:'exclude',audio:{suppressLocalAudioPlayback:false},video:{displaySurface:'browser',frameRate:{ideal:30,max:30}}});
   if(task!==t){stopTracks(t.stream);return;}
   const video=t.stream.getVideoTracks()[0];
   if(!video||typeof video.cropTo!=='function'||video.getSettings().displaySurface!=='browser'){
    cancel('Select the Ripper tab, not a window or screen. No footage was saved.');return;
   }
   if(!t.stream.getAudioTracks().length){cancel('Tab audio was not shared. Try Record loop again with Share tab audio enabled.');return;}
   try{await video.cropTo(await CropTarget.fromElement(target));}
   catch{cancel('Could not crop to Ripper’s Output. Select this Ripper tab in the picker. No footage was saved.');return;}
   if(task!==t){stopTracks(t.stream);return;}
   if(!rangeMatches(t)){cancel('The play range or layout changed. Start Record loop again.');return;}
   for(const mime of formats){
    if(!MediaRecorder.isTypeSupported(mime))continue;
    try{t.recorder=new MediaRecorder(t.stream,{mimeType:mime,videoBitsPerSecond:5500000,audioBitsPerSecond:160000});t.mime=mime;break;}catch{}
   }
   if(!t.recorder){cancel('This browser does not support a suitable video encoder.');return;}
   install(t);
   t.stream.getTracks().forEach(track=>track.addEventListener('ended',()=>{if(task===t&&t.phase!=='saving')cancel('Tab sharing ended before the loop finished. No file was saved.');},{once:true}));
   t.phase='armed';buttons();say('Waiting for the start of steps '+(t.start+1)+'–'+(t.start+t.count)+'…');
   t.arm=setTimeout(()=>{if(task===t&&t.phase==='armed')cancel('Start playback to record the selected range.');},Math.max(3000,t.duration+2200));
   if(!state.playing){state.playhead=t.start;togglePlay();}
  }catch(e){if(task===t)cancel(e.name==='NotAllowedError'?'Tab capture cancelled. Nothing was recorded.':'Could not start tab capture. Try selecting the current Ripper tab with tab audio.');}
 }
 controls.forEach(b=>b.onclick=askForCapture);buttons();
 window.ripperRecorder={tick,transport};
 window.addEventListener('pagehide',()=>{cancel();if(lastURL)URL.revokeObjectURL(lastURL);});
})();
