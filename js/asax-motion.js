/* ASAX MOTION v2 · physics-based interface motion for ASAX ACCOUNT + ASAX PAY
   One line before </body> in index.html (replaces v1):  <script src="/asax-motion.js?v=2"></script>

   How it works
   · A small spring-physics engine (damped springs, real velocity, interruptible) drives the CSS properties
     scale / translate / rotate / opacity / filter. They compose with your own CSS transforms, so nothing breaks.
   · Press: the control shrinks in proportion to its size, follows your finger with a rubber band, tilts toward it,
     and springs back with natural overshoot. Dragging off cancels, like iOS.
   · Neighbours are physically nudged away when you press a tile, tab or button group.
   · Hover (mouse): dock-style magnification across Pay tiles, tabs and the nav; cards lift and tilt.
   · Toggles stretch like iOS switches. Sheets spring in, and ASAX Pay sheets can be dragged down to dismiss with momentum.
   · 24 random entrance transitions: 16 spring-physics, 2 GSAP, 2 Motion springs, 4 animate.css.
   · No coloured effects. Everything is motion. Respects prefers-reduced-motion. */
(()=>{
'use strict';
if(window.__asaxMotionV2)return;window.__asaxMotionV2=1;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const D=document,L={g:0,m:0,a:0},G=()=>window.gsap,M=()=>window.Motion;
const pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rb=(d,lim)=>Math.sign(d)*lim*(1-Math.exp(-Math.abs(d)/(lim*3)));   /* rubber band */

/* ── libraries ── */
const css=(h,cb)=>{const l=D.createElement('link');l.rel='stylesheet';l.href=h;l.onload=()=>cb(1);l.onerror=()=>cb(0);D.head.appendChild(l)};
const js=(s,cb)=>{const e=D.createElement('script');e.src=s;e.async=true;e.onload=()=>cb(1);e.onerror=()=>cb(0);D.head.appendChild(e)};
css('https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',ok=>{L.a=ok});
js('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',ok=>{L.g=ok&&!!G()});
js('https://cdn.jsdelivr.net/npm/motion@11.11.13/dist/motion.js',ok=>{L.m=ok&&!!M()});

D.head.insertAdjacentHTML('beforeend',`<style id="asax-motion-css">
[data-mx]{animation:none!important}
.pay-acts button:hover,.pay-acts button:active,.btn:active,.paym .btn:active,.pd .btn:active,.card.click:hover{transform:none!important}
.pay-acts button:hover svg{animation:none!important}
.pay-acts button,.btn,.tg,.tabs button,nav button,.card.click,.tb-pill,.bell,.avatar{-webkit-user-select:none;user-select:none;touch-action:manipulation}
#paym .pay-h{touch-action:none;cursor:grab}
.mx-bar{position:fixed;left:0;top:0;height:2px;width:0;z-index:3001;background:var(--text-2);pointer-events:none}
.mx-ghost{pointer-events:none!important;z-index:199!important;animation:none!important}
</style>`);

/* ═════════ SPRING ENGINE ═════════
   Each element has a set of springs: s (scale), sx/sy (squash & stretch), x/y (px), r (deg),
   tx/ty (3D tilt deg), o (opacity), b (blur px). Written through the individual CSS properties
   scale / translate / rotate, so they never fight the element's own `transform`. */
const REST={s:1,sx:1,sy:1,x:0,y:0,r:0,tx:0,ty:0,o:1,b:0},EPS={s:.0008,sx:.0008,sy:.0008,x:.04,y:.04,r:.02,tx:.02,ty:.02,o:.004,b:.05};
const ST=new WeakMap(),ACT=new Set();let raf=0,last=0;
function node(el){let o=ST.get(el);if(!o){o={el,p:{},hold:0,pin:0,on:0,tr:el.style.transition};ST.set(el,o)}return o}
function pr(o,n){return o.p[n]||(o.p[n]={x:REST[n],v:0,t:REST[n],k:380,c:26})}
function wake(o){if(!o.on){o.on=1;o.el.style.transition='none';o.el.style.willChange='transform,opacity'}ACT.add(o);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function go(el,tg,cfg){const o=node(el);for(const n in tg){const p=pr(o,n);p.t=tg[n];if(cfg){p.k=cfg.k;p.c=cfg.c}}wake(o)}
function kick(el,vel,cfg){const o=node(el);for(const n in vel){const p=pr(o,n);p.v+=vel[n];if(cfg){p.k=cfg.k;p.c=cfg.c}}wake(o)}
function paint(o){const s=o.el.style,p=o.p,g=n=>p[n]?p[n].x:REST[n];
  const S=g('s'),sx=g('sx'),sy=g('sy'),tx=g('tx'),ty=g('ty');
  s.scale=(S*sx).toFixed(4)+' '+(S*sy).toFixed(4);
  s.translate=g('x').toFixed(2)+'px '+g('y').toFixed(2)+'px';
  const m=Math.hypot(tx,ty);
  s.rotate=m>.01?(tx/m).toFixed(3)+' '+(ty/m).toFixed(3)+' 0 '+m.toFixed(2)+'deg':g('r').toFixed(2)+'deg';
  if(p.o)s.opacity=clamp(p.o.x,0,1).toFixed(3);
  if(p.b)s.filter=p.b.x>.05?'blur('+p.b.x.toFixed(2)+'px)':'none'}
function release(o){const s=o.el.style;['scale','translate','rotate','will-change'].forEach(k=>s.removeProperty(k));
  if(o.p.o)s.removeProperty('opacity');if(o.p.b)s.removeProperty('filter');
  if(o.tr)s.transition=o.tr;else s.removeProperty('transition');ST.delete(o.el);ACT.delete(o)}
function tick(now){raf=0;const dt=Math.min(.032,((now-last)/1000)||.016),N=4,h=dt/N;last=now;
  ACT.forEach(o=>{if(o.hold)return;let busy=0;
    for(const n in o.p){const p=o.p[n];for(let i=0;i<N;i++){p.v+=(-p.k*(p.x-p.t)-p.c*p.v)*h;p.x+=p.v*h}
      if(Math.abs(p.v)>EPS[n]*8||Math.abs(p.x-p.t)>EPS[n])busy=1;else{p.x=p.t;p.v=0}}
    paint(o);
    if(!busy){ACT.delete(o);if(!o.pin&&Object.keys(o.p).every(n=>o.p[n].t===REST[n]))release(o)}});
  if(ACT.size)raf=requestAnimationFrame(tick)}
function enter(el,from,cfg,d){const o=node(el);
  for(const n in from){const p=pr(o,n);p.x=from[n];p.t=REST[n];p.v=0;p.k=n==='o'?300:cfg.k;p.c=n==='o'?36:cfg.c}
  paint(o);o.on=1;el.style.transition='none';el.style.willChange='transform,opacity';
  if(d>0){o.hold=1;ACT.add(o);setTimeout(()=>{o.hold=0;wake(o)},d*1000)}else wake(o)}
window.mxSpring={go,kick,enter};

/* ═════════ ENTRANCES (24) ═════════ */
const fin=(c,f)=>{try{(c.finished||c).then(f,f)}catch(e){f()}};
const mk=(from,k,c)=>({k:'s',f:(e,d)=>enter(e,from,{k,c},d)});
const gf=(el,from,to,d)=>G().fromTo(el,from,Object.assign({duration:.8,ease:'expo.out',delay:d,clearProps:'opacity,transform,filter,clipPath',overwrite:'auto'},to));
const mo=(el,kf,opt,d)=>{el.style.opacity='0';const c=M().animate(el,kf,Object.assign({delay:d},opt));
  fin(c,()=>['opacity','transform','filter','translate','scale','rotate'].forEach(p=>el.style.removeProperty(p)))};
const ac=(el,name,d,dur)=>{dur=dur||.7;d=d||0;el.style.setProperty('animation',name+' '+dur+'s '+d+'s both','important');
  const done=()=>{el.style.removeProperty('animation');el.removeEventListener('animationend',h)},h=e=>{if(e.target===el)done()};
  el.addEventListener('animationend',h);setTimeout(done,(dur+d)*1000+250)};
const E=[
 mk({y:40,o:0},260,24),mk({y:70,o:0},210,14),mk({s:.82,o:0},300,17),mk({s:.6,o:0},200,12),
 mk({x:-60,o:0},240,22),mk({x:60,o:0},240,22),mk({y:-50,o:0},200,15),mk({y:40,r:-4,o:0},240,18),
 mk({tx:28,y:30,s:.94,o:0},220,20),mk({ty:-35,x:30,o:0},220,20),mk({sx:1.25,sy:.75,o:0},300,13),mk({y:-40,sy:1.3,sx:.85,o:0},260,14),
 mk({b:14,y:24,o:0},200,24),mk({b:10,s:.9,o:0},240,22),mk({r:8,y:-16,o:0},160,9),mk({x:40,y:40,o:0},230,18),
 {k:'g',f:(e,d)=>gf(e,{opacity:.2,clipPath:'inset(100% 0% 0% 0%)'},{opacity:1,clipPath:'inset(0% 0% 0% 0%)',ease:'power4.out',duration:.9},d)},
 {k:'g',f:(e,d)=>gf(e,{opacity:.2,clipPath:'circle(0% at 50% 50%)'},{opacity:1,clipPath:'circle(150% at 50% 50%)',ease:'power2.out',duration:.9},d)},
 {k:'m',f:(e,d)=>mo(e,{opacity:[0,1],y:[46,0]},{type:'spring',bounce:.3,duration:.8},d)},
 {k:'m',f:(e,d)=>mo(e,{opacity:[0,1],scale:[.7,1],rotate:[-5,0]},{type:'spring',bounce:.35,duration:.8},d)},
 {k:'a',f:(e,d)=>ac(e,'fadeInUp',d,.7)},{k:'a',f:(e,d)=>ac(e,'zoomIn',d,.6)},
 {k:'a',f:(e,d)=>ac(e,'backInUp',d,.8)},{k:'a',f:(e,d)=>ac(e,'fadeInDown',d,.7)}
];
const avail=e=>e.k==='s'||(e.k==='g'?L.g:e.k==='m'?L.m:L.a);
function run(el,d){const pool=E.filter(avail);try{pick(pool).f(el,d)}catch(e){}}
function sheet(el){const m=innerWidth<=600;enter(el,m?{y:innerHeight*.5,o:0}:{y:36,s:.92,o:0},{k:m?190:260,c:m?24:20},0)}
window.mxRun=run;

/* ═════════ WHAT GETS ANIMATED ═════════ */
const SEL='#app .card,#app .item,#app .nitem,#app .tl .e,#app .sechead,.pay-acts button,#paym .card,#paym .card>*,#modal .card,#pshare .card,#pdx .pd-tx,#pal .pal-box,.pk-empty';
const NOGO='#fsync,.ag-root-wrapper,#axin,#pkx,#island,#ap,#tintD,#tintW,.pay-ok,.sk,.fs-bar,.vc-stage';
function collect(n,out){if(n.nodeType!==1||n.closest(NOGO))return;
  const add=x=>{if(!x.dataset.mx&&!x.closest(NOGO)){x.dataset.mx='1';out.push(x)}};
  if(n.classList.contains('view')){n.querySelectorAll('.sechead,.hero,.card').forEach(add);n.querySelectorAll('.item,.nitem,.tl .e').forEach((x,i)=>{if(i<30)add(x)})}
  else if(n.matches(SEL))add(n);else n.querySelectorAll('.card,.pay-acts button').forEach(add)}
function flush(list){if(list.length>60)list=list.slice(0,60);
  list.forEach((el,i)=>el.matches('#paym .card,#modal .card,#pshare .card')?sheet(el):run(el,Math.min(i*.05,.8)))}
function ghost(n){if(!L.g)return;const g=n.cloneNode(true);g.removeAttribute('id');g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
  g.classList.add('mx-ghost');g.style.animation='none';D.body.appendChild(g);G().to(g,{opacity:0,duration:.3,ease:'power2.in',onComplete:()=>g.remove()});
  const c=g.querySelector('.card');if(c)G().to(c,{y:26,scale:.95,duration:.3,ease:'power2.in'})}
new MutationObserver(ms=>{const list=[];
  for(const m of ms){m.addedNodes.forEach(n=>collect(n,list));m.removedNodes.forEach(n=>{if(n.nodeType===1&&n.id==='modal')ghost(n)})}
  if(list.length)flush(list)}).observe(D.body,{childList:true,subtree:true});

/* ═════════ PRESS PHYSICS ═════════ */
const CK='button,.btn,.card.click,.pal-i,.tb-pill,.avatar,.bell,.tg,.ap-sk,.item[onclick],.item[role=button],.step';
const CKX='.pk-hold,.vc-flip,.fs-spark,#island,input,select,textarea,[disabled],.loading,.ag-header-cell,#pkx';
const PUSH='.pay-acts,.tabs,.pay-b,nav,.ap-g,.otp,.tb-r,header .right';
let PR=null;
function push(t,r){const c=t.parentElement;if(!c||!c.matches(PUSH))return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(const s of c.children){if(s===t||s.nodeType!==1)continue;const b=s.getBoundingClientRect();if(!b.width)continue;
    const dx=b.left+b.width/2-cx,dy=b.top+b.height/2-cy,d=Math.hypot(dx,dy)||1,f=Math.exp(-d/110);
    kick(s,{x:dx/d*260*f,y:dy/d*260*f},{k:240,c:15})}}
function beat(el){if(!el)return;kick(el,{s:2.2},{k:300,c:14});setTimeout(()=>kick(el,{s:1.6},{k:300,c:14}),150)}
function wave(el,amp){if(!el||!el.parentElement)return;const sibs=[...el.parentElement.children],i=sibs.indexOf(el);
  sibs.forEach((s,j)=>{if(s.nodeType!==1||s.classList.contains('hide'))return;const d=Math.abs(j-i);kick(s,{s:amp/(1+d*1.2),y:-amp*.25/(1+d)},{k:300,c:14})})}
D.addEventListener('pointerdown',e=>{if(e.button>0)return;const t=e.target.closest&&e.target.closest(CK);
  if(!t||t.matches(CKX)||t.closest(CKX))return;
  const r=t.getBoundingClientRect(),m=Math.max(r.width,r.height),s=1-clamp(10/m,.008,.1);
  PR={el:t,t0:performance.now(),r,s};node(t).pin=1;go(t,{s},{k:1000,c:42});push(t,r);
  if(t.classList.contains('tg')){const k=t.querySelector('i');if(k)go(k,{sx:1.38},{k:700,c:34})}
  const oc=t.getAttribute('onclick')||'';
  if(/setPay\(true\)/.test(oc))setTimeout(()=>{beat(t);wave(t,1.2)},220);
  if(/ckGo\(/.test(oc))setTimeout(()=>beat(D.querySelector('.ck')),220)},true);
function lift(){const P=PR;if(!P)return;PR=null;const wait=Math.max(0,90-(performance.now()-P.t0));
  setTimeout(()=>{node(P.el).pin=0;go(P.el,{s:1,x:0,y:0,tx:0,ty:0},{k:320,c:15});
    if(P.el.classList.contains('tg')){const k=P.el.querySelector('i');if(k)go(k,{sx:1},{k:380,c:14})}},wait)}
addEventListener('pointerup',lift,true);addEventListener('pointercancel',lift,true);addEventListener('blur',lift);

/* ═════════ HOVER: dock magnification + card tilt (mouse only) ═════════ */
const HV=new Set();
function hoverReset(){HV.forEach(el=>{const o=ST.get(el);if(!o||!o.pin)go(el,{s:1,y:0,tx:0,ty:0},{k:300,c:20})});HV.clear()}
D.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;
  if(PR){const P=PR,r=P.r,dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    if(e.clientX<r.left-28||e.clientX>r.right+28||e.clientY<r.top-28||e.clientY>r.bottom+28){lift();return}
    const big=r.width>260;go(P.el,{x:rb(dx,big?3:7),y:rb(dy,big?3:7),ty:dx/r.width*(big?2:8),tx:-dy/r.height*(big?2:8)},{k:520,c:30});return}
  const next=new Set(),dock=e.target.closest&&e.target.closest('.pay-acts,nav,.tabs');
  if(dock){const sig=dock.matches('nav')?70:95;
    for(const b of dock.children){if(b.nodeType!==1||b.matches(CKX)||b.classList.contains('hide'))continue;
      const r=b.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),f=Math.exp(-(dx*dx+dy*dy)/(2*sig*sig));
      go(b,{s:1+.08*f,y:-3.5*f},{k:360,c:24});next.add(b)}}
  const card=e.target.closest&&e.target.closest('.card.click,.ap-sk');
  if(card){const r=card.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    go(card,{s:1.012,y:-3,tx:-py*7,ty:px*7},{k:200,c:20});next.add(card)}
  HV.forEach(el=>{if(!next.has(el)){const o=ST.get(el);if(!o||!o.pin)go(el,{s:1,y:0,tx:0,ty:0},{k:300,c:20})}});
  HV.clear();next.forEach(x=>HV.add(x))},{passive:true});
D.documentElement.addEventListener('mouseleave',hoverReset);

/* ═════════ SHEET DRAG-TO-DISMISS (ASAX Pay) ═════════ */
D.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('#paym .pay-h');if(!h||e.target.closest('button,a'))return;
  const card=h.closest('.card');if(!card)return;const o=node(card);o.pin=1;const y0=e.clientY,S=[{t:performance.now(),y:0}];
  const mv=ev=>{const dy=ev.clientY-y0,y=dy>0?dy:-rb(-dy,40);S.push({t:performance.now(),y:dy});if(S.length>6)S.shift();
    go(card,{y,s:1-clamp(dy,0,300)/4000},{k:900,c:55})};
  const up=ev=>{removeEventListener('pointermove',mv,true);removeEventListener('pointerup',up,true);removeEventListener('pointercancel',up,true);
    const dy=ev.clientY-y0,a=S[0],b=S[S.length-1],vy=(b.y-a.y)/Math.max(1,b.t-a.t);o.pin=0;
    if(dy>120||vy>.8){go(card,{y:innerHeight},{k:180,c:26});try{payClose()}catch(x){}}
    else{pr(o,'y').v=vy*1000;go(card,{y:0,s:1},{k:260,c:18})}};
  addEventListener('pointermove',mv,true);addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)},true);

