(() => {
'use strict';
const q=id=>document.getElementById(id), app=q('app'), shell=app?.querySelector('.shell');
if(!shell||q('rqMode'))return;
const key='ripper.quick.mode.v1';
let mode='quick',studioView=state.view==='perform'?'sequence':state.view, busy=false;
try{if(localStorage.getItem(key)==='studio')mode='studio'}catch{}
if(new URLSearchParams(location.search).get('song')==='signal-relay'&&!/^#(?:ripper|s)=/.test(location.hash))mode='studio';
const switcher=document.createElement('div');switcher.id='rqMode';switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Ripper mode');
switcher.innerHTML='<button id="rqQuick" type="button">Quick</button><button id="rqStudio" type="button">Studio</button>';
app.querySelector('.header').append(switcher);
const panel=document.createElement('section');panel.id='ripperQuick';panel.setAttribute('aria-label','Quick music maker');
panel.innerHTML=`
 <div class="rq-hero">
  <div class="rq-intro"><span class="rq-kicker">QUICK MODE</span><h1>Make a remix.</h1><p>Shuffle four tracks and hear the starter cut: 1, 2, 1, 2, 3, 4. Set a new tempo or pick your own tracks.</p></div>
  <div class="rq-start">
   <button id="rqShufflePlay" class="primary" type="button">▶ &nbsp; Shuffle &amp; Play</button>
   <div class="rq-secondary">
    <button id="rqGenres" type="button">Pick Genres</button>
    <button id="rqFiles" type="button">Load My Files</button>
   </div>
   <p id="rqMessage" role="status" aria-live="polite"></p>
  </div>
 </div>
 <div class="rq-controls" aria-label="Playback controls">
  <button id="rqPlay" class="primary" type="button">▶ Play</button>
  <button id="rqStop" type="button">■ Stop</button>
  <label for="rqBpm">BPM</label><input id="rqBpm" aria-label="Quick BPM" inputmode="numeric" min="30" max="300" step="1" type="number" value="110">
  <button id="rqShuffleTracks" type="button">Shuffle Tracks</button>
  <button id="rqShuffleCues" type="button">Shuffle Cues</button>
 </div>
 <div id="rqTracks" class="rq-tracks" aria-label="Your four tracks"></div>
`;
shell.before(panel);
const cardList=q('rqTracks'), msg=q('rqMessage');
function feedback(t=''){msg.textContent=t}
function quickFiles(i){
 chooseMedia('video',i);
 q('dialogTitle').textContent='Load a video file';
 const b=q('dialogBody'); const help=b.querySelector('p');if(help)help.textContent='Choose a video from your device. It stays in this tab.';
 const url=q('mediaURL'); if(url){const or=url.nextElementSibling;if(or?.tagName==='P')or.hidden=true;url.hidden=true;b.querySelector('label[for=mediaURL]')?.setAttribute('hidden','');}
}
function drawCards(){
 if(mode!=='quick')return;
 [...cardList.children].forEach((card,i)=>{
  const deck=videoDecks[i],label=card.querySelector('.rq-title'),kind=card.querySelector('.rq-origin'),play=card.querySelector('[data-track-play]');
  label.textContent=deck?sources[i].name:'No track yet';label.title=label.textContent;
  kind.textContent=!deck?'Empty':deck.kind==='youtube'?'YouTube':deck.kind==='bundled'?'Built-in':'Your file';
  play.disabled=!deck;
  card.classList.toggle('rq-selected',state.source===i&&!!deck);
 });
}
for(let i=0;i<4;i++){
 const c=document.createElement('article');c.className='rq-track';c.innerHTML='<div class="rq-meta"><span>TRACK '+(i+1)+'</span><span class="rq-origin"></span></div><strong class="rq-title">No track yet</strong><div class="rq-card-actions"><button data-track-play type="button" aria-label="Play track '+(i+1)+'">▶ Preview</button><button data-track-file type="button" aria-label="Load a file for track '+(i+1)+'">＋ File</button></div>';
 c.querySelector('[data-track-play]').onclick=()=>{selectSource(i);const lane=state.assign.indexOf(i);if(lane<0)return feedback('Press play directly on this video below.');triggerLane(lane,'1',true);feedback(videoDecks[i]?.kind==='youtube'?'If playback doesn’t start, press play on the video below.':'')};
 c.querySelector('[data-track-file]').onclick=()=>quickFiles(i);cardList.append(c);
}
function setMode(next,save=true){
 if(next==='quick'&&mode!=='quick')studioView=state.view;
 mode=next;
 app.classList.toggle('ripper-quick',next==='quick');
 q('rqQuick').setAttribute('aria-pressed',String(mode==='quick'));
 q('rqStudio').setAttribute('aria-pressed',String(mode==='studio'));
 panel.hidden=mode!=='quick';
 if(mode==='quick'&&state.view!=='perform'){if(!save)studioView=state.view;switchView('perform',true)}
 if(mode==='studio'&&save&&state.view!==studioView)switchView(studioView,true);
 if(save)try{localStorage.setItem(key,mode)}catch{}
 refresh();
}
function refresh(){
 if(mode!=='quick')return;
 drawCards();
 q('rqPlay').textContent=state.playing?'❚❚ Pause':'▶ Play';
 if(document.activeElement!==q('rqBpm'))q('rqBpm').value=getMasterBpm();
}
async function shuffle(play){
 if(busy)return;
 if(typeof window.ripperCatalog?.shuffleAndLoad!=='function')return feedback('Track presets couldn’t open. Try Pick Genres or load a video file.');
 busy=true;q('rqShufflePlay').disabled=q('rqShuffleTracks').disabled=true;
 feedback('Finding four tracks…');
 try{
  const task=window.ripperCatalog.shuffleAndLoad({start:play});refresh();const loaded=await task;
  if(loaded!==false)feedback(play?'If YouTube doesn’t start, Ripper can use built-in clips.':'');
  else feedback('');
 }catch(e){feedback(e?.message||'Could not load tracks. Please try again.')}
 finally{busy=false;q('rqShufflePlay').disabled=q('rqShuffleTracks').disabled=false;refresh()}
}
q('rqQuick').onclick=()=>setMode('quick');
q('rqStudio').onclick=()=>setMode('studio');
q('rqShufflePlay').onclick=()=>shuffle(true);
q('rqShuffleTracks').onclick=()=>shuffle(false);
q('rqGenres').onclick=()=>{if(window.ripperCatalog?.open)window.ripperCatalog.open();else q('rCatalogOpen')?.click()};
q('rqFiles').onclick=()=>quickFiles(Math.max(0,videoDecks.findIndex(v=>!v)));
q('rqPlay').onclick=()=>{togglePlay();refresh()};
q('rqStop').onclick=()=>{stop();feedback('');refresh()};
q('rqBpm').onchange=e=>{e.target.value=setMasterBpm(e.target.value)};
q('rqShuffleCues').onclick=()=>{if(!videoDecks.some(d=>d))return feedback('Load a track first, then shuffle where playback starts.');randomAll();feedback('New playback points set.');refresh()};
const obs=new MutationObserver(refresh);
for(const id of ['decks','play','syncDisplay'])if(q(id))obs.observe(q(id),{childList:true,subtree:true,characterData:true});
setMode(mode,false);
})();
