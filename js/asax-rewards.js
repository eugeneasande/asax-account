/* ASAX VOLT CASHBACK  ·  frontend add-on v1.0.0
   Load AFTER asax-volt.js:  <script src="/asax-rewards.js"></script>
   BACKEND: VoltRewards.gs must be deployed first. Shows the cashback earned on card payments. */
(function () {

const rwData = () => (VOLT && VOLT.data && VOLT.data.rewards) || null;
const rwCfg = () => (VOLT && VOLT.data && VOLT.data.cfg && VOLT.data.cfg.reward) || null;
const pctTxt = p => String(+Number(p).toFixed(2)) + '%';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.8 6.7 19.6l1.1-5.8L3.5 9.7l5.9-.8z"/></svg>';

/* 1. cashback celebration after a card payment */
const _pc = payCall;
payCall = async function (action, data) {
  const r = await _pc(action, data);
  if (action === 'voltPay' && r && r.reward && r.reward.amount > 0) setTimeout(() => { try { ok('Cashback earned', '+' + kes(r.reward.amount) + ' added to your balance'); } catch (e) { } }, 1800);
  return r;
};

/* 2. Volt sheet: cashback summary under the spending bar */
function strip() {
  const c = rwCfg(), d = rwData(); if (!c || !c.on) return '';
  const H = v => (typeof FHIDE !== 'undefined' && FHIDE) ? '••••••' : v, t = d || { total: 0, today: 0, count: 0 };
  return `<div class="rw-strip"><div class="rw-ic">${STAR}</div><div class="rw-t"><b>Cashback · ${esc(pctTxt(c.pct))} back</b><span>Earned on card payments over ${esc(kes(c.minPay))}. Paid into your balance as real money.</span></div><div class="rw-n"><b>${esc(H('+' + kes(t.total)))}</b><small>${t.count} reward${t.count === 1 ? '' : 's'}${t.today ? ' · today ' + esc(H('+' + kes(t.today))) : ''}</small></div></div>`;
}
const _rVolt = rVolt;
rVolt = function (x) {
  _rVolt(x);
  try {
    const bar = document.querySelector('#paym .cat-bar'), s = strip();
    if (bar && s && !document.querySelector('#paym .rw-strip')) bar.insertAdjacentHTML('afterend', s);
  } catch (e) { }
};

/* 3. empty state: advertise it */
const _rVoltEmpty = rVoltEmpty;
rVoltEmpty = function (x) {
  _rVoltEmpty(x);
  try {
    const c = rwCfg(), box = document.querySelector('#paym .vc-feats');
    if (c && c.on && box && !box.querySelector('.rw-f'))
      box.insertAdjacentHTML('beforeend', `<div class="rw-f" style="--i:3"><div class="vc-ic">${STAR}</div><div><b>Earn cashback</b><span>Get ${esc(pctTxt(c.pct))} back on every card payment, paid into your balance.</span></div></div>`);
  } catch (e) { }
};

/* 4. pay screen: remind people before they pay */
const _rVoltPay = rVoltPay;
rVoltPay = function (x, c) {
  _rVoltPay(x, c);
  try {
    const cf = rwCfg(), hint = document.querySelector('#paym .pay-hint');
    if (cf && cf.on && hint && !document.querySelector('#paym .rw-hint'))
      hint.insertAdjacentHTML('afterend', `<p class="sub pay-hint rw-hint">${STAR}Earn ${esc(pctTxt(cf.pct))} cashback on payments of ${esc(kes(cf.minPay))} or more (up to ${esc(kes(cf.maxTx))} each, ${esc(kes(cf.maxDay))} a day).</p>`);
  } catch (e) { }
};

document.head.insertAdjacentHTML('beforeend', `<style id="asax-rewards-css">
.rw-strip{display:flex;align-items:center;gap:12px;margin-top:12px;padding:11px 14px;border:1px solid var(--rim);border-radius:14px;background:linear-gradient(120deg,rgba(155,230,180,.1),transparent 70%)}
.rw-ic,.rw-hint svg{color:var(--ok)}
.rw-ic{flex:none;width:36px;height:36px;border-radius:11px;border:1px solid var(--ok);display:grid;place-items:center}
.rw-ic svg,.rw-hint svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.rw-t{flex:1;min-width:0}.rw-t b{display:block;font-size:14px}.rw-t span{display:block;font-size:12px;color:var(--text-3);margin-top:1px}
.rw-n{text-align:right;white-space:nowrap}.rw-n b{display:block;color:var(--ok);font-size:15px}.rw-n small{display:block;font-size:11px;color:var(--text-3);margin-top:1px}
.rw-hint{display:flex;gap:8px;align-items:flex-start;color:var(--ok)}.rw-hint svg{flex:none;margin-top:1px;width:16px;height:16px}
.rw-f{display:flex;gap:12px;align-items:center;margin-top:10px;padding:12px 14px;border:1px solid var(--rim);border-radius:14px;text-align:left;animation:pdRise .5s calc(1.3s + var(--i) * .14s) backwards}
.rw-f b{display:block}.rw-f span{display:block;font-size:12.5px;color:var(--text-3)}
@media(max-width:600px){.rw-strip{flex-wrap:wrap}.rw-n{text-align:left;width:100%}}
</style>`);
})();
