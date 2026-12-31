/* ASAX VOLT + REFUNDS  ·  frontend add-on v1.0.1
   Load this AFTER asax-pay.js (and before or after the page's main script, but after asax-pay.js).
   Uses from asax-pay.js: PX, PS, FIN, PGEN, payCall, paySheet, payClose, payApply, payHomeLoad, payWait, payRows, payErr, paySkel, payRef,
   pvFail, pvLock, txOpen, txSt, txIn, rRcpt, kes, mny, esc, ok, bad, copy, full, FHIDE, PI, PK_TITLE, METH, ACT_ORDER, PV_KINDS, IIN, IOUT.
   BACKEND: asax-volt.gs must be deployed first (see ASAX-VOLT-INSTALL.md). */

let VOLT = { data: null, at: 0, busy: 0, sel: '', err: '' }, RF = { data: null, at: 0 };
const VOLT_DEF = { txn: 50000, day: 150000 };
const VOLT_SRC = (document.currentScript && document.currentScript.src) || '';
const RFS = { PENDING: 'Waiting for recipient', ESCALATED: 'With ASAX Finance', REFUNDED: 'Refunded', DECLINED: 'Declined', REJECTED: 'Not approved', CANCELLED: 'Cancelled' };
const RF_COL = { REFUNDED: 'var(--ok)', DECLINED: 'var(--danger)', REJECTED: 'var(--danger)', ESCALATED: '#ffd98a', PENDING: '#ffd98a', CANCELLED: 'var(--text-3)' };

Object.assign(PK_TITLE, { volt: 'ASAX Volt', refunds: 'Refunds', refund: 'Request refund' });
Object.assign(METH, { refund: 'Refund', card: 'ASAX Volt card' });
Object.assign(PI, {
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>',
  unlock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 017.5-2"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  limits: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
  ban: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>',
  refund: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8"/><path d="M3 3v5h5"/></svg>'
});
PI.refunds = PI.refund; /* the Refunds tile uses the key "refunds" */
if (ACT_ORDER.indexOf('refunds') < 0) ACT_ORDER.push('refunds');

/* ───────── hooks into asax-pay.js (originals are kept and called) ───────── */
const _vo = { ecReset: ecReset, warm: warm, sheetSync: sheetSync, rRcpt: rRcpt, txAgain: txAgain, payUpdate: payUpdate };
ecReset = function () { _vo.ecReset(); VOLT = { data: null, at: 0, busy: 0, sel: '', err: '' }; RF = { data: null, at: 0 }; };
warm = function () { _vo.warm(); voltWarm(); };
cardSoon = function () { voltOpen(); };
txAgain = function (t) {
  if (t && t.m === 'card' && !txIn(t) && txSt(t) === 'done') { const x = /Till (\d{7})/.exec(String(t.name || '')); return x ? { k: 'till', v: x[1] } : null; }
  return _vo.txAgain(t);
};
payUpdate = async function (b) { if (VOLT_SRC) { try { await fetch(VOLT_SRC, { cache: 'reload' }); } catch (e) { } } return _vo.payUpdate(b); };
sheetSync = async function (slow) {
  const x = PX;
  if (x && FIN.data && (x.kind === 'volt' || x.kind === 'refunds')) {
    if (x.step !== 'form') return;
    try { if (x.kind === 'volt') await voltLoad(true); else await rfLoad(true); } catch (e) { return; }
    if (PX === x && x.step === 'form') { if (x.kind === 'volt') rVolt(x); else rRefunds(x); }
    return;
  }
  if (x && x.kind === 'refund') return;
  return _vo.sheetSync(slow);
};

/* ───────── data ───────── */
const voltCards = () => (VOLT.data && VOLT.data.cards) || [];
const voltLive = () => voltCards().filter(c => c.status !== 'CANCELLED');
const voltById = id => voltCards().find(c => c.id === id) || null;
function voltCard() { return voltById(VOLT.sel) || voltLive()[0] || null; }
function voltSet(r) { VOLT.data = r; VOLT.at = Date.now(); const l = voltLive(); if (!l.some(c => c.id === VOLT.sel)) VOLT.sel = l[0] ? l[0].id : ''; try { dashSync(); } catch (e) { } }
async function voltLoad(force) {
  const g = PGEN;
  if (!force && VOLT.data && Date.now() - VOLT.at < 15000) return VOLT.data;
  const r = await payCall('voltList');
  if (g !== PGEN || !FIN.pin) return VOLT.data;
  voltSet(r); return r;
}
function voltWarm() {
  if (VOLT.busy || !FIN.pin || !FIN.data || FIN.busy || Date.now() - VOLT.at < 60000) return;
  VOLT.busy = 1; VOLT.at = Date.now(); const g = PGEN;
  voltLoad(true).catch(() => { }).finally(() => { VOLT.busy = 0; if (g === PGEN) { try { repaint(); } catch (e) { } } });
}
async function rfLoad(force) {
  const g = PGEN;
  if (!force && RF.data && Date.now() - RF.at < 15000) return RF.data;
  const r = await payCall('refundList');
  if (g !== PGEN || !FIN.pin) return RF.data;
  RF.data = r; RF.at = Date.now(); try { dashSync(); } catch (e) { } return r;
}
function rfBadge() {
  if (RF.data) return RF.data.incoming.filter(r => r.canDecide).length + RF.data.review.length;
  return (VOLT.data && VOLT.data.rfn) || 0;
}
const rfFor = ref => (RF.data ? RF.data.mine.find(r => r.ref === ref && r.status !== 'CANCELLED') : null) || null;

