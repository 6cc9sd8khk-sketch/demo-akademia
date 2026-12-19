/* AKADEMIA — «Одна вилка вместо пяти».
   Первый экран: удлинитель с пятью запутанными проводами-сервисами. Вилку можно выдернуть — провод уползает, счётчик считает экономию.
   Шестая вилка — Akademia: её провод идёт вниз по странице и проводит домашку через три кабинета. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ── сервисы в розетке ── */
const SERV=[
  {t:'сайт',n:'конструктор сайта',p:1500,c:'#26262b',pl:'d'},
  {t:'курсы',n:'платформу курсов',p:6900,c:'#f1f0ea',pl:'w'},
  {t:'CRM',n:'CRM',p:2900,c:'#1d1d20',pl:'d'},
  {t:'рассылки',n:'рассылки',p:1800,c:'#3a3a40',pl:'d'},
  {t:'видео',n:'видеохостинг',p:1600,c:'#efeee8',pl:'w'}];
const TOTAL=SERV.reduce((a,s)=>a+s.p,0),AKP=4900;

const hero=$('#top'),cv=$('#rope'),ctx=cv.getContext('2d'),plugsEl=$('#plugs'),desk=$('#desk');
let W=0,H=0,dpr=1,mob=false,G={},ropes=[],stat=null,raf=0,fontOK=false;

/* детерминированный «случай», чтобы клубок всегда был одинаковым */
const rnd=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function geometry(){
  const r=hero.getBoundingClientRect();W=r.width;H=r.height;mob=W<900;dpr=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const pad=parseFloat(getComputedStyle(hero).paddingLeft)||20;
  let sx,sy,sw,sh,R;
  if(mob){const s=$('#slot').getBoundingClientRect();sw=W-pad*2;sh=60;sx=pad;sy=s.top-r.top+8;R=17;G.slotB=s.bottom-r.top}
  else{sw=Math.min(620,W*.43);sh=80;sx=W-pad-sw;sy=132;R=22}
  const first=sx+(mob?36:50),last=sx+sw-(mob?84:118),gap=(last-first)/5;
  G={...G,pad,sx,sy,sw,sh,R,sock:[...Array(6)].map((_,i)=>({x:first+gap*i,y:sy+sh/2})),sw0:sx+sw-(mob?40:54)};
  G.seg=mob?9:11;
}

/* путь провода: вниз из вилки, петли по клубку, уход за край */
function ropePath(i){
  const R0=rnd(17+i*31),s=G.sock[i],R=G.R;
  const pts=[{x:s.x,y:s.y+R-3},{x:s.x,y:s.y+R+(mob?40:56)},{x:s.x+(R0()-.5)*12,y:s.y+R+(mob?92:124)}];
  let box,anchor;
  if(mob){box={x0:G.pad,x1:W-G.pad,y0:G.sy+G.sh+56,y1:G.slotB-40};
    const left=i%2===0;anchor={x:left?-90:W+90,y:box.y0+(box.y1-box.y0)*(.45+R0()*.5)}}
  else{box={x0:W*.5,x1:W-G.pad,y0:G.sy+G.sh+70,y1:H-130};
    const ax=[.52,.7,.86,1.04,.62][i];anchor={x:W*ax,y:H+90}}
  const n=3;
  for(let k=0;k<n;k++)pts.push({x:box.x0+(box.x1-box.x0)*R0(),y:box.y0+(box.y1-box.y0)*((k+.3+R0()*.6)/n)});
  pts.push(anchor);
  // сглаживание Catmull-Rom
  const P=[pts[0],...pts,pts[pts.length-1]],line=[];
  for(let k=1;k<P.length-2;k++){const[a,b,c,d]=[P[k-1],P[k],P[k+1],P[k+2]];
    for(let t=0;t<1;t+=1/14){const t2=t*t,t3=t2*t;
      line.push({x:.5*((2*b.x)+(-a.x+c.x)*t+(2*a.x-5*b.x+4*c.x-d.x)*t2+(-a.x+3*b.x-3*c.x+d.x)*t3),y:.5*((2*b.y)+(-a.y+c.y)*t+(2*a.y-5*b.y+4*c.y-d.y)*t2+(-a.y+3*b.y-3*c.y+d.y)*t3)})}}
  line.push(anchor);
  // петля в середине клубка
  const li=Math.floor(line.length*(.45+R0()*.2)),p=line[li],q=line[li+1];
  let tx=q.x-p.x,ty=q.y-p.y;const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
  const side=R0()<.5?1:-1,rr=(mob?20:30)+R0()*(mob?10:22),cx=p.x-ty*rr*side,cy=p.y+tx*rr*side,a0=Math.atan2(p.y-cy,p.x-cx),loop=[];
  for(let k=1;k<=28;k++){const a=a0+side*k/28*Math.PI*2;loop.push({x:cx+Math.cos(a)*rr+tx*k*.7,y:cy+Math.sin(a)*rr+ty*k*.7})}
  line.splice(li+1,0,...loop);
  // ровный шаг
  const out=[{...line[0]}];let acc=0;
  for(let k=1;k<line.length;k++){let a=line[k-1],b=line[k],d=Math.hypot(b.x-a.x,b.y-a.y);
    while(acc+d>=G.seg){const t=(G.seg-acc)/d;const nx=a.x+(b.x-a.x)*t,ny=a.y+(b.y-a.y)*t;out.push({x:nx,y:ny});a={x:nx,y:ny};d=Math.hypot(b.x-a.x,b.y-a.y);acc=0}
    acc+=d}
  out.push({...anchor});
  return out.map(p=>({x:p.x,y:p.y,ox:p.x,oy:p.y}));
}

