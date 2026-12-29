/* ============================================================================
 *  ASAX MAGIC LINKS  ·  password-free sign-in links made by an administrator     add-on v1.0.0
 * ============================================================================
 *  HOW TO INSTALL
 *    1. Apps Script editor > add a NEW FILE named  MagicLink  and paste this whole file.
 *       It MUST sit BELOW Code.gs in the file list (drag it down if needed). No edits to Code.gs.
 *    2. Run  magicSetup()  once (creates the MagicLinks sheet and its columns, including TokEnc).
 *    3. Deploy > Manage deployments > Edit > Version: New version > Deploy.
 *
 *  HOW IT WORKS
 *    - An admin (signed in, with two-step verification on, as Sentinel already requires) creates a link for a user and picks:
 *        LINK VALID FOR    how long the link can be used before it expires (5 min .. 30 days)
 *        STAY SIGNED IN    how long the session lasts after the link is used (15 min .. 60 days, hard limit)
 *        USES              how many times it works (1 .. 10, default 1)
 *    - The link is  https://accounts.asax.co.ke/#magic=ID.TOKEN . A hash of the token is used to check it, and an
 *      ENCRYPTED copy (key = Sentinel SEC_KEY, kept in Script Properties, never in the sheet) lets admins see the full
 *      link in Recent links while it is still active. The copy is erased when the link is used up or cancelled.
 *    - Opening it shows "Continue as <name>". One tap signs the person in on THAT device. No password, no linking.
 *    - Accounts with two-step verification still have to enter their code. Frozen / disabled accounts cannot use links.
 *    - Every use is logged in the user's Activity, they get a notification and an email, and it appears in AdminLog.
 *    - Admins cannot make links for other admin accounts.
 * ============================================================================ */

Object.assign(SHEETS, {
  MagicLinks: ['Id', 'Uid', 'Email', 'TokHash', 'Admin', 'Note', 'CreatedAt', 'ExpiresAt', 'SessionMin', 'MaxUses', 'Uses', 'Trust', 'Status', 'LastUsedAt', 'LastIp', 'TokEnc']
});
const MAGIC = { MIN_VALID: 5, MAX_VALID: 30 * 1440, MIN_SESS: 15, MAX_SESS: 60 * 1440, MAX_USES: 10, MAX_ACTIVE: 5 };
let _MG_NOTRUST = false;

/* Run this ONCE after pasting the file (and again after any update): creates/updates the MagicLinks sheet and its columns.
   Named magicSetup (not setup) on purpose, so it never replaces the main setup() in Code.gs. Safe to run repeatedly. */
function magicSetup() {
  const ss = ss_(), name = 'MagicLinks', cols = SHEETS[name];
  const sh = ss.getSheetByName(name) || ss.insertSheet(name);
  sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#111318').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  Logger.log('MagicLinks sheet ready with ' + cols.length + ' columns (including TokEnc). Now deploy a New version.');
}

function mgBad_() { return fail_('MAGIC', 'This link is not valid. It may have expired, been used already or been cancelled.'); }
function mgInt_(v, lo, hi, def) { v = Math.round(Number(v)); if (!(v === v)) return def; return Math.min(hi, Math.max(lo, v)); }
function mgIsAdmin_(email) { return String(PropertiesService.getScriptProperties().getProperty('ADMINS') || '').toLowerCase().split(/[\s,]+/).indexOf(String(email).toLowerCase()) >= 0; }
function mgDur_(min) { if (min < 60) return min + ' minute' + (min === 1 ? '' : 's'); if (min < 1440) { const h = Math.round(min / 6) / 10; return h + ' hour' + (h === 1 ? '' : 's'); } const d = Math.round(min / 144) / 10; return d + ' day' + (d === 1 ? '' : 's'); }
function mgRow_(id, token) {
  id = String(id || ''); token = String(token || '');
  if (!/^[a-f0-9]{8,24}$/.test(id) || !/^[a-f0-9]{64}$/.test(token)) return null;
  const r = table_('MagicLinks').filter(function (x) { return x.Id === id; })[0];
  return (r && safeEq_(r.TokHash, sha_(token))) ? r : null;
}
function mgLive_(r) { return !!r && r.Status === 'active' && +r.ExpiresAt > Date.now() && (+r.Uses || 0) < (+r.MaxUses || 1); }

/* ───────── public: preview (does NOT use up the link) ───────── */
function magicInfo_(p) {
  rate_('mgi:' + (geo_(p).ip || 'x'), 60, 600);
  const r = mgRow_(p.id, p.token); if (!mgLive_(r)) throw mgBad_();
  const u = userBy_('Uid', r.Uid); if (!u || u.Status !== 'active') throw mgBad_();
  return { name: (u.FirstName + ' ' + u.LastName).trim(), first: u.FirstName, email: maskEmail_(u.Email), expires: +r.ExpiresAt, sessionMin: +r.SessionMin, usesLeft: (+r.MaxUses) - (+r.Uses || 0) };
}

