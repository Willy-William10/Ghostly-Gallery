import {THEME_BY_ID, THEME_ALIASES} from './themes.js';

const key = 'ghostly.appearance.v2';
export const FONT_OPTIONS = [
  ['system','Gallery default','system-ui, sans-serif'],
  ['segoe','Segoe UI','"Segoe UI", sans-serif'],
  ['arial','Arial','Arial, sans-serif'],
  ['calibri','Calibri','Calibri, "Segoe UI", sans-serif'],
  ['humanist','Verdana','Verdana, sans-serif'],
  ['tahoma','Tahoma','Tahoma, sans-serif'],
  ['trebuchet','Trebuchet MS','"Trebuchet MS", sans-serif'],
  ['candara','Candara','Candara, "Segoe UI", sans-serif'],
  ['bahnschrift','Bahnschrift','Bahnschrift, "Segoe UI", sans-serif'],
  ['segoe-light','Segoe UI Light','"Segoe UI Light", "Segoe UI", sans-serif'],
  ['franklin','Franklin Gothic Medium','"Franklin Gothic Medium", Arial, sans-serif'],
  ['century-gothic','Century Gothic','"Century Gothic", Arial, sans-serif'],
  ['gill-sans','Gill Sans','"Gill Sans", "Trebuchet MS", sans-serif'],
  ['serif','Georgia','Georgia, serif'],
  ['cambria','Cambria','Cambria, Georgia, serif'],
  ['palatino','Palatino','"Palatino Linotype", Palatino, serif'],
  ['times','Times New Roman','"Times New Roman", serif'],
  ['constantia','Constantia','Constantia, Georgia, serif'],
  ['garamond','Garamond','Garamond, Georgia, serif'],
  ['baskerville','Baskerville','Baskerville, Georgia, serif'],
  ['book-antiqua','Book Antiqua','"Book Antiqua", Palatino, serif'],
  ['mono','Monospace','ui-monospace, monospace'],
  ['consolas','Consolas','Consolas, "Courier New", monospace'],
  ['cascadia','Cascadia Code','"Cascadia Code", Consolas, monospace'],
  ['courier','Courier New','"Courier New", monospace']
];
export const BAR_ITEMS = [
  ['home','Home',true],['recommended','For you'],['wallpapers','Desktop'],
  ['phone-wallpapers','Phone'],['cursors','Cursors'],['icons','Icons'],
  ['collections','Collections & packages'],['favorites','Favourites'],
  ['settings','Settings',true],['repository','Repo'],['search','Search']
];
export const HOME_ITEMS = [
  ['stats','Activity summary'],['links','Quick links'],['activity','Category activity'],
  ['saved','Recently saved'],['interests','Your interests']
];
const allBar = BAR_ITEMS.map(([id])=>id);
const allHome = HOME_ITEMS.map(([id])=>id);
export const NAV_ORDER=['home','recommended','wallpapers','phone-wallpapers','cursors','icons','collections','favorites','settings'];
export const defaults = {font:'system',barSize:'normal',barPosition:'top',barLabels:'auto',barIconStyle:'auto',
  barItems:allBar,barOrder:NAV_ORDER,homeItems:allHome,homeOrder:allHome};
export function normalizeAppearance(value={}) {
  const p = {...defaults,...value};
  if (!FONT_OPTIONS.some(([id])=>id===p.font)) p.font='system';
  if (!['compact','normal','large'].includes(p.barSize)) p.barSize='normal';
  if (!['top','bottom','left','right'].includes(p.barPosition)) p.barPosition='top';
  if (!['auto','icons','both'].includes(p.barLabels)) p.barLabels='auto';
  if (!['auto','mono','color'].includes(p.barIconStyle)) p.barIconStyle='auto';
  const list=(v,allowed)=>Array.isArray(v)?[...new Set(v.filter(x=>allowed.includes(x)))]:[...allowed];
  p.barItems=list(p.barItems,allBar);
  for(const [id,,fixed] of BAR_ITEMS) if(fixed&&!p.barItems.includes(id)) p.barItems.push(id);
  p.barOrder=list(p.barOrder,NAV_ORDER);
  for(const id of NAV_ORDER)if(!p.barOrder.includes(id))p.barOrder.push(id);
  p.barOrder=['home',...p.barOrder.filter(id=>id!=='home'&&id!=='settings'),'settings'];
  p.homeItems=list(p.homeItems,allHome);
  p.homeOrder=list(p.homeOrder,allHome);
  for(const id of allHome) if(!p.homeOrder.includes(id)) p.homeOrder.push(id);
  return {font:p.font,barSize:p.barSize,barPosition:p.barPosition,barLabels:p.barLabels,barIconStyle:p.barIconStyle,barItems:p.barItems,barOrder:p.barOrder,
    homeItems:p.homeItems,homeOrder:p.homeOrder};
}
export function readAppearance(){
  try{return normalizeAppearance(JSON.parse(localStorage.getItem(key)||'{}')||{})}
  catch{return normalizeAppearance()}
}
export function applyAppearance(p=readAppearance()){
  p=normalizeAppearance(p);
  const root=document.documentElement;
  root.dataset.nav='unified';
  root.dataset.barSize=p.barSize;
  root.dataset.barPosition=p.barPosition;
  root.dataset.barLabels=p.barLabels;
  root.dataset.barIconStyle=p.barIconStyle;
  const font=FONT_OPTIONS.find(([id])=>id===p.font)[2];
  root.style.setProperty('--reader-font',font);
  root.style.setProperty('--heading-font',p.font==='system'?'Georgia, serif':font);
  document.dispatchEvent(new CustomEvent('ghostly:appearance',{detail:p}));
}
export function saveAppearance(p){
  p=normalizeAppearance(p);
  try{localStorage.setItem(key,JSON.stringify(p))}catch{}
  applyAppearance(p);
}
export function previewTheme(id){
  const t=THEME_BY_ID.get(THEME_ALIASES[id]||id)||THEME_BY_ID.get('ghostlight');
  for(const [k,v] of Object.entries(t.tokens)) document.documentElement.style.setProperty(k,v);
  document.documentElement.style.colorScheme=t.colorScheme;
  document.documentElement.dataset.theme=t.id;
  return t.id;
}
export function syncHomeLayout(isHome,p=readAppearance()){
  const dashboard=document.querySelector('#dashboard');
  const sections=document.querySelector('#home-sections');
  const collection=document.querySelector('#collection');
  if(!dashboard||!sections||!collection)return;
  dashboard.after(collection);
  collection.hidden=isHome;
  const nodes=[...sections.querySelectorAll('[data-home-section]')];
  for(const id of p.homeOrder){
    const node=nodes.find(n=>n.dataset.homeSection===id);
    if(!node)continue;
    node.hidden=!p.homeItems.includes(id);
    sections.append(node);
  }
}
applyAppearance();