/* ───────── dashboard tile ───────── */
function voltTile() {
  const d = VOLT.data, c = voltCard(), live = voltLive(); let b = '';
  if (d) b = !live.length ? '<em class="pay-soon">GET CARD</em>' : (c && c.status === 'LOCKED') ? '<em class="pay-soon vx-warn">LOCKED</em>' : `<em class="pay-soon">•• ${esc(c ? c.last4 : '')}</em>`;
  return `<button class="pay-card" onclick="voltOpen()">${PI.card}<span>${PK_TITLE.volt}</span>${b}</button>`;
}
payActions = function () {
  const u = (PS.home && PS.home.unread) || 0, rb = rfBadge();
  return `<div class="pay-acts">${ACT_ORDER.map(k => {
    const f = k === 'refunds' ? 'refundsOpen()' : PV_KINDS.indexOf(k) >= 0 ? `payView('${k}')` : `payOpen('${k}')`;
    const badge = k === 'alerts' && u ? `<em class="pay-badge">${u > 9 ? '9+' : u}</em>` : k === 'refunds' && rb ? `<em class="pay-badge">${rb > 9 ? '9+' : rb}</em>` : '';
    return `<button onclick="${f}">${PI[k] || ''}<span>${PK_TITLE[k] || k}</span>${badge}</button>`;
  }).join('')}${voltTile()}</div>`;
};

/* ───────── ASAX VOLT sheet ───────── */
async function voltOpen() {
  if (!FIN.pin || !FIN.data) return bad('ASAX Pay is locked', 'Unlock it first');
  const x = PX = { kind: 'volt', step: 'load', err: '' };
  if (VOLT.data) rVolt(x); else paySheet(paySkel());
  try { await voltLoad(true); }
  catch (e) { if (PX !== x || pvLock(e) || VOLT.data) return; x.step = 'fail'; x.err = e.message || 'Could not load.'; paySheet(payErr() + '<button class="btn primary block" onclick="voltOpen()">Try again</button>'); return; }
  if (PX === x && (x.step === 'form' || x.step === 'load')) rVolt(x);
}
function voltFace(c) {
  const st = c.status;
  return `<div class="vc vx-face ${st === 'LOCKED' ? 'is-locked' : st === 'CANCELLED' ? 'is-dead' : ''}"><div class="vc-top"><b>ASAX VOLT</b><span>${st === 'ACTIVE' ? 'VIRTUAL' + (c.label ? ' · ' + esc(c.label.toUpperCase()) : '') : st}</span></div><i class="vc-chip"></i><div class="vc-no">•••• •••• •••• ${esc(c.last4)}</div><div class="vc-bot"><span>${esc(c.name)}</span><span>EXP ${esc(c.exp)}</span></div>${st !== 'ACTIVE' ? `<div class="vx-ov">${st === 'LOCKED' ? PI.lock : PI.ban}<b>${st}</b></div>` : ''}</div>`;
}
function rVolt(x) {
  x.step = 'form'; const d = VOLT.data;
  if (!d) return paySheet(paySkel());
  const live = voltLive();
  if (!live.length) return rVoltEmpty(x);
  let c = voltCard(); if (!c || c.status === 'CANCELLED') { VOLT.sel = live[0].id; c = live[0]; }
  const H = v => FHIDE ? '••••••' : v, pct = c.day ? Math.min(100, c.spent / c.day * 100) : 0, locked = c.status === 'LOCKED';
  const T = (d.tx || []).filter(t => t.card === c.id).slice(0, 15);
  const rows = T.length ? T.map(t => {
    const bad_ = t.status === 'DECLINED', rf = t.status === 'REFUNDED', clk = !bad_;
    return `<div class="item" data-ref="${esc(t.ref)}" ${clk ? 'onclick="voltTxOpen(this.dataset.ref)" style="cursor:pointer"' : ''}><div class="ic" style="color:${bad_ ? 'var(--danger)' : rf ? '#ffd98a' : 'var(--text-2)'}">${bad_ ? PI.x : IOUT}</div><div class="meta"><b>${esc(t.merchant || 'Merchant')}</b><span>${bad_ ? esc(t.reason || 'Declined') : esc(t.ref)} · ${full(t.at)}</span></div><div class="amt" style="color:${bad_ ? 'var(--text-3)' : 'var(--text)'};${bad_ ? 'text-decoration:line-through' : ''}">${H('−' + kes(t.amt))}<small style="color:${bad_ ? 'var(--danger)' : rf ? '#ffd98a' : 'var(--text-3)'}">${bad_ ? 'DECLINED' : rf ? 'REFUNDED' : 'APPROVED'}</small></div></div>`;
  }).join('') : '<div class="empty">No payments with this card yet</div>';
  const note = locked ? `<div class="vx-note">${PI.lock}<span>${c.why && c.why !== 'USER' ? 'Locked for your security: ' + esc(c.why) + '. Unlock it with your PIN once you are sure it is safe.' : 'You locked this card. Every payment is blocked until you unlock it.'}</span></div>` : '';
  paySheet(`${live.length > 1 ? `<div class="tabs">${live.map(k => `<button class="${k.id === c.id ? 'on' : ''}" data-id="${esc(k.id)}" onclick="voltSel(this.dataset.id)">•• ${esc(k.last4)}${k.label ? ' · ' + esc(k.label) : ''}</button>`).join('')}</div>` : ''}
  ${voltFace(c)}${note}
  <p class="sub pay-hint">Works inside ASAX PAY and with ASAX PAY merchants only. International card networks are not connected yet.</p>
  <div class="ins-sum"><div><span class="mono">Spent today</span><b>${esc(H(kes(c.spent)))}</b></div><div><span class="mono">Daily limit</span><b>${esc(kes(c.day))}</b></div><div><span class="mono">Per payment</span><b>${esc(kes(c.txn))}</b></div></div>
  <div class="cat-bar" style="margin-top:12px"><i class="out" style="width:${pct.toFixed(1)}%"></i></div>
  <div class="vx-acts">
    <button onclick="voltPinAsk('reveal')">${PI.eye}<span>Show details</span></button>
    ${locked ? `<button onclick="voltPinAsk('unlock')">${PI.unlock}<span>Unlock card</span></button>` : `<button onclick="voltLock()">${PI.lock}<span>Lock card</span></button>`}
    <button class="vx-main" onclick="voltPayOpen()" ${locked ? 'disabled' : ''}>${PI.till}<span>Pay with card</span></button>
    <button onclick="voltLimitsForm()">${PI.limits}<span>Limits</span></button>
  </div>${payErr()}
  <h3 class="pay-sec">Card payments</h3>${rows}
  <div class="vx-foot">${live.length < ((d.cfg && d.cfg.maxCards) || 3) ? '<button class="link" onclick="voltNew()">Add another card</button>' : '<span></span>'}<button class="link vx-danger" onclick="voltPinAsk(\'cancel\')">Cancel this card</button></div>
  <button class="btn primary block" style="margin-top:14px" onclick="payClose()">Done</button>`);
}
function voltSel(id) { const x = PX; if (!x || x.kind !== 'volt') return; VOLT.sel = id; rVolt(x); }
function voltBack() { const x = PX; if (!x) return; clearTimeout(x.tm); x.secret = null; x.err = ''; x.step = 'form'; rVolt(x); }
function voltTxOpen(ref) {
  if (FIN.data && FIN.data.tx.some(t => t.ref === ref && !txIn(t))) txOpen(ref); else bad('Not in your recent history', 'Open it from the transactions list instead.');
}
function rVoltEmpty(x) {
  const nm = (ME && ME.name) || 'YOUR NAME', old = voltCards().filter(c => c.status === 'CANCELLED').length;
  paySheet(`<div class="vc vx-face"><div class="vc-top"><b>ASAX VOLT</b><span>VIRTUAL</span></div><i class="vc-chip"></i><div class="vc-no">•••• •••• •••• ••••</div><div class="vc-bot"><span>${esc(String(nm).toUpperCase())}</span><span>EXP ••/••</span></div></div>
  <div class="vc-title"><h3>Your Kian balance, on a card</h3><p class="sub">Create a virtual ASAX Volt card in seconds. It spends straight from your Kian account.</p></div>
  <div class="vc-feats">${[['till', 'Pay businesses', 'Pay any ASAX PAY till, in the app or at a merchant checkout.'], ['alerts', 'See every payment', 'Approved and declined payments show in the card history.'], ['lock', 'Stay in control', 'Lock it instantly, set spending limits, cancel any time.']].map((f, i) => `<div style="--i:${i}"><div class="vc-ic">${PI[f[0]]}</div><div><b>${f[1]}</b><span>${f[2]}</span></div></div>`).join('')}</div>
  <p class="sub pay-hint" style="border:1px solid #c99a2e;background:rgba(201,154,46,.12);border-radius:12px;padding:10px 12px;text-align:left">International card networks are not connected yet, so this card works only inside ASAX PAY and with ASAX PAY merchants. It will not work on other websites, shop card machines or ATMs.</p>
  <p class="sub pay-hint">${old ? ' You have ' + old + ' cancelled card' + (old > 1 ? 's' : '') + '.' : ''}</p>
  <button class="btn primary block" onclick="voltNew()">Create my card</button>`);
}

