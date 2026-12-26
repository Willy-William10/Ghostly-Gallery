import {bindBackupControls} from './backup.js';
import {THEMES} from './themes.js';
import {readAppearance,saveAppearance,previewTheme,applyAppearance} from './appearance.js';
import {fillThemeSelect,paintThemePreview,mountCustomization} from './customize.js';
import {PREFERENCE_CHOICES,renderPreferenceChoices} from './preferences.js';

const form=document.querySelector('#welcome-form');
const sections=[...form.querySelectorAll('[data-step]')];
const entry=document.querySelector('#entry-screen'), setup=document.querySelector('#setup-content');
const phone=matchMedia('(max-width: 720px)').matches;
const stepGroups=phone?[[0],[1,2],[3],[4]]:[[0],[1],[2],[3],[4]];
const stepIndex=()=>stepGroups.findIndex(group=>group.includes(step));
let step=0, transitioning=false;
let previous={};try{previous=JSON.parse(localStorage.getItem('ghostly_user_profile_v1')||'{}')||{}}catch{}
const appearance=readAppearance();
for(const [id,items] of Object.entries(PREFERENCE_CHOICES)){
  renderPreferenceChoices(document.querySelector('#'+id),items,
    ({categories:'category',styles:'style',types:'assetType'})[id],
    ({categories:previous.preferredCategories,styles:previous.preferredStyles,types:previous.preferredAssetTypes})[id]||[]);
}
fillThemeSelect(form.elements.theme);
form.elements.username.value=previous.username||'';
const savedTheme=localStorage.getItem('ghostly.theme.registry.v1');
form.elements.theme.value=THEMES.some(t=>t.id===previous.themePreference)?previous.themePreference:
  THEMES.some(t=>t.id===savedTheme)?savedTheme:'ghostlight';
