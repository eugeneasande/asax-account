/* ASAX SENTINEL v2 · front-end add-on for the ASAX ACCOUNT index.html
   Install: upload next to index.html and add  <script src="/sentinel-ui.js"></script>  just before </body>
   (AFTER the existing inline <script>). Nothing else in index.html needs editing. */
(function () {
  const SEN = { d: null, t: 0 };

  /* 0. spinner on whichever button started a server request (works for every button, not just some) */
  const st = document.createElement('style');
  st.textContent = '.sp2{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid currentColor;border-top-color:transparent;opacity:.85;animation:spin .7s linear infinite;vertical-align:-2px}.tg.spinning{opacity:.5;pointer-events:none}';
  document.head.appendChild(st);
  const CL = { b: null, t: 0 }, QUIET = ['sync', 'pulse', 'challengeStatus', 'passkeyChallenge', 'serviceInfo', 'sentStatus'], ACTIVE = new WeakMap();
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled) { CL.b = b; CL.t = Date.now(); } }, true);
  document.addEventListener('submit', e => { const b = e.submitter || (e.target.querySelector && e.target.querySelector('button')); if (b) { CL.b = b; CL.t = Date.now(); } }, true);
  function spin(action) {
    const b = CL.b;
    if (!b || Date.now() - CL.t > 700 || QUIET.indexOf(action) >= 0 || !document.body.contains(b)) return () => {};
    let o = ACTIVE.get(b);
    if (o) { o.n++; return () => fin(b, o); }
    if (b.hasAttribute('data-keep')) return () => {};   // busy() already shows its own spinner
    o = { n: 1, html: b.innerHTML, dis: b.disabled, w: b.offsetWidth }; ACTIVE.set(b, o);
    b.setAttribute('data-keep', '1'); b.disabled = true;
    if (b.classList.contains('tg')) b.classList.add('spinning');
    else { b.style.minWidth = o.w + 'px'; b.innerHTML = '<span class="sp2"></span>'; }
    return () => fin(b, o);
  }
  function fin(b, o) {
    if (--o.n > 0) return;
    ACTIVE.delete(b); b.removeAttribute('data-keep'); b.disabled = o.dis; b.classList.remove('spinning');
    if (!b.classList.contains('tg')) { b.innerHTML = o.html; b.style.minWidth = ''; }
  }

  /* 1. every request carries a stronger bot flag; MFA hand-off + reset-code field */
  const FP2 = () => ({ wd: navigator.webdriver === true || /HeadlessChrome|PhantomJS/i.test(navigator.userAgent) || !(navigator.languages && navigator.languages.length), tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), lg: navigator.language || '', hr: new Date().getHours() });
  const _api = window.api;
  window.api = async function (a, d, au) {
    d = Object.assign({ fp: FP2() }, d || {});
    if (a === 'recoverFinish' && d.mfa === undefined) { const f = document.getElementById('rmf'); d.mfa = f ? f.value : ''; }
    const stop = spin(a);
    let r; try { r = await _api(a, d, au === undefined ? true : au); } finally { stop(); }
    if (r && r.mfa && r.mfa.id) { renderMfa(r.mfa); return null; }   // sign-in paused for the second step
    return r;
  };

  /* 2. password rules + reset form field */
  window.meter = function (v) { let s = 0; if (v.length >= 10) s++; if (/[A-Za-z]/.test(v) && /\d/.test(v)) s++; if (v.length >= 12) s++; if (/[^A-Za-z0-9]/.test(v) && v.length >= 10) s++; document.querySelectorAll('#mt i').forEach((i, k) => i.classList.toggle('on', k < s)); };
  const _ra = window.renderAuth;
  window.renderAuth = function (v) {
    _ra(v);
    document.querySelectorAll('input[placeholder^="8+ characters"]').forEach(i => { i.placeholder = '10+ characters, with a number'; });
    if (v === 'reset') { const b = $('#vb'); if (b && !$('#rmf')) b.insertAdjacentHTML('beforebegin', '<label>Authenticator or recovery code <span style="text-transform:none;letter-spacing:0">(only if two-step is on)</span></label><input id="rmf" autocomplete="off" placeholder="123456">'); }
  };

  /* 3. labels + alerts */
  Object.assign(ACT, { sentinel: ['Sentinel raised protection', 1], mfa_enabled: ['Two-step verification on', 1], mfa_disabled: ['Two-step verification off', 1], mfa_recovery: ['Recovery code used', 1], mfa_codes: ['Recovery codes regenerated', 1] });
  ['sentinel', 'mfa_disabled', 'mfa_recovery'].forEach(t => SEC_TYPES.push(t));

    /* 4. login second step */
  window.renderMfa = function (m, rc) {
    pending.mfa = m; pending.rc = !!rc;
    show(`<div class="auth">${banner()}<div class="card"><div class="center"><div class="tile" style="margin:0 auto 18px">${rc ? ICONS.shield : ICONS.lock}</div><h1 style="font-size:28px">${rc ? 'Use a recovery code' : 'Two-step verification'}</h1><p class="sub">${rc ? 'Enter one of the recovery codes you saved when you turned on two-step. Each code works only once.' : 'Enter the 6-digit code from your authenticator app.'}</p></div>${rc ? '<label>Recovery code</label><input id="rcin" placeholder="xxxxx-xxxxx" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="11" style="text-align:center;font:500 20px var(--mono);letter-spacing:.12em">' : '<div class="otp" id="otp">' + '<input inputmode="numeric" maxlength="1" autocomplete="one-time-code">'.repeat(6) + '</div>'}<button class="btn primary block" id="vb" onclick="doMfa()">Verify</button><div class="foot"><button class="link" onclick="renderAuth('signin')">Cancel</button><button class="link" onclick="renderMfa(pending.mfa,${!rc})">${rc ? 'Use authenticator code' : 'Use a recovery code'}</button></div></div></div>`);
    if (rc) {
      const i = $('#rcin'); i.focus();
      i.oninput = () => { const v = i.value.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10); i.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v; };
      i.onkeydown = e => { if (e.key === 'Enter') doMfa(); };
    } else wireOtp(doMfa);
  };
  window.mfaRc = function () { renderMfa(pending.mfa, true); };
  window.doMfa = async function () {
    const c = pending.rc ? ($('#rcin').value || '') : code();
    if (!c || (!pending.rc && c.length < 6) || (pending.rc && c.replace('-', '').length < 10)) return bad(pending.rc ? 'Enter your 10-character recovery code' : 'Enter the 6-digit code');
    const r = await busy($('#vb'), 'Verifying…', () => api('mfaVerify', { id: pending.mfa.id, code: c }, false)).catch(() => { if (pending.rc) { const i = $('#rcin'); if (i) { i.value = ''; i.focus(); } } else { document.querySelectorAll('#otp input').forEach(x => x.value = ''); wireOtp(doMfa); } });
    if (r) adopt(r, 'Welcome back', r.user.firstName);
  };
  /* 5. Security page: Sentinel card */
  const LVN = ['Normal', 'Heightened', 'Restricted', 'Frozen'];
  window.senLoad = function () { if (!TOKEN || Date.now() - SEN.t < 4000) return; SEN.t = Date.now(); api('sentStatus').then(d => { if (d) { SEN.d = d; repaint(); } }).catch(() => {}); };
  window.senRefresh = function () { SEN.t = 0; senLoad(); need(['activity'], 1); };
  function SENCARD() {
    const d = SEN.d; if (!d) return '<div class="card" data-k="sen" style="margin-bottom:14px"><div class="skel"></div></div>';
    const lv = d.level, col = lv >= 3 ? 'var(--danger)' : lv >= 1 ? '#ffd98a' : 'var(--ok)';
    return `<div class="card" data-k="sen" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap"><div style="flex:1;min-width:200px"><span class="mono">ASAX SENTINEL</span><h3 style="margin-top:6px">Account protection</h3><div style="color:var(--text-2);font-size:13.5px;margin-top:4px">Watching sign-ins, devices and behaviour around the clock. ${d.why ? esc(d.why) : ''}</div></div><div style="text-align:right"><div class="stat" style="margin:0">${d.score}<span style="font-size:16px;color:var(--text-3)">/100</span></div><span class="chip" style="color:${col}">● ${LVN[lv].toUpperCase()}</span></div></div>
    ${d.defcon >= 2 ? '<div class="pk-hint" style="margin-top:14px">ASAX is under elevated threat. Extra sign-in checks are on automatically.</div>' : ''}
    <div class="kv" style="margin-top:12px"><span>Two-step verification</span><span>${d.mfa.on ? '<span class="chip ok">● ON</span> · ' + d.mfa.codes + ' recovery codes' : '<span class="chip warn">OFF</span>'}</span></div>
    <div class="kv"><span>Passkeys · trusted devices</span><span>${d.passkeys} · ${d.devices}</span></div>
    ${d.tips.length ? '<div style="color:var(--text-2);font-size:13.5px;margin-top:12px">' + d.tips.map(t => '• ' + esc(t)).join('<br>') + '</div>' : ''}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">${d.mfa.on ? '<button class="btn ghost mini" onclick="mfaCodes()">New recovery codes</button><button class="btn danger ghost mini" onclick="mfaOff()">Turn off</button>' : '<button class="btn primary mini" onclick="mfaStart()">Turn on two-step verification</button>'}</div></div>`;
  }
  const _rs = window.RSecurity;
  window.RSecurity = function () { const h = _rs(), i = h.indexOf('<div class="grid g2"'); return i < 0 ? h : h.slice(0, i) + SENCARD() + h.slice(i); };
  RV.security = window.RSecurity;
  const _view = window.view; window.view = function (v) { _view(v); if (v === 'security') senLoad(); };
  const _cs = window.clearStore; window.clearStore = function () { SEN.d = null; _cs(); };

  /* 6. two-step setup / manage */
  function askPwCode(title, sub, cta, danger) {
    return new Promise(res => {
      modal(`<h2>${esc(title)}</h2><p class="sub">${sub}</p><label>Password</label><input id="mpw" type="password" autocomplete="current-password"><label>Authenticator or recovery code</label><input id="mcd" autocomplete="off"><div style="display:flex;gap:10px;margin-top:22px"><button class="btn ghost" style="flex:1" id="mc">Cancel</button><button class="btn ${danger ? 'danger' : 'primary'}" style="flex:1" id="mo">${esc(cta)}</button></div>`);
      $('#mpw').focus(); $('#mc').onclick = () => { closeModal(); res(null); };
      $('#mo').onclick = () => { const a = $('#mpw').value, b = $('#mcd').value; closeModal(); res(a && b ? { pw: a, code: b } : null); };
    });
  }
  function showCodes(c, t) {
    modal(`<div class="center"><div class="tile" style="margin:0 auto 14px">${ICONS.shield}</div><h2>${esc(t)}</h2><p class="sub">Save these recovery codes somewhere safe. Each works once if you lose your authenticator. They won't be shown again.</p></div><div class="code" style="white-space:normal;text-align:center;line-height:2">${c.map(x => '<div>' + esc(x) + '</div>').join('')}</div><div style="display:flex;gap:10px;margin-top:18px"><button class="btn ghost" style="flex:1" onclick="copy('${c.join(' ')}',this)">Copy all</button><button class="btn primary" style="flex:1" onclick="closeModal()">I saved them</button></div>`);
  }
  /* QR code: generated in the browser (the secret never leaves this page) */
  function loadQR() {
    return new Promise((res, rej) => {
      if (window.qrcode) return res();
      const el = document.createElement('script'); el.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
      el.onload = () => res(); el.onerror = () => rej(); document.head.appendChild(el);
    });
  }
  async function drawQR(uri) {
    const box = document.getElementById('qrbox'); if (!box) return;
    try {
      await loadQR(); const q = qrcode(0, 'M'); q.addData(uri); q.make();
      box.innerHTML = '<div style="background:#fff;padding:10px;border-radius:14px;line-height:0;width:200px;height:200px">' + q.createSvgTag({ scalable: true, margin: 0 }) + '</div>';
      const sv = box.querySelector('svg'); if (sv) { sv.style.width = '100%'; sv.style.height = '100%'; }
    } catch (e) { box.innerHTML = '<div style="color:var(--text-3);font-size:13px">QR code unavailable. Use the key below.</div>'; }
  }
  window.mfaStart = async function () {
    const pw = await askPw('Turn on two-step verification', 'Confirm your password, then add ASAX ACCOUNT to your authenticator app.', 'Continue'); if (!pw) return;
    let r; try { r = await api('mfaSetup', { password: pw }); } catch (e) { return bad(e.message); }
    modal(`<h2>Add to your authenticator</h2><p class="sub">Scan this QR code with Google Authenticator, Microsoft Authenticator, 1Password or similar. Can't scan? Enter the key manually.</p><div id="qrbox" style="display:grid;place-items:center;margin:14px 0 4px;min-height:120px"><div class="skel" style="width:120px;height:120px"></div></div><div class="code" style="white-space:normal;word-break:break-all;text-align:center;font-size:15px;letter-spacing:.12em;margin:14px 0">${esc(r.secret)}</div><div style="display:flex;gap:8px"><button class="btn ghost mini" style="flex:1" onclick="copy('${esc(r.raw)}',this)">Copy key</button><a class="btn ghost mini" style="flex:1;text-decoration:none" href="${esc(r.uri)}">Open authenticator</a></div><label>Enter the 6-digit code</label><input id="mcd" inputmode="numeric" maxlength="6" autocomplete="one-time-code" style="text-align:center;font:500 22px var(--mono);letter-spacing:.3em"><div style="display:flex;gap:10px;margin-top:22px"><button class="btn ghost" style="flex:1" onclick="closeModal()">Cancel</button><button class="btn primary" style="flex:1" id="mo">Verify &amp; turn on</button></div>`);
    drawQR(r.uri);
    $('#mcd').focus();
    $('#mo').onclick = async () => { try { const x = await busy($('#mo'), 'Verifying…', () => api('mfaEnable', { code: $('#mcd').value })); closeModal(); showCodes(x.codes, 'Two-step verification is on'); senRefresh(); } catch (e) {} };
  };
  window.mfaOff = async function () { const v = await askPwCode('Turn off two-step verification', 'This lowers your account protection.', 'Turn off', true); if (!v) return; try { await api('mfaDisable', { password: v.pw, code: v.code }); ok('Two-step verification off'); senRefresh(); } catch (e) { bad(e.message); } };
  window.mfaCodes = async function () { const pw = await askPw('New recovery codes', 'Confirm your password. Your old codes stop working.', 'Generate'); if (!pw) return; try { const r = await api('mfaCodesPw', { password: pw }); showCodes(r.codes, 'New recovery codes'); senRefresh(); } catch (e) { bad(e.message); } };

  if (TOKEN && curView() === 'security') senLoad();
})();
