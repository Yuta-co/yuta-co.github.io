(()=>{const reduce=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-carousel]').forEach(car=>{
const rail=car.querySelector('.rail'), slides=[...rail.querySelectorAll('[data-slide]')], dots=[...car.querySelectorAll('[data-goto]')], prev=car.querySelector('[data-dir="-1"]'), next=car.querySelector('[data-dir="1"]');
let active=0, timer; const current=car.querySelector('[data-current]'), count=car.querySelector('[data-count]'); const items=()=>{const edge=rail.getBoundingClientRect().left;return slides.map(el=>Math.round(el.getBoundingClientRect().left-edge+rail.scrollLeft));};
const sync=()=>{const gaps=items().map(x=>Math.abs(rail.scrollLeft-x)); const old=active; active=gaps.indexOf(Math.min(...gaps)); if(old!==active){slides[old].querySelector('video')?.pause(); if(current)current.textContent=slides[active].dataset.slideTitle;if(count)count.textContent=String(active+1).padStart(2,'0');} dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===active)));prev.disabled=active===0;next.disabled=active===slides.length-1;};
const go=i=>rail.scrollTo({left:items()[Math.max(0,Math.min(slides.length-1,i))],behavior:reduce.matches?'instant':'smooth'});
dots.forEach((dot,i)=>dot.addEventListener('click',()=>go(i)));
prev.addEventListener('click',()=>go(active-1));next.addEventListener('click',()=>go(active+1));
rail.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1));}});
rail.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(sync,50);},{passive:true});
addEventListener('resize',sync,{passive:true});sync();
});
document.querySelectorAll('[data-review-dir]').forEach(btn=>{
  btn.addEventListener('click',()=>{const grid=document.querySelector('.reviews-grid'),card=grid.querySelector('figure');grid.scrollBy({left:Number(btn.dataset.reviewDir)*(card.offsetWidth+14),behavior:reduce.matches?'instant':'smooth'});});
});
document.querySelectorAll('.drill-media video').forEach(video=>{
  video.addEventListener('play',()=>document.querySelectorAll('.drill-media video').forEach(other=>{if(other!==video)other.pause();}));
});
// Keep the same centered CTA available without showing two at once.
const floating=document.querySelector('.floating'), inline=[...document.querySelectorAll('.cta:not([data-cta="sticky"])')];
if(floating){
 let queued=false;
 const update=()=>{queued=false;const safeBottom=innerHeight-floating.offsetHeight-8;const hide=inline.some(a=>{const r=a.getBoundingClientRect();return r.top>=0&&r.bottom<=safeBottom;});floating.classList.toggle('duplicate',hide);floating.toggleAttribute('inert',hide);};
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});update();
}
})();

/* Render a lightweight poster first, then play only visible, selected motion. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), hero=document.querySelector('[data-fv-video]');
 if(hero){
  let visible=false, loaded=false, fallback, usingWebm=false;
  const refresh=()=>{
   if(!visible||document.hidden||reduce.matches){hero.pause();return;}
   if(!loaded){
    const mobile=matchMedia('(max-width:700px)').matches;
    fallback=mobile?hero.dataset.mobile:hero.dataset.src;
    const webm=mobile?hero.dataset.webmMobile:hero.dataset.webm;
    const capabilities=navigator.connection;
    if(capabilities?.saveData)return;
    usingWebm=!!webm&&hero.canPlayType('video/webm; codecs="vp9"')!=='';
    loaded=true;hero.src=usingWebm?webm:fallback;
   }
   hero.muted=true;hero.play().catch(()=>hero.classList.remove('is-playing'));
  };
  hero.addEventListener('playing',()=>hero.classList.add('is-playing'));
  hero.addEventListener('error',()=>{
   hero.classList.remove('is-playing');
   if(usingWebm){usingWebm=false;hero.src=fallback;refresh();}
  });
  const start=()=>{if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()},{threshold:.15}).observe(hero.parentElement);else{visible=true;refresh()}};
  if(document.readyState==='complete')requestAnimationFrame(start);else addEventListener('load',start,{once:true});
  document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);
 }
 const rail=document.querySelector('.training-rail');
 if(!rail)return;
 const cards=[...rail.querySelectorAll('[data-slide]')];let visible=false,timer;
 const refresh=()=>{
  const x=rail.getBoundingClientRect().left;
  const nearest=cards.reduce((best,c)=>Math.abs(c.getBoundingClientRect().left-x)<Math.abs(best.getBoundingClientRect().left-x)?c:best,cards[0]);
  const next=nearest?.querySelector('video'), play=visible&&!document.hidden&&!reduce.matches;
  for(const c of cards){const v=c.querySelector('video');if(v&&(v!==next||!play)&&!v.paused)v.pause();}
  if(!play||!next)return;
  if(!next.getAttribute('src'))next.src=next.dataset.loopSrc;
  next.muted=true;
  if(next.paused)next.play().catch(()=>{});
 };
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()},{threshold:.27}).observe(rail);
 else{visible=true;refresh()}
 rail.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(refresh,100)},{passive:true});
 document.addEventListener('visibilitychange',refresh);reduce.addEventListener('change',refresh);
})();

/* Local-only prototype: no personal inputs, network request or submission. */
(()=>{
 const root=document.querySelector('#book-demo');if(!root)return;
 const days=[...root.querySelectorAll('[data-demo-day]')],out=root.querySelector('.demo-times'),confirm=root.querySelector('.demo-confirm'),result=root.querySelector('.demo-result');
 if(!out||!confirm||!result)return;
 const next=root.querySelector('[data-demo-next]'),schedule=root.querySelector('#demo-schedule');
 if(next&&schedule)next.addEventListener('click',()=>{
  schedule.hidden=false;next.setAttribute('aria-expanded','true');days[0]?.focus();
 });
 let day='',time='';
 for(const b of days)b.addEventListener('click',()=>{
  days.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  day=b.dataset.dayLabel;time='';confirm.disabled=true;result.textContent=day+'の開始時間を選んでください。';
  out.replaceChildren(...b.dataset.times.split('|').map(value=>{
   const t=document.createElement('button');t.type='button';t.textContent=value;t.setAttribute('aria-pressed','false');
   t.addEventListener('click',()=>{for(const x of out.children)x.setAttribute('aria-pressed',String(x===t));time=value;confirm.disabled=false;result.textContent=day+' '+time+' を選択中（サンプル）';});return t;
  }));
 });
 confirm.addEventListener('click',()=>{if(day&&time){
  const concern=root.querySelector('input[name="demo-concern"]:checked')?.value;
  result.textContent=(concern?'相談したいこと：'+concern+'。':'')+'選択日時：'+day+' '+time+'。予約・送信はされません。';
 }});
})();