/* ───────── create ───────── */
function voltNew() {
  const x = PX; if (!x) return; const c = (VOLT.data && VOLT.data.cfg) || {};
  x.step = 'create'; x.err = ''; x.f = x.f || { label: '', txn: String(c.defTxn || VOLT_DEF.txn), day: String(c.defDay || VOLT_DEF.day) }; rVoltCreate(x);
}
function voltVal(id) { const e = document.getElementById(id); return e ? e.value.trim() : ''; }
function rVoltCreate(x) {
  const f = x.f, c = (VOLT.data && VOLT.data.cfg) || {};
  paySheet(`<p class="sub">Choose how much this card may spend. You can change the limits later.</p>
  <p class="sub pay-hint" style="border:1px solid #c99a2e;background:rgba(201,154,46,.12);border-radius:12px;padding:10px 12px;text-align:left">International card networks are not connected yet, so this card works only inside ASAX PAY and with ASAX PAY merchants. It will not work on other websites, shop card machines or ATMs.</p>
  <form onsubmit="voltCreateGo(event)"><label for="vcLabel">Card name (optional)</label><input id="vcLabel" maxlength="24" autocomplete="off" placeholder="e.g. Shopping" value="${esc(f.label)}" data-focus>
  <label for="vcTxn">Limit per payment (KES)</label><input id="vcTxn" inputmode="numeric" autocomplete="off" value="${esc(f.txn)}">
  <label for="vcDay">Daily limit (KES)</label><input id="vcDay" inputmode="numeric" autocomplete="off" value="${esc(f.day)}">
  <p class="sub pay-hint">Per payment up to ${esc(kes(c.maxTxn || 250000))}, per day up to ${esc(kes(c.maxDay || 1000000))}.</p>
  <label for="vcPin">ASAX PAY PIN</label><input id="vcPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••">${payErr()}
  <div class="pay-b">${voltLive().length ? '<button type="button" class="btn ghost" onclick="voltBack()">Back</button>' : '<button type="button" class="btn ghost" onclick="payClose()">Close</button>'}<button class="btn primary">Create card</button></div></form>`);
}
async function voltCreateGo(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'volt' || x.step !== 'create') return;
  const c = (VOLT.data && VOLT.data.cfg) || {}, mn = c.min || 100, mt = c.maxTxn || 250000, md = c.maxDay || 1000000;
  x.f = { label: voltVal('vcLabel'), txn: voltVal('vcTxn').replace(/,/g, ''), day: voltVal('vcDay').replace(/,/g, '') };
  const pin = voltVal('vcPin'), t = Number(x.f.txn), d = Number(x.f.day), fail = m => { x.err = m; rVoltCreate(x); }; x.err = '';
  if (!(t >= mn && t <= mt) || !Number.isInteger(t)) return fail('Per-payment limit must be a whole amount from ' + kes(mn) + ' to ' + kes(mt) + '.');
  if (!(d >= t && d <= md) || !Number.isInteger(d)) return fail('Daily limit must be from ' + kes(t) + ' to ' + kes(md) + '.');
  if (!/^\d{4,8}$/.test(pin)) return fail('Enter your ASAX PAY PIN.');
  const g = PGEN; x.step = 'busy'; paySheet(payWait('Creating your card…'));
  try {
    const r = await payCall('voltCreate', { pin, label: x.f.label, txnLimit: t, dayLimit: d }); if (g !== PGEN) return;
    voltSet(r); if (r.created) VOLT.sel = r.created; x.f = null; ok('ASAX Volt card created', 'Tap Show details to see the number and CVV');
    if (PX === x) { x.step = 'form'; rVolt(x); }
  } catch (e) { if (g !== PGEN) return; x.step = 'create'; pvFail(x, e, () => rVoltCreate(x)); }
}

