/* ASAX: grouped QR sign-in options, ASAX GEO app tile, seasonal greetings */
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

function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
function season(){
  const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  for(const y of [today.getFullYear(),today.getFullYear()+1]){
    const list=[['New Year',new Date(y,0,1)],['Valentine’s Day',new Date(y,1,14)],['Easter',easter(y)],['Labour Day',new Date(y,4,1)],['Madaraka Day',new Date(y,5,1)],['Mashujaa Day',new Date(y,9,20)],['Jamhuri Day',new Date(y,11,12)],['Christmas',new Date(y,11,25)]];
    for(const [name,d] of list){const n=Math.round((d-today)/864e5);
      if(n===0)return ['Happy '+name+'!','From all of us at ASAX'];
      if(n>0&&n<=10)return [name+' is around the corner',n===1?'Just 1 day to go':n+' days to go'];}
  }
}
const t=setInterval(()=>{
  if(typeof ME==='undefined'||!ME)return;clearInterval(t);
  const s=season(),k=new Date().toDateString();
  if(s&&localStorage.getItem('asax_season')!==k){localStorage.setItem('asax_season',k);setTimeout(()=>ok(s[0],s[1]),3000)}
},1000);
})();
