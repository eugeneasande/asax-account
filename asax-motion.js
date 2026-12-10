/* ASAX MOTION v1 · animation layer for ASAX ACCOUNT + ASAX PAY
   Libraries: animate.css 4.1.1 (keyframes) · GSAP 3.12.5 · Motion (motion.dev) 11
   Add ONE line before </body> in index.html, after the other scripts:
       <script src="/asax-motion.js?v=1"></script>
   It changes nothing in your code. It watches the DOM and animates what appears,
   with a random pick from 27 entrance transitions, 6 click effects, tilt on hover,
   ghost exits for modals, and a celebration when ASAX Pay is switched on.
   If a CDN fails, a built-in fallback animation is used. Honors prefers-reduced-motion. */
(()=>{
'use strict';
if(window.__asaxMotion)return;window.__asaxMotion=1;
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const D=document,L={g:0,m:0,a:0};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],sgn=()=>Math.random()<.5?-1:1;
const G=()=>window.gsap,M=()=>window.Motion;

/* ── loaders ── */
const css=(h,cb)=>{const l=D.createElement('link');l.rel='stylesheet';l.href=h;l.onload=()=>cb(1);l.onerror=()=>cb(0);D.head.appendChild(l)};
const js=(s,cb)=>{const e=D.createElement('script');e.src=s;e.async=true;e.onload=()=>cb(1);e.onerror=()=>cb(0);D.head.appendChild(e)};
css('https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',ok=>{L.a=ok});
js('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',ok=>{L.g=ok&&!!G()});
js('https://cdn.jsdelivr.net/npm/motion@11.11.13/dist/motion.js',ok=>{L.m=ok&&!!M()});

D.head.insertAdjacentHTML('beforeend',`<style id="asax-motion-css">
[data-mx]{animation:none!important}
.mx-dot{position:fixed;width:7px;height:7px;margin:-3.5px;border-radius:50%;pointer-events:none;z-index:3000;will-change:transform,opacity}
.mx-ring{position:fixed;width:24px;height:24px;margin:-12px;border-radius:50%;border:2px solid var(--lumen);pointer-events:none;z-index:3000;will-change:transform,opacity}
.mx-bar{position:fixed;left:0;top:0;height:3px;width:0;z-index:3001;background:linear-gradient(90deg,var(--ok),var(--lumen));box-shadow:0 0 12px var(--ok);pointer-events:none}
.mx-ghost{pointer-events:none!important;z-index:199!important;animation:none!important}
</style>`);

/* ── helpers ── */
const fin=(c,f)=>{try{(c.finished||c).then(f,f)}catch(e){f()}};
const CLR='opacity,transform,filter,clipPath';
const gf=(el,from,to,d)=>G().fromTo(el,from,Object.assign({duration:.7,ease:'power3.out',delay:d,clearProps:CLR,overwrite:'auto'},to));
const mo=(el,kf,opt,d)=>{el.style.opacity='0';const c=M().animate(el,kf,Object.assign({delay:d},opt));
  fin(c,()=>['opacity','transform','filter','translate','scale','rotate'].forEach(p=>el.style.removeProperty(p)))};
const ac=(el,name,d,dur)=>{dur=dur||.8;d=d||0;el.style.setProperty('animation',name+' '+dur+'s '+d+'s both','important');
  const done=()=>{el.style.removeProperty('animation');el.removeEventListener('animationend',h)},h=e=>{if(e.target===el)done()};
  el.addEventListener('animationend',h);setTimeout(done,(dur+d)*1000+250)};
const SP={type:'spring',stiffness:170,damping:14};

/* ── 27 entrance transitions (k: g = GSAP, m = Motion, a = animate.css) ── */
const E=[
 {k:'g',f:(e,d)=>gf(e,{opacity:0,y:36},{opacity:1,y:0},d)},                                                              /* 1 fade up */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,scale:.82,filter:'blur(14px)'},{opacity:1,scale:1,filter:'blur(0px)',ease:'expo.out',duration:.9},d)}, /* 2 zoom blur */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,rotationX:-90,transformPerspective:800,transformOrigin:'50% 0'},{opacity:1,rotationX:0,ease:'back.out(1.5)',duration:.85},d)}, /* 3 flip X */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,rotationY:90,transformPerspective:800},{opacity:1,rotationY:0,ease:'back.out(1.4)',duration:.85},d)},   /* 4 flip Y */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,x:-70},{opacity:1,x:0,ease:'expo.out',duration:.8},d)},                                /* 5 slide left */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,x:70},{opacity:1,x:0,ease:'expo.out',duration:.8},d)},                                 /* 6 slide right */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,scale:.3},{opacity:1,scale:1,ease:'back.out(2.2)',duration:.8},d)},                    /* 7 bounce in */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,scale:0},{opacity:1,scale:1,ease:'elastic.out(1,.5)',duration:1.2},d)},                /* 8 elastic pop */
 {k:'g',f:(e,d)=>gf(e,{opacity:.2,clipPath:'inset(100% 0% 0% 0%)'},{opacity:1,clipPath:'inset(0% 0% 0% 0%)',ease:'power4.out',duration:.9},d)}, /* 9 curtain up */
 {k:'g',f:(e,d)=>gf(e,{opacity:.2,clipPath:'circle(0% at 50% 50%)'},{opacity:1,clipPath:'circle(150% at 50% 50%)',ease:'power2.out',duration:.9},d)}, /* 10 iris */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,rotation:-10,scale:.6,y:30},{opacity:1,rotation:0,scale:1,y:0,ease:'back.out(1.8)',duration:.85},d)}, /* 11 tumble */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,skewX:25,x:-70},{opacity:1,skewX:0,x:0,ease:'power4.out',duration:.8},d)},              /* 12 skew slide */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,y:-50},{opacity:1,y:0,ease:'bounce.out',duration:1},d)},                               /* 13 drop */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,rotationZ:14,y:-20,transformOrigin:'50% 0'},{opacity:1,rotationZ:0,y:0,ease:'elastic.out(1,.4)',duration:1.1},d)}, /* 14 swing */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,rotationX:40,rotationY:-30,z:-200,transformPerspective:900},{opacity:1,rotationX:0,rotationY:0,z:0,ease:'power3.out',duration:.9},d)}, /* 15 3D twist */
 {k:'g',f:(e,d)=>gf(e,{opacity:0,scaleX:1.4,scaleY:.3},{opacity:1,scaleX:1,scaleY:1,ease:'back.out(2)',duration:.7},d)},   /* 16 stretch */
 {k:'m',f:(e,d)=>mo(e,{opacity:[0,1],y:[50,0]},SP,d)},                                                                  /* 17 spring rise */
 {k:'m',f:(e,d)=>mo(e,{opacity:[0,1],scale:[.6,1],rotate:[-6,0]},SP,d)},                                                /* 18 spring tilt */
 {k:'m',f:(e,d)=>mo(e,{opacity:[0,1],x:[40,0],filter:['blur(12px)','blur(0px)']},{duration:.7,ease:[.22,1,.36,1]},d)},   /* 19 blur glide */
 {k:'m',f:(e,d)=>mo(e,{opacity:[0,1],scale:[1.25,1],filter:['blur(10px)','blur(0px)']},{duration:.65,ease:'easeOut'},d)}, /* 20 focus in */
 {k:'a',f:(e,d)=>ac(e,'bounceInLeft',d,.9)},                                                                            /* 21 */
 {k:'a',f:(e,d)=>ac(e,'lightSpeedInRight',d,.8)},                                                                       /* 22 */
 {k:'a',f:(e,d)=>ac(e,'rollIn',d,.9)},                                                                                  /* 23 */
 {k:'a',f:(e,d)=>ac(e,'zoomInDown',d,.9)},                                                                              /* 24 */
 {k:'a',f:(e,d)=>ac(e,'jackInTheBox',d,1)},                                                                             /* 25 */
 {k:'a',f:(e,d)=>ac(e,'backInUp',d,.9)},                                                                                /* 26 */
 {k:'a',f:(e,d)=>ac(e,'flipInX',d,.9)}                                                                                  /* 27 */
];
const ok_=e=>e.k==='g'?L.g:e.k==='m'?L.m:L.a;
function run(el,d){const pool=E.filter(ok_);
  if(!pool.length){try{el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,delay:d*1000,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})}catch(e){}return}
  try{pick(pool).f(el,d)}catch(e){}}