/* ───────── public: use the link ───────── */
function mgDec_(id) { lock_(function () { const r = table_('MagicLinks').filter(function (x) { return x.Id === id; })[0]; if (r) { r.Uses = Math.max(0, (+r.Uses || 0) - 1); put_('MagicLinks', r._row, r); } }); }
function magicUse_(p) {
  const geo = geo_(p), did = didOf_(p), fp = fpOf_(p), id = str_(p.id, 24);
  rate_('mgu:' + (geo.ip || 'x'), 20, 600); rate_('mgid:' + id, 10, 600);
  if (!did) throw fail_('BAD', 'Your browser blocked device storage. Enable it and reload.');
  if (fp.wd) throw fail_('BOT', 'Automated sign-in is not allowed.');
  let row = null, u = null;
  lock_(function () {     // re-check inside the lock so two people cannot use a one-time link together
    const r = mgRow_(p.id, p.token); if (!mgLive_(r)) throw mgBad_();
    u = userBy_('Uid', r.Uid); if (!u || u.Status !== 'active') throw mgBad_();
    r.Uses = (+r.Uses || 0) + 1; r.LastUsedAt = Date.now(); r.LastIp = geo.ip || ''; if (r.Uses >= (+r.MaxUses || 1)) r.TokEnc = ''; put_('MagicLinks', r._row, r); row = r;
  });
  const hasMfa = mfaOn_(u.Uid), sessMs = (+row.SessionMin) * 60000;
  _MG_NOTRUST = String(row.Trust) !== '1';
  let sess;
  try { sess = openSession_(u, p.device, hasMfa ? 'confirmed' : 'magic', geo, did, fp); }
  catch (e) {
    _MG_NOTRUST = false;
    if (e && e.code === 'MFA') { try { lock_(function () { log_(u.Uid, 'magic_signin', 'Magic link opened, waiting for the two-step code', p.device, geo); }); } catch (x) { } }
    else mgDec_(id);       // frozen / failed: give the use back
    throw e;
  }
  _MG_NOTRUST = false;
  const hard = Date.now() + sessMs, th = 'h$' + sha_(sess.token), s = table_('Sessions').filter(function (x) { return x.Token === th || x.Token === sess.token; })[0];
  if (s) { s.Via = 'magic:' + hard; s.ExpiresAt = Math.min(+s.ExpiresAt, hard); lock_(function () { put_('Sessions', s._row, s); }); }
  try { lock_(function () { log_(u.Uid, 'magic_signin', 'Signed in with a magic link made by an administrator', p.device, geo); }); } catch (e) { }
  try { sendNotification('Signed in with a magic link', str_(p.device, 80) + ' · ' + (geo.place || 'unknown location') + '. If this wasn\'t you, reset your password.', 'warn', u.Email); } catch (e) { }
  try { mail_(u.Email, 'You signed in with a magic link', 'Signed in with a magic link', 'A one-time sign-in link made by an ASAX administrator was just used on <b style="color:#e9ebf0">' + str_(p.device, 120).replace(/</g, '&lt;') + '</b> (' + (geo.place || 'unknown location').replace(/</g, '&lt;') + '). This session ends in <b style="color:#e9ebf0">' + mgDur_(+row.SessionMin) + '</b>.<br><br>If this wasn\'t you, reset your password right away from the sign-in page.'); } catch (e) { }
  return { token: sess.token, expires: Math.min(sess.expires, hard), user: userView_(u) };
}

/* the "stay signed in for" limit is enforced on every request, even if the session would otherwise renew itself */
const _authBaseMg = auth_;
auth_ = function (p) {
  const a = _authBaseMg(p), m = /^magic:(\d+)$/.exec(String(a.s.Via || ''));
  if (m && Date.now() > +m[1]) { lock_(function () { del_('Sessions', [a.s._row]); }); throw fail_('AUTH', 'This temporary session has ended. Please sign in again.'); }
  return a;
};
/* a magic-link session only becomes a "trusted device" if the admin ticked that box */
const _trustBaseMg = trust_;
trust_ = function () { if (_MG_NOTRUST) return; return _trustBaseMg.apply(this, arguments); };

