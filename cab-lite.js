/* Лёгкая замена gsap и Kit для демо-кабинета: только то, что кабинету нужно */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.Kit={reduce,lenis:null,ready(f){f&&f()},start(){},stop(){},hold(){},release(){}};
const EASE={'expo.out':t=>t>=1?1:1-Math.pow(2,-10*t),'power3.out':t=>1-Math.pow(1-t,3),'power2.out':t=>1-(1-t)*(1-t)};
const CSS='cubic-bezier(.16,1,.3,1)';
const list=t=>typeof t==='string'?[...document.querySelectorAll(t)]:(t instanceof Element?[t]:[...t]);
const SKIP=['duration','delay','ease','stagger','clearProps','onUpdate','onComplete'];
const isEl=t=>typeof t==='string'||t instanceof Element||t instanceof NodeList||t instanceof HTMLCollection||Array.isArray(t);
const tf=o=>{const a=[];if(o.y!=null)a.push(`translateY(${o.y}px)`);if(o.x!=null)a.push(`translateX(${o.x}px)`);if(o.scale!=null)a.push(`scale(${o.scale})`);return a.join(' ')};
window.gsap={
  from(t,o){if(reduce)return;list(t).forEach((el,i)=>{const k={};const T=tf(o);if(T)k.transform=T;if(o.opacity!=null)k.opacity=o.opacity;
    el.animate([k,{transform:'none',opacity:getComputedStyle(el).opacity}],{duration:(o.duration??.5)*1000,delay:((o.delay||0)+(o.stagger||0)*i)*1000,easing:CSS,fill:'backwards'})})},
  to(t,o){
    if(!isEl(t)){const keys=Object.keys(o).filter(k=>!SKIP.includes(k)&&typeof o[k]==='number');const from={};keys.forEach(k=>from[k]=+t[k]||0);
      const d=(o.duration??.5)*1000,t0=performance.now()+(o.delay||0)*1000,e=EASE[o.ease]||EASE['power3.out'];
      const step=now=>{const x=Math.min(1,Math.max(0,(now-t0)/d)),v=e(x);keys.forEach(k=>t[k]=from[k]+(o[k]-from[k])*v);o.onUpdate&&o.onUpdate();if(x<1)requestAnimationFrame(step);else o.onComplete&&o.onComplete()};
      requestAnimationFrame(step);return}
    list(t).forEach((el,i)=>{const k={};for(const p in o)if(!SKIP.includes(p))k[p]=o[p];const T=tf(o);if(T){k.transform=T;delete k.x;delete k.y;delete k.scale}
      const a=el.animate([k],{duration:(o.duration??.5)*1000,delay:((o.delay||0)+(o.stagger||0)*i)*1000,easing:CSS,fill:'forwards'});
      a.onfinish=()=>{Object.assign(el.style,k);a.cancel();o.onComplete&&o.onComplete()}})}
};
})();