/* ───────── lock / unlock / reveal / cancel ───────── */
async function voltLock() {
  const x = PX, c = voltCard(); if (!x || !c) return; const g = PGEN;
  x.step = 'busy'; paySheet(payWait('Locking card…'));
  try { const r = await payCall('voltLock', { id: c.id, lock: true }); if (g !== PGEN) return; voltSet(r); ok('Card locked', '•• ' + c.last4 + ' cannot make payments'); if (PX === x) { x.step = 'form'; rVolt(x); } }
  catch (e) { if (g !== PGEN) return; x.step = 'form'; pvFail(x, e, () => rVolt(x)); }
}
function voltPinAsk(act) { const x = PX, c = voltCard(); if (!x || !c) return; x.act = act; x.step = 'pin'; x.err = ''; x.cid = c.id; rVoltPin(x, c); }
function rVoltPin(x, c) {
  const T = {
    reveal: ['Show card details', 'Enter your ASAX PAY PIN to see the full card number and CVV.', 'Show details'],
    unlock: ['Unlock card', 'Enter your PIN to unlock •• ' + c.last4 + ' and allow payments again.', 'Unlock card'],
    cancel: ['Cancel card for good', 'This card will stop working permanently and cannot be restored. You can create a new one afterwards. Enter your PIN to confirm.', 'Cancel card']
  }[x.act];
  paySheet(`<div class="vx-mini">${voltFace(c)}</div><h3>${T[0]}</h3><p class="sub">${esc(T[1])}</p>
  <form onsubmit="voltPinGo(event)"><label for="vxPin">ASAX PAY PIN</label><input id="vxPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" data-focus>${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="voltBack()">Back</button><button class="btn primary" ${x.act === 'cancel' ? 'style="background:var(--danger);border-color:var(--danger);color:#fff"' : ''}>${T[2]}</button></div></form>`);
}
async function voltPinGo(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'volt' || x.step !== 'pin') return;
  const pin = voltVal('vxPin'), c = voltById(x.cid); if (!c) return voltBack();
  if (!/^\d{4,8}$/.test(pin)) { x.err = 'Enter your ASAX PAY PIN.'; return rVoltPin(x, c); }
  const act = x.act, g = PGEN; x.err = ''; x.step = 'busy';
  paySheet(payWait(act === 'reveal' ? 'Checking your PIN…' : act === 'unlock' ? 'Unlocking…' : 'Cancelling card…'));
  try {
    if (act === 'reveal') {
      const r = await payCall('voltReveal', { id: c.id, pin }); if (g !== PGEN) return;
      x.secret = r; x.step = 'reveal'; rVoltReveal(x, c); clearTimeout(x.tm); x.tm = setTimeout(() => { if (PX === x && x.step === 'reveal') voltBack(); }, 45000); return;
    }
    const r = await payCall(act === 'unlock' ? 'voltLock' : 'voltCancel', act === 'unlock' ? { id: c.id, lock: false, pin } : { id: c.id, pin }); if (g !== PGEN) return;
    voltSet(r); ok(act === 'unlock' ? 'Card unlocked' : 'Card cancelled', '•• ' + c.last4); if (PX === x) { x.step = 'form'; rVolt(x); }
  } catch (e) { if (g !== PGEN) return; x.step = 'pin'; pvFail(x, e, () => rVoltPin(x, c)); }
}
function rVoltReveal(x, c) {
  const s = x.secret;
  paySheet(`<div class="vx-mini">${voltFace(c)}</div><div class="vx-pan">${esc(String(s.pan).replace(/(\d{4})(?=\d)/g, '$1 '))}</div><div class="mono" style="text-align:center">Card number</div>
  ${payRows([['Name on card', s.name], ['Expires', s.exp], ['CVV', s.cvv]])}
  <p class="sub pay-hint">These details hide again in 45 seconds. Never share them with anyone who contacts you.</p>
  <div class="pay-b"><button class="btn ghost" data-v="${esc(s.pan)}" onclick="copy(this.dataset.v,this)">Copy number</button><button class="btn ghost" data-v="${esc(s.cvv)}" onclick="copy(this.dataset.v,this)">Copy CVV</button></div>
  <p class="sub pay-hint" style="border:1px solid #c99a2e;background:rgba(201,154,46,.12);border-radius:12px;padding:10px 12px;text-align:left">International card networks are not connected yet, so this card works only inside ASAX PAY and with ASAX PAY merchants. It will not work on other websites, shop card machines or ATMs.</p>
  <button class="btn primary block" style="margin-top:12px" onclick="voltBack()">Hide details</button>`);
}

/* ───────── limits ───────── */
function voltLimitsForm() { const x = PX, c = voltCard(); if (!x || !c) return; x.cid = c.id; x.step = 'limits'; x.err = ''; x.f = { txn: String(c.txn), day: String(c.day) }; rVoltLimits(x, c); }
function rVoltLimits(x, c) {
  const cf = (VOLT.data && VOLT.data.cfg) || {};
  paySheet(`<div class="vx-mini">${voltFace(c)}</div><p class="sub">Payments above these limits are declined.</p>
  <form onsubmit="voltLimitsGo(event)"><label for="vlTxn">Limit per payment (KES)</label><input id="vlTxn" inputmode="numeric" autocomplete="off" value="${esc(x.f.txn)}" data-focus>
  <label for="vlDay">Daily limit (KES)</label><input id="vlDay" inputmode="numeric" autocomplete="off" value="${esc(x.f.day)}">
  <p class="sub pay-hint">Per payment up to ${esc(kes(cf.maxTxn || 250000))}, per day up to ${esc(kes(cf.maxDay || 1000000))}.</p>
  <label for="vlPin">ASAX PAY PIN</label><input id="vlPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••">${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="voltBack()">Back</button><button class="btn primary">Save limits</button></div></form>`);
}
async function voltLimitsGo(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'volt' || x.step !== 'limits') return; const c = voltById(x.cid); if (!c) return voltBack();
  const cf = (VOLT.data && VOLT.data.cfg) || {}, mn = cf.min || 100, mt = cf.maxTxn || 250000, md = cf.maxDay || 1000000;
  x.f = { txn: voltVal('vlTxn').replace(/,/g, ''), day: voltVal('vlDay').replace(/,/g, '') };
  const pin = voltVal('vlPin'), t = Number(x.f.txn), d = Number(x.f.day), fail = m => { x.err = m; rVoltLimits(x, c); }; x.err = '';
  if (!(t >= mn && t <= mt) || !Number.isInteger(t)) return fail('Per-payment limit must be a whole amount from ' + kes(mn) + ' to ' + kes(mt) + '.');
  if (!(d >= t && d <= md) || !Number.isInteger(d)) return fail('Daily limit must be from ' + kes(t) + ' to ' + kes(md) + '.');
  if (!/^\d{4,8}$/.test(pin)) return fail('Enter your ASAX PAY PIN.');
  const g = PGEN; x.step = 'busy'; paySheet(payWait('Saving limits…'));
  try { const r = await payCall('voltLimits', { id: c.id, pin, txnLimit: t, dayLimit: d }); if (g !== PGEN) return; voltSet(r); ok('Limits updated', kes(t) + ' per payment · ' + kes(d) + ' per day'); if (PX === x) { x.step = 'form'; rVolt(x); } }
  catch (e) { if (g !== PGEN) return; x.step = 'limits'; pvFail(x, e, () => rVoltLimits(x, c)); }
}