(() => {
 const disclosure = document.querySelector('.site-menu');
 if (!disclosure) return;
 const trigger = disclosure.querySelector('summary');
 disclosure.addEventListener('click', (e) => {
  if (e.target.closest('nav a')) disclosure.open = false;
 });
 document.addEventListener('keydown', (e) => {
  if (!disclosure.open || e.key !== 'Escape') return;
  disclosure.open = false;
  trigger.focus();
 });
 document.addEventListener('pointerdown', (e) => {
  if (disclosure.open && !disclosure.contains(e.target)) disclosure.open = false;
 });
})();

(() => {
 const rail=document.getElementById('play-photo-rail');
 const region=rail?.closest('.photo-play');
 const prev=region?.querySelector('[data-play-step="-1"]');
 const next=region?.querySelector('[data-play-step="1"]');
 const toggle=region?.querySelector('[data-play-auto]');
 if(!rail||!prev||!next||!toggle)return;
 const cards=[...rail.children], count=cards.length;
 if(count<2)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 for(const card of cards.slice(0,5)){
  const clone=card.cloneNode(true);
  clone.classList.add('play-photo-clone');
  clone.setAttribute('aria-hidden','true');
  rail.append(clone);
 }
 let inView=false, hover=false, interacting=false, paused=false, delay, settle, busy=false;
 const stride=()=>rail.children[1].getBoundingClientRect().left-rail.children[0].getBoundingClientRect().left;
 const offset=()=>rail.children[count].getBoundingClientRect().left-rail.children[0].getBoundingClientRect().left;
 const snap=(x, smooth=false)=>rail.scrollTo({left:x,behavior:smooth&&!reduced.matches?'smooth':'instant'});
 const syncToggle=()=>{
  toggle.hidden=reduced.matches;
  toggle.textContent=paused?'自動送りを再開':'自動送りを停止';
 };
 const isRunning=()=>inView&&!document.hidden&&!hover&&!interacting&&!paused&&!reduced.matches&&!region.matches(':focus-within');
 const arm=()=>{
  clearTimeout(delay);
  if(isRunning())delay=setTimeout(()=>move(1),5200);
 };
 const normalize=()=>{
  clearTimeout(settle);
  const edge=offset();
  if(edge>0&&rail.scrollLeft>=edge-2)snap(Math.max(0,rail.scrollLeft-edge));
  busy=false;
  arm();
 };
 const scheduleNormalize=()=>{clearTimeout(settle);settle=setTimeout(normalize,170)};
 function move(direction){
  const step=stride();if(busy||step<=0){arm();return;}
  clearTimeout(delay);const idx=Math.round(rail.scrollLeft/step);
  if(direction<0&&idx===0){snap((count-1)*step);arm();return;}
  busy=true;snap(Math.min(count,Math.max(0,idx+direction))*step,true);
  scheduleNormalize();
 }
 prev.addEventListener('click',()=>move(-1));
 next.addEventListener('click',()=>move(1));
 toggle.addEventListener('click',()=>{paused=!paused;syncToggle();arm()});
 rail.addEventListener('scroll',scheduleNormalize,{passive:true});
 rail.addEventListener('pointerdown',()=>{interacting=true;arm()},{passive:true});
 window.addEventListener('pointerup',()=>{interacting=false;arm()},{passive:true});
 window.addEventListener('pointercancel',()=>{interacting=false;arm()},{passive:true});
 region.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;arm()}});
 region.addEventListener('pointerleave',()=>{hover=false;arm()});
 region.addEventListener('focusin',arm);
 region.addEventListener('focusout',()=>requestAnimationFrame(arm));
 reduced.addEventListener('change',()=>{syncToggle();arm()});
 document.addEventListener('visibilitychange',arm);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;arm()},{threshold:.2}).observe(region);
 else {inView=true;arm();}
 syncToggle();
})();
