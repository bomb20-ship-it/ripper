(() => {
'use strict';
const beats=[
['Boom Bap',91,58,'Dust Kit',['Corner Store|06a|4c|02468ace','Crate Dust|038b|4c|026ace','Back Alley|078e|4c|02469ace','Late Pickup|069f|4c|0268abce','Head Nod|028a|4c|02468e','Stutter Step|0168b|4c|0246acef','Half Smile|08b|4c|028ace','Pocket Turn|036a|4cf|02468ace','Dust Double|067ae|4c|02679ace','Sidewalk Fill|03a|4cde|02468bef']],
['Deep House',122,54,'Warm House',['Basement|048c|4c|26ae','Underpass|048c|4c|1269ae','Blue Light|048c|4c|246ace','Late Bar|048cf|4c|26aef','Open Room|048c|4c|0268ae','Warm Push|048bc|4c|26ae','Dub Room|048c|c|236aef','Swing Door|048c|4bc|267ae','Side Step|048c|4c|2569ade','Close Out|048ce|4cf|26aef']],
['UK Garage',133,63,'Chrome Kit',['Two-Step|07a|4c|269be','Side Door|06bf|4c|2369ae','Garage Skip|09e|4c|1267ade','Short Fuse|036a|4c|268bde','Basement Step|078f|4c|2359bef','Double Clutch|05be|4c|12679ae','Ghost Lane|08b|34c|269ade','Night Bus|027a|4c|2679ef','Shuffle Express|06ad|4bc|25aef','Last Train|03af|4cd|1269abef']],
['Jungle',170,55,'Rinse Kit',['Amen Turn|08a|4bc|0268ae','Loose Break|036a|47c|0269be','Rinse Out|068e|4bcf|0268aef','Tape Bite|017a|4ac|02368be','Backspin|089f|4bc|02679ae','Shadow Break|06be|45c|02389ae','Snare Rush|037a|4bcef|0268ae','Crossfire|068b|24c|0269ade','Hi-Hat Rain|08ae|47bc|01236789aef','Double Cut|027a|4bdef|0268af']],
['Detroit Techno',132,50,'Motor Kit',['Motor|048c|4c|26ae','Steel Grid|048c|c|02468ace','Assembly|048c|4c|12367abe','Tunnel|048ce|4c|26aef','Acid Gate|048c|6e|2468ace','Redline|048bc|4c|2367abef','Machine Ratchet|048c|4cf|26abe','Pressure Plate|048c|8|0268ae','Cut Circuit|048cf|4c|2569ade','Exit Ramp|048ce|4cd|126ae']],
['Dembow',96,53,'Barrio Kit',['Barrio|048c|37bf|26ae','Corner Bounce|048c|37b|0269ae','Street Cut|038c|37bf|268ae','Rim Call|048ce|37b|26ade','Late Reply|048c|37be|1269ae','Glass Bottle|048c|3bf|26aef','Side Street|048b|37bf|246ae','Block Party|048c|37abf|269be','Siren Turn|048cf|37b|267ade','Last Round|048ce|37bef|1269aef']]
];
const roles=['Kick hit','Snare answer','Offbeat texture','Phrase end'];
const colors=['#ddf875','#f4ac74','#73d6de','#e3a9ed'];
const starterVideos=[["beta-starter-1","Vintage Dance 1913",.10],["beta-starter-2","Hanoi Train Street",.16],["beta-starter-3","Elk Standoff",.12],["beta-starter-4","Bird Hide and Seek",.17]];
const originals=[
 [['pocket-agent-1','Rubber Room',.25],['flood-agent-1','Pressure Gate',.30],['fault-agent-1','Ceramic Hits',.50]],
 [['pocket-agent-2','Bent Axle',.50],['flood-agent-2','Signal Glass',.48],['fault-agent-2','Bent Rail',.25]],
 [['pocket-agent-3','Chrome Teeth',.25],['flood-agent-3','Undertow Map',.61],['fault-agent-3','Prism Error',.75]],
 [['pocket-agent-4','Glass Reply',.75],['flood-agent-4','Last Beacon',.61],['fault-agent-4','Vacuum Gate',.50]]
];
const published=[
 [['GxZuq57_bYM','Amen Brother · Drum break',86],['QXw6YZltKJk','Funky Drummer · Open drums',334]],
 [['vCByeJsq65M','Think · Drums and shouts',81],['diq8Og_ewaI','Maze · Vocals',25]],
 [['r_kVIF_bHf0','Tavares · Comparison cuts',9,13,20,26,31,38,49],['diq8Og_ewaI','Maze · Break and combined',44,71]],
 [['28Z8MVZUlWY','Stardust · The flip',23],['r_kVIF_bHf0','Daft Punk · High Life flip',57],['diq8Og_ewaI','Daft Punk · Too Long flip',80]]
];
const instruments=['Kick','Snare','Closed hat','Rim','Open hat','Fill tom'];
const parameters=[[51,15,151,23,68,1.3],[49,8,194,16,48,1],[57,17,238,27,84,1.45],[61,22,171,31,106,1.7],[45,9,147,23,87,2.4],[59,13,255,36,75,1.65]];
const rate=32000, pcmCache=new Map(), waveCache=new Map(), bufferCache=new Map();
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function sample(k,p){
 const key=k*6+p;if(pcmCache.has(key))return pcmCache.get(key);
 const [hz,kd,sh,sd,hd,grit]=parameters[k],dur=[.42,.24,.10,.10,.30,.24][p];
 const x=new Float32Array(Math.round(rate*dur));let seed=12347+5919*k+357*p,old=0;
 for(let i=0;i<x.length;i++){
  const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,hp=noise-old*.79;old=noise;
  const sin=(f)=>Math.sin(2*Math.PI*f*t);
  let y=0;
  if(p===0)y=Math.tanh(grit*Math.sin(2*Math.PI*(hz*t+1.6*(1-Math.exp(-47*t)))))*Math.exp(-kd*t)*.89+hp*.09*Math.exp(-190*t);
  if(p===1)y=(hp*.47*Math.exp(-sd*t)+.46*sin(sh)*Math.exp(-(sd+34)*t))*(k===1?((Math.exp(-Math.abs(t-.011)*120)+.5)*.8):1);
  if(p===2||p===4)y=.33*(hp*.75+.15*sin(5467+k*313)+.10*sin(7899-k*125))*Math.exp(-(p===2?hd:hd*.27)*t);
  if(p===3)y=(.4*sin(530+sh)+.3*sin(720+sh)+hp*.15)*Math.exp(-110*t);
  if(p===5)y=.67*Math.sin(2*Math.PI*((hz*1.7)*t+1.8*(1-Math.exp(-30*t))))*Math.exp(-16*t);
  x[i]=Math.max(-1,Math.min(1,y))*Math.max(0,Math.min(1,t/.002,(dur-t)/.019));
 }
 pcmCache.set(key,x);return x;
}
function wave(k,p){
 const key=k*6+p;if(waveCache.has(key))return waveCache.get(key);
 const x=sample(k,p),b=new Uint8Array(44+x.length*2),d=new DataView(b.buffer),str=(i,s)=>{for(const c of s)b[i++]=c.charCodeAt(0)};
 str(0,'RIFF');d.setUint32(4,b.length-8,true);str(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);str(36,'data');d.setUint32(40,x.length*2,true);
 for(let i=0;i<x.length;i++)d.setInt16(44+2*i,Math.round(x[i]*32767),true);
 let plain='';for(let i=0;i<b.length;i+=8192)plain+=String.fromCharCode(...b.subarray(i,i+8192));
 const url='data:audio/wav;base64,'+btoa(plain);waveCache.set(key,url);return url;
}
let style=0,variation=0,kit=0,swing=50,cut=0,motion=0,bank='catalog',shuffle=0;
let pending={},fillQueued=false,fillBar=-1,displayed=0,sourceSeq=0;
const shuffleParts=[['groove','Groove + tempo'],['kit','Drum kit'],['swing','Swing'],['clips','Video clips'],['cuts','Cut pattern'],['motion','Motion']];
const masterKey='ripper.beat-lab.master-options.v1',videoParts=['clips','cuts'],beatParts=['groove','kit','swing'];
let masterParts=new Set(videoParts);
try{const saved=JSON.parse(localStorage.getItem(masterKey)||'null');if(Array.isArray(saved))masterParts=new Set(saved.filter(x=>shuffleParts.some(([id])=>id===x)));}catch{}
function masterPlan(parts,current,random=Math.random){
 const different=(values,old)=>{const a=values.filter(x=>x!==old);return a[Math.floor(random()*a.length)]};
 const has=x=>parts.has(x),next={},patch={};
 if(has('groove')){
  next.style=different([0,1,2,3,4,5],current.style);
  next.variation=different([0,1,2,3,4,5,6,7,8,9],current.variation);
  patch.beat=true;patch.tempo=true;patch.keepCuts=!has('cuts');
 }
 if(has('kit')){
  const paired=next.style;
  next.kit=paired!=null&&paired!==current.kit?paired:different([0,1,2,3,4,5],current.kit);
  patch.kit=true;
 }
 if(has('swing')){next.swing=different([50,54,58,63,66],current.swing);patch.swing=true}
 if(has('cuts')){next.cut=different([0,1,2],current.cut);patch.cuts=true}
 if(has('motion'))next.motion=different([0,1,2],current.motion);
 if(has('clips'))patch.clips={bank:current.bank,seed:current.shuffle+1};
 return {next,patch};
}
function masterShuffle(parts=masterParts){
 if(!parts.size)return;
 if(barRun){note='Stop the arrangement before shuffling its sequencer groove.';render();return}
 const plan=masterPlan(parts,{style,variation,kit,swing,cut,motion,bank,shuffle});
 if(plan.patch.clips)shuffle=plan.patch.clips.seed;
 pending={};change({master:plan});
}
function setMasterParts(ids){
 masterParts=new Set(ids);try{localStorage.setItem(masterKey,JSON.stringify([...masterParts]))}catch{}
 updateMasterUI();
}
function updateMasterUI(){
 const main=$('blMaster');if(!main)return;
 main.disabled=masterParts.size===0;
 const same=list=>masterParts.size===list.length&&list.every(x=>masterParts.has(x));
 $('blMasterScope').textContent=masterParts.size===shuffleParts.length?'Everything':same(videoParts)?'Keep the beat · 2 changes':same(beatParts)?'Beat only · 3 changes':masterParts.size?masterParts.size+' selected':'Select what to change';
 for(const c of $('blMasterOptions').querySelectorAll('[data-bl-part]'))c.checked=masterParts.has(c.dataset.blPart);
}
const groupMutes={video:false,backing:false};
let cueRoll=null,cueFocus=-1,cueMode='auto',cueRun=0;
function makeCueRoll(mode,rng=Math.random){
 const count=mode==='auto'?1+Math.floor(rng()*4):Number(mode);
 if(!Number.isInteger(count)||count<1||count>4)throw Error('Invalid cue count');
 return Array.from({length:4},()=>({
  points:Array.from({length:count},(_,i)=>{const a=Math.floor(i*301/count),b=Math.floor((i+1)*301/count);return (350+a+Math.floor(rng()*(b-a)))/1000}),
  hit:0,
  reverse:rng()<.5
 }));
}
function takeRolledCue(deck){
 if(!deck||!deck.points.length)return null;
 const n=deck.points.length,cycle=Math.max(1,2*(n-1)),p=deck.hit++%cycle;
 const index=p<n?p:cycle-p;
 return deck.points[deck.reverse?n-1-index:index];
}
function startCueRoll(){
 if(!videoDecks.some(Boolean)){note='Load or shuffle clips before rolling cues.';render();return}
 cueRoll=makeCueRoll(cueMode);cueRun++;
 const count=cueRoll[0].points.length;
 note='Cue roll '+cueRun+' · '+count+' locked '+(count===1?'point':'points')+' per clip · next video hit.';render();
}
let deckSpec=[],note='60 grooves · six kits · four clip roles';
const cutNames=['Style match','Pocket','Sparse'],motions=['Off','Punch','Drift'];
function installPad(i,k){
 const prior=audioBank[i];if(prior?.labKit===k)return;
 disposeMedia(prior);
 const el=document.createElement('audio');el.preload='auto';el.src=wave(k,i);
 samples[i]=beats[k][3]+' · '+instruments[i];el.setAttribute('aria-label',samples[i]);
 audioBank[i]={kind:'beat-lab-kit',labKit:k,el};missingLocalAudio.delete(i);
}
function timedPadBuffer(i,item){
 if(!synthContext||!Number.isInteger(item?.labKit)||item.labKit<0||item.labKit>=parameters.length||i<0||i>=6)return null;
 const k=item.labKit,key=k*6+i;
 let b=bufferCache.get(key);
 if(!b){const x=sample(k,i);b=synthContext.createBuffer(1,x.length,rate);b.copyToChannel(x,0);bufferCache.set(key,b);}
 return b;
}
function playPad(i,item,cue){
 if(!wakeSynth())return;
 const k=item.labKit,key=k*6+i;
 let b=bufferCache.get(key);
 if(!b){const x=sample(k,i);b=synthContext.createBuffer(1,x.length,rate);b.copyToChannel(x,0);bufferCache.set(key,b);}
 const src=synthContext.createBufferSource();src.buffer=b;src.connect(synthChannels[i]);synthActive.add(src);
 src.onended=()=>{synthActive.delete(src);src.disconnect()};
 src.start(0,Math.min(getAudioOffset(i,cue,b.duration),Math.max(0,b.duration-.008)));if(!synthRAF)synthRAF=requestAnimationFrame(drawKitMeter);
}
function decode(str){const [name,...patterns]=str.split('|');return {name,patterns:patterns.map(x=>[...x].map(n=>parseInt(n,16)))}}
function writeDrums(grid,beat,variant){
 const {patterns}=decode(beats[beat][4][variant]);
 const rows=Array.from({length:4},()=>blankSequence());
 patterns.forEach((hits,pad)=>{for(let bar=0;bar<4;bar++)for(const n of hits)rows[pad][bar*16+n]='ABC'[pad]});
 if(variant%3===2){rows[3][30]='D';rows[3][62]='D';}if(variant%4===3){rows[3][15]='E';rows[3][47]='E';}
 rows.forEach((row,i)=>setGeneratedLane(grid,i+4,row));
}
// Each style chooses different roles on its own drum grid, with room for the sampled audio.
const cutProfiles=[
 {kicks:[1,1],answer:[0,-1],texture:[[10,6,14],[6,10,14]],ends:[15,14,13]},
 {kicks:[2,2],answer:[0,-1],texture:[[6,2,10],[14,10,6]],ends:[14,15,13]},
 {kicks:[1,2],answer:[-1,0],texture:[[7,11,3],[11,7,13]],ends:[15,14,12]},
 {kicks:[2,1],answer:[-1,-1],texture:[[3,7,10],[7,3,11]],ends:[14,15,13]},
 {kicks:[2,2],answer:[-1,-1],texture:[[2,10,6],[10,2,14]],ends:[12,15,14]},
 {kicks:[1,1],answer:[0,1],texture:[[6,10,2],[9,13,5]],ends:[15,14,13]}
];
function writeCuts(grid,pattern,beat){
 for(let lane=0;lane<4;lane++)if(!lanePresetLocked(lane))grid[lane]=blankSequence();
 const profile=cutProfiles[beat],used=lockedCutSteps(grid);
 const pick=(lane,bar,order,strict=false)=>{
  if(lanePresetLocked(lane))return;
  const fallback=strict?[]:Array.from({length:16},(_,i)=>i);
  const t=[...order,...fallback].find(n=>n!=null&&!used.has(bar*16+n));
  if(t==null)return;const at=bar*16+t;used.add(at);grid[lane][at]='1';
 };
 for(let bar=0;bar<4;bar++){
  const kicks=grid[4].flatMap((v,i)=>/^A/.test(v)&&i>=bar*16&&i<(bar+1)*16?[i%16]:[]);
  const snares=grid[5].flatMap((v,i)=>/^B/.test(v)&&i>=bar*16&&i<(bar+1)*16?[i%16]:[]);
  if(pattern!==2||bar%2===0)pick(0,bar,kicks);
  const answer=snares.at(pattern===1?-1:pattern===2?0:profile.answer[bar%2]);
  pick(1,bar,[answer,...snares]);
  if(bar%2===1)pick(3,bar,pattern===0?profile.ends:[15,14,13,12]);
  if(pattern===0||bar%2===0)pick(2,bar,pattern===1?[3,7,11,13]:profile.texture[bar%2]);
  if((pattern===1||pattern===0&&profile.kicks[bar%2]>1)&&kicks.length>1){
   pick(0,bar,pattern===0&&[1,4].includes(beat)?[...kicks.slice(1)].sort((x,y)=>Math.abs(x-8)-Math.abs(y-8)):kicks.slice(1),true);
  }
 }
}
const patternStyles=[
 "Latin / Caribbean|Dembow|100|50|068e|4c|02468ace|068b|4c|024689acef|7be|3b7",
 "Latin / Caribbean|Classic Reggaetón|94|52|068|3bc|02468ace|068e|3bc|02468adf|56e|257",
 "Latin / Caribbean|Moombahton|108|53|048e|37bf|02468ace|048b|37bf|02468bdf|269|59e",
 "Latin / Caribbean|Dancehall|98|54|057a|4c|02678ace|057e|4b|0269acef|679|36e",
 "Latin / Caribbean|Soca|150|50|048c|37bf|02468ace|048c|37be|0268adf|169|125",
 "Latin / Caribbean|Baile Funk|130|52|0368be|4ad|02579cef|037abe|4ad|025789cf|125|37e",
 "Latin / Caribbean|Cumbia|94|56|048c|6ae|0123456789abcdef|048e|6ae|0123456789abcdef|29b|037",
 "Latin / Caribbean|Salsa Clave|106|50|068e|37ac|02468ace|068a|48ef|02468ace|259|567",
 "Latin / Caribbean|Merengue|155|50|02468ace|37bf|0123456789abcdef|02468ace|37be|0123456789abcdef|159|37b",
 "Latin / Caribbean|Bachata|126|52|048e|37cf|02468ace|048c|37cf|02468ace|26a|15b",
 "Hip-Hop / Bass|Trap|142|50|0378be|8|024689abcdf|0268bdf|8e|0246789abdef|56a|29f",
 "Hip-Hop / Bass|Drill|144|54|0369bf|7d|024579bcdf|028bef|7c|02467abdef|25c|14d",
 "Hip-Hop / Bass|Boom Bap|91|59|0368ab|4c|02468ace|038be|4c|02689ace|27e|13d",
 "Hip-Hop / Bass|Lo-Fi Hip-Hop|77|64|028b|4c|0268ace|038b|4c|02468aef|56e|359",
 "Hip-Hop / Bass|G-Funk|96|55|0358be|4c|02468ace|038ade|4c|02468adf|269|13f",
 "Hip-Hop / Bass|West Coast Bounce|103|53|0268be|4ac|024678ace|0379be|4c|025689acef|57a|136",
 "Hip-Hop / Bass|Crunk|148|50|0478bef|8|02468ace|047adf|8f|02468abcef|26c|39e",
 "Hip-Hop / Bass|Miami Bass|129|51|038abe|4c|02468ace|0378bef|4ac|02468acdef|259|137",
 "Hip-Hop / Bass|Jersey Club|140|50|034679bce|4c|02468ace|034679bdf|4ce|02468acef|258|125",
 "Hip-Hop / Bass|Baltimore Club|130|53|0368abe|4c|02468ace|0368bef|4ce|024689acef|27d|159",
 "House / Techno|Deep House|122|56|048c|4c|26ae|048c|4c|26aef|137|35b",
 "House / Techno|Chicago House|124|57|048c|4c|02468ace|048c|4bc|0268acef|36a|279",
 "House / Techno|Acid House|126|54|048c|4c|26ae|048c|4c|2469acef|259|16b",
 "House / Techno|French House|125|52|048c|4c|246ace|048c|4c|026acef|26b|359",
 "House / Techno|Afro House|120|58|048c|4c|2367abe|048c|4c|2367ade|27b|59f",
 "House / Techno|Tech House|128|53|048c|4c|26ae|048c|4c|126aef|15a|37e",
 "House / Techno|Disco|116|51|048c|4c|02468ace|048c|4c|02468acef|26e|15f",
 "House / Techno|Detroit Techno|132|50|048c|4c|26ae|048c|4c|026acef|139|279",
 "House / Techno|Peak-Time Techno|138|50|048c|4c|2367abef|048c|4ce|2367abef|27e|37f",
 "House / Techno|Dub Techno|118|55|048c|4c|26ae|048c|4|269ae|159|37b",
 "Breakbeats / Fast|UK Garage|132|62|06a|4c|0269acef|078e|4c|0267ace|259|15b",
 "Breakbeats / Fast|Speed Garage|137|58|0468ce|4c|26ae|048ace|4bc|269aef|259|37f",
 "Breakbeats / Fast|2-Step Garage|130|62|06b|4c|0269ace|039e|4c|0267acef|15b|27f",
 "Breakbeats / Fast|Breakbeat|126|55|038b|4c|02468ace|067be|4c|02468abef|27a|269",
 "Breakbeats / Fast|Big Beat|113|55|038ae|4c|02468ace|028be|47c|02468bcef|26b|39f",
 "Breakbeats / Fast|Old-School Jungle|165|52|0368ab|47ce|024579acef|0279be|4bd|024678adf|269|35f",
 "Breakbeats / Fast|Liquid DnB|174|50|0a|4c|02468ace|0ae|4c|024678acef|26b|15d",
 "Breakbeats / Fast|Jump-Up DnB|176|50|0ab|4c|26ae|07ae|4cf|246abef|13a|17e",
 "Breakbeats / Fast|Breakcore|185|50|02679be|34acdf|0123456789abcdef|0378abf|2469ce|0123456789abcdef|159|157",
 "Breakbeats / Fast|Chicago Footwork|160|50|0368be|48c|0268ace|027abe|47cf|02469bef|27e|13d",
 "Global / Low-End|Amapiano|113|58|048c|4c|0267ace|048c|4c|0269aef|36a|137",
 "Global / Low-End|Afrobeats|104|56|068b|37c|0268ace|057b|37c|0269acef|29e|17d",
 "Global / Low-End|Afro-Funk|112|55|0368ae|4c|02468ace|0258be|4ac|02468abef|27b|36f",
 "Global / Low-End|Kuduro|138|53|0368be|47ac|0268ace|0358bf|47ce|0269acef|269|259",
 "Global / Low-End|Gqom|123|52|0369c|7e|26ae|039cf|7d|0269ae|259|26e",
 "Global / Low-End|Dub One-Drop|74|58|8|8|26ae|8e|8|0269ae|369|24f",
 "Global / Low-End|Rocksteady|82|56|08a|4c|26ae|068a|4c|26abe|15a|36d",
 "Global / Low-End|Half-Time Dubstep|140|52|067a|8|026ace|037be|8e|0267acef|25c|19f",
 "Global / Low-End|Electro|124|52|0368ae|4c|26ae|038be|4bc|026abef|27f|159",
 "Global / Low-End|EBM|126|50|048c|4c|02468ace|048c|4c|02468ace|37b|16e"
].map(row=>{
 const [group,name,bpm,feel,k0,s0,h0,k1,s1,h1,t0,t1]=row.split('|');
 const steps=mask=>Array.from(mask,s=>parseInt(s,16));
 return {group,name,bpm:+bpm,feel:+feel,drums:[[k0,s0,h0],[k1,s1,h1]].map(bar=>bar.map(steps)),details:[steps(t0),steps(t1)]};
 for(let lane=0;lane<4;lane++)setGeneratedLane(grid,lane,grid[lane]);
});
function lockedCutSteps(grid){
 const steps=new Set();
 grid.forEach((row,lane)=>{
  if(!lanePresetLocked(lane)||state.mutes[lane])return;
  row.forEach((v,i)=>{if(/^(?:[1-9]|10)$/.test(v))steps.add(i);});
 });
 return steps;
}
function compilePattern(profile,blocked=new Set(),locked=()=>false){
 const video=Array.from({length:4},()=>blankSequence());
 const drums=Array.from({length:3},()=>blankSequence());
 [...profile.drums,...profile.drums].forEach(([kick,snare,hat],bar)=>{
  const offset=bar*16, occupied=new Set([...blocked].filter(i=>i>=offset&&i<offset+16).map(i=>i-offset));
  [kick,snare,hat].forEach((steps,pad)=>steps.forEach(step=>{drums[pad][offset+step]='ABC'[pad]}));
  const place=(deck, choices, fallback=false)=>{
   if(locked(deck))return;
   const step=choices.find(n=>Number.isInteger(n)&&!occupied.has(n))
    ??(fallback?Array.from({length:16},(_,i)=>i).find(n=>!occupied.has(n)):undefined);
   if(step===undefined)return;
   occupied.add(step);video[deck][offset+step]='1';
  };
  // Strong hits, answers, two syncopated textures, then a late turnaround.
  place(0,kick);
  place(1,snare,true);
  place(1,snare.slice(1));
  place(0,kick.slice(1));
  const [detail,answer,ending]=profile.details[bar%2];
  place(3,[ending,...(bar?[15,14,13,12]:[14,15,12,13])],true);
  place(2,[detail,...hat.filter(n=>n>1&&n<14)],true);
  place(2,[answer,...hat.filter(n=>n>4&&n<14)],true);
 });
 return {video,drums};
}
function loadBeatPattern(request){
 const profile=patternStyles[request.index];if(!profile)return;
 const {video,drums}=compilePattern(profile,lockedCutSteps(state.grid),lanePresetLocked);
 checkpoint();
 const cueCopies=video.map((_,slot)=>{
  const key=cueSourceKey(slot),lane=sourceCueLane(slot);
  return lane>=0?getLaneCues(lane,key):null;
 });
 for(let lane=0;lane<4;lane++){
  if(lanePresetLocked(lane))continue;
  const slot=lane,key=cueSourceKey(slot),saved=cueCopies[slot];
  if(state.assign[lane]!==slot&&saved&&state.cueBanks[lane]?.[slot]?.[0]!==key){
   state.cueBanks[lane][slot]=saved;
  }
  reassignLaneVideo(lane,slot,false);
 }
 // Own the four bars of the four cut lanes. Don't change loaded media/kit.
 for(let lane=0;lane<4;lane++)setGeneratedLane(state.grid,lane,video[lane]);
 for(let lane=4;lane<state.grid.length;lane++){
  if(lanePresetLocked(lane))continue;
  for(let step=0;step<SEQUENCE_STEPS;step++)if(/^(?:[1-9]|10)$/.test(state.grid[lane][step]))state.grid[lane][step]='';
 }
 if(request.backing){
  for(let pad=0;pad<3;pad++)setGeneratedLane(state.grid,4+pad,drums[pad]);
  // Row 8 is Beat Lab's old generated fill lane; keep any user loops there.
  for(let step=0;!lanePresetLocked(7)&&step<SEQUENCE_STEPS;step++)if(/^[DEF]$/.test(state.grid[7][step]))state.grid[7][step]='';
  // Preserve explicit project swing; pattern generation does not change it.
  setMasterBpm(profile.bpm);
 }
 cueFocus=-1;state.pattern=profile.name+' · Pattern mode';state.rangeStart=0;state.range=SEQUENCE_STEPS;
 if(!state.playing||state.playhead<0||state.playhead>=SEQUENCE_STEPS)state.playhead=0;
 const missing=videoDecks.slice(0,4).flatMap((clip,i)=>clip?[]:['V'+(i+1)]);
 note=profile.name+' · 4 bars · '+(request.backing?'Video cuts + drums':'Video cuts only')+(missing.length?' · Load '+missing.join(', ')+' to hear all four slots.':'.');
 renderAll();render();
}

let catalogPromise;
function catalogRows(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid video catalog');
 const byId=new Map();
 for(const group of Object.values(data))if(Array.isArray(group))for(const row of group){
  if(!Array.isArray(row))continue;
  const [id,title,artist]=row;
  if(typeof id!=='string'||!/^[A-Za-z0-9_-]{11}$/.test(id)||typeof title!=='string'||!title.trim()||byId.has(id))continue;
  byId.set(id,{id,title:typeof artist==='string'&&artist.trim()?artist+' · '+title:title,cue:null,fraction:.5,kind:'youtube'});
 }
 if(byId.size<4)throw Error('Not enough distinct catalog videos');
 return [...byId.values()];
}
function getCatalog(){
 if(!catalogPromise)catalogPromise=fetch('track-catalog.json').then(r=>{
  if(!r.ok)throw Error('Video catalog unavailable');
  return r.json();
 }).then(catalogRows).catch(e=>{catalogPromise=null;throw e;});
 return catalogPromise;
}
function chooseCatalog(rows,previous=[],rng=Math.random){
 const excluded=new Set(previous);
 const pool=rows.filter(x=>!excluded.has(x.id));
 if(pool.length<4)pool.push(...rows.filter(x=>excluded.has(x.id)));
 if(pool.length<4)throw Error('Not enough distinct catalog videos');
 for(let i=0;i<4;i++){const j=i+Math.floor(rng()*(pool.length-i));[pool[i],pool[j]]=[pool[j],pool[i]];}
 return pool.slice(0,4);
}
function selectSources(which,seed){
 const used=new Set();
 return roles.map((_,i)=>{
  let group=which==='published'?published[i]:originals[i],kind=which==='published'?'youtube':'agent';
  let candidates=group.filter(x=>!used.has(x[0]));
  if(!candidates.length)throw Error('Not enough distinct cues in this bank. Current clips are unchanged.');
  let row=candidates[(seed+i)%candidates.length],cue=row[2+Math.floor(seed/candidates.length)%(row.length-2)];
  used.add(row[0]);return {id:row[0],title:row[1],cue,kind};
 });
}
async function loadClips(which,seed,preserve=false){
 const n=++sourceSeq;let next,media;
 try{
  if(which==='catalog'){
   note='Loading the chart catalog…';render();
   const rows=await getCatalog();if(n!==sourceSeq)return;
   next=chooseCatalog(rows,[...deckSpec.map(x=>x.id),...videoDecks.map(x=>x?.id)]);
  }else if(which==='starter')next=starterVideos.map(([id,title,cue])=>({id,title,cue,kind:'agent'}));else next=selectSources(which,seed);
  media=next.map(x=>x.kind==='agent'?makeAgentVideo(x):{kind:'youtube',id:x.id,start:0,players:new Map(),manualTempo:false,labMidpoint:x.fraction===.5});
 }catch(e){if(n===sourceSeq){note=which==='catalog'?'Couldn’t load the chart catalog. Current clips are unchanged; shuffle to retry.':e.message;render()}return}
 media.forEach((item,i)=>{
  disposeMedia(videoDecks[i]);videoDecks[i]=item;
  const x=next[i];Object.assign(sources[i],{name:x.title,detail:x.kind==='youtube'?(x.fraction===.5?'Midpoint · 50% of clip':'Published cue · whole-second mark'):which==='starter'?'Rights-cleared starter video':'Original clip · authored cue',duration:0,thumb:'',mute:preserve?sources[i].mute:false,solo:preserve?sources[i].solo:false,bpm:getMasterBpm()});
  if(!preserve)state.assign[i]=i;
  const targets=preserve?state.assign.flatMap((id,lane)=>id===i?[lane]:[]):[i];
  for(const lane of targets){
   state.cueOverrides[lane]=Array(10).fill(null);state.cueFractions[lane]=Array(10).fill(null);state.pos[lane]=0;
   if(x.kind==='agent'){state.cueFractions[lane][0]=x.cue;if(which==='starter')for(let c=1;c<8;c++)state.cueFractions[lane][c]=x.cue+(.84-x.cue)*c/7;}else if(x.fraction!=null){state.pos[lane]=50;state.cueFractions[lane][0]=x.fraction}else if(x.cue!=null)state.cueOverrides[lane][0]=x.cue;
  }
  if(item.ready)item.ready.then(()=>{if(videoDecks[i]===item){sources[i].duration=item.el.duration;applyVideoTempo(i);renderCue();renderDecks()}}).catch(()=>{if(videoDecks[i]===item)toast(x.title+' could not load.')});
 });
 deckSpec=next;if(!preserve){state.source=0;state.solo=true;state.layout=false;state.blackout=false}
 renderAll();
 const usingYouTube=which!=='originals'&&which!=='starter',poolLabel=which==='catalog'?'Full chart catalog · midpoint cues at 50%':'Published sample cues';
 note=usingYouTube?poolLabel+'. Connecting YouTube…':which==='starter'?'Starter videos · eight cues per clip.':'Original clips with authored cue points.';render();
 if(usingYouTube){
  try{
   await ensureYouTube();
   if(n===sourceSeq){renderMonitor();note=poolLabel+'. Press play in the video if YouTube needs a click.';render()}
  }catch{if(n===sourceSeq){note='The clips are loaded, but YouTube couldn’t connect. Shuffle clips to retry.';render()}}
 }
}
function commit(p,first=false){
 if(p.patternMode){loadBeatPattern(p.patternMode);return;}
 const master=p.master;
 if(master){
  const n=master.next;
  style=n.style??style;variation=n.variation??variation;kit=n.kit??kit;swing=n.swing??swing;cut=n.cut??cut;motion=n.motion??motion;
  p=master.patch;note='Selected settings shuffled.';
 }
 if(!first&&(p.beat||p.cuts))checkpoint();
 if(p.beat){writeDrums(state.grid,style,variation);state.pattern=beats[style][0]+' · '+decode(beats[style][4][variation]).name}
 if(p.cuts||p.beat&&!p.keepCuts)writeCuts(state.grid,cut,style);
 if(p.kit){for(let i=0;i<6;i++)installPad(i,kit);syncAudioBank()}
 if(p.tempo){
  setMasterBpm(beats[style][1]);
  // Cue timing follows the beat. Clip speed changes only when opted in in Studio.
 }
 if(p.swing)window.ripperBeatLab.swing=swing;
 if(first){state.range=SEQUENCE_STEPS;state.rangeStart=0;state.playhead=0;state.mutes=Array(trackCount).fill(false);state.sampleMute=Array(6).fill(false);state.sampleSolo=Array(6).fill(false);state.sampleVolume=[87,72,48,55,50,73]}
 if(p.clips)void loadClips(p.clips.bank,p.clips.seed,true);
 else{renderAll();render()}
}
function change(p){
 if(barRun){note='Stop the arrangement before changing its sequencer groove.';render();return}
 if(p.patternMode||pending.patternMode||!p.master&&pending.master)pending={};
 Object.assign(pending,p);
 if(state.playing){note=p.master?'Master Shuffle queued for the next bar':'Queued for the next bar';render()}
 else {const todo=pending;pending={};note='Ready';commit(todo);render()}
}
function boundary(step){
 displayed=step;
 if(step%16!==0&&step!==state.rangeStart)return;
 if(Object.keys(pending).length){const todo=pending;pending={};note='Groove switched on the bar';commit(todo)}
 if(fillQueued){fillQueued=false;fillBar=step-step%16;render()}
 else if(fillBar>=0){fillBar=-1;render()}
}
function fillStep(step){if(fillBar>=0&&step-step%16===fillBar&&[13,14,15].includes(step%16))triggerAudio(step%16===14?3:5,false)}
function animateCut(){
 if(!motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const node=activeMonitor()?.querySelector('.monitor-tile.active video,.monitor-tile.active iframe');
 if(!node?.animate)return;
 for(const a of node.getAnimations())if(a.id==='beat-lab-motion')a.cancel();
 const a=node.animate(motion===1?[{transform:'scale(1.09)'},{transform:'scale(1)'}]:[{transform:'scale(1.08) translateX(-1.5%)'},{transform:'scale(1.02) translateX(1%)'}],{duration:motion===1?170:550,easing:'ease-out'});a.id='beat-lab-motion';
}
window.ripperBeatLab={swing,kitCount:6,installPad,playPad,timedPadBuffer,precisionPending:()=>fillQueued||fillBar>=0||Object.keys(pending).length>0,boundary,fillStep,animateCut,isPerformanceMode:()=>false,
 cueFocusIndex:()=>cueFocus,
 isGroupMuted:group=>groupMutes[group]===true,
 nextCueFraction:index=>takeRolledCue(cueRoll?.[index]),
 setSwing(value){const n=Number(value);if(!Number.isFinite(n))return this.swing;swing=this.swing=Math.max(50,Math.min(66,Math.round(n)));pending={};render();return swing;},
 snapshot(){return {swing:this.swing,pads:audioBank.map(a=>a?.labKit??null),cut,motion}},
 restore(d){
  pending={};fillQueued=false;fillBar=-1;cueRoll=null;cueFocus=-1;
  this.swing=d?.swing??50;swing=this.swing;cut=d?.cut??0;motion=d?.motion??0;
  const guess=d?.pads?.find(x=>x!=null);if(guess!=null)kit=guess;
  const st=beats.findIndex(b=>String(state.pattern).startsWith(b[0]+' · '));
  if(st>=0){style=st;const n=beats[st][4].findIndex(x=>String(state.pattern).endsWith(' · '+decode(x).name));if(n>=0)variation=n}
  const savedPattern=patternStyles.findIndex(p=>state.pattern===p.name+' · Pattern mode');
  if(savedPattern>=0&&$('blPatternStyle'))$('blPatternStyle').value=String(savedPattern);
  render();
 }};
const app=$('app'),monitor=$('monitor').closest('.monitor'),anchor=document.createComment('Beat Lab monitor dock');
monitor.before(anchor);
const panel=document.createElement('section');panel.id='beatLabPanel';
panel.innerHTML='<p class="tiny muted" id="blKeyLegend" aria-label="Performance keyboard shortcuts"><strong id="blActiveCue">Cue 1</strong> · 1–9 pick cue (0 = 10) · Q W E R video · A S D F G H sounds · Z X loops</p><header class="bl-top"><div><div class="bl-kicker">PERFORMANCE CONTROLS</div><h1>Remix controls</h1></div><div class="bl-transport"><button type="button" class="primary" id="blPlay">▶ Play</button><button type="button" id="blStop">Stop</button><button type="button" id="blShare">Share Remix</button><button type="button" id="blStudio">Full Studio ↗</button></div></header>'+
 '<section class="bl-master-bar" aria-label="Master Shuffle"><button type="button" class="primary" id="blMaster">↻ Master Shuffle</button><span id="blMasterScope"></span><details id="blMasterDetails"><summary>Shuffle options</summary><div id="blMasterOptions"><div class="bl-master-presets"><button type="button" data-bl-master-preset="all">All</button><button type="button" data-bl-master-preset="video">Keep the beat</button><button type="button" data-bl-master-preset="beat">Beat only</button><button type="button" data-bl-master-preset="none">Clear selection</button></div><div class="bl-master-checks">'+shuffleParts.map(([id,label])=>'<span class="bl-solo-row"><label><input type="checkbox" data-bl-part="'+id+'"> '+label+'</label><button type="button" data-bl-solo="'+id+'" aria-label="Shuffle only '+label+'" title="Shuffle only '+label+'">↻ Only</button></span>').join('')+'</div><small>Unchecked settings stay as they are. While playing, changes land on the next bar.</small></div></details></section>'+
 '<div class="bl-card bl-beat"><div class="bl-head"><div class="bl-kicker">01 / BEAT</div><strong id="blNow"></strong><span id="blClock" class="bl-pill"></span></div><div id="blStyles" class="bl-styles"></div><details id="blPatternMode"><summary>Pattern mode · 50 styles</summary><div class="bl-actions"><label class="bl-bank">Style <select id="blPatternStyle" aria-label="Pattern style"></select></label><button type="button" class="primary" id="blPatternGenerate">Generate pattern</button><button type="button" id="blPatternRandom">↻ Random style</button><label class="bl-bank"><input type="checkbox" id="blPatternBacking" checked> Include drums &amp; tempo</label></div><small>Replaces two bars of video cuts across V1–V4. Keeps your clips, cues, kit and any locked lanes.</small></details><div class="bl-actions"><button type="button" id="blVariation"></button><button type="button" id="blKit"></button><button type="button" id="blSwing"></button><button type="button" id="blFill">Fill <small>one bar</small></button></div></div>'+
 '<div class="bl-video"><div class="bl-card"><div class="bl-head"><div class="bl-kicker">02 / VIDEO</div><strong>Four cuts, one groove</strong><span id="blVideoSpeed">Original speed · 1×</span></div><div id="blDecks"></div><div class="bl-actions"><button type="button" class="primary" id="blShuffle">Shuffle clips</button><label class="bl-bank">Clip pool <select id="blBank"><option value="catalog" selected>Full chart catalog</option><option value="published">Published sample cues</option><option value="originals">Original clips</option></select></label><button type="button" id="blCuts"></button><button type="button" id="blMotion"></button></div><div class="bl-actions" aria-label="Cue performance"><button type="button" class="primary" id="blCueRoll">↻ Roll cues</button><label class="bl-bank">Cue count <select id="blCueMode"><option value="auto">Random 1–4</option><option value="1">1 cue</option><option value="2">2 cues</option><option value="3">3 cues</option><option value="4">4 cues</option></select></label><button type="button" id="blCueReset" disabled>Reset cues</button><small id="blCueLock" role="status">35–65% of each clip</small></div><div class="bl-actions" id="blAudioGroups" role="group" aria-label="Audio mute groups"><strong>Mute</strong><button type="button" data-bl-audio-group="video" aria-pressed="false">Video audio</button><button type="button" data-bl-audio-group="backing" aria-pressed="false">Drums + loops</button></div><div class="bl-actions" id="blCueFocus" role="group" aria-label="Video focus"><strong>Video focus</strong>'+[-1,0,1,2,3].map(i=>'<button type="button" data-bl-video-focus="'+i+'" aria-pressed="'+(i===-1)+'">'+(i===-1?'All':'V'+(i+1))+'</button>').join('')+'</div><p id="blNote" role="status"></p></div><div id="blMonitorHost"></div></div>';
$('performView').append(panel);
const back=document.createElement('button');back.id='blReturn';back.type='button';back.textContent='Sequence';app.querySelector('.header').append(back);
function mode(lab){
 app.classList.remove('bl-mode');back.hidden=true;panel.hidden=false;
 $('rqStudio')?.click();switchView('sequence',true);renderMonitor();render();
}
const actionsBox=$('blStyles');
function render(){
 if(!$('blNow'))return;
 const title=decode(beats[style][4][variation]).name;
 const livePattern=String(state.pattern).endsWith(' · Pattern mode')?String(state.pattern):null;
 $('blNow').textContent=livePattern||beats[style][0]+' · '+title;
 $('blClock').textContent=getMasterBpm()+' BPM · '+(Math.floor(displayed/16)+1)+'.'+(Math.floor(displayed%16/4)+1);
 $('blPlay').textContent=state.playing?'❚❚ Pause':'▶ Play';
 $('blVariation').innerHTML='Variation <small>'+(variation+1)+' / 10</small>';
 $('blKit').innerHTML='Kit <small>'+escape(beats[kit][3])+'</small>';
 $('blSwing').innerHTML='Swing <small>'+(swing===50?'0 · Straight':swing+'% ratio')+'</small>';window.ripperTimingUi?.();
 $('blCuts').innerHTML='Cut pattern <small>'+cutNames[cut]+'</small>';
 $('blMotion').innerHTML='Motion <small>'+motions[motion]+'</small>';
 $('blFill').setAttribute('aria-pressed',String(fillQueued||fillBar>=0));
 $('blFill').innerHTML='Fill <small>'+(fillQueued?'queued':fillBar>=0?'playing':'one bar')+'</small>';
 $('blNote').textContent=note;
 $('blCueLock').textContent=cueRoll?'Run '+cueRun+' · '+cueRoll[0].points.length+' locked per clip':'35–65% of each clip';
 $('blCueReset').disabled=!cueRoll;
 for(const b of $('blAudioGroups').querySelectorAll('[data-bl-audio-group]')){
  const video=b.dataset.blAudioGroup==='video',muted=groupMutes[b.dataset.blAudioGroup];
  b.setAttribute('aria-pressed',String(muted));b.classList.toggle('primary',muted);
  b.textContent=(video?'Video audio':'Drums + loops')+(muted?' · Muted':'');
 }
 for(const b of $('blCueFocus').querySelectorAll('[data-bl-video-focus]'))b.setAttribute('aria-pressed',String(+b.dataset.blVideoFocus===cueFocus));
 $('blVideoSpeed').textContent=videoDecks.some((v,i)=>v&&(v.manualTempo===true||videoLoopFit(i)))?'Custom video speed':'Original speed · 1×';
 for(const b of actionsBox.children)b.setAttribute('aria-pressed',String(+b.dataset.style===style));
 $('blDecks').innerHTML=roles.map((name,i)=>{
  const x=deckSpec[i],playing=state.playing&&state.source===i,src=sources[i];
  return '<button type="button" class="bl-deck" data-bl-deck="'+i+'" style="--bl-accent:'+colors[i]+'" aria-current="'+playing+'"><span>'+blVideoKeys[i]+' · '+String(i+1).padStart(2,'0')+' / '+name+'</span><strong>'+escape(src.duration||x?src.name:'No clip loaded')+'</strong><small>'+(x?cueRoll&&videoDecks[i]?cueRoll[i].points.map(v=>(v*100).toFixed(1)+'%').join(' / '):x.kind==='agent'?'Authored cue':x.fraction===.5?'Midpoint · 50%':x.cue+' s · Published cue':'Current deck')+'</small></button>';
 }).join('');
}
const styleSelect=$('blPatternStyle');
for(const [i,p] of patternStyles.entries()){
 let group=[...styleSelect.children].find(el=>el.label===p.group);
 if(!group){group=document.createElement('optgroup');group.label=p.group;styleSelect.append(group)}
 group.append(new Option(p.name+' · '+p.bpm+' BPM',String(i)));
}
function generatePattern(random=false){
 if(barRun){note='Stop the arrangement before generating a pattern.';render();return}
 if(random){
  const n=patternStyles.length, current=+styleSelect.value;
  styleSelect.value=String((current+1+Math.floor(Math.random()*(n-1)))%n);
 }
 change({patternMode:{index:+styleSelect.value,backing:$('blPatternBacking').checked}});
}
$('blPatternGenerate').onclick=()=>generatePattern();
$('blPatternRandom').onclick=()=>generatePattern(true);
beats.forEach((b,i)=>{
 const el=document.createElement('button');el.type='button';el.dataset.style=i;
 el.innerHTML=escape(b[0])+'<small>'+b[1]+' BPM</small>';
 el.onclick=()=>{if(barRun)return change({});style=kit=i;variation=0;change({beat:true,kit:true,tempo:true,cuts:true})};actionsBox.append(el);
});
$('blPlay').onclick=()=>{if(!state.playing&&Object.keys(pending).length){const p=pending;pending={};commit(p)}togglePlay();render()};
$('blStop').onclick=()=>{stop();fillBar=-1;fillQueued=false;const p=pending;pending={};if(Object.keys(p).length)commit(p);render()};
$('blShare').onclick=()=>$('shareRemix').click();
$('blMaster').onclick=()=>masterShuffle();
$('blMasterOptions').onclick=e=>{
 const solo=e.target.closest('[data-bl-solo]');if(solo){masterShuffle(new Set([solo.dataset.blSolo]));return}
 const b=e.target.closest('[data-bl-master-preset]');if(!b)return;
 const preset=b.dataset.blMasterPreset;setMasterParts(preset==='all'?shuffleParts.map(([id])=>id):preset==='video'?videoParts:preset==='beat'?beatParts:[]);
};
$('blMasterOptions').onchange=e=>{
 if(!e.target.matches('[data-bl-part]'))return;
 setMasterParts([...$('blMasterOptions').querySelectorAll('[data-bl-part]:checked')].map(x=>x.dataset.blPart));
};
updateMasterUI();
$('blStudio').onclick=()=>mode(false);back.onclick=()=>mode(true);
$('blVariation').onclick=()=>{if(barRun)return change({});variation=(variation+1)%10;change({beat:true,cuts:true})};
$('blKit').onclick=()=>{if(barRun)return change({});kit=(kit+1)%6;change({kit:true})};
$('blSwing').onclick=()=>{if(barRun)return change({});swing=[50,54,58,63,66].find(x=>x>swing)??50;change({swing:true})};
$('blFill').onclick=()=>{if(barRun)return change({});fillQueued=!fillQueued;note=fillQueued?'One-bar fill armed':'Fill cancelled';render()};
$('blBank').onchange=e=>{bank=e.target.value;note='Press Shuffle clips to load this pool.';render()};
$('blShuffle').onclick=()=>{shuffle++;void loadClips(bank,shuffle)};
$('blCueRoll').onclick=startCueRoll;
$('blCueMode').onchange=e=>{cueMode=e.target.value;if(cueRoll){note='Cue count applies on the next roll. Current points are still locked.';render()}};
$('blCueReset').onclick=()=>{cueRoll=null;note='Back to the clips’ saved cues or midpoints.';render()};
$('blAudioGroups').onclick=e=>{
 const b=e.target.closest('[data-bl-audio-group]');if(!b)return;
 const key=b.dataset.blAudioGroup;if(!Object.hasOwn(groupMutes,key))return;
 groupMutes[key]=!groupMutes[key];
 syncMediaMix();syncAudioBank();syncLoopMix();syncAudioPeekMute();
 note=(key==='video'?'Video audio':'Drums and loops')+(groupMutes[key]?' muted.':' unmuted.');
 render();
};
$('blCueFocus').onclick=e=>{
 const b=e.target.closest('[data-bl-video-focus]');if(!b)return;
 const i=+b.dataset.blVideoFocus;
 if(i>=0&&!videoDecks[i]){note='Load a clip into V'+(i+1)+' first.';render();return}
 cueFocus=i;
 note=i<0?'All video slots follow the sequence again.':'V'+(i+1)+' takes every video cut. Drum pattern and timing unchanged.';
 render();
};
$('blCuts').onclick=()=>{if(barRun)return change({});cut=(cut+1)%3;change({cuts:true})};
$('blMotion').onclick=()=>{motion=(motion+1)%3;render()};
$('blDecks').onclick=e=>{const b=e.target.closest('[data-bl-deck]');if(!b)return;playBeatLabVideoSlot(+b.dataset.blDeck);render()};
const fresh=()=>!/^#(?:ripper|s|k|local)=/.test(location.hash)&&!new URLSearchParams(location.search).has('song')&&!localStorage.getItem('ripper.av-beta.default.v1');
$('betaStarterVideos').onclick=()=>{if(!confirmInEditor('Replace all four video slots with the starter videos? Your sequence and audio remain unchanged.'))return;void loadClips('starter',0,true);};
window.addEventListener('DOMContentLoaded',()=>{
 let initialize=false;try{initialize=fresh()}catch{initialize=true}
 window.ripperLegacyBetaStarter=()=>{commit({beat:true,kit:true,cuts:true,tempo:true,swing:true},true);void loadClips('starter',0)};
 if(initialize&&!window.ripperJungleStarterPending)window.ripperLegacyBetaStarter();
 void getCatalog().catch(()=>{});
 const demo=new URLSearchParams(location.search).get('song')==='signal-relay'&&!/^#(?:ripper|s|k|local)=/.test(location.hash);
 mode(false);
 if(demo&&arrangement.slots.some(Boolean))switchView('arrange',true);
});
setInterval(()=>{
 if(panel.hidden||state.view!=='perform')return;
 $('blPlay').textContent=state.playing?'❚❚ Pause':'▶ Play';
 const label='Cue '+state.segment;if($('blActiveCue').textContent!==label)$('blActiveCue').textContent=label;
 $('blClock').textContent=getMasterBpm()+' BPM · '+(Math.floor(displayed/16)+1)+'.'+(Math.floor(displayed%16/4)+1);
 $('blDecks').querySelectorAll('[data-bl-deck]').forEach(x=>x.setAttribute('aria-current',String(state.playing&&+x.dataset.blDeck===state.source)));
},180);
})();