/* ───────── admin ───────── */
function admMagicMake_(p, a) {
  admOk_(a); rate_('mgm:' + a.u.Uid, 30, 3600);
  const u = p.uid ? userBy_('Uid', str_(p.uid, 20)) : userBy_('Email', email_(p.email));
  if (!u) throw fail_('BAD', 'No account with that email.');
  if (u.Status !== 'active') throw fail_('BAD', 'That account is ' + u.Status + '. Magic links only work for active accounts.');
  if (mgIsAdmin_(u.Email) && u.Uid !== a.u.Uid) throw fail_('DENIED', 'Magic links cannot be made for other administrators.');
  const valid = mgInt_(p.validMin, MAGIC.MIN_VALID, MAGIC.MAX_VALID, 60), sess = mgInt_(p.sessionMin, MAGIC.MIN_SESS, MAGIC.MAX_SESS, 480), uses = mgInt_(p.maxUses, 1, MAGIC.MAX_USES, 1), now = Date.now();
  const token = newToken_(), id = Utilities.getUuid().replace(/-/g, '').slice(0, 12), note = str_(p.note, 80);
  lock_(function () {
    const active = table_('MagicLinks').filter(function (r) { return r.Uid === u.Uid && r.Status === 'active' && +r.ExpiresAt > now && (+r.Uses || 0) < (+r.MaxUses || 1); }).length;
    if (active >= MAGIC.MAX_ACTIVE) throw fail_('BAD', 'This user already has ' + MAGIC.MAX_ACTIVE + ' active links. Cancel one first.');
    add_('MagicLinks', { Id: id, Uid: u.Uid, Email: u.Email, TokHash: sha_(token), Admin: a.u.Email, Note: note, CreatedAt: now, ExpiresAt: now + valid * 60000, SessionMin: sess, MaxUses: uses, Uses: 0, Trust: p.trust === false ? '0' : '1', Status: 'active', LastUsedAt: 0, LastIp: '', TokEnc: sealS_(token, id) });
    admLog_(a, 'magic-link', u.Uid, u.Email + ' · valid ' + mgDur_(valid) + ' · session ' + mgDur_(sess) + ' · ' + uses + ' use(s)');
    if (Math.random() < 0.2) del_('MagicLinks', table_('MagicLinks').filter(function (r) { return +r.ExpiresAt < now - 30 * 864e5; }).map(function (r) { return r._row; }));
  });
  const url = APP.ORIGIN + '/#magic=' + id + '.' + token;
  let emailed = false;
  if (p.send === true) {
    try {
      mail_(u.Email, 'Your ASAX ACCOUNT sign-in link', 'Sign in with one tap', 'An ASAX administrator made a sign-in link for your account, so you do not need a password. It works for <b style="color:#e9ebf0">' + mgDur_(valid) + '</b>' + (uses > 1 ? ' (up to ' + uses + ' times)' : ' (once)') + ', and you will stay signed in for <b style="color:#e9ebf0">' + mgDur_(sess) + '</b>.<br><br>Do not forward this email. Anyone with the link can sign in as you until it expires.',
        null, { text: 'Sign in to ASAX ACCOUNT', url: url });
      emailed = true;
    } catch (e) { }
  }
  return { id: id, url: url, email: u.Email, name: (u.FirstName + ' ' + u.LastName).trim(), expires: now + valid * 60000, sessionMin: sess, maxUses: uses, emailed: emailed };
}
function admMagicList_(p, a) {
  admOk_(a); const now = Date.now();
  return { links: table_('MagicLinks').slice(-100).reverse().map(function (r) {
    const st = r.Status === 'revoked' ? 'revoked' : (+r.Uses >= +r.MaxUses ? 'used' : (+r.ExpiresAt <= now ? 'expired' : 'active'));
    let url = ''; if (st === 'active' && r.TokEnc) { try { url = APP.ORIGIN + '/#magic=' + r.Id + '.' + openS_(String(r.TokEnc), r.Id); } catch (e) { url = ''; } }
    return { id: r.Id, email: r.Email, by: r.Admin, note: r.Note, at: +r.CreatedAt, exp: +r.ExpiresAt, sessionMin: +r.SessionMin, uses: +r.Uses || 0, max: +r.MaxUses || 1, trust: String(r.Trust) === '1', status: st, last: +r.LastUsedAt || 0, ip: r.LastIp, url: url };
  }), limits: { minValid: MAGIC.MIN_VALID, maxValid: MAGIC.MAX_VALID, minSess: MAGIC.MIN_SESS, maxSess: MAGIC.MAX_SESS, maxUses: MAGIC.MAX_USES } };
}
function admMagicRevoke_(p, a) {
  admOk_(a); const id = str_(p.id, 24);
  lock_(function () { const r = table_('MagicLinks').filter(function (x) { return x.Id === id; })[0]; if (!r) throw fail_('BAD', 'Link not found.'); r.Status = 'revoked'; r.TokEnc = ''; put_('MagicLinks', r._row, r); admLog_(a, 'magic-revoke', r.Uid, r.Email); });
  return {};
}

Object.assign(PUBLIC, { magicInfo: magicInfo_, magicUse: magicUse_ });
Object.assign(PRIVATE, { admMagicMake: admMagicMake_, admMagicList: admMagicList_, admMagicRevoke: admMagicRevoke_ });
AUTH_ACTS.push('magicInfo', 'magicUse');   // Sentinel bans, DEFCON and rate limits apply to these too
