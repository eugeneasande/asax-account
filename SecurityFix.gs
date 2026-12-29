function myFunction() {
  
}
/* ═════ SECURITY FIX · escape attacker-controlled device/place text before it goes into HTML email
   New script file, LAST in the list (after AdminPlus), so these overrides are the ones that run. ═════ */
function sfEsc_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

const sfLogin0_ = login_;
login_ = function (p) {
  const em = email_(p.email), geo = geo_(p), did = didOf_(p), fp = fpOf_(p);
  rate_('lip:' + (geo.ip || 'x'), 40, 600); rate_('lem:' + em, 15, 600);
  const u = userBy_('Email', em), bad = fail_('LOGIN', 'Incorrect email or password.');
  if (!did) throw fail_('BAD', 'Your browser blocked device storage. Enable it and reload.');
  if (fp.wd) throw fail_('BOT', 'Automated sign-in is not allowed.');
  if (!u || (u.Status !== 'active' && u.Status !== 'deleted' && u.Status !== 'disabled')) throw bad;
  if (u.Status === 'disabled') throw fail_('DISABLED', 'This account has been disabled. Contact ASAX support.');
  if (u.LockUntil && u.LockUntil > Date.now()) throw fail_('LOCKED', 'Too many attempts. Try again in ' + Math.ceil((u.LockUntil - Date.now()) / 60000) + ' min, or reset your password.');
  if (!safeEq_(u.PassHash, hashPw_(String(p.password || ''), u.Salt))) {
    lock_(function () { u.Fails = (Number(u.Fails) || 0) + 1;
      if (u.Fails >= APP.MAX_FAILS) { u.LockUntil = Date.now() + APP.LOCK_MIN * 60000; u.Fails = 0; log_(u.Uid, 'locked', 'Too many failed sign-ins', p.device, geo);
        try { mail_(u.Email, 'Your ASAX ACCOUNT was temporarily locked', 'Sign-in blocked', 'Too many incorrect password attempts, so sign-in is paused for ' + APP.LOCK_MIN + ' minutes.<br><br><b style="color:#e9ebf0">Device</b> &nbsp;' + sfEsc_(str_(p.device, 120)) + '<br><b style="color:#e9ebf0">Location</b> &nbsp;' + sfEsc_(geo.place || 'Unknown') + '<br><b style="color:#e9ebf0">IP</b> &nbsp;' + sfEsc_(geo.ip || 'Unknown')); } catch (x) {} }
      put_('Users', u._row, u); log_(u.Uid, 'failed_signin', 'Incorrect password', p.device, geo); });
    throw bad;
  }
  if (u.Status === 'deleted') { const left = APP.RECOVER_DAYS * 864e5 - (Date.now() - Number(u.DeletedAt)); if (left <= 0) throw bad; return { deleted: true, daysLeft: Math.ceil(left / 864e5) }; }
  const R = risk_(u, did, geo, fp), score = R.reduce(function (s, r) { return s + r.pts; }, 0);
  if (R.some(function (r) { return r.k === 'device'; }) || score >= APP.RISK_AT) return { challenge: createChallenge_(u, p, R, geo, did, fp) };
  const sess = openSession_(u, p.device, 'password', geo, did, fp);
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
};
PUBLIC.login = login_;

