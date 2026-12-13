/* AKADEMIA v2 — лендинг */
(()=>{
const {$,$$,reduce,fine}=Kit;Kit.hold=!reduce;
const cl=gsap.utils.clamp;

/* ── калькулятор ── */
const cn=$('#cn');let calcV={a:0,b:0,s:0};
function calc(inst){const n=+cn.value;$('#cnV').textContent=n.toLocaleString('ru-RU');cn.style.setProperty('--v',((n-50)/(3000-50)*100)+'%');
  let A=0;$$('#svc input').forEach(i=>{if(i.checked)A+=+i.dataset.p+(+i.dataset.k)*n});const B=60+.01*n,S=Math.max(0,(A-B)*24);
  const to={a:A,b:B,s:S},mx=Math.max(A,B,1);$('#bA').style.width=(A/mx*100)+'%';$('#bB').style.width=(B/mx*100)+'%';
  const put=()=>{$('#oA').textContent='€ '+Math.round(calcV.a).toLocaleString('ru-RU');$('#oB').textContent='€ '+Math.round(calcV.b).toLocaleString('ru-RU');$('#sv').textContent='€ '+(Math.round(calcV.s/10)*10).toLocaleString('ru-RU')};
  if(inst||reduce){calcV=to;put()}else gsap.to(calcV,{...to,duration:.6,ease:'power3.out',onUpdate:put,overwrite:true})}
cn.addEventListener('input',()=>calc());$('#svc').addEventListener('change',()=>calc());calc(true);

/* ── сцена «три кабинета» ── */
const TXT='Me llamo Irina. Tengo un hermano y dos hermanas. Somos de Moscú, pero ahora vivimos en Valencia.';
const CMT='Отлично! Обратите внимание на порядок слов в третьем предложении.';
const CAP=[['Шаг 1 из 5 · ученик','Ирина пишет ответ на задание прямо под видеоуроком.'],['Шаг 2 из 5 · отправка','Работа сама попадает в очередь преподавателя. Никаких «скиньте в Телеграм».'],['Шаг 3 из 5 · преподаватель','Мария ставит оценку и пишет комментарий — в том же окне.'],['Шаг 4 из 5 · ученик','Ирине приходит уведомление: урок засчитан, следующий открыт.'],['Шаг 5 из 5 · админ','Доходимость и лента обновились сами. Админ видит школу целиком.']];
const pk=$('#pk'),flp=$('#flp'),pns=[$('#pS'),$('#pT'),$('#pA')];
let P={};
function pos(){const r0=flp.getBoundingClientRect(),c=el=>{const r=el.getBoundingClientRect();return [r.left-r0.left+r.width/2,r.top-r0.top+r.height/2]};
  P={a:c($('#sbS')),b:c($('#qI')),r:c($('#rgS'))}}
let step=-1;const mob=()=>innerWidth<=900;
function fly(f,A,B){if(f<=0||f>=1){pk.style.opacity=0;return}const e=gsap.parseEase('power2.inOut')(f);const x=A[0]+(B[0]-A[0])*e,y=A[1]+(B[1]-A[1])*e-Math.sin(Math.PI*f)*90;
  pk.style.opacity=1;pk.style.transform=`translate(${x-85}px,${y-26}px) rotate(${(f-.5)*-14}deg)`}
function draw(t){
  const L=Math.round(cl(0,1,t/.9)*TXT.length);$('#tat').textContent=TXT.slice(0,L);
  const sent=t>=1.05;const sb=$('#sbS');sb.classList.toggle('dn',sent);sb.textContent=sent?'Отправлено ✓':'Отправить на проверку';
  if(!mob()){if(t>1.1&&t<1.7)fly((t-1.1)/.6,P.a,P.b);else if(t>3.05&&t<3.65)fly((t-3.05)/.6,P.b,P.r);else pk.style.opacity=0}else pk.style.opacity=0;
  const qi=t>=1.65;$('#qI').style.opacity=qi?1:0;$('#qn').textContent='В очереди: '+(qi&&t<2.95?3:2);
  const ns=cl(0,5,Math.floor((t-2)/.11));$$('#stT i').forEach((s,k)=>s.classList.toggle('on',k<ns));
  $('#cmt').textContent=CMT.slice(0,Math.round(cl(0,1,(t-2.5)/.4)*CMT.length));
  const acc=t>=2.95,sbT=$('#sbT');sbT.style.background=acc?'#19B36B':t>=2.6?'#5B4BFF':'#2E2C45';sbT.textContent=acc?'Принято ✓':'Принять работу';
  const qs=$('#qIs');qs.textContent=acc?'5 ★':'новая';qs.className=acc?'ok':'';
  const k=cl(0,1,(t-3.6)/.3),pc=50+17*k;$('#rgS').setAttribute('stroke-dashoffset',(163.4*(1-pc/100)).toFixed(1));$('#rgT').textContent=Math.round(pc)+'%';
  const dn=t>=3.75;$('#stS').textContent=(dn?4:3)+' из 6 уроков';$('#m4').className=dn?'dn':'cu';$('#m4').firstChild.textContent=dn?'✓':'4';$('#m5').className=dn?'cu':'lk';$('#m5').firstChild.textContent=dn?'5':'🔒';
  const k2=cl(0,1,(t-4.1)/.4);$('#kA1').textContent=(k2>.5?69:68)+'%';$('#kA2').textContent=k2>.5?413:412;$('#bL').style.height=(30+18*k2)+'%';
  let nf=$('#fN');if(t>=4.3&&!nf){$('#feed').insertAdjacentHTML('afterbegin','<div class="nw" id="fN">Ирина К. завершила урок 4 · оценка 5</div>');if(!reduce)gsap.from('#fN',{y:-10,opacity:0,duration:.4})}else if(t<4.3&&nf)nf.remove();
  const s=Math.min(4,Math.floor(t));if(s!==step){step=s;const c=$('#flc');c.firstElementChild.textContent=CAP[s][0];c.children[1].textContent=CAP[s][1];$$('#flst i').forEach((x,j)=>x.classList.toggle('on',j<=s));
    const act=[0,1,1,0,2][s];pns.forEach((p,j)=>p.classList.toggle('on',j===act));
    if(!reduce)gsap.fromTo(c.children[1],{y:10,opacity:0},{y:0,opacity:1,duration:.4,overwrite:true});
    if(mob())gsap.to(pns,{xPercent:-100*act,x:-14*act,duration:reduce?0:.6,ease:'expo.out',overwrite:true});else gsap.set(pns,{xPercent:0,x:0})}}

const pl=$('.pl');
if(reduce){pl.classList.add('off');pos();draw(5);return}
draw(0);

/* ── прелоадер: из А в Б ── */
Kit.stop();
const path=$('#plp'),dot=$('#pld'),PL=path.getTotalLength(),o={f:0};
gsap.timeline({onComplete:()=>{pl.classList.add('off');Kit.start();Kit.release();intro()}})
 .from('.pl-in span',{yPercent:100,opacity:0,stagger:.1,duration:.6,ease:'expo.out'})
 .to(o,{f:1,duration:1.1,ease:'power2.inOut',onUpdate:()=>{const p=path.getPointAtLength(o.f*PL);dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.y)}},'-=.2')
 .fromTo(pl,{clipPath:'inset(0% 0% 0% 0%)'},{clipPath:'inset(0% 0% 100% 0%)',duration:.9,ease:'expo.inOut'},'+=.15');
gsap.set('.uc',{opacity:0,scale:.85,y:40});
function intro(){const h=$('.hero h1')._split;const tl=gsap.timeline();
  if(h)tl.from(h.words,{yPercent:115,rotate:3,duration:1.2,stagger:.06,ease:'expo.out'},0);
  tl.from(['.hero .ey','.hero .ld','.h-b','.h-n'],{y:30,opacity:0,duration:1,stagger:.08,ease:'expo.out'},.15)
   .to('.uc',{opacity:1,scale:1,y:0,duration:1.2,stagger:.09,ease:'back.out(1.4)'},.3)}

Kit.ready(()=>{
  /* карточки в герое: парят и тянутся за мышью */
  $$('.uc').forEach((c,i)=>{const w=document.createElement('div');w.style.cssText='position:absolute;inset:0;pointer-events:none';
    gsap.to(c,{yPercent:i%2?6:-6,duration:2.6+i*.4,repeat:-1,yoyo:true,ease:'sine.inOut',delay:1.6+i*.2});
    c._x=gsap.quickTo(c,'x',{duration:1,ease:'power3'})});
  if(fine)$('.hero').addEventListener('mousemove',e=>{const nx=e.clientX/innerWidth-.5;$$('.uc').forEach(c=>c._x(nx*40*+c.dataset.d))});
  gsap.to('#hv',{yPercent:-12,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

  ScrollTrigger.create({start:0,end:'max',onUpdate:s=>$('#hd').classList.toggle('hid',s.direction>0&&s.scroll()>500)});

  /* сцена */
  const st={t:0};
  gsap.to(st,{t:5,ease:'none',onUpdate:()=>draw(st.t),scrollTrigger:{trigger:'#flow',pin:true,start:'top top',end:()=>'+='+innerHeight*4,scrub:.6,invalidateOnRefresh:true,onRefresh:()=>{pos();step=-1;draw(st.t)}}});

  /* наклон карточек ролей */
  if(fine)$$('[data-tilt]').forEach(c=>{const rx=gsap.quickTo(c,'rotationX',{duration:.6,ease:'power3'}),ry=gsap.quickTo(c,'rotationY',{duration:.6,ease:'power3'});
    c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();ry(((e.clientX-r.left)/r.width-.5)*10);rx(-((e.clientY-r.top)/r.height-.5)*10)});
    c.addEventListener('mouseleave',()=>{rx(0);ry(0)})});
  gsap.from('.ro',{y:80,opacity:0,duration:1.2,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'.rl-g',start:'top 85%'}});
  gsap.from('.cl-in,.cl-out',{y:60,opacity:0,duration:1.1,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'.cl-g',start:'top 85%',onEnter:()=>{calcV={a:0,b:0,s:0};calc()}}});
  gsap.from('.big',{yPercent:40,opacity:0,ease:'none',scrollTrigger:{trigger:'.big',start:'top bottom',end:'bottom bottom',scrub:true}});
  pos();ScrollTrigger.sort();ScrollTrigger.refresh();
});
addEventListener('resize',()=>{pos();step=-1});
})();
