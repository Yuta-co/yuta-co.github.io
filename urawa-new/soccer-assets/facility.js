(()=>{'use strict';const section=document.querySelector('.facility');if(!section)return;
const carousel=section.querySelector('.facility-carousel'), rail=section.querySelector('.facility-grid');
const controls=section.querySelector('.facility-controls'), prev=section.querySelector('[data-gym-prev]'), next=section.querySelector('[data-gym-next]'), counter=section.querySelector('[data-gym-count]');
if(!carousel||!rail||!controls||!prev||!next||!counter)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), cards=[...rail.children];let current=0,timer=0;
if(cards.length>1){
  carousel.classList.add('is-sliding');controls.hidden=false;rail.tabIndex=0;
  function set(n){current=n;counter.textContent=String(n+1).padStart(2,'0');prev.disabled=n===0;next.disabled=n===cards.length-1;}
  function go(n){n=Math.max(0,Math.min(cards.length-1,n));set(n);rail.scrollTo({left:n*rail.clientWidth,behavior:reduce.matches?'auto':'smooth'});}
  prev.addEventListener('click',()=>go(current-1));next.addEventListener('click',()=>go(current+1));
  rail.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();go(e.key==='Home'?0:e.key==='End'?cards.length-1:current+(e.key==='ArrowLeft'?-1:1));});
  rail.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>set(Math.max(0,Math.min(cards.length-1,Math.round(rail.scrollLeft/rail.clientWidth)))),135);},{passive:true});
  set(0);
}
if(!reduce.matches&&'IntersectionObserver'in window){
  const obs=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.remove('is-reveal-pending');obs.unobserve(x.target);}}),{threshold:.05});
  section.querySelectorAll('[data-gym-reveal]').forEach(x=>{if(x.getBoundingClientRect().top>window.innerHeight+24){x.classList.add('is-reveal-pending');obs.observe(x);}});
}
})();