const sfCreateChallenge0_ = createChallenge_;
createChallenge_ = function (u, p, reasons, geo, did, fp) {
  rate_('chn:' + u.Uid, 6, 3600);
  const id = Utilities.getUuid().replace(/-/g, '').slice(0, 14), poll = newToken_(), link = newToken_(), code = '' + (Math.floor(Math.random() * 900000) + 100000), now = Date.now(), num = Math.floor(Math.random() * 90) + 10;
  lock_(function () {
    const old = table_('Challenges').filter(function (c) { return c.Uid === u.Uid && c.Did === did && c.Status === 'pending'; }).map(function (c) { return c._row; }); if (old.length) del_('Challenges', old);
    add_('Challenges', { Id: id, Uid: u.Uid, Did: did, Device: str_(p.device, 120), Ip: geo.ip, Place: geo.place, Cc: geo.cc, Lat: geo.lat == null ? '' : geo.lat, Lon: geo.lon == null ? '' : geo.lon, Reasons: JSON.stringify(reasons),
      PollHash: sha_(poll), LinkHash: sha_(link), CodeHash: sha_(code + id), Status: 'pending', CreatedAt: now, ExpiresAt: now + APP.CHALLENGE_MIN * 60000, Tries: 0, Num: num, Fp: JSON.stringify(fp || {}) });
    log_(u.Uid, 'challenge', 'Sign-in needs confirmation: ' + reasons.map(function (r) { return r.t; }).join('; '), p.device, geo);
  });
  try { sendNotification('Is this you signing in?', str_(p.device, 80) + ' · ' + (geo.place || 'Unknown location') + '. Open ASAX ACCOUNT on a trusted device to approve.', 'alert', u.Email); } catch (e) {}
  try {
    mail_(u.Email, 'Confirm it\'s you · ASAX ACCOUNT', 'Is this you signing in?',
      'Someone entered your password on <b style="color:#e9ebf0">' + sfEsc_(str_(p.device, 120)) + '</b>.<br><br><b style="color:#e9ebf0">Where</b> &nbsp;' + sfEsc_(geo.place || 'Unknown location') + (geo.ip ? ' · ' + sfEsc_(geo.ip) : '') + '<br><b style="color:#e9ebf0">Why we asked</b> &nbsp;' + sfEsc_(reasons.map(function (r) { return r.t; }).join(', ')) + '<br><br>If it\'s you, tap the button — or enter this code on the sign-in screen. If not, choose “No, secure my account” on the next page.',
      code, { text: 'Review this sign-in', url: APP.ORIGIN + '/#approve=' + id + '.' + link });
  } catch (e) {}
  return { id: id, poll: poll, num: num, email: maskEmail_(u.Email), reasons: reasons.map(function (r) { return { k: r.k, t: r.t }; }), place: geo.place, device: str_(p.device, 120), expires: now + APP.CHALLENGE_MIN * 60000 };
};

const sfResolve0_ = resolveChallenge_;
resolveChallenge_ = function (c, yes, via) {
  const u = userBy_('Uid', c.Uid), geo = { ip: c.Ip, place: c.Place };
  lock_(function () {
    c.Status = yes ? 'approved' : 'denied'; put_('Challenges', c._row, c);
    log_(c.Uid, yes ? 'challenge_ok' : 'challenge_denied', (yes ? 'Approved' : 'Blocked') + ' sign-in from ' + c.Device + ' (' + via + ')', c.Device, geo);
    if (!yes && u) { const rows = table_('Sessions').filter(function (s) { return s.Uid === c.Uid; }).map(function (s) { return s._row; }); if (rows.length) del_('Sessions', rows); }
  });
  if (!yes && u) try { mail_(u.Email, 'We blocked a sign-in to your ASAX ACCOUNT', 'Sign-in blocked', 'You told us that sign-in from <b style="color:#e9ebf0">' + sfEsc_(c.Device) + '</b> (' + sfEsc_(c.Place || 'unknown') + ') wasn\'t you. We signed out all devices. Please reset your password now from the sign-in page.'); } catch (e) {}
};

const sfIssue0_ = issueFromChallenge_;
issueFromChallenge_ = function (c) {
  const u = userBy_('Uid', c.Uid); if (!u || u.Status !== 'active') throw fail_('CH', 'Account unavailable.');
  lock_(function () { c.Status = 'used'; put_('Challenges', c._row, c); });
  const geo = { ip: c.Ip, place: c.Place, cc: c.Cc, lat: c.Lat === '' ? null : +c.Lat, lon: c.Lon === '' ? null : +c.Lon };
  const sess = openSession_(u, c.Device, 'confirmed', geo, c.Did, jp2_(c.Fp));
  try { mail_(u.Email, 'New device added to your ASAX ACCOUNT', 'Device added', '<b style="color:#e9ebf0">' + sfEsc_(c.Device) + '</b> (' + sfEsc_(c.Place || 'unknown location') + ') was confirmed and can now sign in. Sensitive settings stay locked on it for ' + APP.COOL_H + ' hours. Remove it any time under Security › Trusted devices.'); } catch (e) {}
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
};
