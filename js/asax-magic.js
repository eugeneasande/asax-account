/* ASAX ACCOUNT — magic link sign-in  ·  load AFTER asax-accounts.js / asax-profile.js:
   <script src="/asax-magic.js"></script>
   Handles  https://accounts.asax.co.ke/#magic=ID.TOKEN  : shows who the link is for, then one tap signs in. */
(function () {
let MG = {};
const dur = m => { m = Math.round(m); if (m < 60) return m + ' minute' + (m === 1 ? '' : 's'); if (m < 1440) { const h = Math.round(m / 6) / 10; return h + ' hour' + (h === 1 ? '' : 's'); } const d = Math.round(m / 144) / 10; return d + ' day' + (d === 1 ? '' : 's'); };
const wrap = h => '<div class="auth"><div class="card center">' + h + '</div></div>';
const clean = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } };

async function renderMagic(id, token) {
  MG = { id, token };
  show(wrap('<div class="spinr"></div><p class="sub">Checking your link…</p>'));
  let i;
  try { i = await api('magicInfo', { id, token }, false); }
  catch (e) {
    return show(wrap(`<div class="tile" style="margin:0 auto 16px">${ICONS.lock}</div><h1 style="font-size:26px">Link not valid</h1><p class="sub">${esc(e.message || 'This link has expired or was already used.')}</p><button class="btn primary block" onclick="magicCancel()">Go to sign in</button><p class="sub" style="font-size:13px;margin-top:14px">Ask whoever sent it for a new link.</p>`));
  }
  MG.i = i;
  const left = Math.max(1, Math.round((i.expires - Date.now()) / 60000));
  show(wrap(`<div class="tile" style="margin:0 auto 18px">${ICONS.shield}</div><h1 style="font-size:28px">Sign in without a password</h1>
    <p class="sub">An ASAX administrator prepared this sign-in link for you.</p>
    <div class="who"><div class="avatar">${esc(ini(i.name))}</div><div><b>${esc(i.name)}</b><span>${esc(i.email)}</span></div></div>
    <div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><span class="chip">LINK ENDS IN ${esc(dur(left).toUpperCase())}</span><span class="chip">STAY SIGNED IN ${esc(dur(i.sessionMin).toUpperCase())}</span></div>
    <button class="btn primary block" id="mgb" onclick="magicGo()">Continue as ${esc(i.first || i.name)}</button>
    <button class="btn ghost block" style="margin-top:10px" onclick="magicCancel()">This isn’t me</button>
    <p class="sub" style="font-size:12.5px;margin-top:16px">Only continue on a device you trust. Your account owner is notified when this link is used.</p>`));
}

function renderMfa() {
  show(wrap(`<div class="tile" style="margin:0 auto 18px">${ICONS.lock}</div><h1 style="font-size:26px">Two-step verification</h1><p class="sub">This account is protected. Enter the 6-digit code from your authenticator app, or a recovery code.</p>
    <form onsubmit="magicMfa(event)"><label style="text-align:left">Code</label><input id="mgc" autocomplete="one-time-code" inputmode="text" maxlength="12" placeholder="123456" style="text-align:center;font:500 22px var(--mono);letter-spacing:.2em" autofocus><button class="btn primary block" id="mgm">Verify</button></form>
    <div class="foot"><button class="link" onclick="magicCancel()">Cancel</button><span></span></div>`));
  setTimeout(() => { const e = document.getElementById('mgc'); if (e) e.focus(); }, 200);
}

function finish(r) {
  clean();
  adopt(r, 'Signed in', 'Welcome, ' + ((r.user && r.user.firstName) || ''));
}

window.magicGo = async function () {
  const b = document.getElementById('mgb'); if (!b) return;
  const r = await busy(b, 'Signing you in…', async () => { await geoReady(); return api('magicUse', { id: MG.id, token: MG.token, device: device() }, false); }).catch(() => null);
  if (!r) return;
  if (r.mfa) { MG.mfa = r.mfa.id; return renderMfa(); }
  finish(r);
};
window.magicMfa = async function (e) {
  e.preventDefault();
  const code = document.getElementById('mgc').value.trim(); if (!code) return bad('Enter your code');
  const r = await busy(document.getElementById('mgm'), 'Verifying…', () => api('mfaVerify', { id: MG.mfa, code, device: device() }, false)).catch(() => null);
  if (r) finish(r);
};
window.magicCancel = function () { clean(); pending = {}; route(); };

/* hook the router (same pattern as asax-accounts.js) */
const prev = route;
route = async function () {
  const m = /^magic=([a-f0-9]{8,24})\.([a-f0-9]{64})$/.exec(location.hash.slice(1));
  if (m) return renderMagic(m[1], m[2]);
  return prev();
};
removeEventListener('hashchange', prev); addEventListener('hashchange', route);

/* ── admin-only shortcut in the avatar menu (top right) ──
   One quiet check per browser session decides whether this account is an admin; everyone else never sees it. */
let ADM = null;
async function chkAdm() {
  if (!TOKEN || !ME || !ME.uid) return false;
  const k = 'asax_isadm_' + ME.uid; let v = null;
  try { v = sessionStorage.getItem(k); } catch (e) { }
  if (v !== null) return (ADM = v === '1');
  try { await api('admMagicList', {}); ADM = true; } catch (e) { ADM = false; }
  try { sessionStorage.setItem(k, ADM ? '1' : '0'); } catch (e) { }
  return ADM;
}
function addItem() {
  const m = document.getElementById('am'); if (!m || !ADM || m.querySelector('.am-magic')) return;
  const hr = m.querySelector('hr'); if (!hr) return;
  hr.insertAdjacentHTML('beforebegin', '<a class="am-i am-magic" href="/magic-admin.html" style="text-decoration:none;color:inherit"><div class="ic"><svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/></svg></div><div>Magic links<small>Admin · sign users in without a password</small></div></a>');
}
const _tAm = window.toggleAm;
if (_tAm) {
  window.toggleAm = function (e) {
    const r = _tAm.apply(this, arguments);
    if (ADM === null) chkAdm().then(addItem); else addItem();
    return r;
  };
  const av = document.getElementById('hdrAv'); if (av) av.onclick = window.toggleAm;   // the avatar was bound to the old function
}
route();
})();
