(() => {
'use strict';
const app=document.getElementById('app'), mode=document.getElementById('rqMode');
const target=mode||app?.querySelector('.header');
if(!target||document.getElementById('ripperTheme'))return;
const key='ripper.theme.v1';
const themes=[['default','Default'],['amber','Amber'],['ice','Ice'],['orchid','Orchid']];
const allowed=new Set(themes.map(([id])=>id));
const label=document.createElement('label');
label.className='ripper-theme';
const name=document.createElement('span');name.textContent='Theme';
const picker=document.createElement('select');picker.id='ripperTheme';
for(const [id,title] of themes){const o=document.createElement('option');o.value=id;o.textContent=title;picker.append(o)}
label.append(name,picker);target.append(label);
if(mode)mode.setAttribute('aria-label','Workspace preferences');
function apply(theme){
 const choice=allowed.has(theme)?theme:'default';
 if(choice==='default')delete document.documentElement.dataset.ripperTheme;
 else document.documentElement.dataset.ripperTheme=choice;
 picker.value=choice;
}
let initial='default';
try{initial=localStorage.getItem(key)||initial}catch{}
apply(initial);
picker.addEventListener('change',()=>{
 apply(picker.value);
 try{localStorage.setItem(key,picker.value)}catch{}
});
})();