window.mxRun=run;

/* ── what gets animated ── */
const SEL='#app .card,#app .item,#app .nitem,#app .tl .e,#app .sechead,.pay-acts button,#paym .card,#paym .card>*,#modal .card,#pshare .card,#pdx .pd-tx,#pal .pal-box,.pk-empty';
const NOGO='#fsync,.ag-root-wrapper,#axin,#pkx,#island,#ap,#tintD,#tintW,.pay-ok,.sk,.fs-bar,.vc-stage';
function collect(n,out){
  if(n.nodeType!==1||n.closest(NOGO))return;
  const add=x=>{if(!x.dataset.mx&&!x.closest(NOGO)){x.dataset.mx='1';out.push(x)}};
  if(n.classList.contains('view')){n.querySelectorAll('.sechead,.hero,.card').forEach(add);n.querySelectorAll('.item,.nitem,.tl .e').forEach((x,i)=>{if(i<30)add(x)})}
  else if(n.matches(SEL))add(n);
  else n.querySelectorAll('.card,.pay-acts button').forEach(add)}
function flush(list){if(list.length>60)list=list.slice(0,60);list.forEach((el,i)=>run(el,Math.min(i*.06,.9)))}

/* ── ghost exit for classic modals ── */
function ghost(n){if(!L.g)return;const g=n.cloneNode(true);g.removeAttribute('id');g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));g.classList.add('mx-ghost');g.style.animation='none';D.body.appendChild(g);
  G().to(g,{opacity:0,duration:.28,ease:'power2.in',onComplete:()=>g.remove()});const c=g.querySelector('.card');if(c)G().to(c,{y:24,scale:.94,duration:.28,ease:'power2.in'})}

