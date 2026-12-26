import {FONT_OPTIONS,BAR_ITEMS,HOME_ITEMS,normalizeAppearance} from './appearance.js';
import {THEMES,THEME_BY_ID,THEME_ALIASES} from './themes.js';

const icons={
  home:'<path d="m3 10 9-7 9 7v10H3Z M9 20v-7h6v7"/>',
  recommended:'<path d="m12 2 2 7 7 2-7 2-2 8-2-8-7-2 7-2Z"/>',
  wallpapers:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  'phone-wallpapers':'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M10 5h4m-3 14h2"/>',
  cursors:'<path d="m4 3 15 11-7 1-4 6Z"/>',
  icons:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  collections:'<path d="m3 7 9-4 9 4v10l-9 4-9-4Z M3 7l9 4 9-4m-9 4v10"/>',
  favorites:'<path d="M21 8c0 5-9 12-9 12S3 13 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1Z"/>',
  settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  repository:'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 7v10m12-9c0 5-12 3-12 8"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  filter:'<path d="M3 6h18M6 12h12m-9 6h6"/>'
};
function make(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
}
function icon(id){
  const span=make('span','custom-icon');
  span.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(icons[id]||'')+'</svg>';
  return span;
}
export function paintThemePreview(target,id){
  if(!target)return;
  const t=THEME_BY_ID.get(THEME_ALIASES[id]||id)||THEME_BY_ID.get('ghostlight');
  target.style.setProperty('--preview-bg',t.bg);
  target.style.setProperty('--preview-surface',t.surface);
  target.style.setProperty('--preview-accent',t.accent);
  const name=target.querySelector('[data-theme-name]');
  if(name)name.textContent=t.name+' · '+(t.colorScheme==='light'?'Light':'Dark');
}
export function fillThemeSelect(select){
  select.replaceChildren();
  for(const scheme of ['dark','light']){
    const group=document.createElement('optgroup');
    group.label=scheme==='dark'?'Dark themes':'Light themes';
    for(const t of THEMES.filter(t=>t.colorScheme===scheme))group.append(new Option(t.name,t.id));
    select.append(group);
  }
}
export function mountCustomization(target,initial,onChange=()=>{}){
  if(!target)return {value:()=>normalizeAppearance(initial)};
  let p=normalizeAppearance(initial);
  const notify=()=>{p=normalizeAppearance(p);onChange(p);drawPreview()};
  target.replaceChildren();
  const selectField=(label,options,key)=>{
    const l=make('label','custom-field',label), s=make('select');
    for(const [v,t] of options)s.add(new Option(t,v));
    s.value=p[key];s.addEventListener('change',()=>{p[key]=s.value;notify()});
    l.append(s);return l;
  };
  const typography=make('div','custom-group');
  typography.append(selectField('Font',FONT_OPTIONS.map(([v,t])=>[v,t]),'font'));
  target.append(typography);
  const bar=make('details','custom-details');
  bar.append(make('summary','','Navigation bar'));
  const barBody=make('div','custom-body');
  const fields=make('div','custom-fields');
  fields.append(selectField('Bar position',[['top','Top'],['bottom','Bottom'],['left','Left'],['right','Right']],'barPosition'),
    selectField('Bar size',[['compact','Compact'],['normal','Normal'],['large','Large']],'barSize'),
    selectField('Labels',[['auto','Automatic'],['icons','Icons only'],['both','Icons and labels']],'barLabels'),
    selectField('Icon colours',[['auto','Automatic'],['mono','Monochrome'],['color','Category colours']],'barIconStyle'));
  barBody.append(fields,make('p','custom-hint','Choose which items appear. Home and Settings stay available.'));
  const checks=make('div','custom-checks');
  for(const [id,label,fixed] of BAR_ITEMS){
    const l=make('label','custom-check'),i=make('input');
    i.type='checkbox';i.checked=p.barItems.includes(id);i.disabled=!!fixed;
    i.addEventListener('change',()=>{p.barItems=i.checked?[...p.barItems,id]:p.barItems.filter(x=>x!==id);notify()});
    l.append(i,make('span','',label+(fixed?' (always shown)':'')));checks.append(l);
  }
  const preview=make('div','custom-bar-preview');
  preview.setAttribute('aria-label','Navigation bar preview');
  const barOrderList=make('div','custom-home-list');
  barBody.append(checks,make('p','custom-hint','Arrange navigation links'),barOrderList,
    make('p','custom-hint','Bar preview'),preview);
  bar.append(barBody);target.append(bar);
  const home=make('details','custom-details');
  home.append(make('summary','','Home page'));
  const homeBody=make('div','custom-body');
  homeBody.append(make('p','custom-hint','Choose sections and use the controls to arrange their order.'));
  const homeList=make('div','custom-home-list');
  homeBody.append(homeList);home.append(homeBody);target.append(home);
  function drawBarOrder(){
    barOrderList.replaceChildren();
    p.barOrder.filter(id=>id!=='home'&&id!=='settings').forEach((id,index)=>{
      const row=make('div','custom-home-row'),label=BAR_ITEMS.find(([v])=>v===id)[1];
      row.append(make('span','custom-order-label',label));
      const controls=make('div','custom-order');
      for(const [delta,text,action] of [[-1,'↑','Move up'],[1,'↓','Move down']]){
        const b=make('button','custom-move',text);b.type='button';
        b.disabled=index+delta<0||index+delta>=p.barOrder.length-2;
        b.setAttribute('aria-label',action+' '+label);
        b.addEventListener('click',()=>{
          const i=index+1,j=i+delta;
          [p.barOrder[i],p.barOrder[j]]=[p.barOrder[j],p.barOrder[i]];
          notify();drawBarOrder();
          barOrderList.children[index+delta]?.querySelector(delta<0?'.custom-move:first-child':'.custom-move:last-child')?.focus();
        });controls.append(b);
      }
      row.append(controls);barOrderList.append(row);
    });
  }
  function drawHome(){
    homeList.replaceChildren();
    p.homeOrder.forEach((id,index)=>{
      const row=make('div','custom-home-row'),l=make('label','custom-check'),i=make('input');
      i.type='checkbox';i.checked=p.homeItems.includes(id);
      i.addEventListener('change',()=>{p.homeItems=i.checked?[...p.homeItems,id]:p.homeItems.filter(x=>x!==id);notify()});
      l.append(i,make('span','',HOME_ITEMS.find(([v])=>v===id)[1]));
      const controls=make('div','custom-order');
      for(const [delta,text,label] of [[-1,'↑','Move up'],[1,'↓','Move down']]){
        const b=make('button','custom-move',text);b.type='button';
        b.disabled=index+delta<0||index+delta>=p.homeOrder.length;
        b.setAttribute('aria-label',label+' '+HOME_ITEMS.find(([v])=>v===id)[1]);
        b.addEventListener('click',()=>{
          [p.homeOrder[index],p.homeOrder[index+delta]]=[p.homeOrder[index+delta],p.homeOrder[index]];
          notify();drawHome();
          const newRow=homeList.children[index+delta];
          newRow?.querySelector(delta<0?'.custom-move:first-child':'.custom-move:last-child')?.focus();
        });controls.append(b);
      }
      row.append(l,controls);homeList.append(row);
    });
  }
  function drawPreview(){
    preview.dataset.size=p.barSize;preview.dataset.position=p.barPosition;preview.dataset.labels=p.barLabels;
    const order=[...p.barOrder,...BAR_ITEMS.map(([id])=>id).filter(id=>!p.barOrder.includes(id))];
    preview.replaceChildren(...order.map(id=>BAR_ITEMS.find(([v])=>v===id)).filter(([id])=>p.barItems.includes(id)).map(([id,label])=>{
      const item=make('span','custom-preview-item');item.append(icon(id),make('span','custom-preview-label',label));return item;
    }));
  }
  drawBarOrder();drawHome();drawPreview();
  return {value:()=>normalizeAppearance(p)};
}
