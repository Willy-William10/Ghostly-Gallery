import {THEME_BY_ID, THEME_ALIASES} from './themes.js';
const key='ghostly.appearance.v2';
export const defaults={font:'system',navigation:'side',density:'comfortable'};
export function readAppearance(){try{return {...defaults,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{return {...defaults}}}
export function applyAppearance(p=readAppearance()){
  const root=document.documentElement;
  root.dataset.nav=p.navigation; root.dataset.density=p.density;
  root.style.setProperty('--reader-font',({system:'system-ui, sans-serif',serif:'Georgia, serif',mono:'ui-monospace, monospace',humanist:'Verdana, sans-serif'})[p.font]||'system-ui, sans-serif');
}
export function saveAppearance(p){try{localStorage.setItem(key,JSON.stringify(p))}catch{} applyAppearance(p)}
export function previewTheme(id){
  const t=THEME_BY_ID.get(THEME_ALIASES[id]||id)||THEME_BY_ID.get('ghostlight');
  for(const [k,v] of Object.entries(t.tokens))document.documentElement.style.setProperty(k,v);
  document.documentElement.style.colorScheme=t.colorScheme;
  document.documentElement.dataset.theme=t.id;
  return t.id;
}
applyAppearance();
const settings=document.querySelector('.settings-shell');
if(settings){
  const box=document.createElement('section');box.className='settings-block modern-appearance';
  const h=document.createElement('h3');h.textContent='Layout and typography';box.append(h);
  const p=readAppearance();
  for(const [name,label,options] of [
    ['font','Font',[['system','System'],['serif','Serif'],['mono','Monospace'],['humanist','Humanist']]],
    ['navigation','Navigation position',[['side','Left sidebar'],['top','Top bar'],['bottom','Bottom bar']]],
    ['density','Spacing',[['comfortable','Comfortable'],['compact','Compact']]]
  ]){
    const l=document.createElement('label');l.textContent=label;
    const select=document.createElement('select');
    for(const [v,t] of options)select.add(new Option(t,v));
    select.value=p[name];select.addEventListener('change',()=>{p[name]=select.value;saveAppearance(p)});
    l.append(select);box.append(l);
  }
  settings.insertBefore(box,settings.querySelector(".settings-footnote"));
}