const obs=new MutationObserver(ms=>{const list=[];
  for(const m of ms){m.addedNodes.forEach(n=>collect(n,list));m.removedNodes.forEach(n=>{if(n.nodeType===1&&n.id==='modal')ghost(n)})}
  if(list.length)flush(list)});
obs.observe(D.body,{childList:true,subtree:true});

/* ── click effects ── */
const cs=v=>getComputedStyle(D.documentElement).getPropertyValue(v).trim()||'#fff';
const cols=()=>[cs('--lumen'),cs('--ok'),'#ffd98a'];
const dot=(x,y,c)=>{const d=D.createElement('i');d.className='mx-dot';d.style.cssText='left:'+x+'px;top:'+y+'px;background:'+c+';box-shadow:0 0 8px '+c;D.body.appendChild(d);return d};
const ring=(x,y,d,col)=>{const e=D.createElement('i');e.className='mx-ring';e.style.left=x+'px';e.style.top=y+'px';if(col)e.style.borderColor=col;D.body.appendChild(e);
  G().fromTo(e,{scale:0,opacity:.7},{scale:rnd(5,8),opacity:0,duration:.8,delay:d||0,ease:'power2.out',onComplete:()=>e.remove()})};
const burst=(x,y,n,R,grav)=>{const c=cols();for(let i=0;i<n;i++){const d=dot(x,y,pick(c)),a=Math.random()*6.283,r=rnd(24,R);
  G().to(d,{x:Math.cos(a)*r,y:Math.sin(a)*r+(grav?rnd(20,90):0),scale:0,opacity:0,duration:rnd(.5,.95),ease:'power3.out',onComplete:()=>d.remove()})}};
