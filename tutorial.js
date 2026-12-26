import {primeGuideAudio,playGuideBlip} from './sounds.js';
const pendingKey='ghostly.tutorial.pending';
const steps=[
  [['#dashboard-title'],'Your Home','Welcome home! Your Gallery activity, saved finds, and interests come together here.'],
  [['#bar-nav'],'Navigation','This bar takes you around the Gallery. Scroll sideways to see more links when space is tight.'],
  [['[data-view="recommended"]','#bar-nav'],'For you','Explore recommendations shaped by the interests you chose during setup.'],
  [['#search-input','#bar-search-toggle','#bar-nav'],'Search','Search for assets by name or keyword. Press the slash key to jump to search.'],
  [['#filter-toggle','#bar-nav'],'Filters','When browsing a collection, use Filter beside Sort to narrow results by category, style, and other details.'],
  [['[data-view="wallpapers"]','#bar-nav'],'Desktop and phone','Browse desktop wallpapers and phone wallpapers in their own sections.'],
  [['[data-view="cursors"]','#bar-nav'],'Cursors and icons','Explore cursor packs and icon packs from the navigation bar.'],
  [['[data-view="collections"]','#bar-nav'],'Collections','Find curated collections and packages together in one place.'],
  [['[data-view="favorites"]','#bar-nav'],'Favourites','Save assets you love with the heart. Your favourites are waiting here.'],
  [['#settings-open'],'Settings','Make the Gallery yours with themes, fonts, and layout options. You can also back up your local profile here.']
];
const phoneSteps=[
  [['#dashboard-title'],'Your Home','Your activity and saved finds live here.'],
  [['#bar-nav'],'Navigation','Swipe along the dock to explore Gallery sections.'],
  [['#bar-search-toggle','#search-input','#bar-nav'],'Find assets','Use search to find a name. Filter and Sort are beside the results.'],
  [['#settings-open'],'Settings','Choose your theme, dock position, and layout here.']
];
const ghost=`<svg viewBox="0 0 180 190" aria-hidden="true">
  <defs><linearGradient id="tour-ghost-fill" x2=".8" y2="1"><stop stop-color="var(--text)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
  <g class="tour-point-right">
    <path d="M132 99 Q144 93 154 96 L167 96 Q173 96 173 101 Q173 105 167 106 L158 108 Q163 112 159 117 Q155 122 148 119 L134 115Z" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M158 108l-5 2" fill="none" stroke="var(--line)" stroke-width="2" stroke-linecap="round"/>
  </g>
  <g class="tour-point-left" transform="translate(180 0) scale(-1 1)">
    <path d="M132 99 Q144 93 154 96 L167 96 Q173 96 173 101 Q173 105 167 106 L158 108 Q163 112 159 117 Q155 122 148 119 L134 115Z" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3" stroke-linejoin="round"/>
    <path d="M158 108l-5 2" fill="none" stroke="var(--line)" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path class="tour-idle-left" d="M42 103 Q29 105 30 115 Q31 124 43 123 L51 115Z" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3"/>
  <path class="tour-idle-right" d="M138 103 Q151 105 150 115 Q149 124 137 123 L129 115Z" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3"/>
  <path d="M35 156V80C35 37 58 16 90 16s57 23 57 64v76q-9 19-23 3-12 21-24 2-13 21-25 0-13 17-23-2-12 15-17-3Z" fill="url(#tour-ghost-fill)" stroke="var(--line)" stroke-width="3"/>
  <g fill="var(--bg)"><ellipse cx="70" cy="79" rx="8" ry="13"/><ellipse cx="108" cy="79" rx="8" ry="13"/></g>
  <path class="tour-mouth-smile" d="M79 105q10 10 21 0" fill="none" stroke="var(--bg)" stroke-width="4" stroke-linecap="round"/>
  <ellipse class="tour-mouth-talk" cx="90" cy="109" rx="8" ry="5" fill="var(--bg)"/>
</svg>`;