/* ───────── pay a till with the card ───────── */
function voltPayOpen() { const x = PX, c = voltCard(); if (!x || !c || c.status !== 'ACTIVE') return; x.cid = c.id; x.step = 'pay'; x.err = ''; x.f = { till: '', amt: '', note: '' }; rVoltPay(x, c); }
function rVoltPay(x, c) {
  paySheet(`<div class="vx-mini">${voltFace(c)}</div><div class="pay-bal"><span class="mono">Available</span><b>${esc(FHIDE ? '••••••' : kes(FIN.data ? FIN.data.bal : 0))}</b></div>
  <form onsubmit="voltPayReview(event)"><label for="vpTill">Till number</label><input id="vpTill" inputmode="numeric" placeholder="7 digits" autocomplete="off" value="${esc(x.f.till)}" data-focus>
  <label for="vpAmt">Amount (KES)</label><input id="vpAmt" inputmode="decimal" placeholder="0" autocomplete="off" value="${esc(x.f.amt)}">
  <label for="vpNote">Note (optional)</label><input id="vpNote" maxlength="80" value="${esc(x.f.note)}">
  <p class="sub pay-hint">Limits on this card: ${esc(kes(c.txn))} per payment, ${esc(kes(Math.max(0, c.day - c.spent)))} left today.</p>${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="voltBack()">Back</button><button class="btn primary">Continue</button></div></form>`);
}
async function voltPayReview(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'volt' || x.step !== 'pay') return; const c = voltById(x.cid); if (!c) return voltBack();
  x.f = { till: voltVal('vpTill').replace(/[\s-]/g, ''), amt: voltVal('vpAmt').replace(/,/g, ''), note: voltVal('vpNote') }; x.err = '';
  const a = Number(x.f.amt), cf = (PS.home && PS.home.cfg) || {}, fail = m => { x.err = m; rVoltPay(x, c); };
  if (!/^\d{7}$/.test(x.f.till)) return fail('A till number has 7 digits.');
  if (!/^\d+(\.\d{1,2})?$/.test(x.f.amt) || !(a >= (cf.min || 1)) || a > (cf.max || 250000)) return fail('Enter an amount from ' + kes(cf.min || 1) + ' to ' + kes(cf.max || 250000) + '.');
  if (a > c.txn) return fail('That is above this card’s per-payment limit of ' + kes(c.txn) + '.');
  if (c.spent + a > c.day) return fail('That would pass this card’s daily limit. You have ' + kes(Math.max(0, c.day - c.spent)) + ' left today.');
  if (FIN.data && a > FIN.data.bal) return fail('Not enough balance.');
  const g = PGEN; x.step = 'busy'; paySheet(payWait('Checking the till…'));
  try { const r = await payCall('merchantLookup', { till: x.f.till }); if (g !== PGEN) return; if (r.own) throw { message: 'You can’t pay your own till.' }; x.who = { name: r.biz, sub: 'Till ' + r.till + ' · ' + r.cat }; x.a = a; x.ref = payRef('card'); x.step = 'payconfirm'; rVoltConfirm(x, c); }
  catch (e) { if (g !== PGEN) return; x.step = 'pay'; pvFail(x, e, () => rVoltPay(x, c)); }
}
function rVoltConfirm(x, c) {
  paySheet(`<div class="pay-who"><div class="ic">${PI.till}</div><div><b>${esc(x.who.name)}</b><span>${esc(x.who.sub)}</span></div></div><div class="stat" style="text-align:center">${esc(kes(x.a))}</div>
  <div style="margin-top:8px">${payRows([['Card', 'ASAX Volt •• ' + c.last4], ['Fee', kes(0)], ['Total', kes(x.a)]].concat(x.f.note ? [['Note', x.f.note]] : []))}</div>
  <form onsubmit="voltPayGo(event)"><label for="vpPin">ASAX PAY PIN</label><input id="vpPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" data-focus>${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="voltPayOpen()">Back</button><button class="btn primary">Pay ${esc(kes(x.a))}</button></div></form>`);
}
async function voltPayGo(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'volt' || x.step !== 'payconfirm') return; const c = voltById(x.cid); if (!c) return voltBack();
  const pin = voltVal('vpPin'); if (!/^\d{4,8}$/.test(pin)) { x.err = 'Enter your ASAX PAY PIN.'; return rVoltConfirm(x, c); }
  voltSend(x, c, pin);
}
async function voltSend(x, c, pin) {
  const g = PGEN; x.err = ''; x.step = 'busy'; x.pin = pin; paySheet(payWait('Paying ' + kes(x.a) + '…'));
  try {
    const r = await payCall('voltPay', { id: c.id, pin, till: x.f.till, amount: x.a, ref: x.ref, note: x.f.note }); if (g !== PGEN) return;
    if (r.kian) payApply(r.kian, true); x.pin = ''; voltLoad(true).catch(() => { });
    ok('Payment sent', kes(x.a) + ' to ' + x.who.name); if (PX !== x) return; x.step = 'done';
    paySheet(`<div class="pay-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3 style="text-align:center">Payment sent</h3>${payRows([['To', x.who.name], ['Amount', kes(x.a)], ['Card', 'ASAX Volt •• ' + c.last4], ['Reference', x.ref], ['When', full(Date.now())]])}
    <div class="pay-b"><button class="btn ghost" data-v="${esc(x.ref)}" onclick="copy(this.dataset.v,this)">Copy reference</button><button class="btn primary" onclick="voltBack()">Done</button></div>`);
  } catch (e) {
    if (g !== PGEN) return; x.pin = '';
    if (e.code === 'NET' || e.code === 'SERVER') { x.step = 'unknown'; x.err = e.message || ''; if (PX !== x) return bad('Payment not confirmed', 'Check your transactions before paying again'); return voltUnknown(x, c); }
    if (e.code === 'DECLINED' || e.code === 'INSUFFICIENT') { x.ref = ''; voltLoad(true).catch(() => { }); }
    x.step = 'payconfirm'; if (!x.ref) x.ref = payRef('card');
    if (e.code === 'DECLINED') { x.step = 'pay'; pvFail(x, e, () => rVoltPay(x, c)); return; }
    pvFail(x, e, () => rVoltConfirm(x, c));
  }
}
function voltUnknown(x, c) {
  paySheet(`<h3 class="warn">We couldn’t confirm this payment</h3><p class="sub">${esc(x.err)} It may or may not have gone through, so don’t start a new one yet.</p>${payRows([['To', x.who.name], ['Amount', kes(x.a)], ['Reference', x.ref]])}
  <div class="pay-b"><button class="btn ghost" onclick="voltBack()">Close</button><button class="btn primary" onclick="voltRetry()">Check / retry safely</button></div>`);
}
function voltRetry() { const x = PX, c = x && voltById(x.cid); if (!x || !c || !x.ref) return; x.step = 'payconfirm'; rVoltConfirm(x, c); }

