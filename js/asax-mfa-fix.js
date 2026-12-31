/* ASAX ACCOUNT · two-step (MFA) sign-in fix
   Load AFTER all other scripts in index.html:  <script src="/asax-mfa-fix.js?v=1"></script>
   Overrides doLogin, chCode, renderChallenge and adds renderMfa / doMfa. */

function renderMfa(m){
  pending.mfa=m;clearInterval(chT);
  show(`<div class="auth">${banner()}<div class="card"><div class="center"><div class="tile" style="margin:0 auto 18px">${ICONS.lock}</div><h1 style="font-size:28px">Two-step verification</h1><p class="sub">Enter the 6-digit code from your authenticator app, or one of your recovery codes.</p></div>
  <form onsubmit="doMfa(event)"><label>Code</label><input id="mfc" autocomplete="one-time-code" placeholder="123456 or recovery code" required><button class="btn primary block">Verify</button></form>
  <div class="foot"><button class="link" onclick="renderAuth('signin')">Cancel</button><span></span></div></div></div>`);
  setTimeout(()=>{const i=$('#mfc');if(i)i.focus()},300);
}

async function doMfa(e){
  e.preventDefault();
  const r=await busy(e.target.querySelector('button'),'Verifying…',()=>api('mfaVerify',{id:pending.mfa.id,code:$('#mfc').value,device:device()},false)).catch(()=>null);
  if(r&&r.user)adopt(r,'Welcome back','Welcome back, '+r.user.firstName);
}

async function doLogin(e){
  e.preventDefault();
  const b=e.submitter||e.target.querySelector('button');
  pending.email=$('#em').value;pending.pw=$('#pw').value;
  const r=await busy(b,'Checking your device…',async()=>{await geoReady();island('load','Signing in…');return api('login',{email:pending.email,password:pending.pw,device:device()},false)}).catch(()=>null);
  if(!r)return;
  pending.pw='';
  if(r.mfa)return renderMfa(r.mfa);
  if(r.challenge)return renderChallenge(r.challenge);
  if(r.deleted)return renderRestore(r);
  if(!r.user)return bad('Sign-in failed','Please try again');
  adopt(r,'Welcome back',r.user.firstName);
}

async function chCode(){
  const c=code();if(c.length<6)return bad('Enter the 6-digit code');
  const r=await busy($('#vb'),'Verifying…',()=>api('challengeCode',{id:pending.ch.id,poll:pending.ch.poll,code:c},false)).catch(()=>{document.querySelectorAll('#otp input').forEach(x=>x.value='');wireOtp(chCode)});
  if(!r)return;
  if(r.mfa)return renderMfa(r.mfa);
  if(r.user)adopt(r,'Device confirmed','Welcome back, '+r.user.firstName);
}

function renderChallenge(c){
  pending.ch=c;
  show(`<div class="auth">${banner()}<div class="card"><div class="center"><div class="tile" style="margin:0 auto 18px">${ICONS.shield}</div><h1 style="font-size:28px">Check it's you</h1>
    <p class="sub">This looks like a new sign-in. We emailed <b style="color:var(--text)">${esc(c.email)}</b> — open the link on a device you trust, or approve from another signed-in device.</p></div>
    <div class="who" style="flex-direction:column;align-items:flex-start;gap:6px"><div><b>${esc(c.device)}</b><span>${esc(c.place||'Location unknown')}</span></div><div>${c.reasons.map(r=>`<span class="chip warn" style="margin:2px 4px 2px 0">${esc(r.t)}</span>`).join('')}</div></div>
    ${c.num?`<p class="center" style="color:var(--text-2);font-size:13.5px;margin-top:18px">On your trusted device, tap this number</p><div class="tile" style="width:auto;height:auto;padding:10px 30px;margin:10px auto 0;font:600 40px var(--mono);letter-spacing:.08em">${esc(c.num)}</div>`:''}<div class="spinr"></div><p class="center" style="color:var(--text-3);font-size:13px;margin-top:-6px">Waiting for approval…</p>
    <label style="text-align:center">Or enter the 6-digit code from the email</label><div class="otp" id="otp">${'<input inputmode="numeric" maxlength="1" autocomplete="one-time-code">'.repeat(6)}</div>
    <button class="btn primary block" id="vb" onclick="chCode()">Verify code</button><div class="foot"><button class="link" onclick="renderAuth('signin')">Cancel</button><button class="link" onclick="doForgotFromCh()">Not you? Reset password</button></div></div></div>`);
  wireOtp(chCode);clearInterval(chT);
  chT=setInterval(async()=>{
    try{
      const r=await api('challengeStatus',{id:c.id,poll:c.poll},false);
      if(r.mfa){clearInterval(chT);return renderMfa(r.mfa)}
      if(r.status==='approved'&&r.user){clearInterval(chT);adopt(r,'Device confirmed','Welcome back, '+r.user.firstName)}
      else if(r.status==='denied'){clearInterval(chT);bad('Sign-in blocked','You marked it as not you');renderAuth('signin')}
      else if(r.status==='expired'){clearInterval(chT);bad('Request expired','Sign in again');renderAuth('signin')}
    }catch(e){}
  },3000);
}
