(() => {
 'use strict';
 const app=$('app'),quick=$('ripperQuick')?.querySelector('.rq-controls'),studio=$('recOut');
 if(!app||!studio||!quick)return;
 const q=document.createElement('button');q.id='rqRecordLoop';q.type='button';quick.append(q);
 const song=$('recSong'),arrangeSong=$('exportBarChain');
 const qSong=document.createElement('button');qSong.id='rqExportSong';qSong.type='button';quick.append(qSong);
 const controls=[q,studio,qSong,song,arrangeSong].filter(Boolean);
 const songControls=new Set([qSong,song,arrangeSong]);
 const notice=document.createElement('div');notice.id='rrecNotice';notice.hidden=true;
 notice.innerHTML='<span role="status" aria-live="polite"></span> <a id="rrecDownload" hidden download>Save again</a>';
 app.querySelector('.header').after(notice);
 let msg=notice.querySelector('span'),download=notice.querySelector('a');
 let task=null,lastURL=null;
 const mp4=['video/mp4;codecs=avc1.4d4028,mp4a.40.2','video/mp4;codecs=avc1.42e028,mp4a.40.2','video/mp4'];
 const webm=['video/webm;codecs=vp8,opus','video/webm'];
 const formats={original:[1280,720],portrait:[1080,1920],square:[1080,1080],landscape:[1920,1080]};
 const layouts=['social','signal','clean','blur'];
 let prefs={format:'original',layout:'social',color:'#101418',light:false};
 try{const p=JSON.parse(localStorage.getItem('ripper.clip.format.v1')||'null');if(p){if(Object.hasOwn(formats,p.format))prefs.format=p.format;if(layouts.includes(p.layout))prefs.layout=p.layout;if(/^#[0-9a-f]{6}$/i.test(p.color))prefs.color=p.color;if(typeof p.light==='boolean')prefs.light=p.light;}}catch{}
 function fit(w,h,sw=16,sh=9){const k=Math.min(w/sw,h/sh),vw=Math.round(sw*k),vh=Math.round(sh*k);return {x:Math.floor((w-vw)/2),y:Math.floor((h-vh)/2),w:vw,h:vh};}
 const exportAccent=()=>app.classList.contains('studio-redesign')?'#bf2727':'#c9ff54';
 function filler(g,w,h,box,t,photo,bins){
  // Fill the canvas once. Keep the actual captured image and its own overlays intact.
  g.fillStyle=t.layout==='clean'?t.color:'#101418';g.fillRect(0,0,w,h);
  if(box.y<Math.round(h*.025))return;
  if(t.layout==='blur'&&photo){
   // Blur a small backdrop once per incoming frame, not a 1080p filter pass.
   const sw=photo.videoWidth||photo.width,sh=photo.videoHeight||photo.height;
   if(sw>0&&sh>0){const blur=t.blurCanvas||(t.blurCanvas=document.createElement('canvas'));const bw=Math.max(1,Math.round(w/4)),bh=Math.max(1,Math.round(h/4));if(blur.width!==bw)blur.width=bw;if(blur.height!==bh)blur.height=bh;
    const bg=blur.getContext('2d',{alpha:false}),k=Math.max(bw/sw,bh/sh);
    bg.fillStyle='#101418';bg.fillRect(0,0,bw,bh);bg.save();bg.filter='blur(9px) brightness(0.55)';bg.drawImage(photo,(bw-sw*k)/2-10,(bh-sh*k)/2-10,sw*k+20,sh*k+20);bg.restore();g.drawImage(blur,0,0,w,h);return;}
  }
  if(t.layout==='clean')return;
  const pad=w*.065,accent=exportAccent();g.fillStyle=accent;g.fillRect(pad,box.y*.23,w-pad*2,Math.max(3,Math.round(w*.004)));
  g.textBaseline='middle';g.fillStyle='#f8fbf6';g.font=`900 ${Math.round(w*.084)}px Arial,sans-serif`;g.fillText('THE RIPPER',pad,box.y*.43,w-pad*2);
  g.fillStyle='#d3d9d8';g.font=`700 ${Math.round(w*.027)}px Arial,sans-serif`;g.fillText('BOMB20 ELECTRONICS',pad,box.y*.63,w-pad*2);
  const bottom=box.y+box.h,space=h-bottom;
  if(t.layout==='social'){
   const yy=bottom+space*.25,hh=Math.max(24,w*.054);g.fillStyle=accent;g.fillRect(0,yy,w,hh);g.fillStyle='#fff';g.font=`800 ${Math.round(w*.027)}px Arial,sans-serif`;
   g.fillText('REGISTER AT BOMB20.NET FOR UPDATES',pad,yy+hh/2,w-pad*2);
  }else if(t.layout==='signal'){
   const count=32,ww=(w-pad*2)/count,barH=space*.29,base=bottom+space*.62;
   g.fillStyle='#25302a';g.fillRect(pad,base-barH,w-pad*2,barH);
   for(let i=0;i<count;i++){const value=bins?bins[Math.min(bins.length-1,Math.floor(Math.pow(i/(count-1),2)*(bins.length-1)))]/255:0;g.fillStyle=accent;g.fillRect(pad+i*ww,base-Math.max(2,value*barH),Math.max(1,ww-3),Math.max(2,value*barH));}
  }
  g.fillStyle='#f8fbf6';g.font=`800 ${Math.round(w*.038)}px Arial,sans-serif`;g.fillText('One tool to end them all.',pad,bottom+space*.78,w-pad*2);
  g.fillStyle='#c2c8c6';g.font=`500 ${Math.round(w*.024)}px Arial,sans-serif`;g.fillText('BOMB20.NET',pad,bottom+space*.9,w-pad*2);
 }
 function configure(mode='clip'){
  if(task){if(task.phase!=='permission'&&task.phase!=='saving')cancel('Recording cancelled.');return;}
  dialog('Export clip or song','<div id="rrecConfig" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start"><div style="display:grid;gap:12px"><label>Export<select id="rrecScope"><option value="clip">Clip · selected range</option><option value="song">Song · whole arrangement</option></select></label><p class="muted" id="rrecScopeHint" role="status"></p><label>Output format<select id="rrecFormat"><option value="original">Original · 1280 × 720</option><option value="portrait">9:16 · 1080 × 1920</option><option value="square">1:1 · 1080 × 1080</option><option value="landscape">16:9 · 1920 × 1080</option></select></label><label>Filler<select id="rrecLayout"><option value="social">Social · current broadcast branding</option><option value="signal">Signal · live audio bars</option><option value="clean">Clean · solid color</option><option value="blur">Blur · video backdrop</option></select></label><label id="rrecColorLabel">Background <input type="color" id="rrecColor"></label><p class="muted" id="rrecFormatHint"></p><label><input id="rrecLight" type="checkbox"> Low-load recording · 15 fps WebM</label><button class="primary" id="rrecStart">Export clip</button><button id="rrecCancel">Cancel</button></div><div style="text-align:center;min-width:0"><canvas id="rrecPreview" style="display:block;max-width:100%;max-height:46vh;width:auto;height:auto;margin:auto;border:1px solid #525b5b"></canvas><small class="muted">Layout preview · live picture appears when recording</small></div></div>');
  const format=$('rrecFormat'),layout=$('rrecLayout'),color=$('rrecColor'),preview=$('rrecPreview'),scope=$('rrecScope');format.value=prefs.format;layout.value=prefs.layout;color.value=prefs.color;scope.value=mode==='song'?'song':'clip';$('rrecLight').checked=prefs.light;
  const describe=()=>{const t=capturePlaybackTarget(scope.value),steps=t?.count||0,duration=steps*15000/getMasterBpm()/1000,mm=Math.floor(duration/60),ss=(duration%60).toFixed(1),time=(mm?mm+'m ':'')+ss+'s';
   $('rrecScopeHint').textContent=!t?'No playable '+scope.value+' range.':scope.value==='song'?steps+' steps · '+time+'. Plays the whole arrangement once; saved loop and repeat settings stay intact.':(t.kind==='linearClip'?'Selected clip · ':t.kind==='linearRange'?'Arrangement range · ':'Sequence range · ')+'Steps '+(t.start+1)+'–'+(t.start+t.count)+' · '+time+'. Records one pass.';
   const issue=t?capturePreflight(t):'';if(issue)$('rrecScopeHint').textContent+=' · '+issue;$('rrecStart').disabled=!t||!!issue;$('rrecStart').textContent=scope.value==='song'?'Export song':'Export clip';};
  scope.onchange=describe;describe();
  const sample=document.createElement('canvas');sample.width=320;sample.height=180;const sg=sample.getContext('2d');sg.fillStyle='#344554';sg.fillRect(0,0,320,180);sg.strokeStyle='#acc0ca';sg.lineWidth=2;sg.strokeRect(4,4,312,172);sg.fillStyle='#667b85';sg.fillRect(20,25,100,130);sg.fillStyle='#afb7aa';sg.beginPath();sg.arc(210,90,54,0,Math.PI*2);sg.fill();
  const draw=()=>{const [w,h]=formats[format.value],box=fit(w,h);preview.width=w;preview.height=h;const g=preview.getContext('2d');filler(g,w,h,box,{layout:layout.value,color:color.value},sample);g.drawImage(sample,box.x,box.y,box.w,box.h);g.fillStyle='#fff';g.font=`700 ${Math.round(w*.038)}px Arial`;g.textAlign='center';g.fillText('YOUR VIDEO',w/2,h/2);layout.disabled=box.y===0;$('rrecColorLabel').hidden=layout.value!=='clean'||layout.disabled;$('rrecFormatHint').textContent=box.y===0?'Standard widescreen output.':'Original proportions preserved. Filler occupies the space above and below.';};
  format.onchange=layout.onchange=color.oninput=draw;draw();
  $('rrecCancel').onclick=close;$('rrecStart').onclick=()=>{prefs={format:format.value,layout:layout.value,color:color.value,light:$('rrecLight').checked};try{localStorage.setItem('ripper.clip.format.v1',JSON.stringify(prefs));}catch{}const selected=scope.value;close();void askForCapture(selected);};
 }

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
  const surround=document.createElement('canvas');surround.width=t.outW;surround.height=t.outH;surround.style.cssText='position:absolute;pointer-events:none;';shade.append(surround);t.surround=surround;
  const bar=document.createElement('div');bar.id='rrecFrameBar';
  const label=document.createElement('span');label.setAttribute('role','status');
  const button=document.createElement('button');button.type='button';button.textContent='Cancel';
  button.onclick=()=>cancel('Loop recording cancelled.');
  bar.append(label,button);host.append(shade,bar);t.frameLabel=label;t.frameCancel=button;
  const keys=['--rrec-left','--rrec-top','--rrec-w','--rrec-h'];
  const layout=()=>{
   const portrait=t.outH>=t.outW, split=portrait&&innerWidth>=1000;
   const availableH=innerHeight-62, preview=split?fit(Math.floor(innerWidth*.29)-16,availableH,t.outW,t.outH):fit(innerWidth-16,availableH,t.outW,t.outH);
   const availableW=split?innerWidth-preview.w-42:preview.w;
   const unit=Math.max(1,Math.floor(Math.min(availableW/16,(split?availableH:preview.h)/9)));
   const w=unit*16,h=unit*9,left=split?Math.round((availableW-w)/2)+8:Math.round((innerWidth-w)/2),top=Math.round((innerHeight-48-h)/2);
   const box=[left,top,w,h];keys.forEach((key,i)=>t.output.style.setProperty(key,box[i]+'px'));
   Object.assign(surround.style,{left:(split?innerWidth-preview.w-12:Math.round((innerWidth-preview.w)/2))+'px',top:Math.round((innerHeight-48-preview.h)/2)+'px',width:preview.w+'px',height:preview.h+'px'});
   surround.width=preview.w;surround.height=preview.h;filler(surround.getContext('2d'),preview.w,preview.h,fit(preview.w,preview.h),t);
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
  return width>0&&height>0&&Math.abs(width-height*16/9)<=Math.max(3,width*.006);
 }
 const inspect=document.createElement('canvas');inspect.width=48;inspect.height=27;
 const inspectCtx=inspect.getContext('2d',{willReadFrequently:true});
 function greenBand(image,rect){
  if(rect)inspectCtx.drawImage(image,rect.x,rect.y,rect.w,rect.h,0,0,48,27);else inspectCtx.drawImage(image,0,0,48,27);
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
   b.textContent=phase==='permission'?'Choose Ripper tab…':phase==='preparing'?'Cancel capture preparation':phase==='armed'?'Cancel armed recording':phase==='recording'?'Cancel recording':phase==='saving'?'Saving '+(task?.mode==='song'?'song':'clip')+'…':songControls.has(b)?'● Export song':'● Export clip';
   b.disabled=phase==='permission'||phase==='saving';
   b.classList.toggle('rec-active',phase==='recording');
   b.title=songControls.has(b)?'Record the full arrangement once, including repeats':'Record the selected sequence, clip or arrangement range once';
  }
 }
 function clearTimers(t){clearTimeout(t.arm);clearTimeout(t.end);clearTimeout(t.finalize);}
 function stopTracks(stream){for(const track of stream?.getTracks?.()||[])track.stop();}
 function closeCapture(t){t.bridge?.close();stopTracks(t.stream);t.restoreFrame?.();if(t.restoreView){const view=t.restoreView;t.restoreView=null;switchView(view,true);}if(typeof renderAll==='function')renderAll();}
 function stopEncoders(t){for(const x of t.encoders||[])if(x.rec.state==='recording'){try{x.rec.stop();}catch{}}}
 function cancel(text){
  const t=task;
  if(t){
   task=null;t.discard=true;t.controller?.abort();clearTimers(t);
   stopEncoders(t);closeCapture(t);if(t.ownsTransport&&state.playing&&((t.entries&&barRun?.entries===t.entries)||(!t.entries&&!barRun)))stop();
  }
  buttons();if(text)say(text);
 }
 function normalFinish(t){
  if(task!==t||t.phase!=='recording')return;
  if(t.startedAt)t.recordedDuration=performance.now()-t.startedAt;
  t.fallbackHits=Math.max(0,(timedWav.diagnostics?.().fallback??0)-(t.fallbackStart??0));
  clearTimers(t);t.phase='saving';buttons();say('Saving this '+(t.mode==='song'?'song':'clip')+'…');
  stopEncoders(t);
  t.finalize=setTimeout(()=>{if(task===t)cancel('Your browser did not finish saving the recording. Try again.');},10000);
 }
 function nameFor(t,ext){
  const stem=t.pattern.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'remix';
  return 'ripper-'+stem+(t.mode==='song'?'-song':'-steps-'+(t.start+1)+'-'+(t.start+t.count))+(t.format==='original'?'':'-'+t.format)+'.'+ext;
 }
 function createEncoder(t,mimes){
  for(const mime of mimes){
   if(!MediaRecorder.isTypeSupported(mime))continue;
   try{return {rec:new MediaRecorder(t.bridge.stream,{mimeType:mime,videoBitsPerSecond:t.light?2800000:5800000,audioBitsPerSecond:160000}),mime,parts:[],done:false};}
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
  const {outW,outH}=t;const canvas=document.createElement('canvas');canvas.width=outW;canvas.height=outH;
  const g=canvas.getContext('2d',{alpha:false});
  let ac,analyser,bins;try{if(t.layout==='signal'&&t.stream.getAudioTracks().length){ac=new AudioContext();analyser=ac.createAnalyser();analyser.fftSize=1024;bins=new Uint8Array(analyser.frequencyBinCount);ac.createMediaStreamSource(new MediaStream(t.stream.getAudioTracks())).connect(analyser);void ac.resume().catch(()=>{});}}catch{}
  const rect=fit(outW,outH),interval=1000/(t.light?15:30);
  let stable,frame=null,closed=false,nextDue=0,lastPreviewAt=-Infinity,track=null;
  const close=()=>{if(closed)return;closed=true;if(frame!=null)cancelAnimationFrame(frame);stopTracks(stable);release(reader);if(ac&&ac.state!=='closed')void ac.close().catch(()=>{});};
  try{
   await Promise.race([reader.play(),new Promise((_,reject)=>setTimeout(()=>reject(Error('No output frame arrived.')),2400))]);
   const draw=now=>{
    if(!reader.videoWidth||!reader.videoHeight||reader.readyState<2)return false;
    if(state.blackout){g.fillStyle='#000';g.fillRect(0,0,outW,outH);}
    else{
     if(analyser&&bins)analyser.getByteFrequencyData(bins);
     filler(g,outW,outH,rect,t,reader,bins);
     // The isolated tab frame is already the final displayed Output, including text/VFX, branding and both tickers.
     const r=fit(rect.w,rect.h,reader.videoWidth,reader.videoHeight);
     g.drawImage(reader,rect.x+r.x,rect.y+r.y,r.w,r.h);
    }
    t.videoPainted=true;
    if(t.phase==='recording')t.playableFrames++;
    if(t.surround&&rect.y>0&&now-lastPreviewAt>200){lastPreviewAt=now;const sg=t.surround.getContext('2d');sg.drawImage(canvas,0,0,t.surround.width,t.surround.height);}
    // Keep green-frame validation, but inspect the single composed frame at low cadence.
    if(t.phase==='recording'&&(!t.sampledAt||now-t.sampledAt>350)){t.sampledAt=now;t.inputGreen=Math.max(t.inputGreen,greenBand(canvas,rect));}
    return true;
   };
   draw(performance.now());
   // Explicit frame requests align drawing and encoding instead of racing setInterval against captureStream's own FPS clock.
   stable=canvas.captureStream(0);track=stable.getVideoTracks()[0];
   if(typeof track?.requestFrame!=='function'){stopTracks(stable);stable=canvas.captureStream(t.light?15:30);track=stable.getVideoTracks()[0];}
   else track.requestFrame();
   const pulse=now=>{if(closed)return;if(now+1>=nextDue){if(!nextDue||now-nextDue>interval*2)nextDue=now;nextDue+=interval;if(draw(now)&&typeof track?.requestFrame==='function')track.requestFrame();}frame=requestAnimationFrame(pulse);};
   nextDue=performance.now()+interval;frame=requestAnimationFrame(pulse);
   return {stream:new MediaStream([...stable.getVideoTracks(),...t.stream.getAudioTracks()]),close};
  }catch(e){close();throw e;}
 }
 function blobFor(x){
  const mime=x?.parts[0]?.type||x?.rec.mimeType||x?.mime;
  const b=!x?.failed&&x?.parts.length?new Blob(x.parts,{type:mime}):null;return b?.size>1024?b:null;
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
   const ready=waitMedia(el,'loadeddata',4500);el.src=url;await ready;
   if(el.videoWidth!==t.outW||el.videoHeight!==t.outH)return false;
   const duration=Number.isFinite(el.duration)?el.duration:(t.recordedDuration||t.duration)/1000;
   const expected=(t.recordedDuration||t.duration)/1000;
   if(duration<Math.max(.09,expected*.75)||duration>expected*1.35+.15)return false;
   for(const at of [.17,.52,.79]){
    const seeking=waitMedia(el,'seeked',2500);el.currentTime=duration*at;await seeking;
    if(greenBand(el,fit(t.outW,t.outH))>.27&&t.inputGreen<.09)return false;
   }
   return !el.error;
  }catch{return false;}
  finally{release(el);URL.revokeObjectURL(url);}
 }
 async function webmLooksUsable(blob,t){
  const el=document.createElement('video'),url=URL.createObjectURL(blob);el.muted=true;el.playsInline=true;el.preload='auto';
  try{const ready=waitMedia(el,'loadeddata',3000);el.src=url;await ready;return el.videoWidth===t.outW&&el.videoHeight===t.outH&&!el.error;}catch{return false;}finally{release(el);URL.revokeObjectURL(url);}
 }
 async function finishFile(t){
  if(task!==t||t.discard||t.verifying)return;
  t.verifying=true;clearTimers(t);closeCapture(t);
  if(!t.playableFrames&&!t.beganOnPicture&&!state.blackout){
   task=null;buttons();say('There was no playable video during that take. Play the sources once and try again.');return;
  }
  let file=blobFor(t.encoders[0]),fallback=false;
  if(file?.type.startsWith('video/mp4')){
   say('Checking the MP4 before saving…');
   if(!await mp4LooksUsable(file,t)){file=blobFor(t.encoders[1]);fallback=true;}
  }
  if(file?.type.startsWith('video/webm')&&!await webmLooksUsable(file,t))file=null;
  if(task!==t||t.discard)return;
  task=null;buttons();
  if(!file?.size){say(fallback?'The MP4 did not pass the video check. Retry with Low-load WebM enabled.':'No video data was captured. Keep Output visible and try again.');return;}
  const ext=/^video\/mp4\b/i.test(file.type)?'mp4':/^video\/webm\b/i.test(file.type)?'webm':null;
  if(!ext){say('The browser returned an unsupported recording format.');return;}
  if(lastURL)URL.revokeObjectURL(lastURL);
  lastURL=URL.createObjectURL(file);
  download.href=lastURL;download.download=nameFor(t,ext);download.hidden=false;
  download.textContent='Save '+ext.toUpperCase()+' again';
  const take=t.mode==='song'?'Full song':'Clip';
  const note=t.light&&ext==='webm'?take+' ready as low-load WebM.':ext==='mp4'?take+' ready as MP4.':fallback?'The MP4 did not pass the video check. Saved a WebM backup instead.':take+' ready as WebM. MP4 recording is unavailable in this browser.';
  say(note+' Realtime tab capture; leading preroll about '+Math.round(t.preRollMs||0)+' ms. Maximum transport callback lag '+Math.round(t.maxLateMs||0)+' ms.'+(t.lateTicks?' '+t.lateTicks+' callbacks exceeded 6 ms.':'')+(t.fallbackHits?' '+t.fallbackHits+' decoded hit(s) used immediate fallback.':'')+(t.audioPrep?.native?' '+t.audioPrep.native+' sound(s) used native browser playback.':'')+(t.audioPrep?.stretched?' '+t.audioPrep.stretched+' stretched sound(s) use native pitch preservation.':'')+(t.nativeSources?' External or native media timing is best-effort.':'')+(t.masterFxUsed?' Repeat/reverse FX need recent history; the first cold hit may not repeat.':'')+(t.captureChannels===1?' The browser provided mono tab audio.':'')+' No sample-perfect A/V or hardware latency guarantee.');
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
  return captureTargetMatches(t.playbackTarget)&&(t.phase==='recording'||captureSourceRefsMatch(t.playbackTarget))&&getMasterBpm()===t.bpm&&activeMonitor()===t.output&&outputVisible(t.output)&&
   (t.isolated||(!document.querySelector('dialog[open],#rlPanel:not([hidden]),.slot-link-popover:popover-open')));
 }
 function outputVisible(element){
  return !!element&&element.ownerDocument===document&&element.isConnected&&getComputedStyle(element).visibility==='visible'&&element.getBoundingClientRect().height>35;
 }

 function captureOwns(t,run){
  return !!t&&(t.entries?!!run&&run.entries===t.entries&&!run.loop&&!run.audition&&run.total===t.count&&run.pendingSlot==null&&run.pendingInlineSlot==null:!run);
 }
 function allowsPlay(run){
  return !task||task.phase==='armed'&&captureOwns(task,run);
 }
 function canReserve(run,serial,epoch){
  const t=task;
  return !t||t.phase==='recording'&&t.transportEpoch===epoch&&captureOwns(t,run)&&Number.isSafeInteger(serial)&&serial>=0&&serial<t.count;
 }
 function beginTransport(run,epoch){
  const t=task;if(!t)return 0;
  if(t.phase!=='armed'||!captureOwns(t,run)||t.encoders.some(x=>x.done||x.failed||x.rec.state!=='recording')||
     (!run&&state.playhead!==t.start)||!rangeMatches(t))return -1;
  clearTimeout(t.arm);t.phase='recording';t.ownsTransport=true;t.transportEpoch=epoch;
  t.steps=0;t.lateTicks=0;t.maxLateMs=0;t.fallbackStart=timedWav.diagnostics?.().fallback??0;
  t.beganOnPicture=t.videoPainted;captureWatchdog(t);buttons();say('Recording one pass · '+t.count+' steps…');
  // Prearmed encoder and audio context have a shared transport epoch. Give
  // the existing PCM planner a first deadline inside its reservation horizon.
  return 90;
 }
 function captureWatchdog(t){
  clearTimeout(t.end);t.end=setTimeout(()=>{if(task===t&&t.phase==='recording')cancel('Capture stopped advancing. No partial take saved.');},15000);
 }
 function boundary(run,cursor,missed,now,epoch){
  const t=task;if(!t)return true;
  if(t.phase!=='recording')return false;
  const abort=text=>{cancel(text+' No partial take saved.');return false;};
  if(t.encoders.some(x=>x.done||x.failed||x.rec.state!=='recording'))return abort('A recording encoder stopped unexpectedly.');
  if(!captureOwns(t,run)||t.transportEpoch!==epoch||!rangeMatches(t))return abort('The playback target, tempo or output changed.');
  if(missed||cursor.serial!==t.steps)return abort('A playback step was missed. Retry in Low-load recording.');
  const late=Math.max(0,now-cursor.due),cap=Math.min(25,Math.max(8,(cursor.duration||15000/t.bpm)/2));
  if(!Number.isFinite(late)||late>cap)return abort('Playback command arrived too late ('+Math.round(late)+' ms). Retry in Low-load recording.');
  t.maxLateMs=Math.max(t.maxLateMs,late);if(late>6)t.lateTicks++;
  if(cursor.serial===t.count){
   if(groovePending.size||[...timedWav.meterVoices()].some(v=>v.when>synthContext?.currentTime+.003))return abort('A delayed cue extends past the export boundary. Expand the range or reduce lane offsets.');
   if(!captureSourceRefsMatch(t.playbackTarget))return abort('A source or Sequence pattern changed during capture.');
   t.musicDuration=cursor.due-t.firstDue;
   normalFinish(t);
   // No next-loop hit can be reserved (canReserve) or dispatched (false).
   // Enter saving before Stop so transport(false) does not discard the file.
   if(state.playing)stop();
   return false;
  }
  if(cursor.serial>t.count||!cursor.target||cursor.pos!==(run?cursor.serial:t.start+cursor.serial))return abort('The capture left its selected range.');
  if(!t.steps){
   t.firstDue=cursor.due;t.firstBoundaryAt=now;t.preRollMs=Math.max(0,now-t.startedAt);
  }
  t.steps++;
  captureWatchdog(t);
  if(t.steps===1||t.steps%4===0)say('Recording · '+t.steps+' / '+t.count+' steps…');
  return true;
 }
 // Legacy tick notifications remain read-only observers. boundary owns the
 // entire one-pass capture before any media/audio step is dispatched.
 function tick(){return true;}
 function songTick(){return true;}
 function clipCapturing(){return task?.mode==='clip'&&!task.entries&&task.phase==='recording';}
 function songArmed(entries){return !!task&&!!task.entries&&task.phase==='armed'&&task.entries===entries&&!state.playing;}
 function songStarting(){return false;} // already anchored by beginTransport()
 function songCapturing(run){return !!task?.entries&&task.phase==='recording'&&task.entries===run?.entries;}
 function clipLate(){if(clipCapturing())cancel('Clip timing slipped. No partial take saved.');}
 function songLate(){if(task?.entries&&task.phase==='recording')cancel('Song timing slipped. No partial take saved.');}
 function cancelPending(){if(['permission','preparing','armed','recording'].includes(task?.phase))cancel('Recording cancelled when playback stopped.');}
 function transport(on){if(!on)cancelPending();}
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

 function captureGrids(t){
  return t.entries?t.entries.map(e=>e.set.grid):[state.grid.map(row=>row.slice(t.start,t.start+t.count))];
 }
 function audibleCaptureSlots(grids){
  const out=new Set();
  for(const grid of grids)for(const [lane,row] of grid.entries()){
   if(laneSilent(lane))continue;
   for(const v of row){
    const note=dryStep(v);
    if(typeof note!=='string'||!(/^[A-X](?:10|[1-9])?$/.test(note)))continue;
    const slot=audioLetters.indexOf(note[0]);
    if(slot>=0&&!soundSuppressed(slot)&&!window.ripperBeatLab?.isGroupMuted?.('backing'))out.add(slot);
   }
  }
  return [...out];
 }
 function capturePreflight(target){
  if(window.ripperPopout?.active())return 'Return output to Ripper before recording.';
  // A shared URL carries assignments but not local bytes. Catch the
  // exact audible missing pads before requesting tab/screen permission.
  const missing=audibleCaptureSlots(captureGrids(target)).filter(slot=>{
   if(synthSourceOn(slot)||state.letterYoutube[slot]||stutterItem(slot)||timedMediaReadinessRef(slot))return false;
   return slot<factoryPadCount?needsAudioRelink(slot):missingLoops.has(slot-factoryPadCount);
  }).map(slot=>audioLetters[slot]);
  return missing.length?'Relink local '+(missing.length===1?'pad ':'pads ')+missing.join(', ')+' or open the saved .ripper project with media. The share link does not include those files.':'';
 }
 function captureNeedsMasterFx(t,grids){
  return grids.some(hasFxCues)||(t.entries?t.entries.some(e=>e.set.masterSteps?.some(Boolean)):state.masterSteps.slice(t.start,t.start+t.count).some(Boolean));
 }
 function boundedCaptureJob(t,job,ms,label){
  return new Promise((resolve,reject)=>{
   let finished=false,timer;
   const signal=t.controller.signal;
   function done(ok,value){
    if(finished)return;finished=true;clearTimeout(timer);signal.removeEventListener('abort',aborted);
    if(ok)resolve(value);else reject(value instanceof Error?value:Error(label));
   }
   function aborted(){done(false,Error('Capture cancelled.'));}
   if(signal.aborted){aborted();return;}
   signal.addEventListener('abort',aborted,{once:true});
   timer=setTimeout(()=>done(false,Error(label)),ms);
   Promise.resolve(job).then(value=>done(true,value),e=>done(false,e));
  });
 }
 async function prepareCaptureAudio(t){
  const grids=captureGrids(t),slots=audibleCaptureSlots(grids);
  const report=await prepareTimedMediaStart(grids,4500,t.controller.signal);
  if(report.cancelled||t.controller.signal.aborted)throw Error('Capture cancelled.');
  const issue=report.issues?.find(i=>['failed','pending','stale'].includes(i.status));
  if(report.failed||report.pending||report.stale)throw Error((issue?'Pad '+issue.slot+': ':'')+(issue?.reason||'A selected sound is not ready.'));
  t.audioPrep=report;
  const problems=[];let needsContext=false,nativeCount=0;
  for(const slot of slots){
   const label=audioLetters[slot];
   if(instrumentOn(slot)){
    needsContext=true;if(!window.Tone)problems.push('Pad '+label+' synth library is not ready.');continue;
   }
   if(hardDrumOn(slot)){needsContext=true;continue;}
   if(state.letterYoutube[slot]){nativeCount++;continue;}
   const item=stutterItem(slot);
   if(!item){
    if(slot<factoryPadCount&&!needsAudioRelink(slot)){needsContext=true;continue;}
    problems.push('Pad '+label+' is empty or needs its local file relinked.');continue;
   }
   if(item.cloudPending||item.el?.error){problems.push('Pad '+label+' media is unavailable.');continue;}
   if(!stutterBuffer(slot)&&!item.el&&item.labKit==null){problems.push('Pad '+label+' has no playable media.');continue;}
   if(!stutterBuffer(slot)||state.soundModes[slot]?.stretch)nativeCount++;
   needsContext=true;
  }
  t.nativeSources=nativeCount+(t.playbackTarget.sourceRefs?.video?.length||0);
  t.masterFxUsed=captureNeedsMasterFx(t,grids);
  if(t.masterFxUsed)needsContext=true;
  if(needsContext&&synthContext?.state!=='running') {
   if(synthContext?.resume)await boundedCaptureJob(t,synthContext.resume(),1800,'Audio engine could not resume.');
   if(synthContext?.state!=='running')throw Error('Audio engine is not ready. Retry capture.');
  }
  if(problems.length)throw Error(problems[0]);
  if(t.masterFxUsed){
   loadMasterBuffer();
   if(!masterBuffer)await boundedCaptureJob(t,masterBufferJob,2500,'Master FX did not initialize in time.');
   if(!masterBuffer)throw Error('Master FX are unavailable in this browser.');
  }
 }
 async function armCaptureEncoders(t){
  // Wait for the browser to acknowledge start, not merely rec.state.
  const encoder=t.encoders[0],rec=encoder.rec;
  let resolveStart,rejectStart;
  const started=new Promise((resolve,reject)=>{resolveStart=resolve;rejectStart=reject;});
  const ready=()=>resolveStart(performance.now()),failed=()=>rejectStart(Error('The browser recorder could not start.'));
  rec.addEventListener('start',ready,{once:true});rec.addEventListener('error',failed,{once:true});
  try{
   rec.start();
   t.startedAt=await boundedCaptureJob(t,started,3000,'The browser recorder did not acknowledge start.');
  }finally{rec.removeEventListener('start',ready);rec.removeEventListener('error',failed);}
 }
 async function askForCapture(mode='clip'){
  if(task){if(task.phase!=='permission'&&task.phase!=='saving')cancel('Recording cancelled.');return;}
  if(!navigator.mediaDevices?.getDisplayMedia||(!window.RestrictionTarget&&!window.CropTarget)||typeof MediaRecorder!=='function'){
   say('Output-only recording needs a desktop browser with tab cropping, such as a recent Chrome or Edge.');return;
  }
  if(window.ripperPopout?.active()){
   say('Select Return to Ripper in the pop-out before recording so picture and sound are in the same tab.');return;
  }
  if(transportPreparation)cancelPreparingTransport('');
  const playbackTarget=capturePlaybackTarget(mode);
  if(!playbackTarget){say('Select a playable '+mode+' range before exporting.');return;}
  const preflight=capturePreflight(playbackTarget);if(preflight){say(preflight);return;}
  const entries=playbackTarget.entries;
  if(!entries&&barRun){say('Stop arrangement playback before exporting the Sequence range.');return;}
  const previousView=state.view;
  if(state.playing)stop();
  if(!activeMonitor()||!outputVisible(activeMonitor()))switchView(app.classList.contains('ripper-quick')?'perform':'sequence',true);
  const target=activeMonitor();
  if(!outputVisible(target)){if(state.view!==previousView)switchView(previousView,true);say('Show the Output panel in Layout before recording.');return;}
  if(!videoDecks.some(Boolean)&&![...audioBank,...loopDecks].some(x=>x?.el?.tagName==='VIDEO')&&!(entries?entries.map(e=>e.set.grid):[state.grid]).some(grid=>grid.some(row=>row.some(v=>typeof visualCue==='function'&&visualCue(v))))){if(state.view!==previousView)switchView(previousView,true);say('Load a video into the Output before recording.');return;}
  const [outW,outH]=formats[prefs.format];
  const t={...prefs,outW,outH,phase:'permission',output:target,stream:null,bridge:null,encoders:[],inputGreen:0,videoPainted:false,playableFrames:0,lastSeek:Array(4).fill(-Infinity),pattern:state.pattern,
   mode,entries,playbackTarget,controller:new AbortController(),restoreView:state.view!==previousView?previousView:null,
   start:playbackTarget.start,count:playbackTarget.count,bpm:getMasterBpm()};
  t.duration=15000/t.bpm*t.count;
  task=t;frameForExport(t);buttons();say('Choose this Ripper tab and turn on tab audio. The picker previews the tab; the saved video includes only Output.');
  wakeSynth();
  try{
   t.stream=await navigator.mediaDevices.getDisplayMedia({preferCurrentTab:true,selfBrowserSurface:'include',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude',systemAudio:'exclude',audio:{suppressLocalAudioPlayback:false,channelCount:{ideal:2},echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:{displaySurface:'browser',frameRate:{ideal:t.light?15:30,max:t.light?15:30}}});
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
   // Use the SAME bounded readiness policy as an ordinary Play. A pending
   // cloud pad is not an empty slot and must not silently disappear in a take.
   t.phase='preparing';buttons();say('Preparing selected sounds for recording…');
   try{await prepareCaptureAudio(t);}catch(e){if(task===t)cancel(e.message+' No take saved.');return;}
   if(task!==t)return;
   if(!rangeMatches(t)||state.playing||transportPreparation){cancel('Playback target changed while preparing sounds. Start recording again.');return;}
   const primary=t.light?(createEncoder(t,webm)||createEncoder(t,mp4)):(createEncoder(t,mp4)||createEncoder(t,webm));
   if(!primary){cancel('This browser does not support a suitable video encoder.');return;}
   t.encoders=[primary];
   install(t);
   t.stream.getTracks().forEach(track=>track.addEventListener('ended',()=>{if(task===t&&t.phase!=='saving')cancel('Tab sharing ended before the loop finished. No file was saved.');},{once:true}));
   say('Arming the tab encoder before playback…');
   try{await armCaptureEncoders(t);}catch(e){if(task===t)cancel(e.message+' No take saved.');return;}
   if(task!==t)return;
   if(!rangeMatches(t)||state.playing||transportPreparation){cancel('Playback target changed before capture could begin. No take saved.');return;}
   t.phase='armed';buttons();
   t.arm=setTimeout(()=>{if(task===t&&t.phase==='armed')cancel('Capture transport did not start. No take saved.');},3000);
   if(entries){startBarPlayback(t.entries,false,null,true);if(!state.playing||barRun?.entries!==t.entries)cancel('Could not start the selected playback target. No file was saved.');else if(playbackTarget.kind.startsWith('linear'))barRun.linear=true;}
   else if(!state.playing){state.playhead=t.start;setStartupMuted(false);liveVfx.armed=true;applyLiveVfx();togglePlay(true);if(!state.playing||t.phase!=='recording')cancel('Could not start the selected playback range. No take saved.');}
  }catch(e){if(task===t)cancel(e.name==='NotAllowedError'?'Tab capture cancelled. Nothing was recorded.':'Could not start tab capture. Try selecting the current Ripper tab with tab audio.');}
 }
 controls.forEach(b=>b.onclick=()=>configure(songControls.has(b)?'song':'clip'));buttons();
 window.ripperRecorder={configure,allowsPlay,beginTransport,canReserve,boundary,tick,clipCapturing,clipLate,isCapturing:()=>task?.phase==='recording',songTick,songArmed,songStarting,songCapturing,songLate,transport,cancelPending,isBusy:()=>!!task,markSeek(index){if(task)task.lastSeek[index]=performance.now();}};
 window.addEventListener('pagehide',()=>{cancel();if(lastURL)URL.revokeObjectURL(lastURL);});
})();