function build(keep){
  geometry();
  ropes=SERV.map((s,i)=>{const old=keep&&ropes[i];return{i,s,pts:ropePath(i),state:old&&old.state==='out'?'out':'in',anchorV:0,dir:null}});
  ropes.forEach(r=>{const a=r.pts[r.pts.length-1];const c={x:mob?W/2:W*.75,y:mob?G.sy+150:H*.5};const dx=a.x-c.x,dy=a.y-c.y,l=Math.hypot(dx,dy)||1;r.dir={x:dx/l,y:dy/l}});
  plugsEl.innerHTML=ropes.map(r=>`<button type="button" data-i="${r.i}" style="left:${G.sock[r.i].x}px;top:${G.sock[r.i].y}px"${r.state==='out'?' hidden':''} aria-label="Выдернуть ${r.s.n}: ${fmt(r.s.p)} ₽ в месяц"></button>`).join('');
  drawStatic();draw();layoutSpine();meter();
}

/* ── рисование ── */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function plug(c,x,y,ang,kind,R){
  c.save();c.translate(x,y);c.rotate(ang-Math.PI/2);
  c.fillStyle='rgba(0,0,0,.16)';c.beginPath();c.arc(3,5,R+1,0,7);c.fill();
  // хвостовик
  c.fillStyle=kind==='w'?'#dcd9d1':'#2a2a2f';rr(c,-R*.32,R*.55,R*.64,R*.95,4);c.fill();
  const g=c.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R);
  if(kind==='w'){g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d6d3cb')}else if(kind==='a'){g.addColorStop(0,'#7B6DFF');g.addColorStop(1,'#3A2DD8')}else{g.addColorStop(0,'#55555c');g.addColorStop(1,'#1a1a1d')}
  c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,7);c.fill();
  c.strokeStyle=kind==='w'?'rgba(0,0,0,.14)':'rgba(255,255,255,.1)';c.lineWidth=1.4;
  for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*R*.55,Math.sin(a)*R*.55);c.lineTo(Math.cos(a)*R*.85,Math.sin(a)*R*.85);c.stroke()}
  c.beginPath();c.arc(0,0,R*.36,0,7);c.stroke();
  if(kind==='a'){c.fillStyle='#D4F24A';c.shadowColor='rgba(212,242,74,.95)';c.shadowBlur=8;c.beginPath();c.arc(0,0,3.2,0,7);c.fill();c.shadowBlur=0}
  c.restore();
}
function tapeFlag(c,x,y,nx,ny,label,price,big){
  const L=big?(mob?74:96):(mob?62:86),Wd=mob?24:30;
  c.save();c.translate(x,y);let a=Math.atan2(ny,nx);const flip=Math.abs(a)>Math.PI/2;c.rotate(a);
  c.fillStyle='rgba(0,0,0,.1)';c.fillRect(6,-Wd/2+3,L,Wd);
  c.fillStyle='#EFDE96';c.beginPath();c.moveTo(0,-Wd/2);
  c.lineTo(L,-Wd/2);for(let k=0;k<=6;k++)c.lineTo(L+(k%2?-3:2),-Wd/2+Wd*k/6);c.lineTo(0,Wd/2);c.closePath();c.fill();
  c.fillStyle='rgba(0,0,0,.06)';c.fillRect(0,-Wd/2,9,Wd);
  c.fillStyle='#1E1E21';c.textBaseline='middle';
  if(flip){c.rotate(Math.PI);c.textAlign='right'}else c.textAlign='left';
  const tx=flip?-12:12;
  c.font=`${mob?14:16}px Pangolin, cursive`;c.fillText(label,tx,price?-5:1);
  if(price){c.font=`${mob?11:12}px Pangolin, cursive`;c.globalAlpha=.75;c.fillText(price,tx,9);c.globalAlpha=1}
  c.restore();
}
function drawStatic(){
  stat=document.createElement('canvas');stat.width=cv.width;stat.height=cv.height;const c=stat.getContext('2d');c.scale(dpr,dpr);
  const{sx,sy,sw,sh,R}=G;
  // тень и корпус удлинителя
  c.save();c.shadowColor='rgba(30,30,33,.22)';c.shadowBlur=26;c.shadowOffsetY=12;c.fillStyle='#f6f5f1';rr(c,sx,sy,sw,sh,sh*.34);c.fill();c.restore();
  const g=c.createLinearGradient(0,sy,0,sy+sh);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e4e2dc');c.fillStyle=g;rr(c,sx,sy,sw,sh,sh*.34);c.fill();
  c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=1;rr(c,sx+.5,sy+.5,sw-1,sh-1,sh*.34);c.stroke();
  // гнёзда
  G.sock.forEach((s,i)=>{const rg=c.createRadialGradient(s.x,s.y-4,2,s.x,s.y,R+4);rg.addColorStop(0,'#d9d6ce');rg.addColorStop(1,'#c4c0b6');
    c.fillStyle=rg;c.beginPath();c.arc(s.x,s.y,R+4,0,7);c.fill();
    c.fillStyle='#3b3a38';[-1,1].forEach(k=>{c.beginPath();c.arc(s.x+k*R*.42,s.y,R*.13,0,7);c.fill()});
    c.fillStyle='#b9b5aa';c.fillRect(s.x-2,s.y-R-3,4,5);c.fillRect(s.x-2,s.y+R-2,4,5)});
  // клавиша с лампой
  const kx=G.sw0,kw=mob?30:38,kh=sh*.58;
  c.save();c.shadowColor='rgba(255,70,30,.85)';c.shadowBlur=18;const kg=c.createLinearGradient(0,sy+sh/2-kh/2,0,sy+sh/2+kh/2);kg.addColorStop(0,'#ff6a42');kg.addColorStop(1,'#c4290d');
  c.fillStyle=kg;rr(c,kx-kw/2,sy+sh/2-kh/2,kw,kh,6);c.fill();c.restore();
  c.fillStyle='rgba(255,255,255,.35)';rr(c,kx-kw/2+4,sy+sh/2-kh/2+3,kw-8,kh*.35,4);c.fill();
  // вилка Akademia и её подпись
  const a=G.sock[5];plug(c,a.x,a.y,Math.PI/2,'a',R);
  if(fontOK)tapeFlag(c,a.x+2,a.y+R+(mob?44:58),1,0,'Akademia',mob?'всё тут':'всё тут, 4 900 ₽',true);
  // подпись на корпусе
  if(fontOK){c.save();c.translate(sx+sw*.5,sy-12);c.rotate(-.015);c.font=`${mob?13:15}px Pangolin, cursive`;c.fillStyle='#5C5B63';c.textAlign='center';c.fillText('не выключать! школа работает',0,0);c.restore()}
}
function strokeRope(c,p,col,w){
  const path=()=>{c.beginPath();c.moveTo(p[0].x,p[0].y);for(let k=1;k<p.length-1;k++){const mx=(p[k].x+p[k+1].x)/2,my=(p[k].y+p[k+1].y)/2;c.quadraticCurveTo(p[k].x,p[k].y,mx,my)}c.lineTo(p[p.length-1].x,p[p.length-1].y)};
  c.lineCap='round';c.lineJoin='round';
  c.save();c.translate(3,4);path();c.strokeStyle='rgba(0,0,0,.13)';c.lineWidth=w+2;c.stroke();c.restore();
  const white=col.startsWith('#f')||col.startsWith('#e');
  if(white){path();c.strokeStyle='#b4b0a6';c.lineWidth=w+1.6;c.stroke()}
  path();c.strokeStyle=col;c.lineWidth=w;c.stroke();
  c.save();c.translate(-1.2,-1.2);path();c.strokeStyle=white?'rgba(255,255,255,.9)':'rgba(255,255,255,.2)';c.lineWidth=w*.26;c.stroke();c.restore();
}
function draw(){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
  ctx.drawImage(stat,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
  const w=mob?5.5:7;
  ropes.forEach(r=>{if(r.state==='out')return;strokeRope(ctx,r.pts,r.s.c,w)});
  ropes.forEach(r=>{if(r.state==='out')return;const p=r.pts;
    // бирка из скотча
    if(fontOK){const k=Math.min(p.length-2,Math.round(((mob?30:40)+(r.i%2)*(mob?44:58))/G.seg));const a=p[k-1],b=p[k+1];let tx=b.x-a.x,ty=b.y-a.y;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
      const side=mob?-1:1;tapeFlag(ctx,p[k].x,p[k].y,-ty*side,tx*side,r.s.t,fmt(r.s.p)+' ₽/мес')}
    const R=G.R;if(r.state==='in'){const s=G.sock[r.i];plug(ctx,s.x,s.y,Math.PI/2,r.s.pl,R);return}
    const ang=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x);
    plug(ctx,p[0].x-Math.cos(ang)*(R-3),p[0].y-Math.sin(ang)*(R-3),ang,r.s.pl,R)});
}