/* ───────── receipts: refund button ───────── */
rRcpt = function (x) {
  const t = x.t, st = txSt(t), inn = txIn(t), stTxt = st === 'failed' ? 'Failed' : st === 'pending' ? 'Pending' : 'Completed';
  const icon = st === 'failed' ? PI.x : st === 'pending' ? PI.clock : PI.check, amt = (inn ? '+' : '−') + mny(t.amt, t.cur);
  x.share = 'ASAX PAY receipt\n' + txTitle(t) + '\nAmount: ' + mny(t.amt, t.cur) + '\nStatus: ' + stTxt + '\nReference: ' + t.ref + '\nDate: ' + full(t.d);
  const el = !inn && st === 'done' && ['staff', 'till', 'card'].indexOf(t.m) >= 0 && Date.now() - t.d < 7 * 864e5, rq = el ? rfFor(t.ref) : null;
  const rfBtn = !el ? '' : rq ? `<button class="btn ghost block" style="margin-top:10px" onclick="refundsOpen()">Refund ${esc((RFS[rq.status] || rq.status).toLowerCase())} · View</button>` : `<button class="btn ghost block" style="margin-top:10px" onclick="refundStart()">Wrong recipient? Request a refund</button>`;
  paySheet(`<div class="pay-ok ${st}">${icon}</div><div class="stat" style="text-align:center">${esc(amt)}</div><p class="sub" style="text-align:center">${esc(txTitle(t))}</p>
  ${payRows([['Status', stTxt], ['Type', inn ? 'Money in' : 'Money out'], [inn ? 'From' : 'To', t.name || '—'], ['Method', METH[t.m] || t.m || '—'], ['Reference', t.ref], ['Date', full(t.d)]].concat(t.err ? [['Reason', t.err]] : []))}
  <div class="pay-b"><button class="btn ghost" data-v="${esc(t.ref)}" onclick="copy(this.dataset.v,this)">Copy reference</button><button class="btn ghost" onclick="shareTxt(PX.share,this)">Share</button>${x.again ? '<button class="btn primary" onclick="txRepay()">Pay again</button>' : '<button class="btn primary" onclick="payClose()">Done</button>'}</div>${rfBtn}`);
  if (el && !RF.data && !x.rfTried) { x.rfTried = 1; rfLoad(false).then(() => { if (PX === x && x.kind === 'receipt' && x.step === 'show') rRcpt(x); }).catch(() => { }); }
};

/* ───────── refunds: request ───────── */
function refundStart() {
  const x = PX; if (!x || x.kind !== 'receipt') return;
  PX = { kind: 'refund', step: 'form', err: '', t: x.t, why: '' }; rRefundForm(PX);
}
function rRefundForm(x) {
  x.step = 'form'; const t = x.t;
  paySheet(`<div class="pay-who"><div class="ic">${PI.refund}</div><div><b>${esc(txTitle(t))}</b><span>${esc(t.ref)} · ${full(t.d)}</span></div></div><div class="stat" style="text-align:center">${esc(kes(t.amt))}</div>
  <p class="sub">Sent it to the wrong person or till? Ask for it back.</p>
  ${payRows([['1. You ask', 'The recipient is notified'], ['2. They reply', 'They can return the money within 48 hours'], ['3. Finance steps in', 'If they decline or don’t reply, ASAX Finance reviews it']])}
  <form onsubmit="refundGo(event)"><label for="rfWhy">What went wrong?</label><input id="rfWhy" maxlength="200" autocomplete="off" placeholder="e.g. I typed the wrong Pay ID" value="${esc(x.why)}" data-focus>${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" data-ref="${esc(t.ref)}" onclick="txOpen(this.dataset.ref)">Back</button><button class="btn primary">Request refund</button></div></form>`);
}
async function refundGo(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'refund' || x.step !== 'form') return;
  x.why = voltVal('rfWhy'); x.err = ''; if (x.why.length < 5) { x.err = 'Tell us what went wrong in a few words.'; return rRefundForm(x); }
  const g = PGEN; x.step = 'busy'; paySheet(payWait('Sending your request…'));
  try {
    await payCall('refundRequest', { ref: x.t.ref, reason: x.why }); if (g !== PGEN) return;
    rfLoad(true).catch(() => { }); ok('Refund requested', 'The recipient has been notified'); if (PX !== x) return; x.step = 'done';
    paySheet(`<div class="pay-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3 style="text-align:center">Request sent</h3><p class="sub" style="text-align:center">We’ve asked ${esc(x.t.name || 'the recipient')} to return the money. If they don’t reply in 48 hours, ASAX Finance will review it.</p>
    ${payRows([['Amount', kes(x.t.amt)], ['Reference', x.t.ref]])}<div class="pay-b"><button class="btn ghost" onclick="payClose()">Close</button><button class="btn primary" onclick="refundsOpen()">View refunds</button></div>`);
  } catch (e) { if (g !== PGEN) return; x.step = 'form'; pvFail(x, e, () => rRefundForm(x)); }
}

