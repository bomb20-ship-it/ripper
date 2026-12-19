(() => {
 'use strict';
 const key='ripper.outputBrand.v1';
 let on=true;
 try{on=localStorage.getItem(key)!=='off';}catch{}
 const label='The Ripper / Bomb20 Electronics';
 const watch=new WeakMap();
 const canvases=new WeakMap();
 const monitors=()=>[document.getElementById('monitor'),document.getElementById('bigMonitor'),window.ripperPopout?.active()].filter(Boolean);

 function badge(m){
  if(canvases.has(m))return canvases.get(m);
  const c=m.ownerDocument.createElement('canvas');
  c.width=384;c.height=132;c.dataset.outputBrand='';
  c.setAttribute('role','img');c.setAttribute('aria-label',label);
  // Keep the badge inside the actual output, not on the editor chrome.
  c.style.cssText='position:absolute;right:2.5%;bottom:4%;width:clamp(84px,24%,132px);max-width:36%;height:auto;z-index:5;pointer-events:none;';
  const g=c.getContext('2d');g.scale(3,3);
  g.fillStyle='#111518';g.fillRect(0,0,128,44);
  g.fillStyle='#c9ff54';g.fillRect(0,0,2,44);
  g.fillStyle='#f8fbf6';g.font='800 16px Arial, sans-serif';g.fillText('The Ripper',10,19);
  g.fillStyle='#d3dbd8';g.font='600 10px Arial, sans-serif';g.fillText('Bomb20 Electronics',10,34);
  canvases.set(m,c);
  return c;
 }
 function sync(m){
  const c=badge(m),show=on&&!m.classList.contains('blackout');
  if(show&&c.parentNode!==m)m.append(c);
  if(!show&&c.parentNode===m)c.remove();
 }
 function install(m){
  if(!m)return;
  sync(m);
  if(watch.has(m))return;
  const Obs=m.ownerDocument.defaultView.MutationObserver;
  const obs=new Obs(()=>sync(m));
  obs.observe(m,{attributes:true,attributeFilter:['class']});
  watch.set(m,obs);
 }
 function update(){
  for(const m of monitors())install(m);
  for(const doc of new Set([document,...monitors().map(m=>m.ownerDocument)])){
   for(const b of doc.querySelectorAll('[data-brand-toggle]')){b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on);}
  }
 }
 function toggle(){
  if(window.ripperRecorder?.isBusy()){toast('Finish or cancel recording to change the video branding.');return;}
  on=!on;
  try{localStorage.setItem(key,on?'on':'off');}catch{}
  update();
 }
 function button(doc){
  const b=doc.createElement('button');b.type='button';b.className='small';
  b.dataset.brandToggle='';b.textContent='Branding';b.title='Show The Ripper / Bomb20 Electronics on the video';
  b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on);b.onclick=toggle;
  return b;
 }
 function mount(m){
  install(m);
  if(m?.ownerDocument!==document){
   const doc=m.ownerDocument, full=doc.getElementById('rpopFull');
   if(full&&!doc.querySelector('[data-brand-toggle]'))full.before(button(doc));
  }
 }
 const full=document.getElementById('monitorFull');
 if(full)full.before(button(document));
 const perform=document.getElementById('performFull');
 if(perform){
  const b=button(document);
  b.style.cssText='position:absolute;z-index:3;top:9px;right:9px;transform:translateX(-104px);min-height:34px;background:#10171bea;';
  perform.before(b);
 }
 update();
 window.ripperOutputBrand={mount,paint(g,m,x,y,w,h){
  const c=canvases.get(m);
  if(!on||m.classList.contains('blackout')||c?.parentNode!==m)return;
  const b=m.getBoundingClientRect(),r=c.getBoundingClientRect();
  if(!b.width||!b.height||!r.width||!r.height)return;
  // Stamp the identical opaque badge even if the recorder is holding the
  // bottom-right tile while its source loads or if that tile is empty.
  const left=Math.round(x+(r.left-b.left)*w/b.width),top=Math.round(y+(r.top-b.top)*h/b.height);
  const right=Math.round(x+(r.right-b.left)*w/b.width),bottom=Math.round(y+(r.bottom-b.top)*h/b.height);
  g.drawImage(c,left,top,right-left,bottom-top);
 }};
})();