const themePreview=document.querySelector('#signup-theme-preview');
paintThemePreview(themePreview,previewTheme(form.elements.theme.value));
form.elements.theme.addEventListener('change',()=>{
  paintThemePreview(themePreview,previewTheme(form.elements.theme.value));
});
const custom=mountCustomization(document.querySelector('#signup-custom-controls'),appearance,p=>applyAppearance(p));
function render(){
  sections.forEach((s,i)=>s.hidden=!stepGroups[stepIndex()].includes(i));
  document.querySelector('#step-count').textContent='Step '+(stepIndex()+1)+' of '+stepGroups.length;
  document.querySelector('#progress').max=stepGroups.length;
  document.querySelector('#progress').value=stepIndex()+1;
  document.querySelector('#back').hidden=step===0;
  document.querySelector('#continue').textContent=stepIndex()===stepGroups.length-1?'Enter Gallery →':'Continue →';
  if(step===4)renderReview();
}
function renderReview(){
  const data=new FormData(form),review=document.querySelector('#setup-review');
  const theme=THEMES.find(t=>t.id===data.get('theme'));
  const appearance=custom.value();
  const labels=new Map(PREFERENCE_CHOICES.types.map(([label,value])=>[value,label]));
  const rows=[
    ['Display name',data.get('username')],
    ['Categories',data.getAll('category').join(', ')||'None selected'],
    ['Styles',data.getAll('style').join(', ')||'None selected'],
    ['Asset types',data.getAll('assetType').map(v=>labels.get(v)||v).join(', ')||'None selected'],
    ['Theme',theme?.name||'Ghostlight'],
    ['Bar size',appearance.barSize],['Bar position',appearance.barPosition]
  ];
  review.replaceChildren();
  for(const [label,value] of rows){
    const term=document.createElement('dt'),detail=document.createElement('dd');
    term.textContent=label;detail.textContent=value;review.append(term,detail);
  }
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function goToStep(next){
  if(transitioning||next<0||next>=sections.length)return;
  transitioning=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const current=sections[step],incoming=sections[next];
  if(!reduced){current.classList.add('step-leaving');await delay(150)}
  current.classList.remove('step-leaving');
  step=next;render();
  window.scrollTo({top:0,behavior:'instant'});
  if(!reduced){incoming.classList.add('step-entering');await delay(240);incoming.classList.remove('step-entering')}
  const heading=sections[step].querySelector('h1');
  heading.tabIndex=-1;heading.focus({preventScroll:true});
  transitioning=false;
}
async function startSetup(){
  if(transitioning)return;
  transitioning=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduced){entry.classList.add('entry-leaving');await delay(150)}
  entry.hidden=true;setup.hidden=false;render();
  if(!reduced){setup.classList.add('setup-entering');await delay(240);setup.classList.remove('setup-entering')}
  form.elements.username.focus({preventScroll:true});
  transitioning=false;
}
document.querySelector('#start-signup').addEventListener('click',startSetup);
bindBackupControls();
if(new URLSearchParams(location.search).has('edit'))startSetup();
form.noValidate=true;
document.querySelector('#back').addEventListener('click',()=>{const previous=stepGroups[stepIndex()-1];if(previous)goToStep(previous[0])});
form.addEventListener('submit',e=>{
  e.preventDefault();if(transitioning)return;
  const name=form.elements.username.value.trim(),err=document.querySelector('#welcome-error');
  if(name.length<2){
    if(step!==0)goToStep(0);
    else form.elements.username.focus();
    err.textContent='Enter at least two characters.';return;
  }
  err.textContent='';
  const next=stepGroups[stepIndex()+1];
  if(next){goToStep(next[0]);return}
  const data=new FormData(form),theme=previewTheme(data.get('theme'));
  const profile={...previous,id:previous.id||crypto.randomUUID(),username:name,
    preferredCategories:data.getAll('category'),preferredStyles:data.getAll('style'),
    preferredAssetTypes:data.getAll('assetType'),interests:previous.interests||[],
    vibe:previous.vibe||'calm',stats:previous.stats||{totalDownloads:0,totalFavorites:0,categoryVisits:{},styleInteractions:{},registeredTimestamp:Date.now()},
    themePreference:theme,hasCompletedOnboarding:true};
  localStorage.setItem('ghostly_user_profile_v1',JSON.stringify(profile));
  localStorage.setItem('ghostly.theme.registry.v1',theme);
  saveAppearance(custom.value());
  if(!previous.hasCompletedOnboarding&&!new URLSearchParams(location.search).has('edit')){
    sessionStorage.setItem('ghostly.tutorial.pending','0');
  }
  document.querySelector('#gallery-loading').hidden=false;
  document.querySelector('.welcome-layout').inert=true;
  setTimeout(()=>location.replace('index.html'),5000);
});

const stage=document.querySelector('.ghost-stage');
const ghost=stage.querySelector('.guide-ghost'),eyes=ghost.querySelector('.ghost-eyes');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('pointermove',event=>{
  if(motion.matches||event.pointerType==='touch')return;
  const r=stage.querySelector('.ghost-orbit').getBoundingClientRect();
  const dx=event.clientX-(r.left+r.width/2),dy=event.clientY-(r.top+r.height/2);
  const x=Math.max(-1,Math.min(1,dx/Math.max(innerWidth*.35,1)));
  const y=Math.max(-1,Math.min(1,dy/Math.max(innerHeight*.35,1)));
  ghost.style.setProperty('--look-x',(x*22)+'px');
  ghost.style.setProperty('--look-y',(y*14)+'px');
  eyes.style.transform='translate('+(x*6)+'px,'+(y*4)+'px)';
},{passive:true});
document.querySelector('#start-login').addEventListener('click',()=>{
  if(motion.matches)return;
  entry.classList.remove('entry-pulse');
  void entry.offsetWidth;
  entry.classList.add('entry-pulse');
},{capture:true});
entry.addEventListener('animationend',()=>entry.classList.remove('entry-pulse'));
