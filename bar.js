import {readAppearance} from './appearance.js';
let bar,nav,more,overflow,searchToggle,searchBox,searchInput,frame=0;
function queueLayout(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;layoutBar()});
}
export function refreshGalleryBar(){queueLayout()}
export function closeGalleryBar(restoreFocus=false){
  if(!bar)return;
  overflow.hidden=true;more.setAttribute('aria-expanded','false');
  bar.classList.remove('is-search-open');
  searchToggle.setAttribute('aria-expanded','false');searchToggle.setAttribute('aria-label','Open search');
  if(restoreFocus&&!more.hidden)more.focus();
}
export function focusGallerySearch(){
  if(!bar||searchBox.hidden)return false;
  if(matchMedia('(max-width: 720px)').matches){
    bar.classList.add('is-search-open');searchToggle.setAttribute('aria-expanded','true');searchToggle.setAttribute('aria-label','Close search');
  }
  overflow.hidden=true;more.setAttribute('aria-expanded','false');
  searchInput.focus();return true;
}
function layoutBar(){
  if(!bar||bar.classList.contains('is-search-open'))return;
  const prefs=readAppearance();
  closeGalleryBar();
  for(const item of bar.querySelectorAll('[data-bar-item]')){
    item.hidden=!prefs.barItems.includes(item.dataset.barItem);
  }
  const navItems=[...nav.children,...overflow.children];
  for(const id of prefs.barOrder){
    const item=navItems.find(x=>x.dataset.barItem===id);
    if(item)nav.append(item);
  }
  more.hidden=true;
  bar.classList.remove('use-icons');
  for(const item of navItems)item.classList.remove('show-label');
  const items=[...nav.children].filter(x=>!x.hidden);
  const total=list=>list.reduce((sum,x)=>sum+x.getBoundingClientRect().width,0)+Math.max(0,list.length-1)*4;
  if(prefs.barLabels==='icons'||(prefs.barLabels==='auto'&&total(items)>nav.clientWidth))bar.classList.add('use-icons');
  if(total(items)>nav.clientWidth+1){
    more.hidden=false;
    let used=0,cut=items.length;
    for(let i=0;i<items.length;i++){
      const width=items[i].getBoundingClientRect().width+(i?4:0);
      if(used+width>nav.clientWidth+1&&i>0){cut=i;break}
      used+=width;
    }
    for(const item of items.slice(cut))overflow.append(item);
    more.hidden=overflow.children.length===0;
  }
  more.classList.toggle('has-active',[...overflow.children].some(x=>x.classList.contains('is-active')));
  if(prefs.barLabels==='auto'&&bar.classList.contains('use-icons')){
    const visible=[...nav.children].filter(x=>!x.hidden);
    const priority=[...visible.filter(x=>x.classList.contains('is-active')),...visible.filter(x=>!x.classList.contains('is-active'))];
    for(const item of priority){
      item.classList.add('show-label');
      if(total(visible)>nav.clientWidth+1)item.classList.remove('show-label');
    }
  }
}
export function initGalleryBar(){
  bar=document.querySelector('#sidebar');nav=document.querySelector('#bar-nav');
  more=document.querySelector('#bar-more');overflow=document.querySelector('#bar-overflow');
  searchToggle=document.querySelector('#bar-search-toggle');searchBox=document.querySelector('#bar-search');
  searchInput=document.querySelector('#search-input');
  if(!bar||!nav||!more||!overflow||!searchToggle||!searchBox)return;
  more.addEventListener('click',()=>{
    const open=overflow.hidden;
    overflow.hidden=!open;more.setAttribute('aria-expanded',String(open));
    if(open)overflow.querySelector('button')?.focus();
  });
  searchToggle.addEventListener('click',()=>{
    if(bar.classList.contains('is-search-open')){closeGalleryBar();searchToggle.focus()}
    else focusGallerySearch();
  });
  nav.addEventListener('click',e=>{if(e.target.closest('button'))closeGalleryBar()});
  overflow.addEventListener('click',e=>{
    const item=e.target.closest('button');
    if(item)closeGalleryBar(!!item.dataset.view);
  });
  document.addEventListener('click',e=>{if(!bar.contains(e.target))closeGalleryBar()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&(!overflow.hidden||bar.classList.contains('is-search-open'))){
      const searching=bar.classList.contains('is-search-open');
      closeGalleryBar(true);if(searching)searchToggle.focus();
    }
  });
  document.addEventListener('ghostly:appearance',queueLayout);
  if('ResizeObserver' in window)new ResizeObserver(queueLayout).observe(bar);
  window.addEventListener('resize',()=>{
    if(!matchMedia('(max-width: 720px)').matches)closeGalleryBar();
    queueLayout();
  });
  layoutBar();
}
