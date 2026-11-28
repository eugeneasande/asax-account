/**
 * ASAX ACCOUNT v3.2 — identity backend (Google Apps Script + Google Sheets)
 * One account for the whole ASAX ecosystem · accounts.asax.co.ke
 *
 * UPGRADE / SETUP:
 *  1. Paste this file over Code.gs.  2. Run setup() once (adds new sheets/columns, daily purge trigger, prints ADMIN KEY).
 *  3. Deploy > Manage deployments > Edit > New version (URL stays the same).  4. Then upload the new index.html.
 *  New in v3: PASSKEYS (fingerprint / Face ID / Windows Hello sign-in, verified server-side), a LEARNING SENTINEL (it learns your usual device,
 *  networks, time zone and hours; scores every sign-in; unknown devices are blocked until a trusted device approves with number-matching,
 *  or the email link / code is used), cooling period for new devices, bot blocking, and a branded "Not allowed" page on the API link.
 *  New in v3.1: SYNC action (one request returns everything the app needs, authenticated once) and a per-request sheet cache (each sheet is read once per request).
 */
const APP = { NAME: 'ASAX ACCOUNT', ORIGIN: 'https://accounts.asax.co.ke', SESSION_DAYS: 90, OTP_MIN: 10, OTP_TRIES: 5, MAX_FAILS: 6, LOCK_MIN: 15, HASH_ROUNDS: 300,
  CHALLENGE_MIN: 15, RECOVER_DAYS: 30, FAR_KM: 600, MAX_SERVICES: 10, COOL_H: 24, RISK_AT: 40 };

const SHEETS = {
  Users:    ['Uid', 'Email', 'FirstName', 'LastName', 'Phone', 'PassHash', 'Salt', 'Status', 'CreatedAt', 'LastLogin', 'PwChangedAt', 'Fails', 'LockUntil', 'DeletedAt'],
  Sessions: ['Token', 'Uid', 'Device', 'CreatedAt', 'LastSeen', 'ExpiresAt', 'Via', 'Ip', 'Place', 'Dev'],
  Otps:     ['Email', 'Purpose', 'CodeHash', 'ExpiresAt', 'Tries'],
  Services: ['Id', 'Name', 'Secret', 'Origins', 'Description', 'Owner', 'CreatedAt'],
  Links:    ['Uid', 'ServiceId', 'FirstAt', 'LastAt', 'Count'],
  Activity: ['Id', 'Uid', 'At', 'Type', 'Detail', 'Device', 'Ip', 'Place'],
  Devices:  ['Uid', 'Did', 'Name', 'Ip', 'Place', 'Cc', 'Lat', 'Lon', 'FirstAt', 'LastAt', 'Trusted', 'Logins', 'Net', 'Tz', 'Hrs'],
  Challenges: ['Id', 'Uid', 'Did', 'Device', 'Ip', 'Place', 'Cc', 'Lat', 'Lon', 'Reasons', 'PollHash', 'LinkHash', 'CodeHash', 'Status', 'CreatedAt', 'ExpiresAt', 'Tries', 'Num', 'Fp'],
  Notifs:   ['Id', 'Uid', 'Title', 'Body', 'Type', 'Link', 'CreatedAt', 'ExpiresAt'],
  NotifReads: ['Uid', 'Nid', 'At'],
  Prefs: ['Uid', 'Key', 'Val'],
  Passkeys: ['CredId', 'Uid', 'PubKey', 'Alg', 'RpHash', 'SignCount', 'Label', 'CreatedAt', 'LastUsed'],
};

/* ───────────── setup ───────────── */
function setup() {
  const ss = ss_();
  Object.keys(SHEETS).forEach(function (n) {
    let sh = ss.getSheetByName(n) || ss.insertSheet(n);
    if (sh.getLastRow() >= 1 && sh.getRange(1, 1, 1, SHEETS[n].length).getValues()[0].join() !== SHEETS[n].join()) sh.getRange(1, 1, 1, SHEETS[n].length).setValues([SHEETS[n]]);
    if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, SHEETS[n].length).setValues([SHEETS[n]]);
    sh.getRange(1, 1, 1, SHEETS[n].length).setFontWeight('bold').setBackground('#111318').setFontColor('#ffffff'); sh.setFrozenRows(1);
  });
  const def = ss.getSheetByName('Sheet1'); if (def && ss.getSheets().length > 1) ss.deleteSheet(def);
  if (!table_('Services').some(function (s) { return s.Id === 'finance'; })) {
    const secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    add_('Services', { Id: 'finance', Name: 'ASAX FINANCE', Secret: secret, Origins: 'https://finance.asax.co.ke', Description: 'Payments, ledgers and staff operations', Owner: 'system', CreatedAt: Date.now() });
    Logger.log('FINANCE SECRET: ' + secret);
  }
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('ADMIN_KEY')) { const k = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); p.setProperty('ADMIN_KEY', k); Logger.log('ADMIN KEY (for adminNotify API): ' + k); }
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'purgeDeleted') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('purgeDeleted').timeBased().everyDays(1).atHour(3).create();
  Logger.log('Spreadsheet: ' + ss.getUrl() + ' — now deploy a New version.');
}
function ss_() {
  const p = PropertiesService.getScriptProperties(); let id = p.getProperty('SS_ID');
  if (id) return SpreadsheetApp.openById(id);
  let ss = null; try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (!ss) ss = SpreadsheetApp.create('ASAX ACCOUNT · Database');
  p.setProperty('SS_ID', ss.getId()); return ss;
}
function onOpen() { try { SpreadsheetApp.getUi().createMenu('ASAX ACCOUNT').addItem('Send notification', 'menuNotify').addItem('Broadcast to everyone', 'menuBroadcast').addToUi(); } catch (e) {} }
function menuNotify() { const u = SpreadsheetApp.getUi(), a = function (q) { const r = u.prompt('Send notification', q, u.ButtonSet.OK_CANCEL); return r.getSelectedButton() === u.Button.OK ? String(r.getResponseText()).trim() : null; };
  const to = a('User email:'); if (!to) return; const t = a('Title:'); if (!t) return; const b = a('Message:'); if (b === null) return; sendNotification(t, b, 'info', to); u.alert('Sent.'); }
function menuBroadcast() { const u = SpreadsheetApp.getUi(), a = function (q) { const r = u.prompt('Broadcast', q, u.ButtonSet.OK_CANCEL); return r.getSelectedButton() === u.Button.OK ? String(r.getResponseText()).trim() : null; };
  const t = a('Title:'); if (!t) return; const b = a('Message:'); if (b === null) return; sendNotification(t, b, 'info', ''); u.alert('Sent to everyone.'); }

/* ───────────── sheet helpers (v3.1: each sheet is read once per request; any write or lock wait clears the cache) ───────────── */
let MEMO = {};
function table_(name) {
  if (MEMO[name]) return MEMO[name];
  const sh = ss_().getSheetByName(name); if (!sh) throw fail_('SETUP', 'Run setup() first (missing sheet ' + name + ').');
  const v = sh.getDataRange().getValues(); if (v.length < 2) return (MEMO[name] = []);
  const h = v[0], out = [];
  for (let i = 1; i < v.length; i++) { const o = { _row: i + 1 }; for (let j = 0; j < h.length; j++) o[h[j]] = v[i][j]; out.push(o); }
  return (MEMO[name] = out);
}
function add_(name, o) { delete MEMO[name]; ss_().getSheetByName(name).appendRow(SHEETS[name].map(function (k) { return o[k] === undefined ? '' : o[k]; })); }
function put_(name, row, o) { delete MEMO[name]; ss_().getSheetByName(name).getRange(row, 1, 1, SHEETS[name].length).setValues([SHEETS[name].map(function (k) { return o[k] === undefined ? '' : o[k]; })]); }
function del_(name, rows) { delete MEMO[name]; rows.sort(function (a, b) { return b - a; }); const sh = ss_().getSheetByName(name); rows.forEach(function (r) { sh.deleteRow(r); }); }
function lock_(fn) { const l = LockService.getScriptLock(), own = l.hasLock(); if (!own) { l.waitLock(20000); MEMO = {}; } try { return fn(); } finally { if (!own) l.releaseLock(); } }

/* ───────────── utils ───────────── */
function fail_(code, msg) { const e = new Error(msg); e.code = code; return e; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function str_(v, n) { return String(v == null ? '' : v).trim().slice(0, n || 200); }
function email_(v) { const e = str_(v, 120).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) throw fail_('BAD', 'Enter a valid email address.'); return e; }
function hex_(bytes) { return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join(''); }
function sha_(s) { return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function hashPw_(pw, salt) { let h = pw + salt; for (let i = 0; i < APP.HASH_ROUNDS; i++) h = sha_(h + salt); return h; }
function safeEq_(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
function newToken_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }
function rate_(key, max, secs) { const c = CacheService.getScriptCache(), k = 'rl:' + key, n = (+c.get(k) || 0) + 1; c.put(k, String(n), secs); if (n > max) throw fail_('RATE', 'Too many attempts. Please wait a few minutes and try again.'); }
function checkPw_(pw) {
  pw = String(pw || '');
  if (pw.length < 8) throw fail_('BAD', 'Password must be at least 8 characters.');
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) throw fail_('BAD', 'Use letters and at least one number.');
  return pw;
}
function userView_(u) { return { uid: u.Uid, email: u.Email, firstName: u.FirstName, lastName: u.LastName, name: (u.FirstName + ' ' + u.LastName).trim(), phone: u.Phone || '', createdAt: u.CreatedAt, lastLogin: u.LastLogin, pwChangedAt: u.PwChangedAt || 0 }; }
function userBy_(f, v) { return table_('Users').filter(function (u) { return String(u[f]).toLowerCase() === String(v).toLowerCase(); })[0]; }
function numOr_(v, lo, hi) { v = Number(v); return (v === v && v >= lo && v <= hi && String(v) !== '') ? v : null; }
function geo_(p) { const g = (p && p.geo) || {}; return { ip: str_(g.ip, 45).replace(/[^0-9a-fA-F:.]/g, ''), place: str_(g.place, 120), cc: str_(g.cc, 3).toUpperCase().replace(/[^A-Z]/g, ''), lat: numOr_(g.lat, -90, 90), lon: numOr_(g.lon, -180, 180), acc: numOr_(g.acc, 0, 1e7), src: str_(g.src, 4) }; }
function didOf_(p) { const d = String((p && p.did) || ''); return /^[A-Za-z0-9]{16,40}$/.test(d) ? d : ''; }
function km_(a, b, c, d) { const r = Math.PI / 180, R = 6371, x = Math.sin((c - a) * r / 2), y = Math.sin((d - b) * r / 2); return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y)); }
function log_(uid, type, detail, device, geo) { geo = geo || {}; add_('Activity', { Id: Utilities.getUuid().slice(0, 8), Uid: uid, At: Date.now(), Type: type, Detail: str_(detail, 200), Device: str_(device, 120), Ip: geo.ip || '', Place: geo.place || '' }); }
function maskEmail_(e) { const i = e.indexOf('@'); return e.slice(0, 1) + '•••' + e.slice(Math.max(1, i - 1)); }