const FX=[
 (x,y)=>ring(x,y),                                                         /* ripple */
 (x,y)=>burst(x,y,12,70),                                                  /* burst */
 (x,y)=>{ring(x,y);ring(x,y,.12,cs('--ok'))},                              /* double ring */
 (x,y)=>burst(x,y,9,90,true),                                              /* sparkle fall */
 (x,y,t)=>G().fromTo(t,{filter:'brightness(1.7)'},{filter:'brightness(1)',duration:.55,clearProps:'filter'}), /* flash */
 (x,y,t)=>G().fromTo(t,{rotation:-4},{rotation:0,duration:.8,ease:'elastic.out(1,.3)',clearProps:'rotation'}) /* wiggle */
];
const celebrate=(x,y)=>{if(!L.g)return;burst(x,y,38,160,true);ring(x,y);ring(x,y,.15,cs('--ok'));ring(x,y,.3)};
const CK='button,.btn,.card.click,.pal-i,.tb-pill,.avatar,.bell,.tg,.ap-sk,.item[onclick],.item[role=button],.step';
const CKX='.pk-hold,.vc-flip,.fs-spark,#island,input,select,textarea,[disabled],.loading,.ag-header-cell';
D.addEventListener('pointerdown',e=>{if(!L.g)return;const t=e.target.closest&&e.target.closest(CK);if(!t||t.matches(CKX)||t.closest(CKX))return;
  const s=t.offsetWidth>260?.975:.93;G().to(t,{scale:s,duration:.1,ease:'power2.out',overwrite:'auto'});
  const up=()=>{removeEventListener('pointerup',up,true);removeEventListener('pointercancel',up,true);G().to(t,{scale:1,duration:.7,ease:'elastic.out(1,.35)',clearProps:'scale'})};
  addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
  pick(FX)(e.clientX,e.clientY,t);
  const oc=(t.getAttribute('onclick')||'');
  if(/setPay\(true\)|ckGo\(/.test(oc))setTimeout(()=>{const r=t.getBoundingClientRect();celebrate(r.left+r.width/2,r.top+r.height/2)},180);
  if(t.classList.contains('tg')){const k=t.querySelector('i');if(k)G().fromTo(k,{scale:1.5},{scale:1,duration:.8,ease:'elastic.out(1,.35)',clearProps:'scale'})}
},true);

/* ── tilt on hover (mouse only) ── */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){let cur=null;
  const un=()=>{if(!cur||!L.g)return;G().to(cur,{rotationX:0,rotationY:0,duration:.6,ease:'elastic.out(1,.5)',clearProps:'rotationX,rotationY,transformPerspective'});cur=null};
  D.addEventListener('pointermove',e=>{if(!L.g)return;const t=e.target.closest&&e.target.closest('.card.click,.pay-acts button,.ap-sk');
    if(cur&&cur!==t)un();if(!t)return;cur=t;const r=t.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    G().to(t,{rotationY:px*10,rotationX:-py*10,transformPerspective:700,duration:.35,ease:'power2.out',overwrite:'auto'})},{passive:true});
  D.addEventListener('mouseleave',un)}

/* ── tab change: pop the active nav button ── */
addEventListener('hashchange',()=>setTimeout(()=>{const b=D.querySelector('nav button.on');if(b&&L.g)G().fromTo(b,{y:-8,scale:.88},{y:0,scale:1,duration:.8,ease:'elastic.out(1,.45)',clearProps:'transform'})},80));

/* ── ASAX Pay activated: Finance tab appears with a celebration ── */
(function(){const nf=D.getElementById('navFin');if(!nf)return;let was=nf.classList.contains('hide');
  new MutationObserver(()=>{const h=nf.classList.contains('hide');
    if(was&&!h)setTimeout(()=>{run(nf,0);const r=nf.getBoundingClientRect();celebrate(r.left+r.width/2,r.top+r.height/2)},60);was=h}).observe(nf,{attributes:true,attributeFilter:['class']})})();

/* ── used by "Update app": the page leaves smoothly, then reloads ── */
window.mxLeave=()=>new Promise(res=>{const g=G();if(!g)return res();
  const bar=D.createElement('i');bar.className='mx-bar';D.body.appendChild(bar);setTimeout(res,950);
  g.timeline({onComplete:res}).to(bar,{width:'100%',duration:.5,ease:'power2.inOut'},0)
   .to('#app',{opacity:0,y:-18,scale:.985,filter:'blur(8px)',duration:.45,ease:'power2.in'},0)});

/* ── welcome: nav + top strip slide in once GSAP is ready ── */
(function(){let tries=0;const w=setInterval(()=>{if(L.g||++tries>60){clearInterval(w);if(!L.g)return;try{
  G().from('nav button',{y:-14,opacity:0,stagger:.05,duration:.7,ease:'back.out(2)',clearProps:'transform,opacity'});
  G().from('.tb-pill',{y:-10,opacity:0,stagger:.08,duration:.6,ease:'power3.out',clearProps:'transform,opacity'})}catch(e){}}},50)})();
})();