/* ── физика (Верле) ── */
function simulate(){
  let busy=false;
  ropes.forEach(r=>{
    if(r.state==='in'||r.state==='out')return;busy=true;
    const p=r.pts,n=p.length,last=p[n-1];
    if(r.state==='pull'){r.anchorV=Math.min(46,r.anchorV+1.6);last.x+=r.dir.x*r.anchorV;last.y+=r.dir.y*r.anchorV}
    for(let k=0;k<n-1;k++){const q=p[k];if(k===0&&(r.state==='drag'||r.state==='snap'))continue;
      const vx=(q.x-q.ox)*.9,vy=(q.y-q.oy)*.9;q.ox=q.x;q.oy=q.y;q.x+=vx;q.y+=vy}
    if(r.state==='drag'){p[0].x=r.tx;p[0].y=r.ty}
    if(r.state==='snap'){const s=G.sock[r.i];const ty=s.y+G.R-3;p[0].x+=(s.x-p[0].x)*.35;p[0].y+=(ty-p[0].y)*.35;
      if(Math.hypot(s.x-p[0].x,ty-p[0].y)<.6){p[0].x=s.x;p[0].y=ty;r.snapN=(r.snapN||0)+1;if(r.snapN>20){r.state='in';r.snapN=0;p.forEach(q=>{q.ox=q.x;q.oy=q.y})}}}
    for(let it=0;it<(r.state==='pull'?18:30);it++){
      for(let k=0;k<n-1;k++){const a=p[k],b=p[k+1];const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001,diff=(d-G.seg)/d;
        const pinA=k===0&&r.state!=='pull',pinB=k+1===n-1;
        if(pinA&&pinB)continue;
        if(pinA){b.x-=dx*diff;b.y-=dy*diff}else if(pinB){a.x+=dx*diff;a.y+=dy*diff}
        else{a.x+=dx*diff*.5;a.y+=dy*diff*.5;b.x-=dx*diff*.5;b.y-=dy*diff*.5}}}
    if(r.state==='pull'&&p.every(q=>q.x<-140||q.x>W+140||q.y>H+140||q.y<-140)){r.state='out'}
  });
  return busy;
}
function loop(){raf=0;const busy=simulate();draw();if(busy)raf=requestAnimationFrame(loop)}
const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};