/* ───────────── mail ───────────── */
function mail_(to, subject, headline, body, code, btn) {
  const digits = code ? String(code).split('').map(function (d) { return '<td align="center" valign="middle" width="44" height="56" style="width:44px;height:56px;background:#0b0c10;border:1px solid #2c313c;border-radius:12px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:26px;font-weight:600;line-height:26px;color:#ffffff;text-align:center;vertical-align:middle">' + d + '</td>'; }).join('') : '';
  const button = btn ? '<tr><td align="center" style="padding:22px 28px 4px"><a href="' + btn.url + '" style="display:inline-block;background:#f4f6fb;color:#0c0d10;text-decoration:none;font-weight:600;font-size:15px;padding:14px 26px;border-radius:13px">' + btn.text + '</a></td></tr>' : '';
  const html =
    '<div style="background:#08090c;padding:32px 12px;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Helvetica,Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#14161b;border:1px solid #262a33;border-radius:24px;overflow:hidden">' +
    '<tr><td style="padding:22px 28px;background:#101217;border-bottom:1px solid #22262e"><div style="font-size:15px;font-weight:600;letter-spacing:.02em;color:#fff">ASAX ACCOUNT</div><div style="font-size:10px;color:#7d8494;letter-spacing:.2em;margin-top:2px">ASAX CLOUD</div></td></tr>' +
    '<tr><td style="height:2px;line-height:2px;font-size:0;background:linear-gradient(90deg,#14161b,#ffffff 50%,#14161b)">&nbsp;</td></tr>' +
    '<tr><td style="padding:34px 28px 10px"><div style="font-size:26px;line-height:1.15;font-weight:650;letter-spacing:-.03em;color:#f2f4f8">' + headline + '</div><div style="margin-top:12px;font-size:15px;line-height:1.65;color:#a3a8b5">' + body + '</div></td></tr>' +
    (code ? '<tr><td align="center" style="padding:20px 28px 6px"><table role="presentation" cellspacing="8" cellpadding="0" style="border-collapse:separate"><tr>' + digits + '</tr></table></td></tr><tr><td align="center" style="padding:14px 28px 4px;font-size:12.5px;color:#757c8c">Expires in ' + APP.OTP_MIN + ' minutes · Never share this code</td></tr>' : '') + button +
    '<tr><td style="padding:26px 28px 30px"><div style="padding:14px 16px;border:1px solid #262a33;border-radius:14px;background:#101217;font-size:12.5px;line-height:1.6;color:#8b91a0">' + (code || btn ? 'Didn\'t request this? You can safely ignore this email — your account stays protected.' : 'If this wasn\'t you, reset your password right away from the sign-in page.') + '</div></td></tr>' +
    '<tr><td align="center" style="padding:18px 28px;background:#101217;border-top:1px solid #22262e;font-size:12px;color:#5d6472">powered by <b style="color:#8b91a0">ASAX CLOUD</b> · accounts.asax.co.ke</td></tr></table></div>';
  MailApp.sendEmail({ to: to, subject: subject, htmlBody: html, name: 'ASAX CLOUD', body: headline + '\n\n' + body.replace(/<[^>]+>/g, '') + (code ? '\n\nYour code: ' + code : '') + (btn ? '\n\n' + btn.text + ': ' + btn.url : '') + '\n\npowered by ASAX CLOUD' });
}
function sendOtp_(em, purpose, headline, body) {
  const cache = CacheService.getScriptCache(), k = 'otpwait:' + em;
  if (cache.get(k)) throw fail_('WAIT', 'Please wait a moment before requesting another code.');
  const code = ('' + (Math.floor(Math.random() * 900000) + 100000));
  lock_(function () {
    const old = table_('Otps').filter(function (o) { return o.Email === em && o.Purpose === purpose; }).map(function (o) { return o._row; });
    if (old.length) del_('Otps', old);
    add_('Otps', { Email: em, Purpose: purpose, CodeHash: sha_(code + em + purpose), ExpiresAt: Date.now() + APP.OTP_MIN * 60000, Tries: 0 });
  });
  cache.put(k, '1', 45); mail_(em, code + ' is your ASAX ACCOUNT code', headline, body, code);
}
function checkOtp_(em, purpose, code) {
  return lock_(function () {
    const o = table_('Otps').filter(function (r) { return r.Email === em && r.Purpose === purpose; })[0];
    if (!o || o.ExpiresAt < Date.now()) throw fail_('OTP', 'That code has expired. Request a new one.');
    if (o.Tries >= APP.OTP_TRIES) { del_('Otps', [o._row]); throw fail_('OTP', 'Too many attempts. Request a new code.'); }
    if (!safeEq_(o.CodeHash, sha_(str_(code, 10) + em + purpose))) { o.Tries++; put_('Otps', o._row, o); throw fail_('OTP', 'Incorrect code. ' + (APP.OTP_TRIES - o.Tries) + ' attempts left.'); }
    del_('Otps', [o._row]); return true;
  });
}

