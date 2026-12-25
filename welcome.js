import {THEMES} from './themes.js';
import {readAppearance,saveAppearance,previewTheme,applyAppearance} from './appearance.js';
import {fillThemeSelect,paintThemePreview,mountCustomization} from './customize.js';
const form=document.querySelector('#welcome-form'), speech=document.querySelector('#guide-speech');
const sections=[...form.querySelectorAll('[data-step]')];let step=0;
let previous={};try{previous=JSON.parse(localStorage.getItem('ghostly_user_profile_v1')||'{}')||{}}catch{}
const appearance=readAppearance();
const choices={
  categories:['Abstract','Animals','Anime','Architecture','Art','Gaming','Holidays','Landscapes','Minimal','Music','Nature','Retro','Space','Sports','Technology'],
  styles:['Minimal','Cinematic','3D','Illustration','Pixel Art','Photography','Vector','Anime','Painterly','Geometric','Retro','Vaporwave','Cyberpunk','Fantasy','Hand Drawn'],
  types:[['Desktop wallpapers','desktop-wallpapers'],['Phone wallpapers','phone-wallpapers'],['Mouse cursors','mouse-cursors'],['Icon packs','icon-packs']]
};
for(const [id,items] of Object.entries(choices)){
  const name=({categories:'category',styles:'style',types:'assetType'})[id];
  const selected=({categories:previous.preferredCategories,styles:previous.preferredStyles,types:previous.preferredAssetTypes})[id]||[];
  for(const item of items){
    const [label,value]=Array.isArray(item)?item:[item,item];
    const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.name=name;i.value=value;i.checked=selected.includes(value);
    const span=document.createElement('span');span.textContent=label;l.append(i,span);document.querySelector('#'+id).append(l);
  }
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
  document.querySelector('#step-count').textContent='Step '+(step+1)+' of 4';
  document.querySelector('#progress').value=step+1;
  document.querySelector('#back').hidden=step===0;
  document.querySelector('#continue').textContent=step===3?'Enter Gallery →':'Continue →';
  const n=form.elements.username.value.trim();
  speech.textContent=[n?'Hello, '+n+'!':'Hello! I’m your Gallery guide.',n+', let’s find what you enjoy.', 'Which files would you like to see?', 'Make this space feel like yours.'][step];
}
form.elements.username.addEventListener('input',render);
document.querySelector('#back').onclick=()=>{step=Math.max(0,step-1);render()};
form.addEventListener('submit',e=>{
  e.preventDefault();const name=form.elements.username.value.trim(),err=document.querySelector('#welcome-error');
  if(name.length<2){step=0;render();err.textContent='Enter at least two characters.';return}err.textContent='';
  if(step<3){step++;render();return}
  const data=new FormData(form),theme=previewTheme(data.get('theme'));
  const profile={...previous,id:previous.id||crypto.randomUUID(),username:name,preferredCategories:data.getAll('category'),preferredStyles:data.getAll('style'),preferredAssetTypes:data.getAll('assetType'),interests:previous.interests||[],vibe:previous.vibe||'calm',stats:previous.stats||{totalDownloads:0,totalFavorites:0,categoryVisits:{},styleInteractions:{},registeredTimestamp:Date.now()},themePreference:theme,hasCompletedOnboarding:true};
  localStorage.setItem('ghostly_user_profile_v1',JSON.stringify(profile));
  localStorage.setItem('ghostly.theme.registry.v1',theme);
  saveAppearance(custom.value());
  const loading=document.querySelector('#gallery-loading');
  loading.hidden=false;
  document.querySelector('.welcome-layout').inert=true;
  setTimeout(()=>location.replace('index.html'),5000);
});
document.addEventListener('pointermove',e=>{
  const r=document.querySelector('.guide-ghost').getBoundingClientRect();
  const x=Math.max(-4,Math.min(4,(e.clientX-r.left-r.width/2)/65));
  const y=Math.max(-3,Math.min(3,(e.clientY-r.top-r.height/2)/65));
  document.querySelector('.ghost-eyes').style.transform='translate('+x+'px,'+y+'px)';
});
render();