/* ───────── refunds: hub ───────── */
async function refundsOpen() {
  if (!FIN.pin || !FIN.data) return bad('ASAX Pay is locked', 'Unlock it first');
  const x = PX = { kind: 'refunds', step: 'load', err: '', tab: 'mine' };
  if (RF.data) rRefunds(x); else paySheet(paySkel());
  try { await rfLoad(true); }
  catch (e) { if (PX !== x || pvLock(e) || RF.data) return; x.step = 'fail'; x.err = e.message || 'Could not load.'; paySheet(payErr() + '<button class="btn primary block" onclick="refundsOpen()">Try again</button>'); return; }
  if (PX === x && (x.step === 'form' || x.step === 'load')) { if (x.tab === 'mine' && RF.data.incoming.some(r => r.canDecide) && !RF.data.mine.length) x.tab = 'incoming'; rRefunds(x); }
}
function rfTab(t) { const x = PX; if (!x || x.kind !== 'refunds') return; x.tab = t; rRefunds(x); }
function rRefunds(x) {
  x.step = 'form'; const d = RF.data; if (!d) return paySheet(paySkel());
  const tabs = [['mine', 'My requests', d.mine.filter(r => r.status === 'PENDING' || r.status === 'ESCALATED').length], ['incoming', 'Asked of me', d.incoming.filter(r => r.canDecide).length]].concat(d.admin ? [['review', 'Review', d.review.length]] : []);
  if (!tabs.some(t => t[0] === x.tab)) x.tab = 'mine';
  const L = d[x.tab] || [];
  paySheet(`<p class="sub">Sent money to the wrong person or till? Open the payment in your transactions and tap <b>Request a refund</b>. Payments from the last ${d.rules.days} days to ASAX PAY accounts, tills and Volt card payments qualify. M-Pesa cash-outs can’t be recalled here.</p>
  <div class="tabs">${tabs.map(t => `<button class="${x.tab === t[0] ? 'on' : ''}" onclick="rfTab('${t[0]}')">${t[1]}${t[2] ? ' (' + t[2] + ')' : ''}</button>`).join('')}</div>
  ${L.length ? L.map(r => rfCard(r, x.tab)).join('') : '<div class="empty">Nothing here yet</div>'}${payErr()}
  <button class="btn primary block" style="margin-top:16px" onclick="payClose()">Done</button>`);
}
function rfCard(r, tab) {
  const title = tab === 'mine' ? 'Refund from ' + r.payee : tab === 'incoming' ? r.requester + ' asked for a refund' : r.requester + ' → ' + r.payee, col = RF_COL[r.status] || 'var(--text-3)';
  const acts = r.canCancel ? `<button class="btn ghost mini" data-id="${esc(r.id)}" onclick="rfSimple(this.dataset.id,'refundCancel','Request cancelled')">Cancel request</button>`
    : r.canEscalate ? `<button class="btn primary mini" data-id="${esc(r.id)}" onclick="rfSimple(this.dataset.id,'refundEscalate','Sent to ASAX Finance')">Ask Finance to review</button>`
    : r.canDecide ? `<button class="btn ghost mini" data-id="${esc(r.id)}" onclick="rfConfirm(this.dataset.id,'decline','incoming')">Decline</button><button class="btn primary mini" data-id="${esc(r.id)}" onclick="rfConfirm(this.dataset.id,'approve','incoming')">Refund ${esc(kes(r.got))}</button>`
    : r.canReview ? `<button class="btn ghost mini" data-id="${esc(r.id)}" onclick="rfConfirm(this.dataset.id,'reject','review')">Reject</button><button class="btn primary mini" data-id="${esc(r.id)}" onclick="rfConfirm(this.dataset.id,'approve','review')">Approve</button>` : '';
  return `<div class="rf-card"><div class="rf-h"><div class="ic" style="color:${col}">${PI.refund}</div><div class="meta"><b>${esc(title)}</b><span>${esc(r.ref)} · ${full(r.at)}</span></div><div class="amt">${esc(kes(r.paid))}<small style="color:${col}">${esc(RFS[r.status] || r.status).toUpperCase()}</small></div></div>
  <p class="sub pay-hint">“${esc(r.reason)}”</p>${r.note ? `<p class="sub pay-hint">${r.status === 'DECLINED' ? 'Their reply' : 'Note'}: ${esc(r.note)}</p>` : ''}
  ${r.status === 'PENDING' && tab === 'mine' ? `<p class="sub pay-hint">If there’s no reply, ASAX Finance reviews it after ${esc(full(r.due))}.</p>` : ''}
  ${tab === 'review' && r.payeeBal !== undefined ? `<p class="sub pay-hint">Recipient balance: ${esc(kes(r.payeeBal))}${r.payeeBal < r.got ? ' (not enough to refund yet)' : ''}</p>` : ''}
  ${acts ? `<div class="rf-b">${acts}</div>` : ''}</div>`;
}
async function rfSimple(id, action, msg) {
  const x = PX; if (!x || x.kind !== 'refunds' || x.step !== 'form') return; const g = PGEN; x.err = ''; x.step = 'busy'; paySheet(payWait('Working…'));
  try { await payCall(action, { id }); if (g !== PGEN) return; ok(msg); await rfLoad(true).catch(() => { }); if (PX === x) rRefunds(x); }
  catch (e) { if (g !== PGEN) return; x.step = 'form'; pvFail(x, e, () => rRefunds(x)); }
}
function rfConfirm(id, dec, scope) {
  const x = PX; if (!x || x.kind !== 'refunds' || !RF.data) return; const r = (RF.data[scope] || []).find(q => q.id === id); if (!r) return;
  x.rid = id; x.dec = dec; x.scope = scope; x.err = ''; x.step = 'rconfirm'; rRfConfirm(x, r);
}
function rRfConfirm(x, r) {
  const ap = x.dec === 'approve', title = ap ? 'Return this payment' : x.dec === 'decline' ? 'Decline this request' : 'Reject this request';
  const txt = ap ? (x.scope === 'incoming' ? 'We’ll take ' + kes(r.got) + ' from your Kian account and return it to ' + r.requester + '.' : 'We’ll take ' + kes(r.got) + ' from ' + r.payee + ' and return ' + kes(r.paid) + ' to ' + r.requester + '.') : 'Give a short reason so everyone understands the decision.';
  paySheet(`<h3>${title}</h3><p class="sub">${esc(txt)}</p>${payRows([['Requester', r.requester], ['Recipient', r.payee], ['Payment', r.ref], ['Reason given', r.reason]])}
  <form onsubmit="rfGo(event)"><label for="rcNote">${ap ? 'Note (optional)' : 'Reason'}</label><input id="rcNote" maxlength="200" autocomplete="off" ${ap ? '' : 'data-focus'}>
  ${ap ? '<label for="rcPin">ASAX PAY PIN</label><input id="rcPin" class="pay-pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="••••" data-focus>' : ''}${payErr()}
  <div class="pay-b"><button type="button" class="btn ghost" onclick="rfBack()">Back</button><button class="btn primary">${ap ? 'Refund ' + esc(kes(r.got)) : x.dec === 'decline' ? 'Decline' : 'Reject'}</button></div></form>`);
}
function rfBack() { const x = PX; if (!x) return; x.step = 'form'; x.err = ''; rRefunds(x); }
async function rfGo(ev) {
  ev.preventDefault(); const x = PX; if (!x || x.kind !== 'refunds' || x.step !== 'rconfirm') return;
  const r = (RF.data[x.scope] || []).find(q => q.id === x.rid); if (!r) return rfBack();
  const ap = x.dec === 'approve', note = voltVal('rcNote'), pin = ap ? voltVal('rcPin') : '', fail = m => { x.err = m; rRfConfirm(x, r); }; x.err = '';
  if (!ap && note.length < 3) return fail('Give a short reason.');
  if (ap && !/^\d{4,8}$/.test(pin)) return fail('Enter your ASAX PAY PIN.');
  if (ap && x.scope === 'incoming' && FIN.data && FIN.data.bal < r.got) return fail('You need at least ' + kes(r.got) + ' in your Kian account to return this.');
  const g = PGEN; x.step = 'busy'; paySheet(payWait(ap ? 'Moving the money…' : 'Saving…'));
  try {
    const res = await payCall(x.scope === 'review' ? 'refundAdminDecide' : 'refundDecide', { id: r.id, decision: x.dec, note, pin }); if (g !== PGEN) return;
    if (res.kian) payApply(res.kian, true);
    ok(ap ? 'Refund sent' : 'Decision saved', ap ? kes(r.got) + ' returned' : ''); await rfLoad(true).catch(() => { }); if (PX === x) rfBack();
  } catch (e) { if (g !== PGEN) return; x.step = 'rconfirm'; pvFail(x, e, () => rRfConfirm(x, r)); }
}

