/* ASAX: grouped QR sign-in options, ASAX GEO app tile, Kenyan events and Christmas decorations */
(function(){
if(typeof APPS!=='undefined'&&!APPS.some(a=>a.id==='geo'))APPS.push({id:'geo',name:'ASAX GEO',desc:'Live location, places and SOS',cat:'Apps',run:()=>location.href='/location.html'});

/* one expandable "Sign in with QR code" holding both ways */
function group(){
  const a=document.getElementById('qrBtn'),b=document.getElementById('qrScanBtn');
  if(!a||!b||a.closest('details'))return;
  const d=document.createElement('details');d.style.marginTop='12px';
  d.innerHTML='<summary class="btn block" style="list-style:none;cursor:pointer;text-align:center">Sign in with QR code ▾</summary>';
  a.parentNode.insertBefore(d,a);
  a.textContent='Show a code to scan with my phone';b.textContent='Scan a code from my other device';
  d.append(a,b);
}
new MutationObserver(group).observe(document.body,{childList:true,subtree:true});group();

function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return Date.UTC(y,Math.floor(n/31)-1,n%31+1)}
const DAY=864e5,today=()=>Date.parse(new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Nairobi'}));
/* [name, first day, last day]. A public holiday on a Sunday runs into Monday. */
function events(y){
  const fix=(n,m,d)=>{const t=Date.UTC(y,m-1,d);return [n,t,new Date(t).getUTCDay()?t:t+DAY]},one=(n,t)=>[n,t,t],E=easter(y);
  const list=[fix('New Year',1,1),one('Valentine’s Day',Date.UTC(y,1,14)),one('Good Friday',E-2*DAY),one('Easter',E),one('Easter Monday',E+DAY),fix('Labour Day',5,1),fix('Madaraka Day',6,1),fix('Mazingira Day',10,10),fix('Mashujaa Day',10,20),fix('Jamhuri Day',12,12),fix('Christmas',12,25),fix('Boxing Day',12,26)];
  /* moon-based and one-off dates: expected only, add each new year once gazetted */
  if(y===2027)list.push(one('Idd-ul-Fitr',Date.UTC(y,2,10)),one('Idd-ul-Adha',Date.UTC(y,4,17)),one('Election Day',Date.UTC(y,7,10)),one('Diwali',Date.UTC(y,9,29)));
  return list;
}
/* current or next event within 10 days; finished events are never returned */
function season(){
  const t=today(),y=new Date(t).getUTCFullYear();
  const e=events(y).concat(events(y+1)).filter(e=>e[2]>=t&&e[1]-t<=10*DAY).sort((a,b)=>a[1]-b[1])[0];
  if(!e)return;
  const n=Math.round((e[1]-t)/DAY);
  if(n<=0)return [(/Good Friday|Election/.test(e[0])?'Today is ':'Happy ')+e[0],'From all of us at ASAX'];
  return [e[0]+' is around the corner',n===1?'Just 1 day to go':n+' days to go'];
}

/* Christmas: tree, lights and snow from 1 Dec to Boxing Day. Tap the tree to switch them off for the day. */
const css=document.createElement('style');
css.textContent='#xmas{position:fixed;inset:0;pointer-events:none;z-index:110;overflow:hidden}#xmas i{position:absolute;top:-12px;border-radius:50%;background:#fff;box-shadow:0 0 4px #9cc4ff;opacity:.75;animation:xfall linear infinite}'+
'#xmas b{position:absolute;top:0;width:7px;height:10px;border-radius:50%;animation:xblink 1.4s ease-in-out infinite alternate}#xmas button{position:absolute;left:8px;bottom:calc(96px + env(safe-area-inset-bottom,0px));pointer-events:auto;background:none;border:0;padding:0;cursor:pointer}'+
'@keyframes xfall{to{transform:translate3d(30px,105vh,0)}}@keyframes xblink{to{opacity:.25}}@media(prefers-reduced-motion:reduce){#xmas i{display:none}#xmas b{animation:none}}';
document.head.appendChild(css);
function decorate(){
  const t=today(),d=new Date(t),m=d.getUTCMonth(),end=events(d.getUTCFullYear()).find(e=>e[0]==='Boxing Day')[2];
  const on=m===11&&t<=end&&localStorage.getItem('asax_xmas_off')!==String(t),old=document.getElementById('xmas');
  if(!on){if(old)old.remove();return}
  if(old)return;
  const x=document.createElement('div');x.id='xmas';
  let h='';
  for(let i=0;i<35;i++){const s=3+Math.random()*4;h+=`<i style="left:${Math.random()*100}%;width:${s}px;height:${s}px;animation-duration:${7+Math.random()*9}s;animation-delay:-${Math.random()*16}s"></i>`}
  for(let i=0;i<20;i++){const c=['#e5484d','#30a46c','#f5b400','#3b82f6'][i%4];h+=`<b style="left:${i*5+2}%;background:${c};box-shadow:0 0 9px ${c};animation-delay:${(i%4)*.35}s"></b>`}
  x.innerHTML=h+'<button title="Hide decorations" aria-label="Hide Christmas decorations"><svg width="58" height="72" viewBox="0 0 58 72"><path fill="#7a4a21" d="M25 60h8v11h-8z"/><path fill="#1f7a4d" d="M29 8 45 30H13z"/><path fill="#23895a" d="M29 20 50 47H8z"/><path fill="#279762" d="M29 34 56 62H2z"/><path fill="#f5c542" d="m29 0 2.4 5.6 6 .5-4.6 4 1.4 5.9L29 12.800 23.8 16l1.4-5.900-4.600-4 6-.5z"/><g fill="#e5484d"><circle cx="24" cy="27" r="2.6"/><circle cx="37" cy="42" r="2.6"/><circle cx="17" cy="54" r="2.6"/></g><g fill="#f5c542"><circle cx="34" cy="25" r="2.2"/><circle cx="21" cy="42" r="2.2"/><circle cx="41" cy="55" r="2.2"/></g></svg></button>';
  x.querySelector('button').onclick=()=>{localStorage.setItem('asax_xmas_off',String(today()));x.remove()};
  document.body.appendChild(x);
}
function greet(){
  decorate();
  if(typeof ME==='undefined'||!ME)return;
  const s=season(),k=String(today());
  if(s&&localStorage.getItem('asax_season')!==k){localStorage.setItem('asax_season',k);setTimeout(()=>ok(s[0],s[1]),3000)}
}
greet();setInterval(greet,5000);
})();
