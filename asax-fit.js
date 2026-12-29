/* ASAX FIT v1 — keeps the UI intact on narrow / foldable screens (Galaxy Z Fold 6 cover + inner display).
   Add as the FIRST of your add-on scripts:  <script src="/asax-fit.js?v=1"></script>
   Fixes: browser "zooming out" to fit overflowing content, header wrapping over page content, cramped controls. */
(function(){
if(window.__axFit)return;window.__axFit=1;

/* 1. stop the browser zooming out to fit wide content */
const vm=document.querySelector('meta[name=viewport]');
if(vm)vm.setAttribute('content','width=device-width,initial-scale=1,minimum-scale=1,viewport-fit=cover');

/* 2. layout rules */
const css=`
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;max-width:100%;overflow-x:clip}
body{max-width:100%;overflow-x:clip;min-height:100vh;min-height:100dvh}
.card,.grid>*,.item .meta,.kv>*,.hero>div,.nt-card{min-width:0}
.card h1,.card h2,.card h3,.meta b,.meta span,.kv span,p.sub,.mono{overflow-wrap:anywhere}
img,video,canvas{max-width:100%}.code{max-width:100%}
.ax-fit{max-width:100%!important;box-sizing:border-box}
.otp{flex-wrap:nowrap}.otp input{flex:1 1 0;min-width:0;width:auto;max-width:48px}
@media(max-width:600px){input,textarea,select{font-size:16px}}
@media(max-width:700px){#hdrChip{display:none!important}}
@media(max-width:480px){
 #hdrChip{display:none}
 header{width:calc(100% - 12px)!important;padding:7px 8px!important;border-radius:20px!important}
 header .right{gap:5px}.bell,.avatar{width:32px;height:32px}.so{padding:6px 10px;font-size:12px}
 nav button{padding:7px 11px;font-size:12.5px}
 .row,.g2,.g3{grid-template-columns:1fr}
 .hero{padding:18px!important;gap:14px!important}.stat{font-size:26px}
 .sechead,.foot{flex-wrap:wrap;gap:10px}.consent .pair{gap:10px}.modal .card{padding:18px}
 main{width:calc(100% - 16px)}
}
@media(max-width:360px){
 .brand .wm small{display:none}.brand .wm b{font-size:13px}
 h1{font-size:23px}.card{padding:15px;border-radius:16px}.auth .card{padding:20px 16px}
 .otp{gap:4px}.tb-pill{padding:0 8px}.tb-clock{display:none}.btn{padding:11px 14px;font-size:14px}
}
`;
const st=document.createElement('style');st.id='ax-fit-css';st.textContent=css;document.head.appendChild(st);

/* 3. content always starts below the (possibly wrapped) header, measured live */
const h=document.querySelector('header'),mn=document.getElementById('app');
function pad(){if(!h||!mn)return;if(document.body.classList.contains('pay-app')&&innerWidth<=700){mn.style.setProperty('padding-top','0px','important');return}mn.style.setProperty('padding-top',Math.ceil(h.getBoundingClientRect().bottom+16)+'px','important')}

/* 4. last-resort guard: anything still wider than the screen gets clamped */
let T=0;
function guard(){
  const de=document.documentElement,vw=de.clientWidth;if(de.scrollWidth<=vw+1)return;
  document.querySelectorAll('main *,header *').forEach(el=>{
    if(el.closest('.code,nav,.nt-chips,.tabs,#pkx,#island'))return;
    const r=el.getBoundingClientRect();if(r.width&&r.right>vw+1&&getComputedStyle(el).position!=='fixed')el.classList.add('ax-fit');
  });
}
function run(){pad();clearTimeout(T);T=setTimeout(()=>{pad();guard()},250)}

if(window.ResizeObserver&&h)new ResizeObserver(pad).observe(h);
['resize','orientationchange','hashchange','load'].forEach(e=>addEventListener(e,run));
if(window.visualViewport)visualViewport.addEventListener('resize',run);   // fold / unfold, keyboard, split-screen
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(run);
if(mn)new MutationObserver(()=>{clearTimeout(T);T=setTimeout(guard,300)}).observe(mn,{childList:true});
run();
})();