function unplug(r,yank=true){
  if(r.state==='out'||r.state==='pull')return;
  const btn=plugsEl.querySelector(`[data-i="${r.i}"]`);if(btn){if(document.activeElement===btn){const nx=plugsEl.querySelector(`button:not([hidden]):not([data-i="${r.i}"])`);(nx||$('#m-r')).focus({preventScroll:true})}btn.hidden=true}
  if(reduce){r.state='out';draw();meter(r);return}
  if(yank){r.pts[0].oy=r.pts[0].y+16;r.pts[0].ox=r.pts[0].x+(Math.random()-.5)*8}
  r.state='pull';r.anchorV=0;meter(r);kick();
}

/* перетаскивание вилки */
let drag=null;
plugsEl.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;const r=ropes[+b.dataset.i];if(r.state!=='in')return;
  drag={r,b,x0:e.clientX,y0:e.clientY,moved:false};b.setPointerCapture(e.pointerId);cv.classList.add('drag')});
plugsEl.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x0,dy=e.clientY-drag.y0;
  if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  if(!drag.moved){drag.moved=true;if(!reduce){drag.r.state='drag'}}
  if(reduce)return;
  const s=G.sock[drag.r.i],lim=170,l=Math.hypot(dx,dy),k=l>lim?lim/l:1;
  drag.r.tx=s.x+dx*k;drag.r.ty=s.y+G.R-3+dy*k;drag.b.style.left=drag.r.tx+'px';drag.b.style.top=drag.r.ty+'px';
  if(l>150){const r=drag.r;end();unplug(r,false);return}
  kick()});