/* ───────────── devices, risk & sessions (v3: learning sentinel) ───────────── */
function jp_(s) { try { const v = JSON.parse(s || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function ipPre_(ip) { ip = String(ip || ''); if (ip.indexOf(':') > 0) return ip.split(':').slice(0, 4).join(':'); const a = ip.split('.'); return a.length === 4 ? a.slice(0, 3).join('.') : ''; }
function fpOf_(p) { const f = (p && p.fp) || {}; return { wd: f.wd === true, tz: str_(f.tz, 40), lg: str_(f.lg, 12), hr: (Number.isInteger(f.hr) && f.hr >= 0 && f.hr < 24) ? f.hr : -1 }; }
function devRows_(uid) { return table_('Devices').filter(function (d) { return d.Uid === uid; }); }
function trust_(u, did, device, geo, fp) {
  if (!did) return; fp = fp || {};
  lock_(function () {
    const now = Date.now(), cur = table_('Devices').filter(function (d) { return d.Uid === u.Uid && d.Did === did; })[0];
    const nets = cur ? jp_(cur.Net) : [], pre = ipPre_(geo.ip); if (pre && nets.indexOf(pre) < 0) { nets.push(pre); if (nets.length > 12) nets.shift(); }
    const tzs = cur ? jp_(cur.Tz) : []; if (fp.tz && tzs.indexOf(fp.tz) < 0) { tzs.push(fp.tz); if (tzs.length > 4) tzs.shift(); }
    let hrs = cur ? jp_(cur.Hrs) : []; if (hrs.length !== 24) hrs = Array.apply(null, Array(24)).map(function () { return 0; }); if (fp.hr >= 0) hrs[fp.hr] = Math.min(9999, (hrs[fp.hr] || 0) + 1);
    const o = { Uid: u.Uid, Did: did, Name: str_(device, 120), Ip: geo.ip || '', Place: geo.place || '', Cc: geo.cc || (cur ? cur.Cc : ''), Lat: geo.lat == null ? (cur ? cur.Lat : '') : geo.lat, Lon: geo.lon == null ? (cur ? cur.Lon : '') : geo.lon,
      FirstAt: cur ? cur.FirstAt : now, LastAt: now, Trusted: '1', Logins: (cur ? Number(cur.Logins) || 0 : 0) + 1, Net: JSON.stringify(nets), Tz: JSON.stringify(tzs), Hrs: JSON.stringify(hrs) };
    if (cur) put_('Devices', cur._row, o); else add_('Devices', o);
  });
}
function usualDev_(ds) { let top = null; ds.forEach(function (d) { if (!top || (Number(d.Logins) || 0) > (Number(top.Logins) || 0)) top = d; }); return top; }
function risk_(u, did, geo, fp) {
  fp = fp || {};
  const ds = devRows_(u.Uid).filter(function (d) { return d.Trusted === '1'; });
  if (!ds.length) return [];                                           // first device ever: trusted automatically
  const R = [], known = ds.filter(function (d) { return d.Did === did; })[0];
  if (!known) R.push({ k: 'device', pts: 60, t: 'A device we don\'t recognise' });
  else {
    const nets = jp_(known.Net), pre = ipPre_(geo.ip); if (pre && nets.length && nets.indexOf(pre) < 0) R.push({ k: 'network', pts: 15, t: 'A network you don\'t usually use' });
    const tzs = jp_(known.Tz); if (fp.tz && tzs.length && tzs.indexOf(fp.tz) < 0) R.push({ k: 'tz', pts: 15, t: 'A different time zone (' + fp.tz + ')' });
    const hrs = jp_(known.Hrs), tot = hrs.reduce(function (a, b) { return a + (+b || 0); }, 0); if (tot >= 15 && fp.hr >= 0 && !hrs[fp.hr]) R.push({ k: 'hour', pts: 10, t: 'An unusual time of day' });
  }
  if (geo.cc && !ds.some(function (d) { return d.Cc === geo.cc; })) R.push({ k: 'country', pts: 40, t: 'A new country (' + geo.cc + ')' });
  else if (geo.lat != null && geo.lon != null && (geo.src === 'gps' || (geo.acc != null && geo.acc < 30000))) {
    let best = 1e9; ds.forEach(function (d) { if (d.Lat !== '' && d.Lon !== '') best = Math.min(best, km_(+d.Lat, +d.Lon, geo.lat, geo.lon)); });
    if (best < 1e9 && best > APP.FAR_KM) R.push({ k: 'distance', pts: 35, t: 'About ' + Math.round(best) + ' km from where you usually sign in' });
  }
  return R;
}
function openSession_(u, device, via, geo, did, fp) {
  geo = geo || {};
  const token = newToken_(), now = Date.now(), exp = now + APP.SESSION_DAYS * 864e5;
  lock_(function () {
    add_('Sessions', { Token: token, Uid: u.Uid, Device: str_(device, 120), CreatedAt: now, LastSeen: now, ExpiresAt: exp, Via: via || 'password', Ip: geo.ip || '', Place: geo.place || '', Dev: did || '' });
    u.LastLogin = now; u.Fails = 0; u.LockUntil = ''; put_('Users', u._row, u);
    log_(u.Uid, via === 'passkey' ? 'passkey_signin' : 'sign_in', 'Signed in (' + (via || 'password') + ')', device, geo);
  });
  trust_(u, did, device, geo, fp);
  return { token: token, expires: exp };
}
const SENSITIVE = ['changePassword', 'deleteAccount', 'eraseDetails', 'rotateSecret', 'deleteService', 'passkeyRegister', 'untrust', 'registerService'];
function guard_(act, b) {   // a device added in the last 24h can't touch money-level settings while you still have an older trusted device
  const a = auth_(b);
  if (SENSITIVE.indexOf(act) >= 0 && a.s.Dev) {
    const ds = devRows_(a.u.Uid).filter(function (d) { return d.Trusted === '1'; }), cur = ds.filter(function (d) { return d.Did === a.s.Dev; })[0];
    if (cur && ds.length > 1 && Date.now() - Number(cur.FirstAt) < APP.COOL_H * 3600000) throw fail_('COOLING', 'This device was added recently. Sensitive changes unlock here in ' + Math.ceil((APP.COOL_H * 3600000 - (Date.now() - Number(cur.FirstAt))) / 3600000) + ' h. Use your usual device meanwhile.');
  }
  return a;
}
function auth_(p) {
  const token = String(p.token || '');
  if (!/^[a-f0-9]{64}$/.test(token)) throw fail_('AUTH', 'Please sign in.');
  const s = table_('Sessions').filter(function (r) { return r.Token === token; })[0];
  if (!s || s.ExpiresAt < Date.now()) throw fail_('AUTH', 'Session expired. Please sign in again.');
  if (s.Dev && s.Dev !== didOf_(p)) throw fail_('AUTH', 'This session belongs to another device. Please sign in.');   // stolen tokens are useless elsewhere
  if (fpOf_(p).wd) throw fail_('BOT', 'Automated access is not allowed.');
  const u = userBy_('Uid', s.Uid);
  if (!u || u.Status !== 'active') throw fail_('AUTH', 'Account unavailable.');
  if (Date.now() - s.LastSeen > 600000) { s.LastSeen = Date.now(); s.ExpiresAt = s.LastSeen + APP.SESSION_DAYS * 864e5; put_('Sessions', s._row, s); }
  return { s: s, u: u };
}

/* ───────────── "is it you?" challenges ───────────── */
function createChallenge_(u, p, reasons, geo, did, fp) {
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
      'Someone entered your password on <b style="color:#e9ebf0">' + str_(p.device, 120) + '</b>.<br><br><b style="color:#e9ebf0">Where</b> &nbsp;' + (geo.place || 'Unknown location') + (geo.ip ? ' · ' + geo.ip : '') + '<br><b style="color:#e9ebf0">Why we asked</b> &nbsp;' + reasons.map(function (r) { return r.t; }).join(', ') + '<br><br>If it\'s you, tap the button — or enter this code on the sign-in screen. If not, choose “No, secure my account” on the next page.',
      code, { text: 'Review this sign-in', url: APP.ORIGIN + '/#approve=' + id + '.' + link });
  } catch (e) {}
  return { id: id, poll: poll, num: num, email: maskEmail_(u.Email), reasons: reasons.map(function (r) { return { k: r.k, t: r.t }; }), place: geo.place, device: str_(p.device, 120), expires: now + APP.CHALLENGE_MIN * 60000 };
}
function chRow_(id) { return table_('Challenges').filter(function (c) { return c.Id === String(id || ''); })[0]; }
function chLive_(c) { if (!c) throw fail_('CH', 'This request is no longer valid.'); if (c.ExpiresAt < Date.now() && c.Status === 'pending') throw fail_('CH', 'This request expired. Sign in again.'); return c; }
function chView_(c) { return { id: c.Id, device: c.Device, ip: c.Ip, place: c.Place, reasons: JSON.parse(c.Reasons || '[]'), at: c.CreatedAt, expires: c.ExpiresAt }; }
function resolveChallenge_(c, yes, via) {
  const u = userBy_('Uid', c.Uid), geo = { ip: c.Ip, place: c.Place };
  lock_(function () {
    c.Status = yes ? 'approved' : 'denied'; put_('Challenges', c._row, c);
    log_(c.Uid, yes ? 'challenge_ok' : 'challenge_denied', (yes ? 'Approved' : 'Blocked') + ' sign-in from ' + c.Device + ' (' + via + ')', c.Device, geo);
    if (!yes && u) { const rows = table_('Sessions').filter(function (s) { return s.Uid === c.Uid; }).map(function (s) { return s._row; }); if (rows.length) del_('Sessions', rows); }
  });
  if (!yes && u) try { mail_(u.Email, 'We blocked a sign-in to your ASAX ACCOUNT', 'Sign-in blocked', 'You told us that sign-in from <b style="color:#e9ebf0">' + c.Device + '</b> (' + (c.Place || 'unknown') + ') wasn\'t you. We signed out all devices. Please reset your password now from the sign-in page.'); } catch (e) {}
}
function issueFromChallenge_(c) {
  const u = userBy_('Uid', c.Uid); if (!u || u.Status !== 'active') throw fail_('CH', 'Account unavailable.');
  lock_(function () { c.Status = 'used'; put_('Challenges', c._row, c); });
  const geo = { ip: c.Ip, place: c.Place, cc: c.Cc, lat: c.Lat === '' ? null : +c.Lat, lon: c.Lon === '' ? null : +c.Lon };
  const sess = openSession_(u, c.Device, 'confirmed', geo, c.Did, jp2_(c.Fp));
  try { mail_(u.Email, 'New device added to your ASAX ACCOUNT', 'Device added', '<b style="color:#e9ebf0">' + c.Device + '</b> (' + (c.Place || 'unknown location') + ') was confirmed and can now sign in. Sensitive settings stay locked on it for ' + APP.COOL_H + ' hours. Remove it any time under Security › Trusted devices.'); } catch (e) {}
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
}
function jp2_(s) { try { const v = JSON.parse(s || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
function challengeStatus_(p) {
  rate_('chs:' + str_(p.id, 20), 400, 900);
  const c = chRow_(p.id); if (!c || !safeEq_(c.PollHash, sha_(String(p.poll || ''))) || c.Did !== didOf_(p)) throw fail_('CH', 'This request is no longer valid.');
  if (c.Status === 'pending') return { status: c.ExpiresAt < Date.now() ? 'expired' : 'pending' };
  if (c.Status === 'denied') return { status: 'denied' };
  if (c.Status === 'approved') { const r = issueFromChallenge_(c); r.status = 'approved'; return r; }
  return { status: 'expired' };
}
function challengeCode_(p) {
  rate_('chc:' + str_(p.id, 20), 12, 900);
  const c = chLive_(chRow_(p.id)); if (!safeEq_(c.PollHash, sha_(String(p.poll || ''))) || c.Did !== didOf_(p)) throw fail_('CH', 'This request is no longer valid.');
  if (c.Status !== 'pending') throw fail_('CH', 'This request was already answered.');
  if (c.Tries >= APP.OTP_TRIES + 2) throw fail_('CH', 'Too many attempts. Sign in again.');
  if (!safeEq_(c.CodeHash, sha_(str_(p.code, 10) + c.Id))) { c.Tries++; put_('Challenges', c._row, c); throw fail_('OTP', 'Incorrect code.'); }
  c.Status = 'approved'; const r = issueFromChallenge_(c); r.status = 'approved'; return r;
}
function approveInfo_(p) {
  rate_('ai:' + str_(p.id, 20), 60, 900);
  const c = chLive_(chRow_(p.id)); if (!safeEq_(c.LinkHash, sha_(String(p.token || '')))) throw fail_('CH', 'This link is not valid.');
  if (c.Status !== 'pending') throw fail_('CH', 'This sign-in was already answered.');
  return chView_(c);
}
function approveAnswer_(p) {
  rate_('aa:' + str_(p.id, 20), 20, 900);
  const c = chLive_(chRow_(p.id)); if (!safeEq_(c.LinkHash, sha_(String(p.token || '')))) throw fail_('CH', 'This link is not valid.');
  if (c.Status !== 'pending') throw fail_('CH', 'This sign-in was already answered.');
  resolveChallenge_(c, p.yes === true, 'email link'); return { answered: true, yes: p.yes === true };
}
function chOpts_(c) {   // number-matching: the trusted device must pick the number shown on the device that is signing in
  const n = Number(c.Num), set = {}; set[n] = 1; let k = 0;
  while (Object.keys(set).length < 3 && k < 40) { const x = parseInt(sha_(c.Id + 'o' + (k++)).slice(0, 5), 16) % 90 + 10; set[x] = 1; }
  return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
}
function pulse_(p, a) {
  const now = Date.now();
  return { unread: notifsFor_(a.u.Uid).filter(function (n) { return !n.read; }).length,
    challenges: table_('Challenges').filter(function (c) { return c.Uid === a.u.Uid && c.Status === 'pending' && c.ExpiresAt > now; }).map(function (c) { const v = chView_(c); v.opts = chOpts_(c); return v; }) };
}
/* v3.1 — one request returns everything the app asked for (always includes pulse); the session is authenticated once and each sheet is read once */
function sync_(p, a) {
  const S = { prefs: prefs_, me: me_, sessions: sessions_, devices: devices_, passkeys: passkeyList_, activity: activity_, notifs: notifs_, services: myServices_ }, out = { pulse: pulse_(p, a) };
  (Array.isArray(p.want) ? p.want : []).forEach(function (k) { if (S.hasOwnProperty(k) && !out.hasOwnProperty(k)) out[k] = S[k](p, a); });
  return out;
}
function answerChallenge_(p, a) {
  rate_('ans:' + a.u.Uid, 30, 900);
  const c = chLive_(chRow_(p.id)); if (c.Uid !== a.u.Uid || c.Status !== 'pending') throw fail_('CH', 'Request not found.');
  if (p.yes === true) {
    if (Number(p.pick) !== Number(c.Num)) {
      lock_(function () { c.Tries = (Number(c.Tries) || 0) + 1; put_('Challenges', c._row, c); });
      if (c.Tries >= 2) { resolveChallenge_(c, false, 'wrong number picked'); throw fail_('CH', 'Wrong number. The sign-in was blocked.'); }
      throw fail_('CH', 'That isn\'t the number shown on the device signing in. Try again carefully.');
    }
  }
  resolveChallenge_(c, p.yes === true, 'signed-in device ' + a.s.Device); return { answered: true };
}

/* ───────────── passkeys (WebAuthn: fingerprint / Face ID / Windows Hello / security keys) ───────────── */
function b64uBytes_(s) { s = String(s || '').replace(/=+$/, ''); while (s.length % 4) s += '='; return Utilities.base64DecodeWebSafe(s).map(function (b) { return b & 0xff; }); }
function b64uStr_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ''); }
function big_(u) { return BigInt('0x' + (hex_(u) || '0')); }
function shaBytes_(bytes) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes).map(function (b) { return b & 0xff; }); }
function shaHex_(str) { return hex_(shaBytes_(Utilities.newBlob(str).getBytes())); }
function bmod_(a, m) { const r = a % m; return r >= BigInt(0) ? r : r + m; }
function binv_(a, m) { let r0 = bmod_(a, m), r1 = m, s0 = BigInt(1), s1 = BigInt(0); while (r1 !== BigInt(0)) { const q = r0 / r1, t = r0 - q * r1; r0 = r1; r1 = t; const u = s0 - q * s1; s0 = s1; s1 = u; } return bmod_(s0, m); }
function bpow_(b, e, m) { let r = BigInt(1); b = bmod_(b, m); while (e > BigInt(0)) { if (e & BigInt(1)) r = (r * b) % m; b = (b * b) % m; e >>= BigInt(1); } return r; }
const P256_ = (function () { const p = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
  return { p: p, a: p - BigInt(3), n: BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
    g: [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')] }; })();
function ecAdd_(A, B) {
  if (!A) return B; if (!B) return A; const p = P256_.p; let l;
  if (A[0] === B[0]) { if (bmod_(A[1] + B[1], p) === BigInt(0)) return null; l = bmod_((BigInt(3) * A[0] * A[0] + P256_.a) * binv_(BigInt(2) * A[1], p), p); }
  else l = bmod_((B[1] - A[1]) * binv_(B[0] - A[0], p), p);
  const x = bmod_(l * l - A[0] - B[0], p); return [x, bmod_(l * (A[0] - x) - A[1], p)];
}
function ecMul_(k, P) { let R = null, A = P; while (k > BigInt(0)) { if (k & BigInt(1)) R = ecAdd_(R, A); A = ecAdd_(A, A); k >>= BigInt(1); } return R; }
function derNode_(u, o) { let len = u[o + 1], head = 2; if (len & 0x80) { const n = len & 0x7f; len = 0; for (let i = 0; i < n; i++) len = len * 256 + u[o + 2 + i]; head = 2 + n; } return { tag: u[o], start: o + head, end: o + head + len }; }
function rsaKey_(spki) { const seq = derNode_(spki, 0), alg = derNode_(spki, seq.start), bits = derNode_(spki, alg.end), inner = derNode_(spki, bits.start + 1), n = derNode_(spki, inner.start), e = derNode_(spki, n.end); return { n: big_(spki.slice(n.start, n.end)), e: big_(spki.slice(e.start, e.end)) }; }
function ecKey_(spki) { const k = spki.slice(spki.length - 65); if (k[0] !== 4) throw new Error('bad key'); return [big_(k.slice(1, 33)), big_(k.slice(33, 65))]; }
function verifySig_(alg, spkiB64u, data, sig) {
  const spki = b64uBytes_(spkiB64u), digest = shaBytes_(data);
  if (alg === -7) {
    const q = ecKey_(spki), n = P256_.n, rn = derNode_(sig, 0), r1 = derNode_(sig, rn.start), r2 = derNode_(sig, r1.end);
    const r = big_(sig.slice(r1.start, r1.end)), sv = big_(sig.slice(r2.start, r2.end));
    if (r <= BigInt(0) || r >= n || sv <= BigInt(0) || sv >= n) return false;
    const w = binv_(sv, n), u1 = bmod_(big_(digest) * w, n), u2 = bmod_(r * w, n), X = ecAdd_(ecMul_(u1, P256_.g), ecMul_(u2, q));
    return !!X && bmod_(X[0], n) === r;
  }
  if (alg === -257) {
    const k = rsaKey_(spki), size = Math.ceil(k.n.toString(16).length / 2), em = bpow_(big_(sig), k.e, k.n).toString(16), pre = '3031300d060960864801650304020105000420';
    let ff = ''; for (let i = 0; i < size - 3 - (pre.length + 64) / 2; i++) ff += 'ff';
    return em.replace(/^0+/, '') === ('0001' + ff + '00' + pre + hex_(digest)).replace(/^0+/, '');
  }
  return false;
}
function passkeyChallenge_() {
  rate_('pkc', 600, 600);
  const ch = b64uStr_(shaBytes_(Utilities.newBlob(Utilities.getUuid() + Utilities.getUuid() + Date.now()).getBytes()));
  CacheService.getScriptCache().put('pkc:' + ch, '1', 180); return { challenge: ch };
}
function clientData_(b64, type) {
  let cd; try { cd = JSON.parse(Utilities.newBlob(b64uBytes_(b64)).getDataAsString()); } catch (e) { throw fail_('PASSKEY', 'Unreadable passkey data.'); }
  if (cd.type !== type) throw fail_('PASSKEY', 'Wrong passkey request type.');
  const c = CacheService.getScriptCache(), k = 'pkc:' + String(cd.challenge || ''); if (!cd.challenge || !c.get(k)) throw fail_('PASSKEY', 'Passkey request expired. Try again.'); c.remove(k);
  const m = /^https:\/\/([^\/:]+)(:\d+)?$/.exec(String(cd.origin || '')) || /^http:\/\/(localhost)(:\d+)?$/.exec(String(cd.origin || ''));
  if (!m) throw fail_('PASSKEY', 'Passkeys need a secure (https) address.');
  return { rpHash: shaHex_(m[1]) };
}
function pkTable_() { return table_('Passkeys'); }
function passkeyRegister_(p, a) {
  pwOk_(a, p.password);
  const credId = str_(p.credId, 400), alg = Number(p.alg);
  if (!credId || (alg !== -7 && alg !== -257)) throw fail_('PASSKEY', 'This device made an unsupported passkey type.');
  const cd = clientData_(p.clientDataJSON, 'webauthn.create');
  try { if (alg === -7) ecKey_(b64uBytes_(p.spki)); else rsaKey_(b64uBytes_(p.spki)); } catch (e) { throw fail_('PASSKEY', 'Could not read the passkey public key.'); }
  const all = pkTable_();
  if (all.some(function (r) { return r.CredId === credId; })) throw fail_('PASSKEY', 'This passkey is already registered.');
  if (all.filter(function (r) { return r.Uid === a.u.Uid; }).length >= 6) throw fail_('PASSKEY', 'You can keep up to 6 passkeys. Remove one first.');
  lock_(function () { add_('Passkeys', { CredId: credId, Uid: a.u.Uid, PubKey: str_(p.spki, 2000), Alg: alg, RpHash: cd.rpHash, SignCount: 0, Label: str_(p.label || a.s.Device, 60), CreatedAt: Date.now(), LastUsed: 0 }); log_(a.u.Uid, 'passkey_added', 'Passkey added: ' + str_(p.label || a.s.Device, 60), a.s.Device); });
  try { mail_(a.u.Email, 'A passkey was added to your ASAX ACCOUNT', 'Passkey added', 'A passkey (<b style="color:#e9ebf0">' + str_(p.label || a.s.Device, 60).replace(/</g, '&lt;') + '</b>) can now be used to sign in. If this wasn\'t you, reset your password immediately.'); } catch (e) {}
  return {};
}
function passkeyList_(p, a) { return { keys: pkTable_().filter(function (r) { return r.Uid === a.u.Uid; }).map(function (r) { return { id: r.CredId, label: r.Label, at: r.CreatedAt, last: r.LastUsed }; }) }; }
function passkeyRemove_(p, a) {
  const rows = pkTable_().filter(function (r) { return r.Uid === a.u.Uid && r.CredId === String(p.id || ''); }).map(function (r) { return r._row; });
  lock_(function () { del_('Passkeys', rows); log_(a.u.Uid, 'passkey_removed', 'Passkey removed', a.s.Device); }); return { removed: rows.length };
}
function passkeyLogin_(p) {
  rate_('pkl:' + (geo_(p).ip || 'x'), 30, 600);
  const geo = geo_(p), did = didOf_(p), fp = fpOf_(p), credId = String(p.credId || '');
  if (!did) throw fail_('BAD', 'Your browser blocked device storage. Enable it and reload.');
  if (fp.wd) throw fail_('BOT', 'Automated sign-in is not allowed.');
  const rec = pkTable_().filter(function (r) { return r.CredId === credId; })[0];
  if (!rec) throw fail_('PASSKEY', 'This passkey isn\'t registered. Sign in with your password and add it again.');
  const cd = clientData_(p.clientDataJSON, 'webauthn.get'), auth = b64uBytes_(p.authData), sig = b64uBytes_(p.signature);
  if (auth.length < 37 || hex_(auth.slice(0, 32)) !== rec.RpHash || cd.rpHash !== rec.RpHash) throw fail_('PASSKEY', 'This passkey belongs to a different site.');
  if (!(auth[32] & 1) || !(auth[32] & 4)) throw fail_('PASSKEY', 'Approval was not verified on the device.');
  let ok = false; try { ok = verifySig_(Number(rec.Alg), rec.PubKey, auth.concat(shaBytes_(b64uBytes_(p.clientDataJSON))), sig); } catch (e) { ok = false; }
  const u = userBy_('Uid', rec.Uid);
  if (!ok) { if (u) log_(u.Uid, 'failed_signin', 'Invalid passkey signature', p.device, geo); throw fail_('PASSKEY', 'Passkey signature was not valid.'); }
  const count = ((auth[33] * 256 + auth[34]) * 256 + auth[35]) * 256 + auth[36];
  if (count > 0 && count <= Number(rec.SignCount)) throw fail_('PASSKEY', 'This passkey looks cloned and was refused.');
  if (!u || u.Status !== 'active') throw fail_('LOGIN', 'Account unavailable.');
  if (u.LockUntil && u.LockUntil > Date.now()) throw fail_('LOCKED', 'Account temporarily locked. Try again shortly.');
  lock_(function () { rec.SignCount = count; rec.LastUsed = Date.now(); put_('Passkeys', rec._row, rec); });
  const isNew = !devRows_(u.Uid).some(function (d) { return d.Did === did && d.Trusted === '1'; }) && devRows_(u.Uid).length > 0;
  const sess = openSession_(u, p.device, 'passkey', geo, did, fp);
  if (isNew) { try { sendNotification('New device used a passkey', str_(p.device, 80) + ' · ' + (geo.place || 'unknown') + '. If this wasn\'t you, remove the passkey in Security.', 'warn', u.Email); mail_(u.Email, 'New device signed in with a passkey', 'New device added', '<b style="color:#e9ebf0">' + str_(p.device, 120).replace(/</g, '&lt;') + '</b> (' + (geo.place || 'unknown location') + ') signed in using a passkey and was added to your trusted devices. Sensitive settings stay locked on it for ' + APP.COOL_H + ' hours.'); } catch (e) {} }
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
}
function devices_(p, a) {
  const ds = devRows_(a.u.Uid).filter(function (d) { return d.Trusted === '1'; }), top = usualDev_(ds), tot = ds.reduce(function (s, d) { return s + (Number(d.Logins) || 1); }, 0) || 1;
  return { devices: ds.map(function (d) { return { did: d.Did.slice(0, 10), name: d.Name, place: d.Place, ip: d.Ip, firstAt: d.FirstAt, lastAt: d.LastAt, logins: d.Logins, current: d.Did === a.s.Dev, usual: !!top && top.Did === d.Did, pct: Math.round(100 * (Number(d.Logins) || 1) / tot), fresh: ds.length > 1 && Date.now() - Number(d.FirstAt) < APP.COOL_H * 3600000, nets: jp_(d.Net).length }; }).sort(function (x, y) { return y.pct - x.pct; }) };
}


/* ───────────── public actions ───────────── */
function register_(p) {
  const em = email_(p.email), first = str_(p.firstName, 50), last = str_(p.lastName, 50), pw = checkPw_(p.password);
  rate_('reg:' + geo_(p).ip, 15, 3600);
  if (!first) throw fail_('BAD', 'Enter your first name.');
  const ex = userBy_('Email', em);
  if (ex && ex.Status === 'active') throw fail_('EXISTS', 'An ASAX ACCOUNT with this email already exists. Sign in instead.');
  if (ex && ex.Status === 'deleted') throw fail_('EXISTS', 'This account is scheduled for deletion. Sign in with your password to restore it.');
  const salt = Utilities.getUuid(), hash = hashPw_(pw, salt);
  lock_(function () {
    const o = { Uid: ex ? ex.Uid : 'AX' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase(), Email: em, FirstName: first, LastName: last, Phone: '', PassHash: hash, Salt: salt, Status: 'pending', CreatedAt: Date.now(), LastLogin: '', PwChangedAt: Date.now(), Fails: 0, LockUntil: '', DeletedAt: '' };
    if (ex) put_('Users', ex._row, o); else add_('Users', o);
  });
  sendOtp_(em, 'verify', 'Verify your email', 'Welcome to the ASAX ecosystem, ' + first + '. Enter this code to finish creating your ASAX ACCOUNT.');
  return { sent: true };
}
function resendVerify_(p) { const em = email_(p.email), u = userBy_('Email', em); if (u && u.Status === 'pending') sendOtp_(em, 'verify', 'Verify your email', 'Enter this code to finish creating your ASAX ACCOUNT.'); return { sent: true }; }
function verifyEmail_(p) {
  const em = email_(p.email); checkOtp_(em, 'verify', p.code);
  const u = userBy_('Email', em); if (!u) throw fail_('BAD', 'Account not found.');
  u.Status = 'active'; lock_(function () { put_('Users', u._row, u); log_(u.Uid, 'account_created', 'ASAX ACCOUNT created', p.device); });
  mail_(em, 'Welcome to ASAX ACCOUNT', 'Your account is ready', 'One sign-in for every ASAX system. Manage your details, security and connected systems any time from your account page.');
  const sess = openSession_(u, p.device, 'signup', geo_(p), didOf_(p), fpOf_(p));
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
}
function login_(p) {
  const em = email_(p.email), geo = geo_(p), did = didOf_(p), fp = fpOf_(p);
  rate_('lip:' + (geo.ip || 'x'), 40, 600); rate_('lem:' + em, 15, 600);
  const u = userBy_('Email', em), bad = fail_('LOGIN', 'Incorrect email or password.');
  if (!did) throw fail_('BAD', 'Your browser blocked device storage. Enable it and reload.');
  if (fp.wd) throw fail_('BOT', 'Automated sign-in is not allowed.');
  if (!u || (u.Status !== 'active' && u.Status !== 'deleted')) throw bad;
  if (u.LockUntil && u.LockUntil > Date.now()) throw fail_('LOCKED', 'Too many attempts. Try again in ' + Math.ceil((u.LockUntil - Date.now()) / 60000) + ' min, or reset your password.');
  if (!safeEq_(u.PassHash, hashPw_(String(p.password || ''), u.Salt))) {
    lock_(function () { u.Fails = (Number(u.Fails) || 0) + 1;
      if (u.Fails >= APP.MAX_FAILS) { u.LockUntil = Date.now() + APP.LOCK_MIN * 60000; u.Fails = 0; log_(u.Uid, 'locked', 'Too many failed sign-ins', p.device, geo);
        try { mail_(u.Email, 'Your ASAX ACCOUNT was temporarily locked', 'Sign-in blocked', 'Too many incorrect password attempts, so sign-in is paused for ' + APP.LOCK_MIN + ' minutes.<br><br><b style="color:#e9ebf0">Device</b> &nbsp;' + str_(p.device, 120) + '<br><b style="color:#e9ebf0">Location</b> &nbsp;' + (geo.place || 'Unknown') + '<br><b style="color:#e9ebf0">IP</b> &nbsp;' + (geo.ip || 'Unknown')); } catch (x) {} }
      put_('Users', u._row, u); log_(u.Uid, 'failed_signin', 'Incorrect password', p.device, geo); });
    throw bad;
  }
  if (u.Status === 'deleted') { const left = APP.RECOVER_DAYS * 864e5 - (Date.now() - Number(u.DeletedAt)); if (left <= 0) throw bad; return { deleted: true, daysLeft: Math.ceil(left / 864e5) }; }
  const R = risk_(u, did, geo, fp), score = R.reduce(function (s, r) { return s + r.pts; }, 0);
  if (R.some(function (r) { return r.k === 'device'; }) || score >= APP.RISK_AT) return { challenge: createChallenge_(u, p, R, geo, did, fp) };   // unknown device = never in without approval
  const sess = openSession_(u, p.device, 'password', geo, did, fp);
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
}
function restoreAccount_(p) {
  const em = email_(p.email), u = userBy_('Email', em); rate_('rst:' + em, 8, 900);
  if (!u || u.Status !== 'deleted' || !safeEq_(u.PassHash, hashPw_(String(p.password || ''), u.Salt))) throw fail_('LOGIN', 'Incorrect email or password.');
  if (Date.now() - Number(u.DeletedAt) > APP.RECOVER_DAYS * 864e5) throw fail_('LOGIN', 'The recovery period has ended.');
  lock_(function () { u.Status = 'active'; u.DeletedAt = ''; put_('Users', u._row, u); log_(u.Uid, 'account_restored', 'Account restored', p.device, geo_(p)); });
  mail_(em, 'Your ASAX ACCOUNT was restored', 'Welcome back', 'Your account deletion was cancelled and everything is as you left it.');
  return { restored: true };
}
function recoverStart_(p) { const em = email_(p.email), u = userBy_('Email', em); rate_('rec:' + em, 6, 900); if (u && u.Status === 'active') sendOtp_(em, 'reset', 'Reset your password', 'Use this code to choose a new password for your ASAX ACCOUNT.'); return { sent: true }; }
function recoverFinish_(p) {
  const em = email_(p.email), pw = checkPw_(p.password), u = userBy_('Email', em);
  if (!u || u.Status !== 'active') throw fail_('OTP', 'That code has expired. Request a new one.');
  checkOtp_(em, 'reset', p.code);
  lock_(function () {
    u.Salt = Utilities.getUuid(); u.PassHash = hashPw_(pw, u.Salt); u.PwChangedAt = Date.now(); u.Fails = 0; u.LockUntil = ''; put_('Users', u._row, u);
    const rows = table_('Sessions').filter(function (s) { return s.Uid === u.Uid; }).map(function (s) { return s._row; }); if (rows.length) del_('Sessions', rows);
    log_(u.Uid, 'password_reset', 'Password reset with email code', p.device);
  });
  mail_(em, 'Your ASAX ACCOUNT password was changed', 'Password changed', 'Your password was just reset and all devices were signed out. If this wasn\'t you, reset it again right away.');
  return { done: true };
}

/* ───────────── services (systems that use ASAX ACCOUNT) ───────────── */
function normOrigin_(o) {
  const m = /^(https?:\/\/[^\/?#\s]+)(\/[^?#\s]*)?/i.exec(str_(o, 200)); if (!m) return '';
  if (/^http:\/\//i.test(m[1]) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(m[1])) return '';
  return m[1].toLowerCase() + (m[2] && m[2] !== '/' ? m[2] : '');
}
function retOk_(s, ret) {
  ret = String(ret || ''); const m = /^(https?:\/\/[^\/?#\s]+)([\/?#].*)?$/i.exec(ret); if (!m) return false;
  const origin = m[1].toLowerCase(), low = ret.toLowerCase();
  return String(s.Origins).split(/[\s,]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean).some(function (o) {
    const i = o.indexOf('/', 8), oo = i < 0 ? o : o.slice(0, i), path = i < 0 ? '' : o.slice(i);
    if (oo !== origin) return false; if (!path || path === '/') return true;
    return low.indexOf(o) === 0 && /^[\/?#]?$/.test(low.charAt(o.length) || '');
  });
}
function svcBy_(id) { return table_('Services').filter(function (r) { return r.Id === str_(id, 40); })[0]; }
function serviceInfo_(p) {
  const s = svcBy_(p.service); if (!s) throw fail_('SERVICE', 'Unknown ASAX system.');
  const o = { id: s.Id, name: s.Name, description: s.Description };
  if (p.returnUrl) { o.allowed = retOk_(s, p.returnUrl); const m = /^https?:\/\/[^\/?#]+/i.exec(String(p.returnUrl)); o.origin = m ? m[0] : ''; }
  return o;
}
function verifyTicket_(p) {
  rate_('vt:' + str_(p.service, 40), 600, 600);
  const s = svcBy_(p.service); if (!s || !safeEq_(s.Secret, String(p.secret || ''))) throw fail_('SERVICE', 'Service not authorised.');
  const cache = CacheService.getScriptCache(), k = 't:' + str_(p.ticket, 80), raw = cache.get(k);
  if (!raw) throw fail_('TICKET', 'Sign-in link expired. Try again.');
  cache.remove(k);
  const t = JSON.parse(raw);
  if (t.sid !== s.Id) throw fail_('TICKET', 'Ticket was issued for a different system.');
  if (p.origin && String(p.origin).toLowerCase() !== t.origin) throw fail_('TICKET', 'Ticket origin mismatch.');
  const u = userBy_('Uid', t.uid); if (!u || u.Status !== 'active') throw fail_('TICKET', 'Account unavailable.');
  return { uid: u.Uid, email: u.Email, name: (u.FirstName + ' ' + u.LastName).trim(), firstName: u.FirstName, lastName: u.LastName, origin: t.origin, verified: true };
}
function adminNotify_(p) {
  const k = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
  if (!k || !safeEq_(k, String(p.key || ''))) throw fail_('DENIED', 'Not authorised.');
  rate_('an', 120, 600);
  return { id: sendNotification(str_(p.title, 100), str_(p.body, 500), str_(p.type, 10), str_(p.to, 120), str_(p.link, 300), Number(p.hours) || 0) };
}

/* ───────────── notifications ───────────── */
function sendNotification(title, body, type, to, link, hours) {
  let uid = '*'; if (to) { const u = userBy_('Email', to); if (!u) throw fail_('BAD', 'No user with email ' + to); uid = u.Uid; }
  const id = 'N' + Date.now().toString(36) + Utilities.getUuid().slice(0, 4), t = ['info', 'success', 'warn', 'alert'].indexOf(type) >= 0 ? type : 'info';
  add_('Notifs', { Id: id, Uid: uid, Title: str_(title, 100), Body: str_(body, 500), Type: t, Link: str_(link, 300), CreatedAt: Date.now(), ExpiresAt: hours > 0 ? Date.now() + hours * 3600000 : '' });
  return id;
}
function notifsFor_(uid) {
  const now = Date.now(), reads = {}; table_('NotifReads').forEach(function (r) { if (r.Uid === uid) reads[r.Nid] = 1; });
  return table_('Notifs').filter(function (n) { return n.Id && (n.Uid === '*' || n.Uid === uid) && (!n.ExpiresAt || n.ExpiresAt > now); }).sort(function (a, b) { return b.CreatedAt - a.CreatedAt; }).slice(0, 40)
    .map(function (n) { return { id: n.Id, title: n.Title, body: n.Body, type: n.Type, link: n.Link, at: n.CreatedAt, read: !!reads[n.Id] }; });
}
function notifs_(p, a) { const items = notifsFor_(a.u.Uid); return { items: items, unread: items.filter(function (n) { return !n.read; }).length }; }
function notifRead_(p, a) {
  const items = notifsFor_(a.u.Uid).filter(function (n) { return !n.read && (p.all || n.id === p.id); });
  lock_(function () { items.forEach(function (n) { add_('NotifReads', { Uid: a.u.Uid, Nid: n.id, At: Date.now() }); }); });
  return { marked: items.length };
}

/* ───────────── private actions (need token) ───────────── */
function me_(p, a) {
  const links = table_('Links').filter(function (l) { return l.Uid === a.u.Uid; }), svc = table_('Services');
  return { user: userView_(a.u), current: a.s.Token.slice(0, 8), sessionCount: table_('Sessions').filter(function (s) { return s.Uid === a.u.Uid && s.ExpiresAt > Date.now(); }).length,
    systems: links.map(function (l) { const s = svc.filter(function (x) { return x.Id === l.ServiceId; })[0]; return { id: l.ServiceId, name: s ? s.Name : l.ServiceId, description: s ? s.Description : '', firstAt: l.FirstAt, lastAt: l.LastAt, count: l.Count }; }) };
}
function logout_(p, a) { lock_(function () { del_('Sessions', [a.s._row]); log_(a.u.Uid, 'sign_out', 'Signed out', a.s.Device); }); return {}; }
function sessions_(p, a) {
  return { sessions: table_('Sessions').filter(function (s) { return s.Uid === a.u.Uid && s.ExpiresAt > Date.now(); })
    .map(function (s) { return { id: s.Token.slice(0, 16), device: s.Device, ip: s.Ip, place: s.Place, createdAt: s.CreatedAt, lastSeen: s.LastSeen, via: s.Via, current: s.Token === a.s.Token }; }).sort(function (x, y) { return y.lastSeen - x.lastSeen; }) };
}
function untrust_(p, a) {
  const key = str_(p.did, 12), rows = devRows_(a.u.Uid).filter(function (d) { return d.Did.slice(0, 10) === key && d.Did !== a.s.Dev; });
  if (!rows.length) throw fail_('BAD', 'You can\'t remove the device you are using.');
  lock_(function () { const ss = table_('Sessions').filter(function (s) { return s.Uid === a.u.Uid && rows.some(function (d) { return d.Did === s.Dev; }); }).map(function (s) { return s._row; }); if (ss.length) del_('Sessions', ss);
    del_('Devices', rows.map(function (d) { return d._row; })); log_(a.u.Uid, 'device_removed', 'Removed trusted device ' + rows[0].Name, a.s.Device); });
  return {};
}
function revoke_(p, a) {
  const id = str_(p.id, 20), tgt = table_('Sessions').filter(function (s) { return s.Uid === a.u.Uid && s.Token.slice(0, 16) === id; });
  lock_(function () { del_('Sessions', tgt.map(function (s) { return s._row; })); log_(a.u.Uid, 'session_revoked', 'Signed out a device', a.s.Device); }); return {};
}
function revokeOthers_(p, a) {
  const rows = table_('Sessions').filter(function (s) { return s.Uid === a.u.Uid && s.Token !== a.s.Token; }).map(function (s) { return s._row; });
  lock_(function () { if (rows.length) del_('Sessions', rows); log_(a.u.Uid, 'session_revoked', 'Signed out all other devices', a.s.Device); }); return { removed: rows.length };
}
function updateProfile_(p, a) {
  const u = a.u, first = str_(p.firstName, 50), last = str_(p.lastName, 50), phone = str_(p.phone, 25);
  if (!first) throw fail_('BAD', 'First name cannot be empty.');
  if (phone && !/^[+0-9 ()-]{6,25}$/.test(phone)) throw fail_('BAD', 'Enter a valid phone number.');
  lock_(function () { u.FirstName = first; u.LastName = last; u.Phone = phone; put_('Users', u._row, u); log_(u.Uid, 'profile_updated', 'Updated personal info', a.s.Device); });
  return { user: userView_(u) };
}
function pwOk_(a, pw) { rate_('pw:' + a.u.Uid, 10, 900); if (!safeEq_(a.u.PassHash, hashPw_(String(pw || ''), a.u.Salt))) throw fail_('LOGIN', 'Password is incorrect.'); }
function changePassword_(p, a) {
  const u = a.u, nw = checkPw_(p.newPassword); pwOk_(a, p.oldPassword);
  lock_(function () {
    u.Salt = Utilities.getUuid(); u.PassHash = hashPw_(nw, u.Salt); u.PwChangedAt = Date.now(); put_('Users', u._row, u);
    const rows = table_('Sessions').filter(function (s) { return s.Uid === u.Uid && s.Token !== a.s.Token; }).map(function (s) { return s._row; }); if (rows.length) del_('Sessions', rows);
    log_(u.Uid, 'password_changed', 'Password changed', a.s.Device);
  });
  mail_(u.Email, 'Your ASAX ACCOUNT password was changed', 'Password changed', 'Your password was changed and your other devices were signed out. If this wasn\'t you, reset it immediately.'); return {};
}
function activity_(p, a) { return { items: table_('Activity').filter(function (r) { return r.Uid === a.u.Uid; }).sort(function (x, y) { return y.At - x.At; }).slice(0, 60).map(function (r) { return { id: r.Id, at: r.At, type: r.Type, detail: r.Detail, device: r.Device, ip: r.Ip, place: r.Place }; }) }; }
function issueTicket_(p, a) {
  const s = svcBy_(p.service); if (!s) throw fail_('SERVICE', 'Unknown ASAX system.');
  const ret = str_(p.returnUrl, 600);
  if (!retOk_(s, ret)) throw fail_('SERVICE', 'This return address is not authorised for ' + s.Name + '.');
  const origin = /^https?:\/\/[^\/?#]+/i.exec(ret)[0].toLowerCase(), ticket = newToken_();
  CacheService.getScriptCache().put('t:' + ticket, JSON.stringify({ uid: a.u.Uid, sid: s.Id, origin: origin }), 120);
  lock_(function () {
    const l = table_('Links').filter(function (x) { return x.Uid === a.u.Uid && x.ServiceId === s.Id; })[0], now = Date.now();
    if (l) { l.LastAt = now; l.Count = (Number(l.Count) || 0) + 1; put_('Links', l._row, l); } else add_('Links', { Uid: a.u.Uid, ServiceId: s.Id, FirstAt: now, LastAt: now, Count: 1 });
    log_(a.u.Uid, 'service_signin', 'Signed in to ' + s.Name + ' (' + origin.replace(/^https?:\/\//, '') + ')', a.s.Device);
  });
  return { ticket: ticket, returnUrl: ret };
}
function disconnect_(p, a) {
  const rows = table_('Links').filter(function (l) { return l.Uid === a.u.Uid && l.ServiceId === str_(p.service, 40); }).map(function (l) { return l._row; });
  lock_(function () { del_('Links', rows); log_(a.u.Uid, 'service_removed', 'Removed ' + str_(p.service, 40) + ' from account history', a.s.Device); }); return {};
}

/* developer: register & manage your own systems */
function svcView_(s) { return { id: s.Id, name: s.Name, description: s.Description, origins: String(s.Origins).split(/[\s,]+/).filter(Boolean), secret: s.Secret, createdAt: s.CreatedAt }; }
function myServices_(p, a) { return { services: table_('Services').filter(function (s) { return s.Owner === a.u.Uid; }).map(svcView_), api: ScriptApp.getService().getUrl() }; }
function origins_(v) { const o = String(v || '').split(/[\s,]+/).map(normOrigin_).filter(Boolean); if (!o.length) throw fail_('BAD', 'Add at least one https:// address (http://localhost is allowed for testing).'); return o.join(','); }
function registerService_(p, a) {
  const name = str_(p.name, 50); if (name.length < 2) throw fail_('BAD', 'Give your system a name.');
  if (table_('Services').filter(function (s) { return s.Owner === a.u.Uid; }).length >= APP.MAX_SERVICES) throw fail_('BAD', 'You can register up to ' + APP.MAX_SERVICES + ' systems.');
  const id = str_(p.id || name, 40).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32); if (id.length < 2) throw fail_('BAD', 'Choose a simple ID (letters and numbers).');
  const o = origins_(p.origins);
  return lock_(function () {
    if (svcBy_(id)) throw fail_('EXISTS', 'That system ID is taken. Choose another.');
    const s = { Id: id, Name: name, Secret: newToken_(), Origins: o, Description: str_(p.description, 120), Owner: a.u.Uid, CreatedAt: Date.now() };
    add_('Services', s); log_(a.u.Uid, 'service_created', 'Registered system ' + name, a.s.Device); svcNotify_(a.u, s, 'registered'); svcMail_(a.u, s, 'was registered'); return { service: svcView_(s), api: ScriptApp.getService().getUrl() };
  });
}
function svcNotify_(u, s, what) {
  try { sendNotification('System ' + what + ': ' + s.Name, 'ID: ' + s.Id + '\nSecret: ' + s.Secret + '\nAddresses: ' + s.Origins.split(',').join(', ') + '\nAPI: ' + ScriptApp.getService().getUrl() + '\nSend users to ' + APP.ORIGIN + '/?service=' + s.Id + '&return=URL, then call verifyTicket with the secret on your server.', 'success', u.Email, APP.ORIGIN + '/#developers'); } catch (e) {}
}
function svcMail_(u, s, what) {
  try {
    const api = ScriptApp.getService().getUrl(), b = function (k, v) { return '<b style="color:#e9ebf0">' + k + '</b> &nbsp;<span style="font-family:ui-monospace,Menlo,monospace;word-break:break-all">' + String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span><br>'; };
    mail_(u.Email, 'ASAX ACCOUNT · ' + s.Name + ' ' + what, 'Your system details',
      'Keep these private — the secret must only live on your server.<br><br>' + b('System', s.Name) + b('System ID', s.Id) + b('Secret', s.Secret) + b('Allowed addresses', s.Origins.split(',').join(', ')) + b('API URL', api) +
      b('Sign-in link', APP.ORIGIN + '/?service=' + s.Id + '&return=YOUR_URL') + '<br>Verify the returned ticket on your server with <b style="color:#e9ebf0">verifyTicket</b>. Full code samples: accounts.asax.co.ke/#developers',
      null, { text: 'Open developer page', url: APP.ORIGIN + '/#developers' });
  } catch (e) {}
}
function ownSvc_(p, a) { const s = svcBy_(p.id); if (!s || s.Owner !== a.u.Uid) throw fail_('SERVICE', 'System not found.'); return s; }
function updateService_(p, a) { const s = ownSvc_(p, a); s.Name = str_(p.name, 50) || s.Name; s.Origins = origins_(p.origins); s.Description = str_(p.description, 120); lock_(function () { put_('Services', s._row, s); }); return { service: svcView_(s) }; }
function rotateSecret_(p, a) { pwOk_(a, p.password); const s = ownSvc_(p, a); s.Secret = newToken_(); lock_(function () { put_('Services', s._row, s); log_(a.u.Uid, 'service_secret', 'Rotated secret for ' + s.Name, a.s.Device); }); svcNotify_(a.u, s, 'new secret'); svcMail_(a.u, s, 'has a new secret'); return { service: svcView_(s), api: ScriptApp.getService().getUrl() }; }
function deleteService_(p, a) {
  pwOk_(a, p.password); const s = ownSvc_(p, a);
  lock_(function () { del_('Services', [s._row]); const l = table_('Links').filter(function (x) { return x.ServiceId === s.Id; }).map(function (x) { return x._row; }); if (l.length) del_('Links', l); log_(a.u.Uid, 'service_deleted', 'Deleted system ' + s.Name, a.s.Device); });
  return {};
}

/* delete / recover / erase */
function deleteAccount_(p, a) {
  pwOk_(a, p.password); const u = a.u;
  lock_(function () {
    u.Status = 'deleted'; u.DeletedAt = Date.now(); put_('Users', u._row, u);
    const rows = table_('Sessions').filter(function (s) { return s.Uid === u.Uid; }).map(function (s) { return s._row; }); if (rows.length) del_('Sessions', rows);
    log_(u.Uid, 'account_deleted', 'Account scheduled for deletion', a.s.Device);
  });
  mail_(u.Email, 'Your ASAX ACCOUNT will be deleted', 'Account scheduled for deletion', 'Your account and all its data will be permanently removed in <b style="color:#e9ebf0">' + APP.RECOVER_DAYS + ' days</b>. Changed your mind? Just sign in at accounts.asax.co.ke with your password and choose “Restore account”.');
  return { days: APP.RECOVER_DAYS };
}
function eraseDetails_(p, a) {
  pwOk_(a, p.password); const u = a.u;
  lock_(function () {
    u.Phone = ''; put_('Users', u._row, u);
    const act = table_('Activity').filter(function (r) { return r.Uid === u.Uid; }).map(function (r) { return r._row; }); if (act.length) del_('Activity', act);
    const lk = table_('Links').filter(function (r) { return r.Uid === u.Uid; }).map(function (r) { return r._row; }); if (lk.length) del_('Links', lk);
    const dv = table_('Devices').filter(function (r) { return r.Uid === u.Uid && r.Did !== a.s.Dev; }).map(function (r) { return r._row; }); if (dv.length) del_('Devices', dv);
    log_(u.Uid, 'details_erased', 'Phone, activity, system history and other devices removed', a.s.Device);
  });
  return {};
}
function purgeDeleted() {
  const cut = Date.now() - APP.RECOVER_DAYS * 864e5;
  table_('Users').filter(function (u) { return u.Status === 'deleted' && Number(u.DeletedAt) < cut; }).forEach(function (u) {
    ['Sessions', 'Links', 'Activity', 'Devices', 'Challenges', 'NotifReads', 'Notifs', 'Passkeys', 'Prefs'].forEach(function (n) { const rows = table_(n).filter(function (r) { return r.Uid === u.Uid; }).map(function (r) { return r._row; }); if (rows.length) del_(n, rows); });
    const sv = table_('Services').filter(function (r) { return r.Owner === u.Uid; }).map(function (r) { return r._row; }); if (sv.length) del_('Services', sv);
    const cur = userBy_('Uid', u.Uid); if (cur) del_('Users', [cur._row]);
  });
}

const PUBLIC = { register: register_, resendVerify: resendVerify_, verifyEmail: verifyEmail_, login: login_, restoreAccount: restoreAccount_, recoverStart: recoverStart_, recoverFinish: recoverFinish_, serviceInfo: serviceInfo_, verifyTicket: verifyTicket_,
  challengeStatus: challengeStatus_, challengeCode: challengeCode_, approveInfo: approveInfo_, approveAnswer: approveAnswer_, adminNotify: adminNotify_, passkeyChallenge: passkeyChallenge_, passkeyLogin: passkeyLogin_ };
const PRIVATE = { me: me_, logout: logout_, sessions: sessions_, devices: devices_, untrust: untrust_, revoke: revoke_, revokeOthers: revokeOthers_, updateProfile: updateProfile_, changePassword: changePassword_, activity: activity_, issueTicket: issueTicket_, disconnect: disconnect_,
  pulse: pulse_, sync: sync_, answerChallenge: answerChallenge_, notifs: notifs_, notifRead: notifRead_, myServices: myServices_, registerService: registerService_, updateService: updateService_, rotateSecret: rotateSecret_, deleteService: deleteService_, deleteAccount: deleteAccount_, eraseDetails: eraseDetails_,
  passkeyRegister: passkeyRegister_, passkeyList: passkeyList_, passkeyRemove: passkeyRemove_, prefs: prefs_, prefSet: prefSet_ };

/* ───────────── preferences (v3.2: ASAX PAY on/off) ───────────── */
function prefs_(p, a) { try { const o = { pay: 1 }; table_('Prefs').forEach(function (x) { if (x.Uid === a.u.Uid && x.Key === 'pay') o.pay = String(x.Val) === '0' ? 0 : 1; }); return o; } catch (e) { return { pay: 1, local: true }; } }
function prefSet_(p, a) {
  if (str_(p.key, 20) !== 'pay') throw fail_('BAD', 'Unknown setting.');
  const val = (p.val === 0 || p.val === '0' || p.val === false) ? '0' : '1';
  lock_(function () { const cur = table_('Prefs').filter(function (x) { return x.Uid === a.u.Uid && x.Key === 'pay'; })[0], o = { Uid: a.u.Uid, Key: 'pay', Val: val };
    if (cur) put_('Prefs', cur._row, o); else add_('Prefs', o);
    log_(a.u.Uid, val === '1' ? 'pay_enabled' : 'pay_disabled', val === '1' ? 'ASAX PAY turned on' : 'ASAX PAY turned off', a.s.Device); });
  return prefs_(p, a);
}

/* ───────────── web entry ───────────── */
const BLOCK_HTML = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ASAX ACCOUNT · Not allowed</title><meta name="theme-color" content="#0c0d10">' +
  '<style>*{box-sizing:border-box;margin:0}html,body{height:100%}body{background:#0c0d10;color:#eceef2;font:400 15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif;display:grid;place-items:center;padding:20px;overflow:hidden}' +
  'body::before{content:"";position:fixed;inset:0;background:radial-gradient(60% 40% at 50% -10%,rgba(255,255,255,.08),transparent 70%),linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px) 0 0/56px 56px,linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px) 0 0/56px 56px;mask-image:linear-gradient(#000,transparent 85%)}' +
  '.card{position:relative;max-width:440px;width:100%;text-align:center;background:radial-gradient(120% 90% at 50% 120%,rgba(255,255,255,.075),transparent 62%),linear-gradient(180deg,#171920,#121318);border:1px solid rgba(255,255,255,.09);border-radius:22px;padding:38px 30px;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 60px -24px rgba(0,0,0,.8)}' +
  '.tile{width:60px;height:60px;border-radius:18px;margin:0 auto 20px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.16);background:#14161b;font-size:26px}' +
  '.mono{font:11px ui-monospace,Menlo,monospace;letter-spacing:.16em;text-transform:uppercase;color:#6c7280}h1{font-size:30px;letter-spacing:-.035em;margin:8px 0 10px;font-weight:650}p{color:#a3a8b5}a{display:inline-block;margin-top:24px;padding:13px 24px;border-radius:13px;background:linear-gradient(180deg,#fafbfd,#cfd3dc);color:#0c0d10;text-decoration:none;font-weight:600}' +
  '.f{position:fixed;bottom:18px;left:0;right:0;text-align:center;font-size:12.5px;color:#6c7280}.f b{color:#a3a8b5;font-weight:600}</style></head><body><div class="card"><div class="tile">🔒</div><span class="mono">ASAX ACCOUNT · 403</span><h1>Not allowed</h1>' +
  '<p>This is the private ASAX ACCOUNT API. It can only be used by the ASAX ACCOUNT app and registered ASAX systems — there is nothing to see here.</p><a href="https://accounts.asax.co.ke">Go to ASAX ACCOUNT</a></div><div class="f">powered by <b>ASAX CLOUD</b></div></body></html>';
function doGet() { return HtmlService.createHtmlOutput(BLOCK_HTML).setTitle('ASAX ACCOUNT · Not allowed').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT); }
function doPost(e) {
  let out;
  MEMO = {};
  try {
    let b; try { b = JSON.parse((e.postData && e.postData.contents) || '{}'); } catch (x) { throw fail_('BAD', 'Invalid request.'); }
    const act = String(b.action || '');
    if (PUBLIC.hasOwnProperty(act)) out = { ok: true, data: PUBLIC[act](b) };
    else if (PRIVATE.hasOwnProperty(act)) out = { ok: true, data: PRIVATE[act](b, guard_(act, b)) };
    else throw fail_('BAD', 'Unknown action.');
  } catch (err) { out = { ok: false, code: err.code || 'SERVER', error: err.code ? err.message : 'Something went wrong. Please try again.' }; }
  return json_(out);
}

/* ═════════ ASAX GEO v2 — REPLACE the whole "ASAX GEO v1" block at the END of Code.gs with this file ═════════
   Then: run setup() once (adds the new sheets/columns) → Deploy > Manage deployments > Edit > New version.
   New: saved PLACES with arrive/leave alerts · low-battery alerts · event feed · HISTORY with distance / top speed / stops
        · MANY named share links (per-link precision, device, expiry, view counts, revoke) · viewers get a short trail
        · SOS (emails your emergency contacts a 6 h live link) · emergency contacts · clear history. Old actions still work. */
Object.assign(SHEETS, {
  Live:      ['Uid', 'Did', 'Device', 'Lat', 'Lon', 'Acc', 'Spd', 'Hdg', 'Bat', 'At', 'Src', 'Ip', 'Place', 'In'],
  Pings:     ['Uid', 'Did', 'Lat', 'Lon', 'Acc', 'At', 'Src', 'Ip', 'Place', 'Spd'],
  GeoPlaces: ['Id', 'Uid', 'Name', 'Lat', 'Lon', 'Radius', 'Icon', 'Alert', 'CreatedAt'],
  GeoLinks:  ['Id', 'Uid', 'Label', 'TokHash', 'Prec', 'Did', 'Until', 'CreatedAt', 'Views', 'LastView'],
  GeoEvents: ['Id', 'Uid', 'At', 'Kind', 'Did', 'Device', 'Place', 'Detail']
});
const GEO_ = { MAX_PLACES: 12, MAX_LINKS: 8, KEEP_PINGS_D: 7, KEEP_EVENTS_D: 30 };
function geoCfg_(uid) {
  let c = { mode: 'off', every: 30, prec: 'exact', trail: 1, until: 0 };
  const r = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === 'geo'; })[0];
  if (r) { try { c = Object.assign(c, JSON.parse(r.Val)); } catch (e) {} }
  if (c.until && c.until < Date.now()) c.mode = 'off';
  return c;
}
function gId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }
function geoEv_(uid, kind, did, device, place, detail) { add_('GeoEvents', { Id: gId_(), Uid: uid, At: Date.now(), Kind: kind, Did: did || '', Device: str_(device, 120), Place: str_(place, 60), Detail: str_(detail, 160) }); }
function geoPlaces_(uid) { return table_('GeoPlaces').filter(function (x) { return x.Uid === uid; }); }
function placeView_(x) { return { id: x.Id, name: x.Name, lat: +x.Lat, lon: +x.Lon, r: +x.Radius, icon: x.Icon, alert: x.Alert }; }
function geoLinksOf_(uid) { const now = Date.now(); return table_('GeoLinks').filter(function (l) { return l.Uid === uid && Number(l.Until) > now; }); }
function linkView_(l) { return { id: l.Id, label: l.Label, prec: l.Prec, dev: l.Did || '', until: +l.Until, at: +l.CreatedAt, views: +l.Views || 0, last: +l.LastView || 0 }; }
function geoContactsOf_(uid) { const r = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === 'geoct'; })[0]; return r ? jp_(r.Val).filter(function (e) { return typeof e === 'string'; }) : []; }
function round2_(v) { return Math.round(v * 100) / 100; }

function geoSet_(p, a) {
  const modes = ['off', 'live', 'interval', 'once'], hrs = Number(p.hours) || 0;
  const c = { mode: modes.indexOf(p.mode) >= 0 ? p.mode : 'off', every: Math.min(900, Math.max(5, Number(p.every) || 30)), prec: p.prec === 'approx' ? 'approx' : 'exact', trail: p.trail === 0 || p.trail === false ? 0 : 1, until: hrs > 0 ? Date.now() + Math.min(hrs, 72) * 3600000 : 0 };
  lock_(function () {
    const cur = table_('Prefs').filter(function (x) { return x.Uid === a.u.Uid && x.Key === 'geo'; })[0], o = { Uid: a.u.Uid, Key: 'geo', Val: JSON.stringify(c) };
    if (cur) put_('Prefs', cur._row, o); else add_('Prefs', o);
    if (c.mode === 'off') { const rows = table_('Live').filter(function (r) { return r.Uid === a.u.Uid; }).map(function (r) { return r._row; }); if (rows.length) del_('Live', rows); }
    log_(a.u.Uid, 'geo_' + c.mode, 'Location sharing: ' + c.mode + (c.mode === 'off' ? '' : ' · ' + c.prec), a.s.Device);
  });
  return { cfg: c };
}

function geoPing_(p, a) {
  const uid = a.u.Uid, c = geoCfg_(uid); if (c.mode === 'off') throw fail_('GEO', 'Location sharing is off.');
  rate_('gp:' + uid, 300, 600);
  const rlat = numOr_(p.lat, -90, 90), rlon = numOr_(p.lon, -180, 180); if (rlat == null || rlon == null) throw fail_('BAD', 'No position received.');
  const ap = c.prec === 'approx', lat = ap ? round2_(rlat) : rlat, lon = ap ? round2_(rlon) : rlon;
  const g = geo_(p), did = a.s.Dev || didOf_(p), now = Date.now(), acc = numOr_(p.acc, 0, 1e7), spd = numOr_(p.spd, 0, 400), hdg = numOr_(p.hdg, 0, 360), bat = numOr_(p.bat, 0, 100), src = p.src === 'ip' ? 'ip' : 'gps';
  const evs = [], dname = str_(p.device || a.s.Device, 120);
  lock_(function () {
    const cur = table_('Live').filter(function (r) { return r.Uid === uid && r.Did === did; })[0], pls = geoPlaces_(uid), inNow = [], prevIn = cur ? jp_(cur.In) : null;
    pls.forEach(function (pl) { if (km_(+pl.Lat, +pl.Lon, rlat, rlon) * 1000 <= Number(pl.Radius)) inNow.push(pl.Id); });   // fences use the true position, never stored
    const o = { Uid: uid, Did: did, Device: dname, Lat: lat, Lon: lon, Acc: ap ? Math.max(acc || 0, 1500) : (acc == null ? '' : acc), Spd: ap || spd == null ? '' : spd, Hdg: ap || hdg == null ? '' : hdg, Bat: bat == null ? '' : bat, At: now, Src: src, Ip: g.ip, Place: g.place, In: JSON.stringify(inNow) };
    if (cur) put_('Live', cur._row, o); else add_('Live', o);
    if (prevIn) pls.forEach(function (pl) {
      const was = prevIn.indexOf(pl.Id) >= 0, is = inNow.indexOf(pl.Id) >= 0;
      if (is && !was && (pl.Alert === 'enter' || pl.Alert === 'both')) evs.push({ k: 'enter', place: pl.Name });
      if (!is && was && (pl.Alert === 'exit' || pl.Alert === 'both')) evs.push({ k: 'exit', place: pl.Name });
    });
    if (cur && cur.Bat !== '' && bat != null && Number(cur.Bat) > 15 && bat <= 15) evs.push({ k: 'lowbat', place: '', detail: bat + '%' });
    evs.forEach(function (e) { geoEv_(uid, e.k, did, dname, e.place, e.detail || ''); });
    if (c.trail && (!cur || now - Number(cur.At) > 30000 || km_(+cur.Lat, +cur.Lon, lat, lon) > 0.01)) add_('Pings', { Uid: uid, Did: did, Lat: lat, Lon: lon, Acc: o.Acc, At: now, Src: src, Ip: g.ip, Place: g.place, Spd: o.Spd });
    if (Math.random() < 0.03) {
      const cut = now - GEO_.KEEP_PINGS_D * 864e5, cutL = now - 24 * 3600000, cutE = now - GEO_.KEEP_EVENTS_D * 864e5;
      del_('Pings', table_('Pings').filter(function (r) { return r.At < cut; }).map(function (r) { return r._row; }));
      del_('Live', table_('Live').filter(function (r) { return r.At < cutL; }).map(function (r) { return r._row; }));
      del_('GeoEvents', table_('GeoEvents').filter(function (r) { return r.At < cutE; }).map(function (r) { return r._row; }));
    }
  });
  evs.forEach(function (e) {
    try {
      if (e.k === 'enter') sendNotification('Arrived at ' + e.place, dname + ' reached ' + e.place + '.', 'success', a.u.Email);
      else if (e.k === 'exit') sendNotification('Left ' + e.place, dname + ' left ' + e.place + '.', 'warn', a.u.Email);
      else sendNotification('Low battery on ' + dname, 'Battery is at ' + e.detail + '. Location updates may stop soon.', 'warn', a.u.Email);
    } catch (x) {}
  });
  return { at: now, cfg: c, events: evs.map(function (e) { return { k: e.k, place: e.place }; }) };
}

function geoState_(p, a) {
  const uid = a.u.Uid, now = Date.now(), cut = now - 6 * 3600000, ds = devRows_(uid), nm = {}; ds.forEach(function (d) { nm[d.Did] = d.Name; });
  const pls = geoPlaces_(uid), pname = {}; pls.forEach(function (x) { pname[x.Id] = x.Name; });
  const live = table_('Live').filter(function (r) { return r.Uid === uid; }).map(function (r) {
    return { did: r.Did.slice(0, 10), name: r.Device, lat: +r.Lat, lon: +r.Lon, acc: r.Acc === '' ? null : +r.Acc, spd: r.Spd === '' ? null : +r.Spd, hdg: r.Hdg === '' ? null : +r.Hdg, bat: r.Bat === '' ? null : +r.Bat, at: +r.At, src: r.Src, ip: r.Ip, place: r.Place, current: r.Did === a.s.Dev,
      inside: jp_(r.In).map(function (id) { return pname[id]; }).filter(Boolean) };
  });
  const pts = table_('Pings').filter(function (r) { return r.Uid === uid && r.At > cut; }).sort(function (x, y) { return x.At - y.At; }), trails = {};
  pts.forEach(function (r) { const k = r.Did.slice(0, 10); (trails[k] = trails[k] || []).push([+r.Lat, +r.Lon, +r.At, r.Src]); });
  Object.keys(trails).forEach(function (k) { if (trails[k].length > 300) trails[k] = trails[k].slice(-300); });
  const feed = pts.slice(-10).reverse().map(function (r) { return { at: +r.At, name: nm[r.Did] || 'Device', src: r.Src, ip: r.Ip, place: r.Place }; });
  const trusted = ds.filter(function (d) { return d.Trusted === '1'; });
  const known = trusted.filter(function (d) { return !live.some(function (l) { return l.did === d.Did.slice(0, 10); }); }).map(function (d) { return { did: d.Did.slice(0, 10), name: d.Name, place: d.Place, ip: d.Ip, at: +d.LastAt, current: d.Did === a.s.Dev }; });
  const events = table_('GeoEvents').filter(function (r) { return r.Uid === uid; }).sort(function (x, y) { return y.At - x.At; }).slice(0, 20).map(function (r) { return { at: +r.At, kind: r.Kind, device: r.Device, place: r.Place, detail: r.Detail }; });
  const rq = geoReq_(uid).map[(a.s.Dev || '').slice(0, 10)], req = rq && rq.at > now - 600000 ? { id: rq.id, from: rq.from, at: rq.at } : null;
  const links = geoLinksOf_(uid), sosL = links.filter(function (l) { return l.Label === 'SOS'; })[0];
  return { cfg: geoCfg_(uid), live: live, known: known, trails: trails, feed: feed, places: pls.map(placeView_), events: events, links: links.map(linkView_), contacts: geoContactsOf_(uid),
    devices: trusted.map(function (d) { return { did: d.Did.slice(0, 10), name: d.Name, current: d.Did === a.s.Dev }; }), sos: { active: !!sosL, until: sosL ? +sosL.Until : 0 }, req: req, now: now };
}

/* history: distance, top speed, time moving and stops for a device over up to 7 days */
function geoHistory_(p, a) {
  const uid = a.u.Uid, to = Number(p.to) || Date.now(); let from = Number(p.from) || to - 24 * 3600000; if (to - from > 7 * 864e5) from = to - 7 * 864e5;
  const key = str_(p.target, 12) || (a.s.Dev || '').slice(0, 10), pls = geoPlaces_(uid);
  const pts = table_('Pings').filter(function (r) { return r.Uid === uid && r.At >= from && r.At <= to && r.Did.slice(0, 10) === key; }).sort(function (x, y) { return x.At - y.At; });
  let dist = 0, maxK = 0, moveMs = 0, anc = null; const stops = [];
  const closeStop = function () { if (anc && anc.to - anc.from >= 300000) { const pl = pls.filter(function (x) { return km_(+x.Lat, +x.Lon, anc.lat, anc.lon) * 1000 <= Number(x.Radius); })[0]; stops.push({ lat: anc.lat, lon: anc.lon, from: anc.from, to: anc.to, place: pl ? pl.Name : '' }); } };
  pts.forEach(function (r, i) {
    const la = +r.Lat, lo = +r.Lon, at = +r.At;
    if (i > 0) {
      const q = pts[i - 1], d = km_(+q.Lat, +q.Lon, la, lo), dt = at - Number(q.At);
      if (dt > 0 && dt <= 1800000) { const v = d / (dt / 3600000); if (v <= 250) { dist += d; if (v > 1.5) moveMs += dt; if (v > maxK) maxK = v; } }
    }
    if (r.Spd !== '' && Number(r.Spd) < 70 && Number(r.Spd) * 3.6 > maxK) maxK = Number(r.Spd) * 3.6;
    if (anc && km_(anc.lat, anc.lon, la, lo) <= 0.08) anc.to = at; else { closeStop(); anc = { lat: la, lon: lo, from: at, to: at }; }
  });
  closeStop();
  const step = Math.max(1, Math.ceil(pts.length / 500)), out = [];
  pts.forEach(function (r, i) { if (i % step === 0 || i === pts.length - 1) out.push([+r.Lat, +r.Lon, +r.At, r.Spd === '' ? null : +r.Spd, r.Src]); });
  return { points: out, stops: stops.slice(0, 40), stats: { km: Math.round(dist * 100) / 100, maxKmh: Math.round(maxK), moveMin: Math.round(moveMs / 60000), stops: stops.length, count: pts.length, from: from, to: to } };
}

/* places (geofences) */
function geoPlaceSave_(p, a) {
  const uid = a.u.Uid, name = str_(p.name, 40), lat = numOr_(p.lat, -90, 90), lon = numOr_(p.lon, -180, 180);
  if (name.length < 1) throw fail_('BAD', 'Give this place a name.'); if (lat == null || lon == null) throw fail_('BAD', 'Pick the place on the map first.');
  const r = Math.min(5000, Math.max(50, Math.round(Number(p.r) || 200))), icon = ['home', 'work', 'school', 'heart', 'star', 'pin'].indexOf(p.icon) >= 0 ? p.icon : 'pin', al = ['enter', 'exit', 'both', 'none'].indexOf(p.alert) >= 0 ? p.alert : 'both';
  lock_(function () {
    const cur = p.id ? geoPlaces_(uid).filter(function (x) { return x.Id === String(p.id); })[0] : null;
    if (!cur && geoPlaces_(uid).length >= GEO_.MAX_PLACES) throw fail_('BAD', 'You can save up to ' + GEO_.MAX_PLACES + ' places.');
    const o = { Id: cur ? cur.Id : gId_(), Uid: uid, Name: name, Lat: lat, Lon: lon, Radius: r, Icon: icon, Alert: al, CreatedAt: cur ? cur.CreatedAt : Date.now() };
    if (cur) put_('GeoPlaces', cur._row, o); else add_('GeoPlaces', o);
    log_(uid, 'geo_place', (cur ? 'Updated place ' : 'Added place ') + name, a.s.Device);
  });
  return { places: geoPlaces_(uid).map(placeView_) };
}
function geoPlaceDel_(p, a) {
  const rows = geoPlaces_(a.u.Uid).filter(function (x) { return x.Id === String(p.id || ''); }).map(function (x) { return x._row; });
  lock_(function () { del_('GeoPlaces', rows); log_(a.u.Uid, 'geo_place', 'Removed a saved place', a.s.Device); });
  return { places: geoPlaces_(a.u.Uid).map(placeView_) };
}

/* share links: many, named, each with its own precision / device / expiry; only the hash of the token is stored */
function geoLinkMake_(p, a) {
  const uid = a.u.Uid, hrs = Math.min(168, Math.max(1, Number(p.hours) || 8)); if (geoCfg_(uid).mode === 'off') throw fail_('GEO', 'Turn location sharing on first.');
  if (geoLinksOf_(uid).length >= GEO_.MAX_LINKS) throw fail_('BAD', 'You can keep up to ' + GEO_.MAX_LINKS + ' active links. Stop one first.');
  const token = newToken_(), id = gId_(), until = Date.now() + hrs * 3600000, label = str_(p.label, 30) || 'Link';
  lock_(function () { add_('GeoLinks', { Id: id, Uid: uid, Label: label, TokHash: sha_(token), Prec: p.prec === 'approx' ? 'approx' : 'exact', Did: str_(p.target, 12), Until: until, CreatedAt: Date.now(), Views: 0, LastView: '' }); log_(uid, 'geo_link', 'Live location link “' + label + '” created (' + hrs + ' h)', a.s.Device); });
  return { id: id, token: token, uid: uid, until: until };
}
function geoLinks_(p, a) { return { links: geoLinksOf_(a.u.Uid).map(linkView_) }; }
function geoLinkRevoke_(p, a) {
  const uid = a.u.Uid, all = p.all === true, rows = table_('GeoLinks').filter(function (l) { return l.Uid === uid && (all || l.Id === String(p.id || '')); }).map(function (l) { return l._row; });
  lock_(function () { del_('GeoLinks', rows); const old = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === 'geotok'; }).map(function (x) { return x._row; }); if (all && old.length) del_('Prefs', old); log_(uid, 'geo_link_off', all ? 'All live location links stopped' : 'A live location link was stopped', a.s.Device); });
  return { links: geoLinksOf_(uid).map(linkView_) };
}
function geoShare_(p, a) {   // v1 compatibility
  const hrs = Number(p.hours) || 0; if (hrs > 0) return geoLinkMake_({ hours: hrs, label: 'Link' }, a);
  geoLinkRevoke_({ all: true }, a); return { token: '', uid: a.u.Uid, until: 0 };
}
function geoView_(p) {   // public — the viewer page
  const uid = str_(p.uid, 20); rate_('gv:' + uid, 240, 600); const bad = fail_('GEO', 'This link has expired or was stopped.'), th = sha_(String(p.token || '')), now = Date.now();
  const u = userBy_('Uid', uid); if (!u || u.Status !== 'active') throw bad;
  let lk = table_('GeoLinks').filter(function (l) { return l.Uid === uid && Number(l.Until) > now && safeEq_(l.TokHash, th); })[0], until, label = 'Link', prec = 'exact', dev = '';
  if (lk) { until = Number(lk.Until); label = lk.Label; prec = lk.Prec; dev = lk.Did || ''; }
  else {
    const t = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === 'geotok'; })[0]; if (!t) throw bad;
    const parts = String(t.Val).split('|'); if (Number(parts[1]) < now || !safeEq_(parts[0], th)) throw bad; until = Number(parts[1]);
  }
  if (lk && now - (Number(lk.LastView) || 0) > 60000) lock_(function () { lk.Views = (Number(lk.Views) || 0) + 1; lk.LastView = now; put_('GeoLinks', lk._row, lk); });
  const rows = table_('Live').filter(function (r) { return r.Uid === uid && (!dev || r.Did.slice(0, 10) === dev); }), ap = prec === 'approx';
  const live = rows.map(function (r) { return { name: r.Device, lat: ap ? round2_(+r.Lat) : +r.Lat, lon: ap ? round2_(+r.Lon) : +r.Lon, acc: ap ? Math.max(+r.Acc || 0, 1500) : (r.Acc === '' ? null : +r.Acc), spd: ap || r.Spd === '' ? null : +r.Spd, bat: r.Bat === '' ? null : +r.Bat, at: +r.At, place: r.Place }; });
  let trail = []; if (!ap && rows.length) { const d0 = rows[0].Did, cut = now - 90 * 60000; trail = table_('Pings').filter(function (r) { return r.Uid === uid && r.Did === d0 && r.At > cut; }).sort(function (x, y) { return x.At - y.At; }).slice(-80).map(function (r) { return [+r.Lat, +r.Lon, +r.At]; }); }
  return { name: u.FirstName, until: until, label: label, sos: label === 'SOS', prec: prec, live: live, trail: trail };
}

/* emergency contacts + SOS */
function geoContacts_(p, a) {
  const uid = a.u.Uid;
  if (Array.isArray(p.list)) {
    const list = []; p.list.forEach(function (e) { e = str_(e, 120).toLowerCase(); if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && list.indexOf(e) < 0 && list.length < 3) list.push(e); });
    lock_(function () { const cur = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === 'geoct'; })[0], o = { Uid: uid, Key: 'geoct', Val: JSON.stringify(list) }; if (cur) put_('Prefs', cur._row, o); else add_('Prefs', o); log_(uid, 'geo_contacts', 'Emergency contacts updated (' + list.length + ')', a.s.Device); });
  }
  return { contacts: geoContactsOf_(uid) };
}
function geoSos_(p, a) {
  const uid = a.u.Uid, on = p.on !== false;
  if (!on) {
    lock_(function () { const rows = table_('GeoLinks').filter(function (l) { return l.Uid === uid && l.Label === 'SOS'; }).map(function (l) { return l._row; }); del_('GeoLinks', rows); geoEv_(uid, 'sos_end', a.s.Dev, a.s.Device, '', ''); log_(uid, 'geo_sos_end', 'SOS ended', a.s.Device); });
    return { sos: false };
  }
  rate_('sos:' + uid, 4, 3600);
  const c = geoCfg_(uid); if (c.mode === 'off' || c.prec !== 'exact' || (c.until && c.until - Date.now() < 3 * 3600000 && c.until)) geoSet_({ mode: 'live', every: 15, prec: 'exact', trail: 1, hours: 6 }, a);
  lock_(function () { const rows = table_('GeoLinks').filter(function (l) { return l.Uid === uid && l.Label === 'SOS'; }).map(function (l) { return l._row; }); if (rows.length) del_('GeoLinks', rows); });
  const lk = geoLinkMake_({ hours: 6, label: 'SOS', prec: 'exact' }, a), url = APP.ORIGIN + '/location.html#view=' + uid + '.' + lk.token, who = ((a.u.FirstName || '') + ' ' + (a.u.LastName || '')).trim().replace(/</g, '&lt;') || 'Someone';
  const cts = geoContactsOf_(uid);
  cts.forEach(function (to) { try { mail_(to, 'SOS · ' + who + ' needs help', 'SOS — ' + who + ' needs help', '<b style="color:#e9ebf0">' + who + '</b> triggered an SOS from ASAX GEO and is sharing their live location with you for the next 6 hours. Please try to reach them now.<br><br>If this looks serious, contact local emergency services.', null, { text: 'Open live location', url: url }); } catch (e) {} });
  try { sendNotification('SOS is active', cts.length ? 'Your live location was sent to ' + cts.length + ' contact' + (cts.length > 1 ? 's' : '') + '.' : 'Add emergency contacts in ASAX GEO so they can be alerted next time.', 'alert', a.u.Email); } catch (e) {}
  lock_(function () { geoEv_(uid, 'sos', a.s.Dev, a.s.Device, '', cts.length + ' contact(s) emailed'); log_(uid, 'geo_sos', 'SOS triggered · ' + cts.length + ' contact(s) emailed', a.s.Device); });
  return { sos: true, token: lk.token, uid: uid, until: lk.until, sent: cts.length };
}
function geoClear_(p, a) {
  const uid = a.u.Uid, rows = table_('Pings').filter(function (r) { return r.Uid === uid; }).map(function (r) { return r._row; }), ev = table_('GeoEvents').filter(function (r) { return r.Uid === uid; }).map(function (r) { return r._row; });
  lock_(function () { del_('Pings', rows); del_('GeoEvents', ev); log_(uid, 'geo_clear', 'Location history cleared', a.s.Device); });
  return { cleared: rows.length };
}
/* force-locate: any signed-in device can ask another of YOUR devices for a fresh position. A device that is already sharing answers on its own;
   a device that isn't shows an explicit "Share once / Dismiss" prompt, so nothing is ever read without that device's own approval. The owner is notified of every request. */
function geoReq_(uid) { const r = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === 'georeq'; })[0]; return { row: r, map: r ? jp2_(r.Val) : {} }; }
function geoReqSave_(uid, q) { const o = { Uid: uid, Key: 'georeq', Val: JSON.stringify(q.map) }; if (q.row) put_('Prefs', q.row._row, o); else add_('Prefs', o); }
function geoRequest_(p, a) {
  const uid = a.u.Uid; rate_('greq:' + uid, 20, 600);
  const key = str_(p.target, 12), ds = devRows_(uid).filter(function (d) { return d.Trusted === '1' && d.Did.slice(0, 10) === key && d.Did !== a.s.Dev; });
  if (!ds.length) throw fail_('BAD', 'Device not found.');
  const now = Date.now();
  lock_(function () {
    const q = geoReq_(uid); Object.keys(q.map).forEach(function (k) { if (q.map[k].at < now - 600000) delete q.map[k]; });
    q.map[key] = { id: gId_(), at: now, from: str_(a.s.Device, 60) }; geoReqSave_(uid, q);
    log_(uid, 'geo_request', 'Asked ' + ds[0].Name + ' for its location', a.s.Device);
  });
  try { sendNotification('Location requested', a.s.Device + ' asked ' + ds[0].Name + ' for its location.', 'info', a.u.Email); } catch (e) {}
  return { at: now };
}
function geoAnswer_(p, a) {
  const uid = a.u.Uid, key = (a.s.Dev || '').slice(0, 10), now = Date.now(), did = a.s.Dev; let from = '';
  lock_(function () {
    const q = geoReq_(uid), rq = q.map[key]; if (!rq || rq.at < now - 600000) throw fail_('GEO', 'This request is no longer active.');
    from = rq.from; delete q.map[key]; geoReqSave_(uid, q);
    if (p.deny === true) { log_(uid, 'geo_request_denied', 'Dismissed a location request from ' + from, a.s.Device); return; }
    const lat = numOr_(p.lat, -90, 90), lon = numOr_(p.lon, -180, 180); if (lat == null || lon == null) throw fail_('BAD', 'No position received.');
    const g = geo_(p), acc = numOr_(p.acc, 0, 1e7), spd = numOr_(p.spd, 0, 400), hdg = numOr_(p.hdg, 0, 360), bat = numOr_(p.bat, 0, 100), dname = str_(p.device || a.s.Device, 120);
    const cur = table_('Live').filter(function (r) { return r.Uid === uid && r.Did === did; })[0];
    const o = { Uid: uid, Did: did, Device: dname, Lat: lat, Lon: lon, Acc: acc == null ? '' : acc, Spd: spd == null ? '' : spd, Hdg: hdg == null ? '' : hdg, Bat: bat == null ? '' : bat, At: now, Src: 'gps', Ip: g.ip, Place: g.place, In: cur ? cur.In : '[]' };
    if (cur) put_('Live', cur._row, o); else add_('Live', o);
    add_('Pings', { Uid: uid, Did: did, Lat: lat, Lon: lon, Acc: o.Acc, At: now, Src: 'gps', Ip: g.ip, Place: g.place, Spd: o.Spd });
    geoEv_(uid, 'locate', did, dname, '', 'by ' + from); log_(uid, 'geo_located', 'Location sent on request from ' + from, a.s.Device);
  });
  return p.deny === true ? { denied: true } : { at: now };
}
Object.assign(PRIVATE, { geoRequest: geoRequest_, geoAnswer: geoAnswer_ });
Object.assign(PRIVATE, { geoSet: geoSet_, geoPing: geoPing_, geoState: geoState_, geoHistory: geoHistory_, geoPlaceSave: geoPlaceSave_, geoPlaceDel: geoPlaceDel_, geoLinks: geoLinks_, geoLinkMake: geoLinkMake_, geoLinkRevoke: geoLinkRevoke_, geoShare: geoShare_, geoContacts: geoContacts_, geoSos: geoSos_, geoClear: geoClear_ });
Object.assign(PUBLIC, { geoView: geoView_ });