/* ───────── styles ───────── */
document.head.insertAdjacentHTML('beforeend', `<style id="asax-volt-css">
html .pay-acts button.pay-card{grid-column:span 4}
@media(max-width:600px){html .pay-acts button.pay-card{grid-column:1/-1}}
.pay-soon.vx-warn{border-color:#ffd98a;color:#ffd98a}
.vx-face{margin-top:4px;touch-action:manipulation}
.vx-face.is-locked>:not(.vx-ov){filter:grayscale(.85) brightness(.7)}
.vx-face.is-dead>:not(.vx-ov){filter:grayscale(1) brightness(.45)}
.vx-ov{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(5,6,10,.4);color:#fff;font:600 12px var(--mono);letter-spacing:.22em}
.vx-ov svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.vx-mini .vc{width:min(250px,100%);padding:14px 16px}.vx-mini .vc-no{font-size:14px}.vx-mini{margin-bottom:6px}
.vx-pan{font:600 clamp(17px,5.6vw,26px) var(--mono);letter-spacing:.06em;text-align:center;margin:18px 0 6px;white-space:nowrap;overflow-wrap:normal}
.vx-note{display:flex;gap:10px;align-items:flex-start;margin-top:14px;padding:11px 14px;border:1px solid #ffd98a;border-radius:13px;color:#ffd98a;font-size:13px;text-align:left}
.vx-note svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;margin-top:1px}
.vx-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:16px}
.vx-acts button{display:flex;align-items:center;justify-content:center;gap:8px;padding:13px 10px;border-radius:14px;border:1px solid var(--rim);background:rgba(127,127,140,.07);color:var(--text);cursor:pointer;font:inherit;font-size:13.5px;transition:.2s var(--ease)}
.vx-acts button:hover:not(:disabled){border-color:var(--rim-hi);transform:translateY(-2px)}
.vx-acts button:disabled{opacity:.4;cursor:not-allowed}
.vx-acts button.vx-main{border-color:var(--lumen);color:var(--lumen)}
.vx-acts svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.vx-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px}
.vx-danger{color:var(--danger)!important}
.rf-card{border:1px solid var(--rim);border-radius:14px;padding:12px 14px;margin-top:10px}
.rf-h{display:flex;align-items:center;gap:12px}.rf-h .ic{width:36px;height:36px;flex:none;border-radius:11px;border:1px solid var(--rim);display:grid;place-items:center}
.rf-h .ic svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.rf-h .meta{flex:1;min-width:0}.rf-h .meta span{overflow-wrap:anywhere}.rf-h .amt{text-align:right;white-space:nowrap}.rf-h .amt small{display:block;font:600 10px var(--mono);letter-spacing:.06em;margin-top:2px}
.rf-b{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:10px}
</style>`);