function end(){if(!drag)return;const{r,b}=drag;cv.classList.remove('drag');
  if(drag.moved&&r.state==='drag'){const s=G.sock[r.i];const d=Math.hypot(r.tx-s.x,r.ty-(s.y+G.R));
    if(d>60)unplug(r,false);else{r.state='snap';kick()}}
  b.style.left=G.sock[r.i].x+'px';b.style.top=G.sock[r.i].y+'px';
  drag.done=drag.moved;const was=drag;drag=null;if(was.moved){plugsEl.dataset.skip='1';setTimeout(()=>delete plugsEl.dataset.skip,50)}}
plugsEl.addEventListener('pointerup',end);plugsEl.addEventListener('pointercancel',end);
plugsEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||plugsEl.dataset.skip)return;unplug(ropes[+b.dataset.i])});

/* счётчик */
const plural=(n,f)=>f[n%10===1&&n%100!==11?0:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?1:2];
let shown=TOTAL;
function meter(last){
  const inn=ropes.filter(r=>r.state==='in'||r.state==='drag'||r.state==='snap'),k=inn.length,sum=inn.reduce((a,r)=>a+r.s.p,0),saved=TOTAL-sum;
  const N=$('#m-n'),V=$('#m-v'),S=$('#m-s');
  $('#meter').classList.toggle('done',k===0);$('#m-r').hidden=k===5;
  if(k===5){N.textContent='Сейчас в розетке пять сервисов';S.innerHTML='<span class="tape">тяните!</span>Выдерните лишние провода: потяните за вилку или нажмите на неё.'}
  else if(k>0){N.textContent=`Осталось ${k} ${plural(k,['сервис','сервиса','сервисов'])}`;S.textContent=last?`Выдернули ${last.s.n}: минус ${fmt(last.s.p)} ₽. Всего уже минус ${fmt(saved)} ₽ в месяц.`:''}
  else{N.textContent='Осталась одна вилка — Akademia';S.textContent=`Экономия ${fmt(TOTAL-AKP)} ₽ в месяц, ${fmt((TOTAL-AKP)*12)} ₽ в год. Примерно так выглядит школа на Akademia: один провод.`}
  const target=k===0?AKP:sum,tail=k===0?' в месяц за всё':' в месяц';
  if(reduce){shown=target;V.innerHTML=`${fmt(target)} ₽ <small>${tail}</small>`;return}
  const from=shown,t0=performance.now();
  const st=now=>{const x=clamp((now-t0)/700),e=1-Math.pow(1-x,3);shown=from+(target-from)*e;V.innerHTML=`${fmt(shown)} ₽ <small>${tail}</small>`;if(x<1)requestAnimationFrame(st)};requestAnimationFrame(st);
}
$('#m-r').addEventListener('click',()=>{ropes.forEach(r=>r.state='in');build(false);const b=plugsEl.querySelector('button');b&&b.focus({preventScroll:true})});

