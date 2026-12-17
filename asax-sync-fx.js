/* ASAX PAY · vault warp sync screen. Load right AFTER asax-pay.js. */
(function(){
const R=(n,f)=>Array.from({length:n},f);

window.fsCard=function(){
  if(!FS.timer)fsBegin();
  setTimeout(()=>{fsPaint();vxRun()},0);
  return `<div class="card vx" id="fsync" data-k="paysync" data-keep="1">
  <canvas></canvas>
  <div class="vx-hud"><span>ASAX PAY</span><span class="vx-time">0.0s</span></div>
  <div class="vx-core"><div class="vx-logo">${PL}</div><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
  <div class="vx-foot">
    <div class="vx-pct">4</div>
    <h2 class="vx-title" role="status">${FS_HEAD[0]}</h2>
    <div class="vx-steps">${FS_STEPS.map(s=>`<div><i></i><span>${s}</span></div>`).join('')}</div>
    <p class="vx-tip"></p>
  </div></div>`};

window.fsPaint=function(){
  const el=document.getElementById('fsync');if(!el)return;
  const done=FS.n>=3,cap=[30,62,95,100][FS.n],low=[4,32,64,100][FS.n],sec=(Date.now()-FS.t0)/1000;
  FS.p=done?100:Math.max(low,FS.p+(cap-FS.p)*.025);
  const set=(s,v)=>{const e=el.querySelector(s);if(e&&e.textContent!==v)e.textContent=v};
  el.classList.toggle('done',done);
  set('.vx-pct',String(Math.floor(FS.p)));
  set('.vx-title',done?'Vault open':FS_HEAD[FS.n]);
  set('.vx-time',sec.toFixed(1)+'s');
  set('.vx-tip',!done&&sec>9?'Still waiting for ASAX FINANCE…':FS_TIPS[Math.floor(sec/3.6)%FS_TIPS.length]);
  el.querySelectorAll('.vx-steps div').forEach((x,i)=>{x.classList.toggle('done',i<FS.n||done);x.classList.toggle('on',i===FS.n&&!done)})};

function vxRun(){
  const el=document.getElementById('fsync'),cv=el&&el.querySelector('canvas');
  if(!cv||cv.on||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  cv.on=1;
  const c=cv.getContext('2d'),star=()=>({a:Math.random()*6.283,d:Math.random(),h:Math.random()<.25?'255,206,110':'120,235,255'});
  const S=R(150,star),waves=[];let last=performance.now(),speed=.15,burst=false,W=0,H=0;
  el.addEventListener('pointerdown',e=>{const b=cv.getBoundingClientRect();waves.push({x:e.clientX-b.left,y:e.clientY-b.top,r:0,l:1});speed+=.8;try{navigator.vibrate&&navigator.vibrate(10)}catch(x){}});
  (function frame(t){
    if(!cv.isConnected)return;
    requestAnimationFrame(frame);
    const dt=Math.min(.05,Math.max(0,(t-last)/1000))||0;last=t||last;
    if(W!==cv.clientWidth||H!==cv.clientHeight){W=cv.clientWidth;H=cv.clientHeight;const r=Math.min(2,devicePixelRatio||1);cv.width=W*r;cv.height=H*r;c.setTransform(r,0,0,r,0,0)}
    const done=el.classList.contains('done'),x=W/2,y=200,far=Math.hypot(W,H)*.7,T=(t||0)/1000;
    speed+=((done?2.4:.16+FS.n*.18)-speed)*.05;
    c.globalCompositeOperation='source-over';c.fillStyle='rgba(4,6,16,.32)';c.fillRect(0,0,W,H);
    c.globalCompositeOperation='lighter';
    /* warp tunnel */
    S.forEach(s=>{const o=s.d;s.d+=dt*speed*(.25+s.d*1.6);if(s.d>1){Object.assign(s,star());s.d=.02;return}
      const r0=70+o*o*far,r1=70+s.d*s.d*far,cs=Math.cos(s.a),sn=Math.sin(s.a);
      c.strokeStyle='rgba('+s.h+','+Math.min(1,s.d*1.5)+')';c.lineWidth=.5+s.d*2;
      c.beginPath();c.moveTo(x+cs*r0,y+sn*r0);c.lineTo(x+cs*(r1+1),y+sn*(r1+1));c.stroke()});
    /* three gyroscope rings, each with a comet */
    [[104,.9,0],[122,-.6,2.1],[140,.4,4.2]].forEach(([rad,v,off],i)=>{
      const tilt=done?1:.28+.22*Math.sin(T*.7+off),rot=off+T*v*.5,col=done?'110,255,180':i===1?'255,206,110':'120,235,255';
      c.strokeStyle='rgba('+col+',.28)';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,rad,rad*tilt,rot,0,6.283);c.stroke();
      const head=T*v*(3+FS.n);
      for(let k=0;k<14;k++){const a=head-k*.07*Math.sign(v),px=Math.cos(a)*rad,py=Math.sin(a)*rad*tilt;
        c.fillStyle='rgba('+col+','+(1-k/14)+')';c.beginPath();c.arc(x+px*Math.cos(rot)-py*Math.sin(rot),y+px*Math.sin(rot)+py*Math.cos(rot),3.5*(1-k/18),0,6.283);c.fill()}});
    /* progress arc */
    c.strokeStyle=done?'#6effb4':'#78ebff';c.lineWidth=5;c.lineCap='round';c.shadowColor=c.strokeStyle;c.shadowBlur=18;
    c.beginPath();c.arc(x,y,72,-1.571,-1.571+6.283*FS.p/100);c.stroke();c.shadowBlur=0;
    if(done&&!burst){burst=true;R(3,(_,i)=>waves.push({x,y,r:-i*45,l:1}));try{navigator.vibrate&&navigator.vibrate([15,50,30])}catch(e){}}
    for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.r+=dt*420;w.l-=dt*.9;if(w.l<=0){waves.splice(i,1);continue}
      if(w.r>0){c.strokeStyle='rgba(160,255,220,'+w.l+')';c.lineWidth=1+w.l*4;c.beginPath();c.arc(w.x,w.y,w.r,0,6.283);c.stroke()}}
  })(last);
}

document.head.insertAdjacentHTML('beforeend',`<style>
html .card.vx{position:relative;overflow:hidden;padding:0;min-height:600px;background:#04060f;color:#eef6ff;text-align:center;border-color:rgba(120,235,255,.3);box-shadow:0 30px 80px -30px rgba(40,190,255,.55);touch-action:manipulation}
.vx canvas{position:absolute;inset:0;width:100%;height:100%}
.vx-hud{position:absolute;z-index:1;left:20px;right:20px;top:16px;display:flex;justify-content:space-between;font:500 12px var(--mono);letter-spacing:.12em;color:#8fb4cc}
.vx-core{position:absolute;z-index:1;left:50%;top:200px;width:108px;height:108px;margin:-54px;border-radius:50%;animation:vxBeat 1.6s ease-in-out infinite}
.vx-logo{width:100%;height:100%;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:#0a1020;box-shadow:0 0 50px rgba(120,235,255,.6)}
.vx-logo svg{width:44px;height:44px}
.vx-core>svg{position:absolute;inset:18px;width:72px;height:72px;stroke:#04130c;stroke-width:3;opacity:0;transform:scale(.2) rotate(-60deg);transition:.5s var(--spring)}
.vx-foot{position:relative;z-index:1;padding:360px 20px 24px;text-shadow:0 2px 12px #000}
.vx-pct{font:700 64px/1 var(--sans);letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.vx-pct::after{content:"%";font-size:22px;color:#78ebff;margin-left:4px}
.vx-title{margin-top:8px;font-size:20px}
.vx-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:520px;margin:22px auto 0;font-size:11px;color:#6d8499}
.vx-steps i{display:block;height:4px;border-radius:4px;background:rgba(255,255,255,.12);margin-bottom:8px;transition:.4s}
.vx-steps .on{color:#fff}.vx-steps .on i{background:#78ebff;box-shadow:0 0 14px #78ebff;animation:vxBlink .9s ease-in-out infinite}
.vx-steps .done{color:#bfe}.vx-steps .done i{background:#6effb4;box-shadow:0 0 10px #6effb4}
.vx-tip{margin-top:18px;min-height:40px;font-size:13px;color:#9fb6c8}
.vx.done .vx-logo{box-shadow:0 0 90px 20px rgba(110,255,180,.7);background:#6effb4}
.vx.done .vx-logo>*{opacity:0}.vx.done .vx-core>svg{opacity:1;transform:none}
.vx.done .vx-pct::after{color:#6effb4}
@keyframes vxBeat{50%{transform:scale(1.07)}}@keyframes vxBlink{50%{opacity:.4}}
@media(prefers-reduced-motion:reduce){.vx *{animation:none!important;transition:none!important}}
</style>`);
})();
