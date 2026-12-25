const pendingKey='ghostly.tutorial.pending';
const steps=[
  ['#dashboard-title','Your Home','Your Home brings your activity, saved assets, and interests together.'],
  ['#bar-nav','Navigation','Use this bar to explore collections and move between Gallery sections. Scroll along it when more items are available.'],
  ['#search-input, #bar-search-toggle','Search','Find assets by name or keyword using the search control.'],
  ['#filter-toggle','Filters','Narrow the collection by type, style, category, and other details.'],
  ['#settings-open','Settings','Change your theme, typography, navigation, and Home layout here.'],
  ['#dashboard-saved-grid','Recently saved','Your favourites appear here when you save an asset.']
];
const ghost=`<svg viewBox="0 0 180 190" aria-hidden="true">
  <defs><linearGradient id="tour-ghost-fill" x2=".8" y2="1"><stop stop-color="var(--text)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
  <g class="tour-ghost-hand tour-hand-left"><path d="M42 101q-17-9-25 4t10 19l18-6" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3"/></g>
  <g class="tour-ghost-hand tour-hand-right"><path d="M139 96q18-12 27-4t-1 15q-5 13-22 14" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3"/></g>
  <path d="M35 156V80C35 37 58 16 90 16s57 23 57 64v76q-9 19-23 3-12 21-24 2-13 21-25 0-13 17-23-2-12 15-17-3Z" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3"/>
  <g fill="var(--bg)"><ellipse cx="70" cy="79" rx="8" ry="13"/><ellipse cx="108" cy="79" rx="8" ry="13"/></g>
  <path d="M79 105q10 10 21 0" fill="none" stroke="var(--bg)" stroke-width="4" stroke-linecap="round"/>
</svg>`;
const hand=`<svg viewBox="0 0 32 38" aria-hidden="true"><path d="M12 22V5q0-4 3-4t3 4v11l2-3q3-3 5 1 3-1 4 3 3 0 2 5l-3 9q-2 5-8 5h-5q-5 0-8-6l-5-9q-2-4 1-5 3-2 6 3l3 4Z" fill="var(--text)" stroke="var(--bg)" stroke-width="2" stroke-linejoin="round"/></svg>`;

export function startPendingTutorial(){
  let stored;
  try{stored=sessionStorage.getItem(pendingKey)}catch{return}
  if(stored===null)return;
  setTimeout(()=>begin(Number(stored)||0),850);
}
function begin(initial){
  if(document.querySelector('#gallery-tutorial'))return;
  const dialog=document.createElement('dialog');
  dialog.id='gallery-tutorial';dialog.className='gallery-tutorial';
  dialog.setAttribute('aria-labelledby','tour-title');dialog.setAttribute('aria-describedby','tour-description');
  dialog.innerHTML=`<div class="tour-spotlight" aria-hidden="true"></div>
    <svg class="tour-line" aria-hidden="true"><path/></svg>
    <div class="tour-pointer" aria-hidden="true">${hand}</div>
    <div class="tour-ghost" aria-hidden="true">${ghost}</div>
    <section class="tour-card" aria-live="polite"><p class="eyebrow" id="tour-count"></p>
      <h2 id="tour-title"></h2><p id="tour-description"></p>
      <div class="tour-next"><kbd>Space</kbd> <span>Press Space for Next</span></div>
    </section>`;
  document.body.append(dialog);
  const spot=dialog.querySelector('.tour-spotlight'),line=dialog.querySelector('.tour-line path');
  const guide=dialog.querySelector('.tour-ghost'),pointer=dialog.querySelector('.tour-pointer');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index=initial,target=null,x=-180,y=100,leaving=false,finishTime=0,frame=0;
  function findTarget(selector){
    return [...document.querySelectorAll(selector)].find(el=>{
      const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';
    });
  }
  function showStep(){
    while(index<steps.length&&!(target=findTarget(steps[index][0])))index++;
    if(index>=steps.length){leave();return}
    const [,title,description]=steps[index];
    dialog.querySelector('#tour-count').textContent='GALLERY GUIDE · '+(index+1)+' / '+steps.length;
    dialog.querySelector('#tour-title').textContent=title;
    dialog.querySelector('#tour-description').textContent=description;
    try{sessionStorage.setItem(pendingKey,String(index))}catch{}
    const nav=target.closest('#bar-nav');
    if(nav&&target!==nav){
      const a=target.getBoundingClientRect(),b=nav.getBoundingClientRect();
      if(a.left<b.left)nav.scrollLeft+=a.left-b.left-6;
      if(a.right>b.right)nav.scrollLeft+=a.right-b.right+6;
    }
    target.scrollIntoView({block:'center',inline:'nearest',behavior:reduced?'instant':'smooth'});
  }
  function leave(){
    leaving=true;finishTime=performance.now();
    if(reduced)finish();
  }
  function finish(){
    cancelAnimationFrame(frame);document.removeEventListener('keydown',onKey,true);
    try{sessionStorage.removeItem(pendingKey)}catch{}
    dialog.close();dialog.remove();
    window.scrollTo({top:0,behavior:'instant'});
  }
  function onKey(event){
    if(!dialog.open)return;
    event.preventDefault();event.stopImmediatePropagation();
    if((event.code==='Space'||event.key===' ')&&!event.repeat&&!leaving){
      index++;showStep();
    }
  }
  function tick(now){
    if(leaving&&now-finishTime>850){finish();return}
    if(target){
      const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight;
      const left=Math.max(0,r.left-5),top=Math.max(0,r.top-5);
      const right=Math.min(w,r.right+5),bottom=Math.min(h,r.bottom+5);
      const visible=right>left&&bottom>top;
      spot.style.visibility=pointer.style.visibility=visible?'visible':'hidden';
      Object.assign(spot.style,{left:left+'px',top:top+'px',width:Math.max(0,right-left)+'px',height:Math.max(0,bottom-top)+'px'});
      const size=Math.min(115,w*.25),tx=(left+right)/2,ty=(top+bottom)/2;
      const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
      let gx=tx>w/2?left-size-30:right+30;
      let gy=ty-size/2;
      if(gx<8||gx+size>w-8){
        gx=clamp(tx-size/2,8,w-size-8);
        gy=top>size+12?top-size-12:bottom+12;
      }
      gx=clamp(gx,8,w-size-8);gy=clamp(gy,8,Math.max(8,h-size-135));
      if(leaving){gx=w+size;gy=clamp(y,8,h-size-8)}
      const factor=reduced?1:leaving ? .12 : .13;
      x+=(gx-x)*factor;y+=(gy-y)*factor;
      Object.assign(guide.style,{width:size+'px',transform:'translate('+x+'px,'+y+'px)'});
      const px=clamp(tx,10,w-10),py=clamp(ty,10,h-10);
      const ax=x+size/2,ay=y+size/2;
      line.setAttribute('d','M '+ax+' '+ay+' Q '+((ax+px)/2)+' '+(Math.min(ay,py)-25)+' '+px+' '+py);
      pointer.style.transform='translate('+(px-10)+'px,'+(py-2)+'px)';
      dialog.classList.toggle('tour-leaving',leaving);
    }
    frame=requestAnimationFrame(tick);
  }
  dialog.addEventListener('cancel',event=>event.preventDefault());
  dialog.showModal();document.addEventListener('keydown',onKey,true);
  showStep();frame=requestAnimationFrame(tick);
}
