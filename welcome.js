import {THEMES} from './themes.js';
import {readAppearance,saveAppearance,previewTheme,applyAppearance} from './appearance.js';
import {fillThemeSelect,paintThemePreview,mountCustomization} from './customize.js';
import {PREFERENCE_CHOICES,renderPreferenceChoices} from './preferences.js';

const form=document.querySelector('#welcome-form');
const sections=[...form.querySelectorAll('[data-step]')];
const entry=document.querySelector('#entry-screen'), setup=document.querySelector('#setup-content');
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
  sections.forEach((s,i)=>s.hidden=i!==step);
  document.querySelector('#step-count').textContent='Step '+(step+1)+' of '+sections.length;
  document.querySelector('#progress').value=step+1;
  document.querySelector('#back').hidden=step===0;
  document.querySelector('#continue').textContent=step===sections.length-1?'Enter Gallery →':'Continue →';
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
    ['Bar size',appearance.barSize]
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
  const panel=document.querySelector('.welcome-panel');
  if(!reduced){panel.classList.add('step-leaving');await delay(160)}
  step=next;render();
  window.scrollTo({top:0,behavior:'instant'});
  panel.classList.remove('step-leaving');
  if(!reduced){panel.classList.add('step-entering');await delay(240);panel.classList.remove('step-entering')}
  const heading=sections[step].querySelector('h1');
  heading.tabIndex=-1;heading.focus({preventScroll:true});
  transitioning=false;
}
function startSetup(){
  entry.hidden=true;setup.hidden=false;render();
  form.elements.username.focus({preventScroll:true});
}
document.querySelector('#start-signup').addEventListener('click',startSetup);
document.querySelector('#start-login').addEventListener('click',()=>{
  const notice=document.querySelector('#entry-notice');
  notice.textContent='Cross-device login is unavailable in this build. You can set up a local Gallery profile.';
  notice.hidden=false;
});
if(new URLSearchParams(location.search).has('edit'))startSetup();
form.noValidate=true;
document.querySelector('#back').addEventListener('click',()=>goToStep(step-1));
form.addEventListener('submit',e=>{
  e.preventDefault();if(transitioning)return;
  const name=form.elements.username.value.trim(),err=document.querySelector('#welcome-error');
  if(name.length<2){
    if(step!==0)goToStep(0);
    else form.elements.username.focus();
    err.textContent='Enter at least two characters.';return;
  }
  err.textContent='';
  if(step<sections.length-1){goToStep(step+1);return}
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
