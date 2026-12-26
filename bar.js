import {readAppearance} from './appearance.js';

let bar,nav,searchToggle,searchBox,searchInput,frame=0;
function queueLayout(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;layoutBar()});
}
export function refreshGalleryBar(){queueLayout()}
export function closeGalleryBar(restoreFocus=false){
  if(!bar)return;
  const wasSearching=bar.classList.contains('is-search-open');
  bar.classList.remove('is-search-open');
  searchToggle.setAttribute('aria-expanded','false');
  searchToggle.setAttribute('aria-label','Open search');
  if(restoreFocus&&wasSearching)searchToggle.focus();
}
export function focusGallerySearch(){
  if(!bar||searchBox.hidden)return false;
  const prefs=readAppearance();
  if(prefs.barLabels==='auto'||['left','right'].includes(prefs.barPosition)||matchMedia('(max-width: 720px)').matches){
    bar.classList.add('is-search-open');
    searchToggle.setAttribute('aria-expanded','true');
    searchToggle.setAttribute('aria-label','Close search');
  }
  searchInput.focus();return true;
}
function layoutBar(){
  if(!bar)return;
  const prefs=readAppearance();
  for(const item of bar.querySelectorAll('[data-bar-item]')){
    item.hidden=!prefs.barItems.includes(item.dataset.barItem);
  }
  const items=[...nav.children];
  for(const id of prefs.barOrder){
    const item=items.find(x=>x.dataset.barItem===id);
    if(item)nav.append(item);
  }
  bar.classList.toggle('use-icons',prefs.barLabels!=='both');
  for(const item of items)item.classList.remove('show-label');
  if(prefs.barLabels==='auto'){
    for(const item of nav.children){
      item.classList.toggle('show-label',item.classList.contains('is-active'));
    }
  }
}
export function initGalleryBar(){
  bar=document.querySelector('#sidebar');nav=document.querySelector('#bar-nav');
  searchToggle=document.querySelector('#bar-search-toggle');
  searchBox=document.querySelector('#bar-search');searchInput=document.querySelector('#search-input');
  if(!bar||!nav||!searchToggle||!searchBox)return;
  searchToggle.addEventListener('click',()=>{
    if(bar.classList.contains('is-search-open'))closeGalleryBar(true);
    else focusGallerySearch();
  });
  bar.addEventListener('wheel',event=>{
    if(nav.scrollWidth<=nav.clientWidth+1||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
    const scale=event.deltaMode===1?16:event.deltaMode===2?nav.clientWidth:1;
    const delta=event.deltaY*scale;
    const atEnd=nav.scrollLeft+nav.clientWidth>=nav.scrollWidth-1;
    if((delta>0&&!atEnd)||(delta<0&&nav.scrollLeft>0)){
      event.preventDefault();nav.scrollLeft+=delta;
    }
  },{passive:false});
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&bar.classList.contains('is-search-open'))closeGalleryBar(true);
  });
  document.addEventListener('ghostly:appearance',queueLayout);
  if('ResizeObserver' in window)new ResizeObserver(queueLayout).observe(bar);
  if(window.visualViewport){
    const updateViewport=()=>{
      const viewport=window.visualViewport;
      const inset=bar.classList.contains('is-search-open')
        ? Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop) : 0;
      document.documentElement.style.setProperty('--mobile-keyboard-offset',inset+'px');
    };
    window.visualViewport.addEventListener('resize',updateViewport);
    window.visualViewport.addEventListener('scroll',updateViewport);
    searchInput.addEventListener('focus',updateViewport);
    searchInput.addEventListener('blur',()=>document.documentElement.style.setProperty('--mobile-keyboard-offset','0px'));
  }
  window.addEventListener('resize',()=>{
    if(!matchMedia('(max-width: 720px)').matches)closeGalleryBar();
    queueLayout();
  });
  layoutBar();
}