export function startPendingTutorial(){
  let stored;
  try{stored=sessionStorage.getItem(pendingKey)}catch{return}
  if(stored!==null)setTimeout(()=>begin(Number(stored)||0),850);
}
function begin(initial){
  if(document.querySelector('#gallery-tutorial'))return;
  const phone=matchMedia('(max-width: 720px)').matches;
  const tourSteps=phone?phoneSteps:steps;
  const dialog=document.createElement('dialog');
  dialog.id='gallery-tutorial';dialog.className='gallery-tutorial';
  dialog.setAttribute('aria-labelledby','tour-title');
  dialog.setAttribute('aria-describedby','tour-description');
  dialog.innerHTML=`<div class="tour-spotlight" aria-hidden="true"></div>
    <svg class="tour-line" aria-hidden="true"><path/></svg>
    <div class="tour-ghost" aria-hidden="true">${ghost}</div>
    <section class="tour-card">
      <p class="eyebrow" id="tour-count"></p><h2 id="tour-title"></h2>
      <p class="sr-only" id="tour-description" aria-live="polite"></p>
      <p class="tour-transcript" aria-hidden="true"></p>
      <div class="tour-next"><span class="tour-key-hint"><kbd>Space</kbd> <span>Press Space for Next</span></span><button class="tour-next-button" type="button" hidden>Next</button></div>
    </section>`;
  document.body.append(dialog);
  const spot=dialog.querySelector('.tour-spotlight'),line=dialog.querySelector('.tour-line path');
  const guide=dialog.querySelector('.tour-ghost');
  const card=dialog.querySelector('.tour-card'),transcript=dialog.querySelector('.tour-transcript');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index=Math.max(0,Math.min(tourSteps.length-1,initial)),target=null,x=-180,y=100;
  let leaving=false,finishTime=0,frame=0,voiceTimer=0,revision=0;
  function findTarget(selectors){
    for(const selector of selectors){
      for(const el of document.querySelectorAll(selector)){
        const r=el.getBoundingClientRect();
        if(r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden')return el;
      }
    }
    return null;
  }
  function revealDialogue(description){
    ++revision;
    clearInterval(voiceTimer);
    dialog.classList.remove('is-talking');
    transcript.textContent='';
    let shown=0;
    if(reduced){
      transcript.textContent=description;
      playGuideBlip('a',index);
      return;
    }
    dialog.classList.add('is-talking');
    voiceTimer=setInterval(()=>{
      const character=description[shown++];
      transcript.textContent=description.slice(0,shown);
      if(character&&!/\s|[.,!?;:]/.test(character)&&shown%3===0){
        playGuideBlip(character,shown);
      }
      if(shown>=description.length){
        clearInterval(voiceTimer);
        dialog.classList.remove('is-talking');
      }
    },48);
  }
  function showStep(){
    const [selectors,title,description]=tourSteps[index];
    target=findTarget(selectors)||document.querySelector('#bar-nav')||document.querySelector('#dashboard-title');
    dialog.querySelector('#tour-count').textContent='GALLERY GUIDE · '+(index+1)+' / '+tourSteps.length;
    dialog.querySelector('#tour-title').textContent=title;
    dialog.querySelector('#tour-description').textContent=description;
    dialog.querySelector('.tour-key-hint>span').textContent=index===tourSteps.length-1?'Press Space to finish':'Press Space for Next';
    dialog.querySelector('.tour-next-button').textContent=index===tourSteps.length-1?'Finish':'Next';
    try{sessionStorage.setItem(pendingKey,String(index))}catch{}
    revealDialogue(description);
    if(!target)return;
    const nav=target.closest('#bar-nav');
    if(nav&&target!==nav){
      const a=target.getBoundingClientRect(),b=nav.getBoundingClientRect();
      if(a.left<b.left)nav.scrollLeft+=a.left-b.left-6;
      if(a.right>b.right)nav.scrollLeft+=a.right-b.right+6;
    }
    target.scrollIntoView({block:'center',inline:'nearest',behavior:reduced?'instant':'smooth'});
  }
  function leave(){
    leaving=true;finishTime=performance.now();revision++;
    clearInterval(voiceTimer);
    dialog.classList.remove('is-talking');
    if(reduced)finish();
  }
  function finish(){
    cancelAnimationFrame(frame);clearInterval(voiceTimer);
    document.removeEventListener('keydown',onKey,true);
    try{sessionStorage.removeItem(pendingKey)}catch{}
    dialog.close();dialog.remove();window.scrollTo({top:0,behavior:'instant'});
  }
  function advance(){
    if(leaving)return;
    primeGuideAudio();
    if(index===tourSteps.length-1)leave();
    else{index++;showStep()}
  }
  function onKey(event){
    if(!dialog.open||phone)return;
    event.preventDefault();event.stopImmediatePropagation();
    if((event.code==='Space'||event.key===' ')&&!event.repeat&&!leaving){
      advance();
    }
  }
  const clamp=(v,min,max)=>Math.max(min,Math.min(Math.max(min,max),v));
  function placeCard(gx,gy,size,w,h,rect){
    const cw=card.offsetWidth,ch=card.offsetHeight,gap=10;
    const options=[
      [gx+size+gap,gy,'right'],[gx-cw-gap,gy,'left'],
      [gx+(size-cw)/2,gy+size+gap,'below'],[gx+(size-cw)/2,gy-ch-gap,'above']
    ];
    let best=null,score=Infinity;
    for(const [rawX,rawY,side] of options){
      const cx=clamp(rawX,8,w-cw-8),cy=clamp(rawY,8,h-ch-8);
      const overlap=(a,b,c,d)=>Math.max(0,Math.min(cx+cw,c)-Math.max(cx,a))*Math.max(0,Math.min(cy+ch,d)-Math.max(cy,b));
      const value=overlap(gx,gy,gx+size,gy+size)*5+
        overlap(rect.left,rect.top,rect.right,rect.bottom)*2+
        Math.abs(cx-rawX)+Math.abs(cy-rawY)+(side==='right'||side==='left'?0:8);
      if(value<score){score=value;best=[cx,cy,side]}
    }
    card.style.left=best[0]+'px';card.style.top=best[1]+'px';card.dataset.side=best[2];
  }
  function tick(now){
    if(leaving&&now-finishTime>850){finish();return}
    if(target){
      const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight;
      const left=Math.max(0,r.left-5),top=Math.max(0,r.top-5);
      const right=Math.min(w,r.right+5),bottom=Math.min(h,r.bottom+5);
      const visible=right>left&&bottom>top;
      spot.style.visibility=visible?'visible':'hidden';
      Object.assign(spot.style,{left:left+'px',top:top+'px',width:Math.max(0,right-left)+'px',height:Math.max(0,bottom-top)+'px'});
      const size=Math.min(115,w*.24),tx=(left+right)/2,ty=(top+bottom)/2;
      let gx=tx>w/2?left-size-24:right+24,gy=ty-size/2;
      if(gx<8||gx+size>w-8){gx=clamp(tx-size/2,8,w-size-8);gy=top>size+12?top-size-12:bottom+12}
      gx=clamp(gx,8,w-size-8);
      const usableHeight=phone?Math.max(size+16,h-card.offsetHeight-32):h;
      gy=clamp(gy,8,usableHeight-size-8);
      if(leaving){gx=w+size;gy=y}
      const factor=reduced?1:leaving?.12:.13;
      x+=(gx-x)*factor;y+=(gy-y)*factor;
      Object.assign(guide.style,{width:size+'px',transform:'translate('+x+'px,'+y+'px)'});
      const pointsLeft=tx<x+size/2;
      guide.classList.toggle('points-left',pointsLeft);
      const px=clamp(tx,10,w-10),py=clamp(ty,10,h-10);
      line.setAttribute('d','M '+(x+size/2)+' '+(y+size/2)+' Q '+((x+size/2+px)/2)+' '+(Math.min(y,py)-16)+' '+px+' '+py);
      if(!phone)placeCard(x,y,size,w,h,r);
      dialog.classList.toggle('tour-leaving',leaving);
    }
    frame=requestAnimationFrame(tick);
  }
  dialog.addEventListener('cancel',event=>event.preventDefault());
  dialog.addEventListener('pointerdown',primeGuideAudio);
  const nextButton=dialog.querySelector('.tour-next-button');
  nextButton.hidden=!phone;
  dialog.querySelector('.tour-key-hint').hidden=phone;
  if(phone)nextButton.addEventListener('click',advance);
  dialog.showModal();document.addEventListener('keydown',onKey,true);
  showStep();frame=requestAnimationFrame(tick);
}