/* ═════════ TAB CHANGE + ASAX PAY ACTIVATION ═════════ */
addEventListener('hashchange',()=>setTimeout(()=>{const b=D.querySelector('nav button.on');if(b){kick(b,{s:2},{k:300,c:14});wave(b,.9)}},80));
(function(){const nf=D.getElementById('navFin');if(!nf)return;let was=nf.classList.contains('hide');
  new MutationObserver(()=>{const h=nf.classList.contains('hide');
    if(was&&!h)setTimeout(()=>{enter(nf,{s:.3,o:0,y:-10},{k:240,c:11},0);wave(nf,1.3)},40);was=h}).observe(nf,{attributes:true,attributeFilter:['class']})})();

/* ═════════ "UPDATE APP": the page settles away, then reloads ═════════ */
window.mxLeave=()=>new Promise(res=>{const a=D.getElementById('app');if(a)go(a,{s:.97,y:-16,o:0,b:8},{k:230,c:26});
  const bar=D.createElement('i');bar.className='mx-bar';D.body.appendChild(bar);
  try{bar.animate([{width:'0%'},{width:'100%'}],{duration:520,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'})}catch(e){}
  setTimeout(res,540)});

/* ═════════ WELCOME: nav and top strip settle in ═════════ */
setTimeout(()=>{D.querySelectorAll('nav button:not(.hide),.tb-pill').forEach((b,i)=>{if(b.offsetParent)enter(b,{y:-14,s:.85,o:0},{k:240,c:16},i*.04)})},250);
})();