/* ── провод Akademia через три кабинета ── */
const sp=[$('#sp0'),$('#sp1'),$('#sp2')],spine=$('#spine');
const pulse=document.createElement('div');pulse.className='pulse';pulse.setAttribute('aria-hidden','true');pulse.innerHTML='<i></i><span class="tape">ДЗ Ирины</span>';desk.appendChild(pulse);
let SP=null;
function layoutSpine(){
  const d=desk.getBoundingClientRect(),h=hero.getBoundingClientRect(),off=h.top-d.top;
  spine.setAttribute('width',d.width);spine.setAttribute('height',d.height);spine.style.height=d.height+'px';
  const a=G.sock[5],pts=[{x:a.x,y:off+a.y+G.R-2}];
  const rel=el=>{const r=el.getBoundingClientRect();return{x:r.left-d.left+r.width/2,t:r.top-d.top,b:r.bottom-d.top,h:r.height}};
  const S=rel($('#pS')),T=rel($('#pT')),A=rel($('#pA'));
  if(mob)[S,T,A].forEach(o=>o.x=d.width-12);
  if(mob){const sb=off+G.slotB;pts.push({x:a.x,y:sb-30},{x:d.width-12,y:sb+60},{x:d.width-12,y:off+h.height-10})}
  else pts.push({x:a.x,y:off+h.height-160});
  pts.push({x:S.x,y:S.t+20},{x:S.x,y:S.b-20},{x:T.x,y:T.t+20},{x:T.x,y:T.b-20},{x:A.x,y:A.t+20},{x:A.x,y:A.t+A.h*.5});
  let dd=`M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for(let k=1;k<pts.length;k++){const p=pts[k-1],q=pts[k],m=(q.y-p.y)/2;
    dd+=Math.abs(p.x-q.x)<1?` L${q.x.toFixed(1)} ${q.y.toFixed(1)}`:` C${p.x.toFixed(1)} ${(p.y+m).toFixed(1)} ${q.x.toFixed(1)} ${(q.y-m).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`}
  sp.forEach(p=>p.setAttribute('d',dd));
  SP={S,T,A,len:sp[1].getTotalLength(),top:d.top+scrollY};
  flow();
}
function pointAtY(y){let lo=0,hi=SP.len;for(let k=0;k<22;k++){const m=(lo+hi)/2;if(sp[1].getPointAtLength(m).y<y)lo=m;else hi=m}return sp[1].getPointAtLength(lo)}
const ANSWER='Soy Irina. Estoy en Valencia. Mi casa es grande y está cerca del mar.';
const COMMENT='Отлично! estar — где ты сейчас, ser — кто ты.';
const typed=(s,p)=>s.slice(0,Math.round(s.length*clamp(p)));
let FS={};
const setT=(el,v)=>{if(FS[el.id]!==v){FS[el.id]=v;el.textContent=v}};
const tog=(el,c,on)=>el.classList.toggle(c,!!on);
function flow(){
  if(!SP)return;
  const y=scrollY+innerHeight*.56-SP.top;
  const {S,T,A}=SP,ps=clamp((y-S.t)/S.h),pt=clamp((y-T.t)/T.h),pa=clamp((y-A.t)/A.h);
  // ученик
  setT($('#tat'),typed(ANSWER,ps/.6));
  const sent=ps>=.8;tog($('#sbS'),'done',sent);setT($('#sbS'),sent?'Отправлено на проверку ✓':'Отправить на проверку');
  // преподаватель
  const arr=pt>0;$('#qI').hidden=!arr;setT($('#qn'),arr?'В очереди: 3':'В очереди: 2');tog($('#qn'),'hot',arr);
  const st=Math.floor(clamp((pt-.12)/.33)*5+.0001);$$('#stars i').forEach((el,k)=>tog(el,'on',k<st));
  setT($('#cmt'),typed(COMMENT,(pt-.45)/.25));
  const ok=pt>=.75;tog($('#sbT'),'done',ok);setT($('#sbT'),ok?'Принято ✓':'Принять работу');tog($('#note'),'on',ok);
  const m4=$('#m4'),m5=$('#m5');tog(m4,'dn',ok);tog(m4,'cu',!ok);m4.querySelector('i').textContent=ok?'✓':'4';tog(m5,'lk',!ok);tog(m5,'cu',ok);const m5h=`<i>5</i>${ok?'Магазин и кафе — открыт':'Магазин и кафе — откроется после ДЗ'}`;if(FS.m5!==m5h){FS.m5=m5h;m5.innerHTML=m5h}
  // админ
  const up=pa>=.25;setT($('#kA1'),up?'69%':'68%');setT($('#kA1d'),up?'+5 п.п. за месяц':'+4 п.п. за месяц');setT($('#kA2'),up?'413':'412');setT($('#kA3'),up?'8,7 ч':'9 ч');
  $('#bL').style.height=up?'46%':'30%';$('#fI').hidden=!up;
  // импульс на проводе
  const vis=y>S.b-30&&y<A.t+A.h*.5;
  pulse.style.opacity=vis?1:0;
  if(vis){const p=pointAtY(y);pulse.style.transform=`translate(${p.x}px,${p.y}px) translate(-50%,-50%)`}
}

/* ── калькулятор ── */
const SV=[['Конструктор сайта',[1500,1500,2500]],['Платформа курсов',[6900,11900,19900]],['CRM и заявки',[2900,4900,7900]],['Рассылки',[1800,3900,7500]],['Видеохостинг',[1600,2900,4900]]];
const AK=[4900,7900,12900];
$('#sv').innerHTML=SV.map((s,i)=>`<label><input type="checkbox" data-i="${i}" checked><span>${s[0]}</span><em id="svp${i}"></em></label>`).join('');
function calc(){
  const n=+$('#stu').value,t=n<=300?0:n<=1000?1:2;$('#stuV').textContent=fmt(n);
  let a=0;SV.forEach((s,i)=>{$('#svp'+i).textContent=fmt(s[1][t])+' ₽';if($(`#sv input[data-i="${i}"]`).checked)a+=s[1][t]});
  const b=AK[t],save=Math.max(0,(a-b)*24);
  $('#cA').textContent=fmt(a)+' ₽';$('#cB').textContent=fmt(b)+' ₽';$('#cS').textContent=fmt(save)+' ₽';
  $$('#tar div').forEach((d,k)=>d.classList.toggle('on',k===t));
  const p=$('.cl-out p');p.textContent=save===0?'Честно: если у вас один-два сервиса, переезд не окупится. Тогда Akademia не нужна.':'В месяц, без процента с продаж. Хостинг, поддержка и обновления входят.';
}
$('#stu').addEventListener('input',calc);$('#sv').addEventListener('change',calc);calc();

/* ── запуск ── */
let rT=0,lastW=0;
const onResize=()=>{clearTimeout(rT);rT=setTimeout(()=>{const w=hero.getBoundingClientRect().width;if(w!==lastW){lastW=w;build(true)}else layoutSpine()},120)};
addEventListener('resize',onResize);
let sr=0;addEventListener('scroll',()=>{if(!sr)sr=requestAnimationFrame(()=>{sr=0;flow()})},{passive:true});
lastW=hero.getBoundingClientRect().width;build(false);
(document.fonts?Promise.all([document.fonts.load('16px Pangolin'),document.fonts.ready]):Promise.resolve()).then(()=>{fontOK=true;build(true)}).catch(()=>{fontOK=true;build(true)});
addEventListener('load',()=>layoutSpine());
})();
