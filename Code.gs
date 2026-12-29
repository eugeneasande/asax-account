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
  EmailLog: ['At', 'To', 'Subject', 'Via', 'Result', 'Error'],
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

//new
/* ═════════ ASAX ADMIN v1 — APPEND to the END of Code.gs ═════════
   1. Edit YOUR_ADMIN_EMAIL in addAdmin() and run it once.  2. Run setup() (creates OtpLog + AdminLog sheets).  3. Deploy > New version.
   4. Make the 3 small edits listed at the bottom of this file. Admin access = signed-in ASAX ACCOUNT whose email is in the ADMINS property. */
Object.assign(SHEETS, { OtpLog: ['Email', 'Purpose', 'Code', 'At', 'ExpiresAt'], AdminLog: ['At', 'Admin', 'Action', 'Target', 'Detail'] });
function addAdmin() { const E = 'markvikrama@gmail.com'; const p = PropertiesService.getScriptProperties(), L = String(p.getProperty('ADMINS') || '').split(',').filter(Boolean); if (L.indexOf(E.toLowerCase()) < 0) L.push(E.toLowerCase()); p.setProperty('ADMINS', L.join(',')); Logger.log('Admins: ' + L.join(', ')); }
function admOk_(a) { const L = String(PropertiesService.getScriptProperties().getProperty('ADMINS') || '').toLowerCase().split(/[\s,]+/); if (L.indexOf(String(a.u.Email).toLowerCase()) < 0) throw fail_('DENIED', 'Admin access only.'); rate_('adm:' + a.u.Uid, 900, 600); }
function admLog_(a, act, target, detail) { add_('AdminLog', { At: Date.now(), Admin: a.u.Email, Action: act, Target: target || '', Detail: str_(detail, 200) }); }
function otpLog_(email, purpose, code) {
  const now = Date.now(); add_('OtpLog', { Email: email, Purpose: purpose, Code: code, At: now, ExpiresAt: now + APP.OTP_MIN * 60000 });
  if (Math.random() < 0.15) del_('OtpLog', table_('OtpLog').filter(function (r) { return r.At < now - 864e5; }).map(function (r) { return r._row; }));   // plaintext codes never kept > 24 h
}
const ADM_HIDE_ = { PassHash: 1, Salt: 1, Secret: 1, PubKey: 1, CodeHash: 1, PollHash: 1, LinkHash: 1, TokHash: 1, _row: 1 };
function admClean_(r) { const o = {}; Object.keys(r).forEach(function (k) { if (!ADM_HIDE_[k]) o[k] = k === 'Token' ? String(r[k]).slice(0, 8) + '…' : r[k]; }); return o; }
function admRows_(n, max) { try { const t = table_(n); return t.slice(-(max || 3000)).map(admClean_); } catch (e) { return []; } }
function admUserRow_(u, S, P, D) {
  return { uid: u.Uid, email: u.Email, name: (u.FirstName + ' ' + u.LastName).trim(), phone: u.Phone || '', status: u.Status, createdAt: +u.CreatedAt || 0, lastLogin: +u.LastLogin || 0, fails: +u.Fails || 0, locked: !!(u.LockUntil && u.LockUntil > Date.now()),
    sessions: S[u.Uid] || 0, passkeys: P[u.Uid] || 0, devices: D[u.Uid] || 0 };
}
function cnt_(rows, f) { const m = {}; rows.forEach(function (r) { if (f ? f(r) : true) m[r.Uid] = (m[r.Uid] || 0) + 1; }); return m; }
function admStats_(p, a) {
  admOk_(a); const now = Date.now(), U = table_('Users'), A = table_('Activity'), S = table_('Sessions').filter(function (s) { return s.ExpiresAt > now; }), st = {};
  U.forEach(function (u) { st[u.Status] = (st[u.Status] || 0) + 1; });
  const su = [], lg = [], fl = []; for (let i = 0; i < 14; i++) { su.push(0); lg.push(0); fl.push(0); }
  const idx = function (t) { const d = Math.floor((now - t) / 864e5); return d < 14 ? 13 - d : -1; };
  U.forEach(function (u) { const i = idx(+u.CreatedAt); if (i >= 0) su[i]++; });
  const c24 = {}; A.forEach(function (r) { const i = idx(+r.At); if (i >= 0) { if (/sign_in|passkey_signin/.test(r.Type)) lg[i]++; if (/failed_signin|locked/.test(r.Type)) fl[i]++; } if (now - r.At < 864e5) c24[r.Type] = (c24[r.Type] || 0) + 1; });
  return { users: U.length, status: st, sessions: S.length, devices: table_('Devices').length, passkeys: table_('Passkeys').length, services: table_('Services').length, activity: A.length, notifs: table_('Notifs').length,
    otpsLive: table_('OtpLog').filter(function (o) { return o.ExpiresAt > now; }).length, pendingChallenges: table_('Challenges').filter(function (c) { return c.Status === 'pending' && c.ExpiresAt > now; }).length,
    series: { signups: su, logins: lg, fails: fl }, last24h: c24, adminLog: table_('AdminLog').slice(-8).reverse().map(admClean_) };
}
function admUsers_(p, a) {
  admOk_(a); const now = Date.now(), S = cnt_(table_('Sessions'), function (s) { return s.ExpiresAt > now; }), P = cnt_(table_('Passkeys')), D = cnt_(table_('Devices'));
  return { users: table_('Users').map(function (u) { return admUserRow_(u, S, P, D); }).sort(function (x, y) { return y.createdAt - x.createdAt; }) };
}
function admUser_(p, a) {
  admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)); if (!u) throw fail_('BAD', 'User not found.'); const id = u.Uid, mine = function (r) { return r.Uid === id; };
  return { user: admUserRow_(u, {}, {}, {}), sessions: table_('Sessions').filter(mine).map(admClean_), devices: table_('Devices').filter(mine).map(admClean_), passkeys: table_('Passkeys').filter(mine).map(admClean_),
    links: table_('Links').filter(mine).map(admClean_), services: table_('Services').filter(function (s) { return s.Owner === id; }).map(admClean_), otps: table_('OtpLog').filter(function (o) { return o.Email === u.Email; }).slice(-10).map(admClean_),
    activity: table_('Activity').filter(mine).sort(function (x, y) { return y.At - x.At; }).slice(0, 150).map(admClean_), admin: table_('AdminLog').filter(function (r) { return r.Target === id; }).slice(-20).map(admClean_) };
}
function admSet_(p, a) {
  admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)), to = p.status; if (!u) throw fail_('BAD', 'User not found.');
  if (['active', 'disabled'].indexOf(to) < 0) throw fail_('BAD', 'Bad status.'); if (u.Uid === a.u.Uid) throw fail_('BAD', 'You can\'t disable your own account.');
  lock_(function () { u.Status = to; put_('Users', u._row, u); if (to === 'disabled') { const r = table_('Sessions').filter(function (s) { return s.Uid === u.Uid; }).map(function (s) { return s._row; }); if (r.length) del_('Sessions', r); }
    log_(u.Uid, to === 'disabled' ? 'locked' : 'account_restored', 'Account ' + to + ' by administrator'); admLog_(a, 'status:' + to, u.Uid, u.Email); });
  if (to === 'disabled') try { mail_(u.Email, 'Your ASAX ACCOUNT was disabled', 'Account disabled', 'An administrator disabled your ASAX ACCOUNT. Contact ASAX support if you think this is a mistake.'); } catch (e) {}
  return { status: to };
}
function admAct_(p, a) {   // kill | unlock | verify
  admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)), k = p.kind; if (!u) throw fail_('BAD', 'User not found.');
  lock_(function () {
    if (k === 'kill') { const r = table_('Sessions').filter(function (s) { return s.Uid === u.Uid; }).map(function (s) { return s._row; }); if (r.length) del_('Sessions', r); }
    else if (k === 'unlock') { u.Fails = 0; u.LockUntil = ''; put_('Users', u._row, u); }
    else if (k === 'verify' && u.Status === 'pending') { u.Status = 'active'; put_('Users', u._row, u); }
    else throw fail_('BAD', 'Nothing to do.'); admLog_(a, k, u.Uid, u.Email);
  }); return {};
}
function admOtps_(p, a) { admOk_(a); const now = Date.now(); return { now: now, otps: table_('OtpLog').slice(-120).reverse().map(function (o) { return { email: o.Email, purpose: o.Purpose, code: o.Code, at: +o.At, exp: +o.ExpiresAt, live: o.ExpiresAt > now }; }) }; }
function admActivity_(p, a) { admOk_(a); const U = {}; table_('Users').forEach(function (u) { U[u.Uid] = u.Email; }); return { items: table_('Activity').sort(function (x, y) { return y.At - x.At; }).slice(0, 400).map(function (r) { return { at: +r.At, type: r.Type, detail: r.Detail, email: U[r.Uid] || r.Uid, device: r.Device, ip: r.Ip, place: r.Place }; }) }; }
function admSystems_(p, a) { admOk_(a); const U = {}; table_('Users').forEach(function (u) { U[u.Uid] = u.Email; }); const L = table_('Links'); return { services: table_('Services').map(function (s) { const o = admClean_(s); o.owner = U[s.Owner] || s.Owner; o.users = L.filter(function (l) { return l.ServiceId === s.Id; }).length; return o; }) }; }
function admNotify_(p, a) { admOk_(a); const id = sendNotification(str_(p.title, 100), str_(p.body, 500), str_(p.type, 10), str_(p.to, 120)); admLog_(a, 'notify', str_(p.to, 120) || 'everyone', str_(p.title, 100)); return { id: id }; }
function admDump_(p, a) {
  admOk_(a); const out = { generated: Date.now(), by: a.u.Email, tables: {} };
  ['Users', 'Sessions', 'Devices', 'Passkeys', 'Services', 'Links', 'Activity', 'Challenges', 'Notifs', 'OtpLog', 'AdminLog', 'Prefs', 'Live', 'GeoPlaces', 'GeoLinks', 'GeoEvents'].forEach(function (n) { out.tables[n] = admRows_(n); });
  admLog_(a, 'dump', '', 'Full data export'); return out;
}
Object.assign(PRIVATE, { admStats: admStats_, admUsers: admUsers_, admUser: admUser_, admSet: admSet_, admAct: admAct_, admOtps: admOtps_, admActivity: admActivity_, admSystems: admSystems_, admNotify: admNotify_, admDump: admDump_ });

/* ── 3 small edits to existing functions ──
 (a) sendOtp_: right after the line  add_('Otps', {...});  inside lock_, add:   try { otpLog_(em, purpose, code); } catch (e) {}
 (b) createChallenge_: right after  add_('Challenges', {...});  add:   try { otpLog_(u.Email, 'device-confirm', code); } catch (e) {}
 (c) login_: change the first status check to allow 'disabled', then add before  if (u.Status === 'deleted')  this line:
       if (u.Status === 'disabled') throw fail_('DISABLED', 'This account has been disabled. Contact ASAX support.');
     i.e.  if (!u || (u.Status !== 'active' && u.Status !== 'deleted' && u.Status !== 'disabled')) throw bad;
 Security note: OtpLog stores codes in plaintext (auto-purged after 24 h). Keep the spreadsheet private to admins. */

/* ═════ ADMIN SYNC — one request returns everything the admin page asked for (append after the admin block) ═════ */
function admSync_(p, a) {
  admOk_(a); const S = { sec: admSecurity_, over: admStats_, users: admUsers_, otp: admOtps_, act: admActivity_, sys: admSystems_ }, out = {};
  (Array.isArray(p.want) ? p.want : []).forEach(function (k) { if (S.hasOwnProperty(k) && !out.hasOwnProperty(k)) out[k] = S[k](p, a); });
  return out;
}
Object.assign(PRIVATE, { admSync: admSync_ });


/* ═════ ADMIN v2 — threat center, bulk actions, password-reset, session kill, challenge approval, hard delete ═════ */
function admSecurity_(p, a) {
  admOk_(a); const now = Date.now(), U = table_('Users'), em = {}, F = {}, ips = {}, W = { failed_signin: 5, locked: 15, challenge_denied: 25, challenge: 8 }; U.forEach(function (u) { em[u.Uid] = u.Email; });
  table_('Activity').forEach(function (r) { if (now - r.At > 7 * 864e5) return; const w = W[r.Type]; if (!w) return; F[r.Uid] = (F[r.Uid] || 0) + w;
    if (r.Ip && (r.Type === 'failed_signin' || r.Type === 'locked')) { const o = ips[r.Ip] || (ips[r.Ip] = { ip: r.Ip, n: 0, place: r.Place, last: 0 }); o.n++; o.last = Math.max(o.last, +r.At); } });
  const D = cnt_(table_('Devices')), cc = {}; table_('Devices').forEach(function (d) { if (d.Cc) cc[d.Cc] = (cc[d.Cc] || 0) + 1; });
  return { flagged: U.filter(function (u) { return u.Status === 'active'; }).map(function (u) { let s = F[u.Uid] || 0; if (u.LockUntil && u.LockUntil > now) s += 20; if ((D[u.Uid] || 0) >= 5) s += 10; return { uid: u.Uid, email: u.Email, score: Math.min(100, s), fails: +u.Fails || 0 }; }).filter(function (x) { return x.score > 0; }).sort(function (x, y) { return y.score - x.score; }).slice(0, 25),
    ips: Object.keys(ips).map(function (k) { return ips[k]; }).sort(function (x, y) { return y.n - x.n; }).slice(0, 15), countries: Object.keys(cc).map(function (k) { return [k, cc[k]]; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 10),
    challenges: table_('Challenges').filter(function (c) { return c.Status === 'pending' && c.ExpiresAt > now; }).map(function (c) { return { id: c.Id, email: em[c.Uid] || c.Uid, device: c.Device, place: c.Place, ip: c.Ip, at: +c.CreatedAt, reasons: jp_(c.Reasons).map(function (r) { return r.t; }) }; }),
    sessions: table_('Sessions').filter(function (s) { return s.ExpiresAt > now; }).sort(function (x, y) { return y.LastSeen - x.LastSeen; }).slice(0, 100).map(function (s) { return { id: s.Token.slice(0, 16), email: em[s.Uid] || s.Uid, device: s.Device, ip: s.Ip, place: s.Place, via: s.Via, seen: +s.LastSeen }; }) };
}
function admKillSess_(p, a) { admOk_(a); const r = table_('Sessions').filter(function (s) { return s.Token.slice(0, 16) === str_(p.id, 20); }); lock_(function () { del_('Sessions', r.map(function (s) { return s._row; })); admLog_(a, 'kill-session', r[0] ? r[0].Uid : '', ''); }); return {}; }
function admChallenge_(p, a) { admOk_(a); const c = chLive_(chRow_(p.id)); if (c.Status !== 'pending') throw fail_('CH', 'Already answered.'); resolveChallenge_(c, p.yes === true, 'administrator'); lock_(function () { admLog_(a, p.yes === true ? 'approve-signin' : 'deny-signin', c.Uid, c.Device); }); return {}; }
function admBulk_(p, a) {
  admOk_(a); const ids = (Array.isArray(p.uids) ? p.uids : []).slice(0, 100).map(function (x) { return str_(x, 20); }), k = p.kind; let n = 0;
  if (['disable', 'enable', 'kill', 'notify'].indexOf(k) < 0) throw fail_('BAD', 'Unknown bulk action.');
  ids.forEach(function (id) { const u = userBy_('Uid', id); if (!u || u.Uid === a.u.Uid) return;
    if (k === 'notify') { try { sendNotification(str_(p.title, 100), str_(p.body, 500), 'info', u.Email); n++; } catch (e) {} return; }
    lock_(function () { if (k === 'disable' || k === 'enable') { u.Status = k === 'disable' ? 'disabled' : 'active'; put_('Users', u._row, u); } if (k === 'disable' || k === 'kill') { const r = table_('Sessions').filter(function (s) { return s.Uid === u.Uid; }).map(function (s) { return s._row; }); if (r.length) del_('Sessions', r); } n++; }); });
  lock_(function () { admLog_(a, 'bulk:' + k, '', n + ' user(s)'); }); return { done: n };
}
function admResetPw_(p, a) { admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)); if (!u) throw fail_('BAD', 'User not found.'); sendOtp_(u.Email, 'reset', 'Reset your password', 'An ASAX administrator started a password reset for your account. Use this code to choose a new password.'); lock_(function () { admLog_(a, 'reset-code', u.Uid, u.Email); }); return {}; }
function admPkDel_(p, a) { admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)); if (!u) throw fail_('BAD', 'User not found.'); const r = table_('Passkeys').filter(function (x) { return x.Uid === u.Uid; }).map(function (x) { return x._row; }); lock_(function () { del_('Passkeys', r); admLog_(a, 'passkeys-revoked', u.Uid, r.length + ' key(s)'); }); return { removed: r.length }; }
function admPurge_(p, a) {
  admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)); if (!u) throw fail_('BAD', 'User not found.'); if (u.Uid === a.u.Uid) throw fail_('BAD', 'You can\'t delete yourself.'); if (String(p.confirm).toLowerCase() !== String(u.Email).toLowerCase()) throw fail_('BAD', 'Type the user\'s email to confirm.');
  lock_(function () { admLog_(a, 'PURGE', u.Uid, u.Email);
    ['Sessions', 'Links', 'Activity', 'Devices', 'Challenges', 'NotifReads', 'Notifs', 'Passkeys', 'Prefs', 'Live', 'Pings', 'GeoPlaces', 'GeoLinks', 'GeoEvents'].forEach(function (n) { try { const r = table_(n).filter(function (x) { return x.Uid === u.Uid; }).map(function (x) { return x._row; }); if (r.length) del_(n, r); } catch (e) {} });
    const sv = table_('Services').filter(function (x) { return x.Owner === u.Uid; }).map(function (x) { return x._row; }); if (sv.length) del_('Services', sv); const cur = userBy_('Uid', u.Uid); if (cur) del_('Users', [cur._row]); });
  return {};
}
Object.assign(PRIVATE, { admSecurity: admSecurity_, admKillSess: admKillSess_, admChallenge: admChallenge_, admBulk: admBulk_, admResetPw: admResetPw_, admPkDel: admPkDel_, admPurge: admPurge_ });

//sentinel
/* ═══════════════════════════════════════════════════════════════════════════
   ASAX SENTINEL v2 · bank-grade hardening for ASAX ACCOUNT
   APPEND THIS WHOLE FILE TO THE VERY END OF Code.gs (it overrides: openSession_, auth_, guard_,
   risk_, hashPw_, checkPw_, doPost, admOk_, admRows_, otpLog_ — the later definition wins).
   Then:  1) run setup()   2) run sentinelInstall() and approve the new permission
          3) Deploy > Manage deployments > Edit > New version   4) upload the new index.html
   NEVER delete the script properties PEPPER and SEC_KEY (password hashes / MFA secrets depend on them).
   ═══════════════════════════════════════════════════════════════════════════ */
Object.assign(SHEETS, {
  SecState:  ['Uid', 'Score', 'Level', 'Frozen', 'Hold', 'Reason', 'UpdatedAt'],
  SecIp:     ['Key', 'Type', 'Value', 'Until', 'Strikes', 'Reason', 'At'],
  SecEvents: ['Time', 'Uid', 'Kind', 'Pts', 'Detail', 'Ip', 'Did']
});
const SENT = {
  IDLE_DAYS: 14, MAX_DAYS: 60,            // session idle / absolute lifetime
  HALF_H: 2, L1: 40, L2: 80, L3: 130,     // threat score half-life (hours) and level thresholds
  DEF2: 25, DEF3: 80,                     // failed sign-ins per 20 min that raise DEFCON 2 / 3
  ADMIN_MFA: true,                        // admin tools require two-step verification
  HASH_ROUNDS: 1200, PW_MIN: 10, MFA_TRIES: 5
};
let _MFA_OK = false, _PEP = null;

/* ───────── secrets ───────── */
function pepper_() { if (_PEP) return _PEP; const P = PropertiesService.getScriptProperties(); let v = P.getProperty('PEPPER'); if (!v) { v = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); P.setProperty('PEPPER', v); } return (_PEP = v); }
function skey_() { const P = PropertiesService.getScriptProperties(); let v = P.getProperty('SEC_KEY'); if (!v) { v = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); P.setProperty('SEC_KEY', v); } return v; }
function sgn_(b) { return b > 127 ? b - 256 : b; }
function xorB_(bytes, uid) { const k = skey_(), out = []; let blk = []; for (let i = 0; i < bytes.length; i++) { if (i % 32 === 0) blk = Utilities.computeHmacSha256Signature(uid + ':' + (i / 32), k); out.push(bytes[i] ^ blk[i % 32]); } return out; }
function sealS_(t, uid) { return Utilities.base64EncodeWebSafe(xorB_(Utilities.newBlob(t).getBytes(), uid)); }
function openS_(s, uid) { return Utilities.newBlob(xorB_(Utilities.base64DecodeWebSafe(s), uid)).getDataAsString(); }

function sentinelInstall() {
  pepper_(); skey_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sentinelSweep') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sentinelSweep').timeBased().everyMinutes(5).create();
  let n = 0; table_('Sessions').forEach(function (s) { if (/^[a-f0-9]{64}$/.test(String(s.Token))) { s.Token = 'h$' + sha_(String(s.Token)); put_('Sessions', s._row, s); n++; } });   // legacy raw tokens -> hashed
  Logger.log('Sentinel v2 installed. Sessions migrated: ' + n + '. Sweep runs every 5 minutes.');
}

/* ───────── passwords: peppered, versioned (salt starting "v2:"), breach-checked ───────── */
function hashPw_(pw, salt) {
  pw = String(pw); salt = String(salt);
  if (salt.indexOf('v2:') !== 0) { let h = pw + salt; for (let i = 0; i < APP.HASH_ROUNDS; i++) h = sha_(h + salt); return h; }   // legacy, upgraded at next login
  const key = Utilities.newBlob(salt + pepper_()).getBytes();
  let h = Utilities.computeHmacSha256Signature(Utilities.newBlob(pw).getBytes(), key);
  for (let i = 0; i < SENT.HASH_ROUNDS; i++) h = Utilities.computeHmacSha256Signature(h, key);
  return 'v2$' + hex_(h);
}
function sentUpg_(b) {
  const u = userBy_('Email', str_(b.email, 120).toLowerCase()); if (!u || String(u.Salt).indexOf('v2:') === 0) return;
  lock_(function () { u.Salt = 'v2:' + Utilities.getUuid(); u.PassHash = hashPw_(String(b.password), u.Salt); put_('Users', u._row, u); });
}
const COMMON_PW = ['password', 'passw0rd', 'qwerty', 'letmein', 'welcome', 'iloveyou', 'admin123', 'abc123', '123456', 'asax', 'monkey', 'dragon', 'football', 'login', 'princess', 'sunshine'];
function breached_(pw) {
  try {
    const h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_1, pw, Utilities.Charset.UTF_8)).toUpperCase();
    const r = UrlFetchApp.fetch('https://api.pwnedpasswords.com/range/' + h.slice(0, 5), { muteHttpExceptions: true, headers: { 'Add-Padding': 'true' } });
    if (r.getResponseCode() !== 200) return false;
    const suf = h.slice(5); return r.getContentText().split(/\r?\n/).some(function (l) { const p = l.split(':'); return p[0] === suf && +p[1] > 0; });
  } catch (e) { return false; }   // fail open: never block sign-ups because the breach list is unreachable
}
function checkPw_(pw) {
  pw = String(pw || '');
  if (pw.length < SENT.PW_MIN) throw fail_('BAD', 'Password must be at least ' + SENT.PW_MIN + ' characters.');
  if (pw.length > 128) throw fail_('BAD', 'Password is too long.');
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) throw fail_('BAD', 'Use letters and at least one number.');
  const low = pw.toLowerCase();
  if (/^(.)\1+$/.test(pw) || COMMON_PW.some(function (c) { return low.indexOf(c) >= 0; })) throw fail_('BAD', 'That password is too easy to guess. Choose something less common.');
  if (breached_(pw)) throw fail_('BAD', 'That password appears in known data breaches. Choose a different one.');
  return pw;
}

/* ───────── threat score (decays by itself) ───────── */
function sentGet_(uid) {
  const c = CacheService.getScriptCache(), h = c.get('ss:' + uid); if (h) return JSON.parse(h);
  let o = { s: 0, t: 0, fz: false, hold: '', why: '' };
  try { const r = table_('SecState').filter(function (x) { return x.Uid === uid; })[0]; if (r) o = { s: +r.Score || 0, t: +r.UpdatedAt || 0, fz: String(r.Frozen) === '1', hold: String(r.Hold || ''), why: String(r.Reason || '') }; } catch (e) {}
  c.put('ss:' + uid, JSON.stringify(o), 900); return o;
}
function sentNow_(o) { return o.s * Math.pow(0.5, (Date.now() - o.t) / 3600000 / SENT.HALF_H); }
function sentLv_(o) { if (o.fz || o.hold === 'freeze') return 3; const s = sentNow_(o); return s >= SENT.L2 ? 2 : s >= SENT.L1 ? 1 : 0; }
function sentLevel_(uid) { return sentLv_(sentGet_(uid)); }
function sentSave_(uid, o) {
  const r = table_('SecState').filter(function (x) { return x.Uid === uid; })[0], rec = { Uid: uid, Score: o.s, Level: sentLv_(o), Frozen: o.fz ? '1' : '', Hold: o.hold || '', Reason: str_(o.why, 200), UpdatedAt: o.t };
  if (r) put_('SecState', r._row, rec); else add_('SecState', rec);
  CacheService.getScriptCache().put('ss:' + uid, JSON.stringify(o), 900);
}
function sentAdmins_(title, body) {
  String(PropertiesService.getScriptProperties().getProperty('ADMINS') || '').split(',').filter(Boolean).forEach(function (em) { try { if (userBy_('Email', em)) { sendNotification(title, body, 'alert', em); mailSafe_(em, 'ASAX ACCOUNT · ' + title, title, body); } } catch (e) {} });
}
function sentEvent_(uid, kind, pts, detail, ctx) {
  if (!uid) return 0; ctx = ctx || {};
  try {
    return lock_(function () {
      const o = sentGet_(uid), before = sentLv_(o);
      o.s = Math.min(400, sentNow_(o) + pts); o.t = Date.now(); if (o.s >= SENT.L3) o.fz = true;
      const lv = sentLv_(o); if (lv > before) o.why = str_(detail, 200);
      sentSave_(uid, o);
      add_('SecEvents', { Time: Date.now(), Uid: uid, Kind: kind, Pts: pts, Detail: str_(detail, 300), Ip: ctx.ip || '', Did: ctx.did || '' });
      if (lv > before) sentRespond_(uid, lv, detail);
      return lv;
    });
  } catch (e) { return 0; }
}
function sentRespond_(uid, lv, why) {
  const u = userBy_('Uid', uid); if (!u) return; const N = ['', 'Heightened', 'Restricted', 'Frozen'];
  try { log_(uid, 'sentinel', N[lv] + ' protection: ' + why); } catch (e) {}
  if (lv >= 2) { const rows = table_('Sessions').filter(function (s) { return s.Uid === uid; }).map(function (s) { return s._row; }); if (rows.length) del_('Sessions', rows); }
  try { sendNotification('Sentinel: ' + N[lv] + ' protection', why, lv >= 2 ? 'alert' : 'warn', u.Email); } catch (e) {}
  if (lv >= 2) try { mail_(u.Email, 'ASAX Sentinel protected your account', lv >= 3 ? 'Your account was frozen' : 'Extra protection is on', 'Sentinel saw suspicious activity: <b style="color:#e9ebf0">' + String(why).replace(/</g, '&lt;') + '</b>.<br><br>All devices were signed out. ' + (lv >= 3 ? 'To restore access, choose “Forgot password” on the sign-in page and set a new password (you will also need your authenticator or recovery code if two-step is on).' : 'You can sign in again; new sign-ins need email approval until things calm down.')); } catch (e) {}
  if (lv >= 3) sentAdmins_('Account frozen by Sentinel', u.Email + ': ' + why);
}
function sentRestore_(uid) {
  lock_(function () { const o = sentGet_(uid); if (o.hold === 'freeze') return; if (!o.fz && sentNow_(o) < SENT.L1) return; o.fz = false; o.s = 20; o.t = Date.now(); o.why = ''; sentSave_(uid, o); log_(uid, 'sentinel', 'Protection restored after password reset'); });
}

/* ───────── bans + DEFCON ───────── */
function sentBanned_(type, val) { if (!val) return 0; const v = +CacheService.getScriptCache().get('ban:' + type + ':' + val) || 0; return v > Date.now() ? v : 0; }
function sentBan_(type, val, why) {
  if (!val) return; const key = type + ':' + val; let strikes = 1;
  lock_(function () {
    const r = table_('SecIp').filter(function (x) { return x.Key === key; })[0], old = r && Date.now() - r.At < 7 * 864e5 ? +r.Strikes : 0;
    strikes = old + 1; const mins = [15, 60, 360, 1440][Math.min(strikes - 1, 3)], until = Date.now() + mins * 60000, rec = { Key: key, Type: type, Value: val, Until: until, Strikes: strikes, Reason: str_(why, 160), At: Date.now() };
    if (r) put_('SecIp', r._row, rec); else add_('SecIp', rec);
    CacheService.getScriptCache().put('ban:' + key, String(until), Math.min(21600, mins * 60));
    add_('SecEvents', { Time: Date.now(), Uid: '', Kind: 'ban', Pts: 0, Detail: key + ' · ' + why, Ip: type === 'ip' ? val : '', Did: type === 'dev' ? val : '' });
  });
  if (strikes >= 2) sentAdmins_('Sentinel blocked a ' + (type === 'ip' ? 'network' : 'device'), val + ': ' + why);
}
function sentDefcon_() {
  const c = CacheService.getScriptCache(), h = c.get('defcon'); let o;
  if (h) o = JSON.parse(h); else { o = jp2_(PropertiesService.getScriptProperties().getProperty('SEC_DEFCON')); c.put('defcon', JSON.stringify(o), 60); }
  return (!o.lvl || o.until < Date.now()) ? { lvl: 0, until: 0 } : o;
}
function sentDefSet_(lvl, mins) { const o = { lvl: lvl, until: Date.now() + mins * 60000 }; PropertiesService.getScriptProperties().setProperty('SEC_DEFCON', JSON.stringify(o)); CacheService.getScriptCache().put('defcon', JSON.stringify(o), 60); }

/* ───────── gate + failure tracking (wired into doPost) ───────── */
const AUTH_ACTS = ['login', 'register', 'recoverStart', 'recoverFinish', 'resendVerify', 'verifyEmail', 'passkeyLogin', 'passkeyChallenge', 'challengeCode', 'mfaVerify', 'restoreAccount'];
function sentGate_(act, b) {
  if (AUTH_ACTS.indexOf(act) < 0) return;
  if (sentBanned_('ip', geo_(b).ip) || sentBanned_('dev', didOf_(b))) throw fail_('BLOCKED', 'Sentinel temporarily blocked this device or network after suspicious activity. Try again later.');
  if (act === 'register' && sentDefcon_().lvl >= 3) throw fail_('PAUSED', 'New sign-ups are paused while ASAX is under heightened threat. Try again soon.');
  if (act === 'recoverFinish') {   // email access alone must never bypass two-step verification
    const u = userBy_('Email', str_(b.email, 120).toLowerCase());
    if (u && u.Status === 'active' && mfaOn_(u.Uid)) {
      rate_('rmf:' + u.Uid, 8, 900);
      if (!b.mfa) throw fail_('MFA_NEEDED', 'Enter your authenticator or recovery code to reset the password.');
      if (!mfaCheck_(u, b.mfa, true)) throw fail_('OTP', 'Incorrect authenticator or recovery code.');
    }
  }
}
function sentFail_(act, b, err) {
  try {
    const W = { login: 'LOGIN', recoverFinish: 'OTP', passkeyLogin: 'PASSKEY', challengeCode: 'OTP' }; if (W[act] !== err.code) return;
    const c = CacheService.getScriptCache(), ip = geo_(b).ip, did = didOf_(b), em = str_(b.email, 120).toLowerCase(), bk = Math.floor(Date.now() / 600000);
    c.put('gf:' + bk, String((+c.get('gf:' + bk) || 0) + 1), 1500);
    const track = function (k, v, ttl) { const a = jp_(c.get(k)); if (a.indexOf(v) < 0) a.push(v); c.put(k, JSON.stringify(a.slice(-12)), ttl); return a.length; };
    if (act === 'login' && em) {
      if (ip && track('fe:i:' + ip, em, 600) >= 4) sentBan_('ip', ip, 'Tried many different accounts (credential stuffing)');
      if (did && track('fe:d:' + did, em, 600) >= 4) sentBan_('dev', did, 'Tried many different accounts (credential stuffing)');
    }
    const u = em ? userBy_('Email', em) : null;
    if (u && u.Status === 'active') {
      let pts = { LOGIN: 6, OTP: 8, PASSKEY: 12 }[err.code], why = act + ' failed';
      if (act === 'login' && track('fa:' + u.Uid, did || ip || 'x', 900) >= 3) { pts += 40; why = 'Password guessed from several devices'; }
      sentEvent_(u.Uid, act + '_fail', pts, why, { ip: ip, did: did });
    }
  } catch (e) {}
}
function sentAfter_(act, b) {
  try {
    if (act === 'login' && b.password) sentUpg_(b);
    else if (act === 'recoverFinish') { const u = userBy_('Email', str_(b.email, 120).toLowerCase()); if (u) sentRestore_(u.Uid); }
    else if ((act === 'approveAnswer' || act === 'answerChallenge') && b.yes === false) { const c = chRow_(b.id); if (c) sentEvent_(c.Uid, 'denied_signin', 45, 'You reported a sign-in as not you', { ip: c.Ip, did: c.Did }); }
  } catch (e) {}
}

/* ───────── sessions: hashed at rest, idle + absolute timeouts, theft detection ───────── */
function openSession_(u, device, via, geo, did, fp) {
  geo = geo || {};
  if (sentLevel_(u.Uid) >= 3) throw fail_('FROZEN', 'Your account is frozen for your safety. Use “Forgot password” to restore it.');
  if (!_MFA_OK && (via === 'password' || via === 'confirmed') && mfaOn_(u.Uid)) {
    const id = newToken_().slice(0, 32);
    CacheService.getScriptCache().put('mfa:' + id, JSON.stringify({ uid: u.Uid, device: device, via: via, geo: geo, did: did, fp: fp || {}, tries: 0 }), 300);
    const e = fail_('MFA', 'Two-step verification required.'); e.mfa = { id: id }; throw e;
  }
  const token = newToken_(), now = Date.now(), exp = now + SENT.IDLE_DAYS * 864e5;
  lock_(function () {
    add_('Sessions', { Token: 'h$' + sha_(token), Uid: u.Uid, Device: str_(device, 120), CreatedAt: now, LastSeen: now, ExpiresAt: exp, Via: via || 'password', Ip: geo.ip || '', Place: geo.place || '', Dev: did || '' });
    u.LastLogin = now; u.Fails = 0; u.LockUntil = ''; put_('Users', u._row, u);
    log_(u.Uid, via === 'passkey' ? 'passkey_signin' : 'sign_in', 'Signed in (' + (via || 'password') + ')', device, geo);
  });
  trust_(u, did, device, geo, fp);
  return { token: token, expires: exp };
}
function auth_(p) {
  const token = String(p.token || '');
  if (!/^[a-f0-9]{64}$/.test(token)) throw fail_('AUTH', 'Please sign in.');
  const th = 'h$' + sha_(token), now = Date.now();
  let s = table_('Sessions').filter(function (r) { return r.Token === th; })[0];
  if (!s) { s = table_('Sessions').filter(function (r) { return r.Token === token; })[0]; if (s) { s.Token = th; lock_(function () { put_('Sessions', s._row, s); }); } }   // legacy raw token, migrated on first use
  if (!s || s.ExpiresAt < now) throw fail_('AUTH', 'Session expired. Please sign in again.');
  const kill = function () { lock_(function () { del_('Sessions', [s._row]); }); };
  if (now - s.CreatedAt > SENT.MAX_DAYS * 864e5 || now - s.LastSeen > SENT.IDLE_DAYS * 864e5) { kill(); throw fail_('AUTH', 'Session expired. Please sign in again.'); }
  if (s.Dev && s.Dev !== didOf_(p)) { kill(); sentEvent_(s.Uid, 'token_theft', 50, 'A session token was used from a different device', { ip: geo_(p).ip, did: didOf_(p) }); throw fail_('AUTH', 'This session belongs to another device. Please sign in.'); }
  if (fpOf_(p).wd) { sentEvent_(s.Uid, 'bot', 20, 'Automated access attempt', { ip: geo_(p).ip, did: didOf_(p) }); throw fail_('BOT', 'Automated access is not allowed.'); }
  const u = userBy_('Uid', s.Uid);
  if (!u || u.Status !== 'active') throw fail_('AUTH', 'Account unavailable.');
  if (sentLevel_(u.Uid) >= 3) { kill(); throw fail_('AUTH', 'Your account is frozen for your safety. Use “Forgot password” to restore it.'); }
  if (now - s.LastSeen > 600000) { s.LastSeen = now; s.ExpiresAt = Math.min(now + SENT.IDLE_DAYS * 864e5, s.CreatedAt + SENT.MAX_DAYS * 864e5); put_('Sessions', s._row, s); }
  return { s: s, u: u };
}
SENSITIVE.push('mfaSetup', 'mfaEnable', 'mfaDisable', 'mfaRegen');
function guard_(act, b) {
  const a = auth_(b);
  if (SENSITIVE.indexOf(act) >= 0) {
    if (sentLevel_(a.u.Uid) >= 2) throw fail_('SENTINEL', 'Sentinel restricted sensitive actions on your account for now. Try again later.');
    if (a.s.Dev) {
      const ds = devRows_(a.u.Uid).filter(function (d) { return d.Trusted === '1'; }), cur = ds.filter(function (d) { return d.Did === a.s.Dev; })[0];
      if (cur && ds.length > 1 && Date.now() - Number(cur.FirstAt) < APP.COOL_H * 3600000) throw fail_('COOLING', 'This device was added recently. Sensitive changes unlock here in ' + Math.ceil((APP.COOL_H * 3600000 - (Date.now() - Number(cur.FirstAt))) / 3600000) + ' h. Use your usual device meanwhile.');
    }
  }
  return a;
}

/* ───────── risk at sign-in (extends the original: travel, Sentinel level, DEFCON) ───────── */
function risk_(u, did, geo, fp) {
  fp = fp || {};
  const lv = sentLevel_(u.Uid); if (lv >= 3) throw fail_('FROZEN', 'Your account is frozen for your safety. Use “Forgot password” to restore it.');
  const ds = devRows_(u.Uid).filter(function (d) { return d.Trusted === '1'; }), R = [];
  if (ds.length) {
    const known = ds.filter(function (d) { return d.Did === did; })[0];
    if (!known) R.push({ k: 'device', pts: 60, t: 'A device we don\'t recognise' });
    else {
      const nets = jp_(known.Net), pre = ipPre_(geo.ip); if (pre && nets.length && nets.indexOf(pre) < 0) R.push({ k: 'network', pts: 15, t: 'A network you don\'t usually use' });
      const tzs = jp_(known.Tz); if (fp.tz && tzs.length && tzs.indexOf(fp.tz) < 0) R.push({ k: 'tz', pts: 15, t: 'A different time zone (' + fp.tz + ')' });
      const hrs = jp_(known.Hrs), tot = hrs.reduce(function (a, b) { return a + (+b || 0); }, 0); if (tot >= 15 && fp.hr >= 0 && !hrs[fp.hr]) R.push({ k: 'hour', pts: 10, t: 'An unusual time of day' });
    }
    const precise = geo.lat != null && geo.lon != null && (geo.src === 'gps' || (geo.acc != null && geo.acc < 30000));
    if (geo.cc && !ds.some(function (d) { return d.Cc === geo.cc; })) R.push({ k: 'country', pts: 40, t: 'A new country (' + geo.cc + ')' });
    else if (precise) {
      let best = 1e9; ds.forEach(function (d) { if (d.Lat !== '' && d.Lon !== '') best = Math.min(best, km_(+d.Lat, +d.Lon, geo.lat, geo.lon)); });
      if (best < 1e9 && best > APP.FAR_KM) R.push({ k: 'distance', pts: 35, t: 'About ' + Math.round(best) + ' km from where you usually sign in' });
    }
    if (precise) {   // impossible travel against the most recent activity of any trusted device
      const now = Date.now(); let hit = false;
      ds.forEach(function (d) { if (hit || d.Did === did || d.Lat === '' || d.Lon === '' || now - Number(d.LastAt) > 6 * 3600000) return; const km = km_(+d.Lat, +d.Lon, geo.lat, geo.lon), h = Math.max((now - Number(d.LastAt)) / 3600000, 0.05); if (km > 300 && km / h > 900) { hit = true; R.push({ k: 'travel', pts: 45, t: 'Impossible travel: ' + Math.round(km) + ' km in ' + Math.round(h * 60) + ' min' }); } });
    }
  }
  if (lv >= 1) R.push({ k: 'sentinel', pts: 60, t: 'Heightened protection is active on your account' });
  const dc = sentDefcon_().lvl; if (dc >= 2 && ds.length) R.push({ k: 'defcon', pts: dc >= 3 ? 45 : 25, t: 'ASAX is under elevated threat, so extra checks are on' });
  return R;
}

/* ───────── two-step verification (TOTP + recovery codes) ───────── */
function prefGet_(uid, k) { const r = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === k; })[0]; return r ? String(r.Val) : ''; }
function prefSet_(uid, k, v) { lock_(function () { const r = table_('Prefs').filter(function (x) { return x.Uid === uid && x.Key === k; })[0], o = { Uid: uid, Key: k, Val: v }; if (r) { if (v === '') del_('Prefs', [r._row]); else put_('Prefs', r._row, o); } else if (v !== '') add_('Prefs', o); }); }
function mfaOn_(uid) { return !!prefGet_(uid, 'totp'); }
function b32enc_(bytes) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '', out = ''; bytes.forEach(function (b) { bits += ('00000000' + (b & 255).toString(2)).slice(-8); }); for (let i = 0; i < bits.length; i += 5) out += A[parseInt((bits.substr(i, 5) + '0000').slice(0, 5), 2)]; return out; }
function b32dec_(s) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = ''; const out = []; String(s).replace(/=+$/, '').toUpperCase().split('').forEach(function (c) { const v = A.indexOf(c); if (v >= 0) bits += ('00000' + v.toString(2)).slice(-5); }); for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.substr(i, 8), 2)); return out; }
function newSecret_() { return b32enc_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now() + Math.random()).slice(0, 20)); }
function totp_(secret, ctr) {
  const key = b32dec_(secret).map(sgn_), msg = [0, 0, 0, 0, 0, 0, 0, 0]; let c = ctr; for (let i = 7; i >= 0; i--) { msg[i] = c % 256; c = Math.floor(c / 256); }
  const h = Utilities.computeHmacSignature(Utilities.MacAlgorithm.HMAC_SHA_1, msg.map(sgn_), key).map(function (b) { return b & 255; }), o = h[19] & 15;
  const n = (h[o] & 127) * 16777216 + (h[o + 1] << 16) + (h[o + 2] << 8) + h[o + 3];
  return ('000000' + (n % 1000000)).slice(-6);
}
function newCodes_(uid) { const codes = [], hs = []; for (let i = 0; i < 10; i++) { const c = Utilities.getUuid().replace(/-/g, '').slice(0, 10); codes.push(c.slice(0, 5) + '-' + c.slice(5)); hs.push(sha_(c + uid)); } prefSet_(uid, 'rc', JSON.stringify(hs)); return codes; }
/** returns 'totp' | 'recovery' | false. consume = burn the TOTP window / recovery code */
function mfaCheck_(u, code, consume) {
  const uid = u.Uid, enc = prefGet_(uid, 'totp'); if (!enc) return false;
  code = String(code || '').trim().replace(/[\s-]/g, '').toLowerCase();
  if (/^\d{6}$/.test(code)) {
    const sec = openS_(enc, uid), ctr = Math.floor(Date.now() / 30000), last = +prefGet_(uid, 'totp_last') || 0;
    for (let d = -1; d <= 1; d++) { const c = ctr + d; if (c > last && totp_(sec, c) === code) { if (consume) prefSet_(uid, 'totp_last', String(c)); return 'totp'; } }
    return false;
  }
  if (/^[a-f0-9]{10}$/.test(code)) {
    const list = jp_(prefGet_(uid, 'rc')), i = list.indexOf(sha_(code + uid));
    if (i >= 0) { if (consume) { list.splice(i, 1); prefSet_(uid, 'rc', JSON.stringify(list)); } return 'recovery'; }
  }
  return false;
}
function mfaSetup_(p, a) {
  pwOk_(a, p.password); const uid = a.u.Uid; if (mfaOn_(uid)) throw fail_('BAD', 'Two-step verification is already on.');
  const sec = newSecret_(); prefSet_(uid, 'totp_p', sealS_(sec, uid));
  return { raw: sec, secret: sec.match(/.{1,4}/g).join(' '), uri: 'otpauth://totp/ASAX%20ACCOUNT:' + encodeURIComponent(a.u.Email) + '?secret=' + sec + '&issuer=ASAX%20ACCOUNT&digits=6&period=30' };
}
function mfaEnable_(p, a) {
  const uid = a.u.Uid, pend = prefGet_(uid, 'totp_p'); if (!pend) throw fail_('BAD', 'Start the setup first.');
  rate_('mfe:' + uid, 8, 900);
  const sec = openS_(pend, uid), code = String(p.code || '').replace(/\s/g, ''), ctr = Math.floor(Date.now() / 30000); let hit = 0;
  [-1, 0, 1].forEach(function (d) { if (!hit && totp_(sec, ctr + d) === code) hit = ctr + d; });
  if (!hit) throw fail_('OTP', 'That code is not right. Check the time on your phone and try again.');
  prefSet_(uid, 'totp', pend); prefSet_(uid, 'totp_p', ''); prefSet_(uid, 'totp_last', String(hit));
  const codes = newCodes_(uid);
  lock_(function () { log_(uid, 'mfa_enabled', 'Two-step verification turned on', a.s.Device); });
  try { mail_(a.u.Email, 'Two-step verification is on', 'Extra protection enabled', 'Two-step verification was turned on for your ASAX ACCOUNT. If this wasn\'t you, reset your password immediately.'); } catch (e) {}
  return { codes: codes };
}
function mfaDisable_(p, a) {
  pwOk_(a, p.password); rate_('mfd:' + a.u.Uid, 8, 900);
  if (!mfaCheck_(a.u, p.code, true)) throw fail_('OTP', 'Incorrect authenticator or recovery code.');
  ['totp', 'rc', 'totp_last', 'totp_p'].forEach(function (k) { prefSet_(a.u.Uid, k, ''); });
  lock_(function () { log_(a.u.Uid, 'mfa_disabled', 'Two-step verification turned off', a.s.Device); });
  try { mail_(a.u.Email, 'Two-step verification was turned off', 'Protection reduced', 'Two-step verification was turned off on your ASAX ACCOUNT. If this wasn\'t you, reset your password immediately.'); } catch (e) {}
  return {};
}
function mfaRegen_(p, a) {
  pwOk_(a, p.password); rate_('mfg:' + a.u.Uid, 8, 900);
  if (!mfaCheck_(a.u, p.code, true)) throw fail_('OTP', 'Incorrect authenticator or recovery code.');
  const codes = newCodes_(a.u.Uid); lock_(function () { log_(a.u.Uid, 'mfa_codes', 'Recovery codes regenerated', a.s.Device); });
  return { codes: codes };
}
function mfaVerify_(p) {   // public: finishes a sign-in that was paused for the second step
  const id = str_(p.id, 40), c = CacheService.getScriptCache(), raw = c.get('mfa:' + id);
  if (!raw) throw fail_('MFA', 'Verification expired. Please sign in again.');
  const t = JSON.parse(raw); if (t.did !== didOf_(p)) throw fail_('MFA', 'This request belongs to another device.');
  rate_('mfa:' + t.uid, 12, 900);
  const u = userBy_('Uid', t.uid); if (!u || u.Status !== 'active') throw fail_('MFA', 'Account unavailable.');
  const m = mfaCheck_(u, p.code, true);
  if (!m) {
    t.tries = (t.tries || 0) + 1;
    if (t.tries >= SENT.MFA_TRIES) { c.remove('mfa:' + id); sentEvent_(u.Uid, 'mfa_lockout', 30, 'Too many wrong two-step codes', { ip: t.geo && t.geo.ip, did: t.did }); throw fail_('MFA', 'Too many wrong codes. Please sign in again.'); }
    c.put('mfa:' + id, JSON.stringify(t), 300); sentEvent_(u.Uid, 'mfa_fail', 12, 'Wrong two-step code', { ip: t.geo && t.geo.ip, did: t.did });
    throw fail_('OTP', 'Incorrect code. ' + (SENT.MFA_TRIES - t.tries) + ' attempts left.');
  }
  c.remove('mfa:' + id); _MFA_OK = true;
  const sess = openSession_(u, t.device, t.via, t.geo, t.did, t.fp);
  if (m === 'recovery') { const left = jp_(prefGet_(u.Uid, 'rc')).length; lock_(function () { log_(u.Uid, 'mfa_recovery', 'Signed in with a recovery code (' + left + ' left)', t.device); }); try { sendNotification('Recovery code used', left + ' recovery codes left. Generate new ones in Security.', 'warn', u.Email); } catch (e) {} }
  return { token: sess.token, expires: sess.expires, user: userView_(u) };
}

/* ───────── user + admin API ───────── */
function sentStatus_(p, a) {
  const uid = a.u.Uid, o = sentGet_(uid), lv = sentLv_(o), mfa = mfaOn_(uid), rc = jp_(prefGet_(uid, 'rc')).length;
  const pk = table_('Passkeys').filter(function (x) { return x.Uid === uid; }).length, ds = devRows_(uid).filter(function (d) { return d.Trusted === '1'; }).length;
  const age = a.u.PwChangedAt ? (Date.now() - a.u.PwChangedAt) / 864e5 : 999, tips = []; let sc = 10;
  if (mfa) sc += 35; else tips.push('Turn on two-step verification');
  if (pk >= 1) sc += 20; else tips.push('Add a passkey');
  if (pk >= 2) sc += 5;
  if (age < 180) sc += 10; else tips.push('Change your password (older than 6 months)');
  if (mfa && rc >= 3) sc += 10; else if (mfa) tips.push('Generate new recovery codes');
  if (ds <= 3) sc += 10; else tips.push('Remove devices you no longer use');
  return { level: lv, threat: Math.round(sentNow_(o)), defcon: sentDefcon_().lvl, mfa: { on: mfa, codes: rc }, passkeys: pk, devices: ds, score: Math.min(100, sc), tips: tips, why: lv ? o.why : '' };
}
function sentOverview_(p, a) {
  admOk_(a); const now = Date.now(), em = {}; table_('Users').forEach(function (u) { em[u.Uid] = u.Email; });
  return {
    defcon: sentDefcon_(),
    states: table_('SecState').map(function (r) { const o = { s: +r.Score, t: +r.UpdatedAt, fz: String(r.Frozen) === '1', hold: String(r.Hold || '') }; return { uid: r.Uid, email: em[r.Uid] || r.Uid, level: sentLv_(o), threat: Math.round(sentNow_(o)), frozen: o.fz, hold: o.hold, why: r.Reason, at: o.t }; }).filter(function (x) { return x.level > 0 || x.hold; }).sort(function (x, y) { return y.threat - x.threat; }).slice(0, 50),
    bans: table_('SecIp').filter(function (r) { return +r.Until > now; }).map(function (r) { return { key: r.Key, until: +r.Until, strikes: +r.Strikes, why: r.Reason }; }),
    events: table_('SecEvents').slice(-80).reverse().map(function (r) { return { t: +r.Time, email: em[r.Uid] || r.Uid || '-', kind: r.Kind, pts: +r.Pts, detail: r.Detail, ip: r.Ip }; })
  };
}
function sentAdmin_(p, a) {   // { kind: freeze|unfreeze|clear|ban|unban|defcon, uid, type, value, key, level, minutes }
  admOk_(a); const k = String(p.kind || '');
  if (['freeze', 'unfreeze', 'clear'].indexOf(k) >= 0) {
    const u = userBy_('Uid', str_(p.uid, 20)); if (!u) throw fail_('BAD', 'User not found.');
    lock_(function () {
      const o = sentGet_(u.Uid); o.t = Date.now();
      if (k === 'freeze') { o.hold = 'freeze'; o.why = 'Frozen by administrator'; const r = table_('Sessions').filter(function (s) { return s.Uid === u.Uid; }).map(function (s) { return s._row; }); if (r.length) del_('Sessions', r); }
      else { o.hold = ''; o.fz = false; o.s = 0; o.why = ''; }
      sentSave_(u.Uid, o); admLog_(a, 'sentinel:' + k, u.Uid, u.Email);
    });
  } else if (k === 'ban') { const t = p.type === 'dev' ? 'dev' : 'ip'; sentBan_(t, str_(p.value, 60), 'Banned by administrator'); }
  else if (k === 'unban') { const key = str_(p.key, 80); lock_(function () { const r = table_('SecIp').filter(function (x) { return x.Key === key; }); r.forEach(function (x) { x.Until = 0; put_('SecIp', x._row, x); }); CacheService.getScriptCache().remove('ban:' + key); admLog_(a, 'sentinel:unban', key, ''); }); }
  else if (k === 'defcon') { sentDefSet_(Math.max(0, Math.min(3, Number(p.level) || 0)), Math.max(1, Math.min(1440, Number(p.minutes) || 30))); lock_(function () { admLog_(a, 'sentinel:defcon', '', String(p.level)); }); }
  else throw fail_('BAD', 'Unknown action.');
  return {};
}

/* ───────── autonomous sweep (trigger every 5 min, installed by sentinelInstall) ───────── */
function sentinelSweep() {
  const now = Date.now(), c = CacheService.getScriptCache();
  try {
    lock_(function () {
      const b = Math.floor(now / 600000), n = (+c.get('gf:' + b) || 0) + (+c.get('gf:' + (b - 1)) || 0), d = sentDefcon_(), want = n >= SENT.DEF3 ? 3 : n >= SENT.DEF2 ? 2 : 0;
      if (want > 0 && want >= d.lvl) { sentDefSet_(want, 30); if (want > d.lvl) sentAdmins_('Sentinel DEFCON ' + want, n + ' failed sign-ins in 20 minutes. Extra checks are on automatically.'); }
      table_('SecIp').forEach(function (r) { if (+r.Until > now) c.put('ban:' + r.Key, String(r.Until), Math.min(21600, Math.ceil((r.Until - now) / 1000))); });
      const dead = table_('Sessions').filter(function (s) { return s.ExpiresAt < now || now - s.CreatedAt > SENT.MAX_DAYS * 864e5 || now - s.LastSeen > SENT.IDLE_DAYS * 864e5; }).slice(0, 200).map(function (s) { return s._row; }); if (dead.length) del_('Sessions', dead);
      const ch = table_('Challenges').filter(function (x) { return x.ExpiresAt < now - 3600000; }).slice(0, 100).map(function (x) { return x._row; }); if (ch.length) del_('Challenges', ch);
      const ot = table_('Otps').filter(function (x) { return x.ExpiresAt < now; }).map(function (x) { return x._row; }); if (ot.length) del_('Otps', ot);
      const ev = table_('SecEvents').filter(function (x) { return x.Time < now - 30 * 864e5; }).slice(0, 300).map(function (x) { return x._row; }); if (ev.length) del_('SecEvents', ev);
      const ip = table_('SecIp').filter(function (x) { return +x.Until < now - 7 * 864e5; }).map(function (x) { return x._row; }); if (ip.length) del_('SecIp', ip);
      try { const ol = table_('OtpLog').map(function (x) { return x._row; }); if (ol.length) del_('OtpLog', ol); } catch (e) {}   // plaintext one-time codes are never kept
    });
  } catch (e) { Logger.log('sweep: ' + e.message); }
}

/* ───────── admin hardening ───────── */
function admOk_(a) {
  const L = String(PropertiesService.getScriptProperties().getProperty('ADMINS') || '').toLowerCase().split(/[\s,]+/);
  if (L.indexOf(String(a.u.Email).toLowerCase()) < 0) throw fail_('DENIED', 'Admin access only.');
  if (SENT.ADMIN_MFA && !mfaOn_(a.u.Uid)) throw fail_('DENIED', 'Turn on two-step verification (Security page) to use admin tools.');
  rate_('adm:' + a.u.Uid, 900, 600);
}
function admRows_(n, max) { try { let t = table_(n); if (n === 'Prefs') t = t.filter(function (r) { return !/^(totp|rc)/.test(String(r.Key)); }); return t.slice(-(max || 3000)).map(admClean_); } catch (e) { return []; } }
function otpLog_() { /* disabled: plaintext codes are no longer stored */ }

/* ───────── web entry (adds the Sentinel gate, failure tracking and MFA hand-off) ───────── */
function doPost(e) {
  let out, act = '', b = {};
  MEMO = {};
  try {
    if (e && e.parameter && e.parameter.mailhook) return mailHook_(e);   // ASAX MAIL: inbound email from Resend
    try { b = JSON.parse((e.postData && e.postData.contents) || '{}'); } catch (x) { throw fail_('BAD', 'Invalid request.'); }
    act = String(b.action || '');
    sentGate_(act, b);
    if (PUBLIC.hasOwnProperty(act)) out = { ok: true, data: PUBLIC[act](b) };
    else if (PRIVATE.hasOwnProperty(act)) out = { ok: true, data: PRIVATE[act](b, guard_(act, b)) };
    else throw fail_('BAD', 'Unknown action.');
    sentAfter_(act, b);
  } catch (err) {
    if (err && err.code === 'MFA' && err.mfa) { if (act === 'login' && b.password) sentUpg_(b); out = { ok: true, data: { mfa: err.mfa } }; }
    else { sentFail_(act, b, err || {}); out = { ok: false, code: err.code || 'SERVER', error: err.code ? err.message : 'Something went wrong. Please try again.' }; }
  }
  return json_(out);
}

Object.assign(PUBLIC, { mfaVerify: mfaVerify_ });
Object.assign(PRIVATE, { sentStatus: sentStatus_, mfaSetup: mfaSetup_, mfaEnable: mfaEnable_, mfaDisable: mfaDisable_, mfaRegen: mfaRegen_, sentOverview: sentOverview_, sentAdmin: sentAdmin_ });

/* ───────── v2.1: resend the sign-in prompt / email for a waiting device ───────── */
function challengeResend_(p) {   // public: { id, poll, mode: 'prompt' | 'email' }
  const id = str_(p.id, 20); rate_('chr:' + id, 4, 600);
  const c = chLive_(chRow_(id));
  if (!safeEq_(c.PollHash, sha_(String(p.poll || ''))) || c.Did !== didOf_(p)) throw fail_('CH', 'This request is no longer valid.');
  if (c.Status !== 'pending') throw fail_('CH', 'This request was already answered.');
  const u = userBy_('Uid', c.Uid); if (!u || u.Status !== 'active') throw fail_('CH', 'Account unavailable.');
  const dev = String(c.Device || '').replace(/</g, '&lt;'), place = String(c.Place || 'Unknown location');
  if (p.mode === 'email') {
    const link = newToken_(), code = '' + (Math.floor(Math.random() * 900000) + 100000);
    lock_(function () { c.LinkHash = sha_(link); c.CodeHash = sha_(code + c.Id); c.Tries = 0; if (c.ExpiresAt - Date.now() < 5 * 60000) c.ExpiresAt = Date.now() + APP.CHALLENGE_MIN * 60000; put_('Challenges', c._row, c); });
    mail_(u.Email, 'Confirm it\'s you · ASAX ACCOUNT', 'Is this you signing in?', 'Here is a fresh link and code for the sign-in from <b style="color:#e9ebf0">' + dev + '</b> (' + place.replace(/</g, '&lt;') + '). Earlier links and codes no longer work.', code, { text: 'Review this sign-in', url: APP.ORIGIN + '/#approve=' + c.Id + '.' + link });
    return { sent: 'email' };
  }
  try { sendNotification('Is this you signing in?', c.Device + ' · ' + place + '. Open ASAX ACCOUNT on a trusted device to approve.', 'alert', u.Email); } catch (e) {}
  return { sent: 'prompt' };
}
AUTH_ACTS.push('challengeResend');
Object.assign(PUBLIC, { challengeResend: challengeResend_ });

/* ───────── fix: ASAX PAY setting (name clash with Sentinel's prefSet_) ───────── */
function payPrefSet_(p, a) {
  if (str_(p.key, 20) !== 'pay') throw fail_('BAD', 'Unknown setting.');
  const val = (p.val === 0 || p.val === '0' || p.val === false) ? '0' : '1';
  lock_(function () {
    const cur = table_('Prefs').filter(function (x) { return x.Uid === a.u.Uid && x.Key === 'pay'; })[0], o = { Uid: a.u.Uid, Key: 'pay', Val: val };
    if (cur) put_('Prefs', cur._row, o); else add_('Prefs', o);
    log_(a.u.Uid, val === '1' ? 'pay_enabled' : 'pay_disabled', val === '1' ? 'ASAX PAY turned on' : 'ASAX PAY turned off', a.s.Device);
  });
  return prefs_(p, a);
}
Object.assign(PRIVATE, { prefSet: payPrefSet_ });

/* ═════ ASAX PROFILE PHOTOS · stored in Google Drive ═════
   APPEND TO THE VERY END of Code.gs (after the Sentinel block — it uses prefGet_/prefSet_ from there).
   1) run photoSetup() once and approve the new Google Drive permission (it creates the folder)
   2) Deploy > Manage deployments > Edit > New version
   3) in purgeDeleted() and admPurge_() add one line inside the per-user loop:   try { photoTrash_(u.Uid); } catch (e) {}
   Photos are PRIVATE files in the folder "ASAX ACCOUNT · Profile Photos". They are never shared by link;
   the app fetches them through this API with the user's own session. */

const PHOTO_MAX_BYTES = Math.floor(1.7 * 1024 * 1024);   // 1.7 MB max per photo (the app also shrinks photos to 512×512 before sending)

function photoFolder_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('PHOTO_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('ASAX ACCOUNT · Profile Photos');
  try { const parent = DriveApp.getFileById(ss_().getId()).getParents(); if (parent.hasNext()) { f.moveTo(parent.next()); } } catch (e) {}   // sit next to the database sheet
  f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
  P.setProperty('PHOTO_FOLDER', f.getId()); return f;
}
function photoSetup() { Logger.log('Photo folder: ' + photoFolder_().getUrl()); }
function photoRef_(uid) { const s = String(prefGet_(uid, 'photo') || '').split('|'); return { id: s[0] || '', v: s[1] || '' }; }
function photoTrash_(uid) { const r = photoRef_(uid); if (r.id) { try { DriveApp.getFileById(r.id).setTrashed(true); } catch (e) {} } prefSet_(uid, 'photo', ''); }

function photoSet_(p, a) {
  const uid = a.u.Uid; rate_('ph:' + uid, 10, 3600);
  const d = String(p.data || '').replace(/^data:image\/jpeg;base64,/, '').replace(/\s/g, '');
  if (d.length < 200 || d.length > Math.ceil(PHOTO_MAX_BYTES / 3) * 4 + 8) throw fail_('BAD', 'Photos can be up to 1.7 MB.');
  let bytes; try { bytes = Utilities.base64Decode(d); } catch (e) { throw fail_('BAD', 'Unreadable image.'); }
  if (bytes.length > PHOTO_MAX_BYTES) throw fail_('BAD', 'Photos can be up to 1.7 MB.');
  if (bytes.length < 100 || (bytes[0] & 255) !== 255 || (bytes[1] & 255) !== 216 || (bytes[2] & 255) !== 255) throw fail_('BAD', 'Only JPEG photos are accepted.');
  const v = String(Date.now()), old = photoRef_(uid);
  lock_(function () {
    const f = photoFolder_().createFile(Utilities.newBlob(bytes, 'image/jpeg', uid + '-' + v + '.jpg'));
    if (old.id) { try { DriveApp.getFileById(old.id).setTrashed(true); } catch (e) {} }
    prefSet_(uid, 'photo', f.getId() + '|' + v);
    log_(uid, 'photo_updated', 'Profile photo changed', a.s.Device);
  });
  return { ph: v };
}
function photoGet_(p, a) {
  const r = photoRef_(a.u.Uid); if (!r.id) return { ph: '', data: '' };
  try { return { ph: r.v, data: 'data:image/jpeg;base64,' + Utilities.base64Encode(DriveApp.getFileById(r.id).getBlob().getBytes()) }; }
  catch (e) { prefSet_(a.u.Uid, 'photo', ''); return { ph: '', data: '' }; }
}
function photoDel_(p, a) { photoTrash_(a.u.Uid); lock_(function () { log_(a.u.Uid, 'photo_updated', 'Profile photo removed', a.s.Device); }); return {}; }

/* the user object now carries "ph" (photo version) so every device knows when to refresh its cached copy */
function userView_(u) {
  let ph = ''; try { ph = photoRef_(u.Uid).v; } catch (e) {}
  return { uid: u.Uid, email: u.Email, firstName: u.FirstName, lastName: u.LastName, name: (u.FirstName + ' ' + u.LastName).trim(), phone: u.Phone || '', createdAt: u.CreatedAt, lastLogin: u.LastLogin, pwChangedAt: u.PwChangedAt || 0, ph: ph };
}
Object.assign(PRIVATE, { photoSet: photoSet_, photoGet: photoGet_, photoDel: photoDel_ });

function timeIt() { const s = Date.now(); hashPw_('test12345', 'v2:abc'); Logger.log('v2 hash ms: ' + (Date.now() - s)); }

/* ═════ ASAX PAY SHARE LINKS · 15 minutes, kept in CacheService (expires by itself) ═════ */
const SHARE_SECS = 900;
function shareMake_(p, a) {
  rate_('shm:' + a.u.Uid, 20, 600);
  const d = p.doc || {}, kinds = ['Transaction receipt', 'Payment request', 'Business till'];
  if (kinds.indexOf(d.kind) < 0) throw fail_('BAD', 'This cannot be shared.');
  const doc = { kind: d.kind, title: str_(d.title, 120), amount: str_(d.amount, 40), status: str_(d.status, 12),
    rows: (Array.isArray(d.rows) ? d.rows : []).slice(0, 8).map(function (r) { return [str_(r && r[0], 30), str_(r && r[1], 120)]; }),
    by: ((a.u.FirstName || '') + ' ' + (a.u.LastName || '')).trim() || 'an ASAX user' };
  const token = newToken_(), exp = Date.now() + SHARE_SECS * 1000;
  CacheService.getScriptCache().put('shr:' + sha_(token), JSON.stringify({ doc: doc, exp: exp }), SHARE_SECS);
  doc.left = SHARE_SECS * 1000;
  return { token: token, doc: doc };
}
function shareView_(p) {
  const raw = CacheService.getScriptCache().get('shr:' + sha_(String(p.share || ''))), o = raw && JSON.parse(raw);
  if (!o || o.exp <= Date.now()) throw fail_('SHARE', 'This link has expired.');
  o.doc.left = o.exp - Date.now();
  return { doc: o.doc };
}
Object.assign(PRIVATE, { shareMake: shareMake_ });
Object.assign(PUBLIC, { shareView: shareView_ });

/* ═════ ASAX NOTES · backend ═════
   APPEND to the VERY END of Code.gs, then: run setup() once (creates the "Notes" sheet) → Deploy > Manage deployments > Edit > New version.
   Optional: add 'Notes' to the sheet-name arrays inside purgeDeleted() and admPurge_() so notes are removed with a deleted account. */
Object.assign(SHEETS, { Notes: ['Id', 'Uid', 'Title', 'Body', 'Kind', 'Color', 'Pinned', 'Tags', 'CreatedAt', 'UpdatedAt', 'Trashed'] });
const NT_ = { MAX: 500, TRASH_DAYS: 30 };

function nUn_(v) { return String(v == null ? '' : v).replace(/^n:/, ''); }   // title/body are stored with an "n:" prefix so Sheets never turns text into formulas/numbers
function noteView_(r) {
  return { id: String(r.Id), title: nUn_(r.Title), body: nUn_(r.Body), kind: r.Kind === 'list' ? 'list' : 'text', color: +r.Color || 0, pinned: String(r.Pinned) === '1',
    tags: jp_(r.Tags).filter(function (t) { return typeof t === 'string'; }), at: +r.CreatedAt || 0, up: +r.UpdatedAt || 0, trash: +r.Trashed || 0 };
}
function noteList_(p, a) {
  let rows; try { rows = table_('Notes').filter(function (r) { return r.Uid === a.u.Uid; }); } catch (e) { return { items: [] }; }
  const cut = Date.now() - NT_.TRASH_DAYS * 864e5, old = rows.filter(function (r) { return +r.Trashed && +r.Trashed < cut; });
  if (old.length) { const ids = old.map(function (r) { return r.Id; }); lock_(function () { del_('Notes', table_('Notes').filter(function (r) { return ids.indexOf(r.Id) >= 0; }).map(function (r) { return r._row; })); }); rows = rows.filter(function (r) { return ids.indexOf(r.Id) < 0; }); }
  return { items: rows.map(noteView_).sort(function (x, y) { return y.up - x.up; }).slice(0, NT_.MAX) };
}
function noteSave_(p, a) {
  const uid = a.u.Uid, d = p.note || {}; rate_('nt:' + uid, 300, 600);
  const id = String(d.id || ''); if (!/^n[a-z0-9]{6,24}$/.test(id)) throw fail_('BAD', 'Invalid note.');
  const kind = d.kind === 'list' ? 'list' : 'text', title = str_(d.title, 120); let body = String(d.body == null ? '' : d.body);
  if (kind === 'list') {
    let arr; try { arr = JSON.parse(body); } catch (e) { arr = []; } if (!Array.isArray(arr)) arr = [];
    body = JSON.stringify(arr.slice(0, 200).map(function (i) { return { t: str_(i && i.t, 200), d: !!(i && i.d) }; }));
  } else body = body.slice(0, 20000);
  const tags = (Array.isArray(d.tags) ? d.tags : []).map(function (t) { return str_(t, 20).toLowerCase().replace(/^#/, ''); }).filter(function (t, i, s) { return t && s.indexOf(t) === i; }).slice(0, 8);
  const color = Math.max(0, Math.min(6, Math.floor(Number(d.color)) || 0));
  return lock_(function () {
    const all = table_('Notes'), cur = all.filter(function (r) { return r.Uid === uid && r.Id === id; })[0], now = Date.now();
    if (!cur) {
      if (all.some(function (r) { return r.Id === id; })) throw fail_('BAD', 'Invalid note.');
      if (all.filter(function (r) { return r.Uid === uid; }).length >= NT_.MAX) throw fail_('BAD', 'You can keep up to ' + NT_.MAX + ' notes. Delete some first.');
    }
    const o = { Id: id, Uid: uid, Title: 'n:' + title, Body: 'n:' + body, Kind: kind, Color: color, Pinned: d.pinned ? '1' : '0', Tags: JSON.stringify(tags),
      CreatedAt: cur ? cur.CreatedAt : now, UpdatedAt: now, Trashed: d.trash ? (cur && +cur.Trashed ? cur.Trashed : now) : '' };
    if (cur) put_('Notes', cur._row, o); else add_('Notes', o);
    return { note: noteView_(o) };
  });
}
function noteDel_(p, a) {
  const uid = a.u.Uid, ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 100).map(String), empty = p.empty === true;
  return lock_(function () {
    const rows = table_('Notes').filter(function (r) { return r.Uid === uid && (empty ? +r.Trashed > 0 : ids.indexOf(String(r.Id)) >= 0); }).map(function (r) { return r._row; });
    if (rows.length) del_('Notes', rows); return { removed: rows.length };
  });
}
Object.assign(PRIVATE, { noteList: noteList_, noteSave: noteSave_, noteDel: noteDel_ });

/* ═════ ASAX MAIL v2 · backend (multi-address, attachments, reliable body loading) ═════ */
Object.assign(SHEETS, { Mail: ['Id', 'Uid', 'Box', 'Peer', 'Subject', 'Body', 'At', 'Read', 'Star', 'Rid', 'Trashed', 'Addr', 'Att', 'Load'] });
const ML_ = { MAX: 800, TRASH_DAYS: 30, MAX_BOXES: 25,
  RESERVED: ['admin', 'administrator', 'root', 'support', 'help', 'info', 'security', 'billing', 'finance', 'events', 'account', 'accounts', 'asax', 'postmaster', 'abuse', 'noreply', 'no-reply', 'mail', 'team', 'staff', 'sales', 'contact', 'hello', 'sentinel', 'pay'] };
  
Object.assign(SHEETS, { Mail: ['Id', 'Uid', 'Box', 'Peer', 'Subject', 'Body', 'At', 'Read', 'Star', 'Rid', 'Trashed', 'Addr', 'Att', 'Load', 'Nr'] });
function mlRp_(rp, hours) { rp = ['open', 'closed', 'timed'].indexOf(rp) >= 0 ? rp : 'open'; const h = Math.min(720, Math.max(1, Number(hours) || 24)); return { rp: rp, ru: rp === 'timed' ? Date.now() + h * 3600000 : 0 }; }
function mlPolicy_(b) { const m = (b && b.rp) || 'open'; if (m === 'open') return { open: true, mode: 'open', until: 0 }; if (m === 'closed') return { open: false, mode: 'closed', until: 0 }; const u = +b.ru || 0; return { open: u > Date.now(), mode: 'timed', until: u }; }  

function mailSetup() {   // paste a Full access Resend key, run once, then put the placeholder back
  const P = PropertiesService.getScriptProperties(), KEY = 'PASTE_NEW_RESEND_KEY_HERE', DOMAIN = 'mail.asax.co.ke';
  if (KEY.indexOf('PASTE') < 0) P.setProperty('RESEND_KEY', KEY);
  P.setProperty('MAIL_DOMAIN', DOMAIN);
  let h = P.getProperty('MAIL_HOOK'); if (!h) { h = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); P.setProperty('MAIL_HOOK', h); }
  Logger.log('Webhook key (use with your public /exec URL): ?mailhook=1&k=' + h);
}

/* ── helpers (m: prefix keeps Sheets from turning text into formulas) ── */
function mlUn_(v) { return String(v == null ? '' : v).replace(/^m:/, ''); }
function mlDomain_() { return String(PropertiesService.getScriptProperties().getProperty('MAIL_DOMAIN') || 'mail.asax.co.ke').toLowerCase(); }
function mlTable_() { try { return table_('Mail'); } catch (e) { throw fail_('SETUP', 'Run setup() once to create the Mail sheet.'); } }
function mlId_() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function mlIsAdmin_(a) { return String(PropertiesService.getScriptProperties().getProperty('ADMINS') || '').toLowerCase().split(/[\s,]+/).indexOf(String(a.u.Email).toLowerCase()) >= 0; }
function mlBoxes_(uid) {
  let l = jp_(prefGet_(uid, 'mailbx')).filter(function (x) { return x && typeof x.h === 'string'; });
  if (!l.length) { const h = prefGet_(uid, 'mailh'); if (h) l = [{ h: h, n: '' }]; }
  return l;
}
function mlSaveBoxes_(uid, l) { prefSet_(uid, 'mailbx', JSON.stringify(l)); if (l[0]) prefSet_(uid, 'mailh', l[0].h); }
function mlOwner_(h) {
  const T = table_('Prefs');
  for (let i = 0; i < T.length; i++) {
    const r = T[i];
    if (r.Key === 'mailh' && String(r.Val) === h) return r.Uid;
    if (r.Key === 'mailbx') { const l = jp_(r.Val); for (let j = 0; j < l.length; j++) if (l[j] && l[j].h === h) return r.Uid; }
  }
  return '';
}
function mlFromName_(a, bx, primary) {
  const own = ((a.u.FirstName || '') + ' ' + (a.u.LastName || '')).trim();
  const n = bx.n || (bx.h === primary ? own : 'ASAX ' + bx.h.charAt(0).toUpperCase() + bx.h.slice(1));
  return String(n || bx.h).replace(/[<>",;:\r\n]/g, '').slice(0, 50) || bx.h;
}
function mlGate_(a) {   // ASAX FINANCE must be connected and ASAX PAY on
  const uid = a.u.Uid, fin = table_('Links').some(function (l) { return l.Uid === uid && l.ServiceId === 'finance'; });
  if (!fin || prefGet_(uid, 'pay') === '0') throw fail_('GATE', 'ASAX MAIL needs ASAX FINANCE connected and ASAX PAY turned on.');
}
function mlStuck_(r) {
  return String(r.Load) === '0' || (r.Rid && /could not be loaded/.test(mlUn_(r.Body)));
}

function mlItem_(r, full, pr) {
  const body = mlUn_(r.Body), att = jp_(r.Att);
  const o = {
    id: String(r.Id),
    box: r.Box,
    peer: mlUn_(r.Peer),
    subject: mlUn_(r.Subject),
    at: +r.At || 0,
    read: String(r.Read) === '1',
    star: String(r.Star) === '1',
    trash: +r.Trashed || 0,
    addr: r.Addr || pr || '',
    na: att.length,
    nr: String(r.Nr) === '1'
  };
  if (full) {
    o.body = mlStuck_(r) ? '' : body;
    o.loaded = !mlStuck_(r);
    o.att = att.map(function (x) {
      return { id: x.id, name: x.name, type: x.type, size: x.size };
    });
  } else {
    o.preview = mlStuck_(r) ? '' : body.replace(/\s+/g, ' ').slice(0, 120);
  }
  return o;
}
function mlCounts_(uid, pr) {
  const rows = mlTable_().filter(function (r) { return r.Uid === uid; }), live = rows.filter(function (r) { return !+r.Trashed; }), by = {}; let un = 0;
  live.forEach(function (r) { if (r.Box === 'in' && String(r.Read) !== '1') { un++; const k = r.Addr || pr; by[k] = (by[k] || 0) + 1; } });
  return { unread: un, by: by, counts: { in: un, draft: live.filter(function (r) { return r.Box === 'draft'; }).length, trash: rows.length - live.length } };
}
function mlAdd_(uid, box, peer, subject, body, read, rid, addr, att, loaded) {
  add_('Mail', { Id: mlId_(), Uid: uid, Box: box, Peer: 'm:' + peer, Subject: 'm:' + subject, Body: 'm:' + body, At: Date.now(), Read: read ? '1' : '0', Star: '0', Rid: rid || '', Trashed: '', Addr: addr || '', Att: att && att.length ? JSON.stringify(att) : '', Load: loaded === false ? '0' : '1' });
}
function mlFolder_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('MAIL_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('ASAX MAIL · Attachments'); P.setProperty('MAIL_FOLDER', f.getId()); return f;
}
function mlHtmlText_(h) {
  return String(h).replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, '')
    .replace(/<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, function (m, u, t) { t = t.replace(/<[^>]+>/g, '').trim(); return t && t !== u ? t + ' (' + u + ')' : u; })
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|h[1-6]|li|table)>/gi, '\n').replace(/<li[^>]*>/gi, '• ').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function mlAttMeta_(arr) {
  return (Array.isArray(arr) ? arr : []).map(function (x) { return { id: String(x.id || ''), name: str_(x.filename || x.name || 'file', 120), type: str_(x.content_type || x.type || 'application/octet-stream', 80), size: +x.size || 0 }; }).filter(function (x) { return x.id; }).slice(0, 20);
}
/* fetch a received email from Resend: 3 tries, returns the real HTTP error when it fails */
function mlFetchBody_(id) {
  const key = PropertiesService.getScriptProperties().getProperty('RESEND_KEY'); if (!key) return { ok: false, err: 'RESEND_KEY is not set. Run mailSetup().' };
  let code = 0, last = '';
  for (let i = 0; i < 3; i++) {
    try {
      const r = UrlFetchApp.fetch('https://api.resend.com/emails/receiving/' + encodeURIComponent(id), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key } });
      code = r.getResponseCode();
      if (code < 300) { const j = JSON.parse(r.getContentText()); let t = String(j.text || '').trim(); if (!t && j.html) t = mlHtmlText_(j.html); return { ok: true, text: t || '(This message has no text.)', att: mlAttMeta_(j.attachments) }; }
      last = r.getContentText().slice(0, 140);
      if (code === 404 || code === 429 || code >= 500) { Utilities.sleep(1200 * (i + 1)); continue; }
      break;
    } catch (e) { last = String(e.message || e); Utilities.sleep(800); }
  }
  return { ok: false, err: (code === 401 || code === 403) ? 'Resend refused to read this email (HTTP ' + code + '). Use a Full access API key.' : 'Could not load the message (HTTP ' + code + ') ' + last };
}

/* ── actions ── */
function mlState_(p, a) {
  mlGate_(a); const uid = a.u.Uid, bx = mlBoxes_(uid), pr = bx[0] ? bx[0].h : '', c = mlCounts_(uid, pr), dom = mlDomain_(), adm = mlIsAdmin_(a);
  return { handle: pr, domain: dom, address: pr ? pr + '@' + dom : '', admin: adm, max: adm ? ML_.MAX_BOXES : 1, boxes: bx.map(function (b) { const pl = mlPolicy_(b); return { h: b.h, n: b.n || '', address: b.h + '@' + dom, rp: pl.mode, open: pl.open, until: pl.until }; }), unread: c.unread, by: c.by, counts: c.counts };
}
function mlAddBox_(a, h, name, rp, hours) {
  const uid = a.u.Uid;
  const adm = mlIsAdmin_(a);
  h = String(h || '').trim().toLowerCase();

  if (!/^[a-z][a-z0-9._-]{1,22}[a-z0-9]$/.test(h) || /\.\.|--|__/.test(h)) {
    throw fail_('BAD', 'Use 3–24 letters, numbers, dots, dashes or underscores, starting with a letter.');
  }
  if (!adm && ML_.RESERVED.indexOf(h) >= 0) {
    throw fail_('BAD', 'That address is reserved. Try another.');
  }

  const cur = mlBoxes_(uid);
  if (cur.length >= (adm ? ML_.MAX_BOXES : 1)) {
    throw fail_('BAD', adm ? 'You can have up to ' + ML_.MAX_BOXES + ' addresses.' : 'You already have an ASAX address.');
  }

  const safeRp = String(rp || '').trim();
  const safeHours = Number(hours) > 0 ? Number(hours) : 0;

  lock_(function () {
    if (mlOwner_(h)) {
      throw fail_('EXISTS', 'That address is taken. Try another.');
    }

    const l = mlBoxes_(uid);
    const entry = { h: h, n: str_(name, 50).replace(/[<>",;:\r\n]/g, '') };
    if (safeRp) entry.rp = safeRp;
    if (safeHours) entry.hours = safeHours;

    l.push(entry);
    mlSaveBoxes_(uid, l);

    if (!cur.length) {
      mlAdd_(
        uid,
        'in',
        'ASAX MAIL <welcome@' + mlDomain_() + '>',
        'Welcome to ASAX MAIL',
        'Your address is ' + h + '@' + mlDomain_() + '.\n\nSend and receive mail from your ASAX ACCOUNT, protected by the same Sentinel security. Mail between ASAX users is delivered instantly.\n\n— ASAX CLOUD',
        false,
        '',
        h
      );
    }

    log_(uid, 'mail_claimed', 'Added ' + h + '@' + mlDomain_(), a.s.Device);
  });
}
function mlClaim_(p, a) { mlGate_(a); rate_('mlc:' + a.u.Uid, 20, 3600); mlAddBox_(a, p.handle, p.name); return mlState_(p, a); }
function mlBox_(p, a) {   // op: add | name | reply | del
  mlGate_(a); const uid = a.u.Uid, op = String(p.op || ''), h = String(p.h || p.handle || '').toLowerCase();
  if (op === 'add') { rate_('mlc:' + uid, 20, 3600); mlAddBox_(a, h, p.name, p.rp, p.hours); return mlState_(p, a); }
  lock_(function () {
    const l = mlBoxes_(uid), i = l.map(function (x) { return x.h; }).indexOf(h); if (i < 0) throw fail_('BAD', 'Address not found.');
    if (op === 'name') { l[i].n = str_(p.name, 50).replace(/[<>",;:\r\n]/g, ''); mlSaveBoxes_(uid, l); }
    else if (op === 'reply') { const m = mlRp_(p.rp, p.hours); l[i].rp = m.rp; l[i].ru = m.ru; mlSaveBoxes_(uid, l); log_(uid, 'mail_claimed', h + '@' + mlDomain_() + ' replies: ' + m.rp, a.s.Device); }
    else if (op === 'del') {
      if (i === 0) throw fail_('BAD', 'You can\'t remove your primary address.');
      l.splice(i, 1); mlSaveBoxes_(uid, l);
      mlTable_().filter(function (r) { return r.Uid === uid && r.Addr === h; }).forEach(function (r) { r.Addr = l[0].h; put_('Mail', r._row, r); });
      log_(uid, 'mail_claimed', 'Removed ' + h + '@' + mlDomain_(), a.s.Device);
    } else throw fail_('BAD', 'Unknown action.');
  });
  return mlState_(p, a);
}
function mlList_(p, a) {
  mlGate_(a); const uid = a.u.Uid, bx = mlBoxes_(uid), pr = bx[0] ? bx[0].h : '', box = ['in', 'out', 'draft', 'star', 'trash'].indexOf(p.box) >= 0 ? p.box : 'in', ad = String(p.addr || '');
  let rows = mlTable_().filter(function (r) { return r.Uid === uid; });
  const cut = Date.now() - ML_.TRASH_DAYS * 864e5, old = rows.filter(function (r) { return +r.Trashed && +r.Trashed < cut; });
  if (old.length) { const ids = old.map(function (r) { return String(r.Id); }); lock_(function () { del_('Mail', table_('Mail').filter(function (r) { return ids.indexOf(String(r.Id)) >= 0; }).map(function (r) { return r._row; })); }); rows = rows.filter(function (r) { return ids.indexOf(String(r.Id)) < 0; }); }
  rows = rows.filter(function (r) { return (!ad || (r.Addr || pr) === ad) && (box === 'trash' ? +r.Trashed > 0 : (!+r.Trashed && (box === 'star' ? String(r.Star) === '1' : r.Box === box))); });
  const c = mlCounts_(uid, pr);
  return { items: rows.map(function (r) { return mlItem_(r, false, pr); }).sort(function (x, y) { return y.at - x.at; }).slice(0, 200), unread: c.unread, by: c.by, counts: c.counts };
}
function mlGet_(p, a) {
  mlGate_(a); const uid = a.u.Uid, bx = mlBoxes_(uid), pr = bx[0] ? bx[0].h : '', r = mlTable_().filter(function (x) { return x.Uid === uid && String(x.Id) === String(p.id); })[0];
  if (!r) throw fail_('BAD', 'Message not found.');
  let err = '';
  if (mlStuck_(r) && r.Rid) {   // body was never loaded: try again now
    const f = mlFetchBody_(String(r.Rid).split('.')[0]);
    if (f.ok) lock_(function () { r.Body = 'm:' + f.text.slice(0, 20000); if (!jp_(r.Att).length && f.att.length) r.Att = JSON.stringify(f.att); r.Load = '1'; put_('Mail', r._row, r); });
    else err = f.err;
  }
  if (r.Box === 'in' && String(r.Read) !== '1') lock_(function () { r.Read = '1'; put_('Mail', r._row, r); });
  const it = mlItem_(r, true, pr); if (err) it.error = err; return { item: it };
}
function mlDraft_(p, a) {
  mlGate_(a); const uid = a.u.Uid; rate_('mld:' + uid, 120, 3600);
  const bx = mlBoxes_(uid), from = (bx.filter(function (x) { return x.h === String(p.from || ''); })[0] || bx[0] || { h: '' }).h;
  return lock_(function () {
    const all = mlTable_(), cur = p.id ? all.filter(function (r) { return r.Uid === uid && String(r.Id) === String(p.id) && r.Box === 'draft'; })[0] : null;
    if (!cur && all.filter(function (r) { return r.Uid === uid; }).length >= ML_.MAX) throw fail_('BAD', 'Mailbox is full. Delete some messages first.');
    const o = { Id: cur ? cur.Id : mlId_(), Uid: uid, Box: 'draft', Peer: 'm:' + str_(p.to, 300), Subject: 'm:' + str_(p.subject, 150), Body: 'm:' + String(p.body || '').slice(0, 20000), At: Date.now(), Read: '1', Star: cur ? cur.Star : '0', Rid: '', Trashed: '', Addr: from, Att: '', Load: '1' };
    if (cur) put_('Mail', cur._row, o); else add_('Mail', o);
    return { id: String(o.Id) };
  });
}
function mlHtml_(name, addr, body) {
  const e = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  const ini = String(name || addr || 'A')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(function (w) { return w.charAt(0); })
    .join('')
    .toUpperCase() || 'A';

  const safeBody = e(body)
    .replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:#f4f6fb;text-decoration:underline;text-underline-offset:3px;">$1</a>')
    .replace(/\r?\n/g, '<br>');

  return ''
    + '<div style="margin:0;padding:36px 14px;background-color:#0c0d10;background-image:radial-gradient(60% 40% at 50% 0%,rgba(255,255,255,0.06),transparent 70%);font-family:Inter,-apple-system,BlinkMacSystemFont,\'Segoe UI\',Helvetica,Arial,sans-serif;color:#eceef2;-webkit-font-smoothing:antialiased;">'
      + '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;margin:0 auto;border-collapse:collapse;">'
        // Top Brand Pill
        + '<tr><td style="padding:0 0 18px 0;">'
          + '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#14161b;border:1px solid rgba(255,255,255,0.09);border-radius:999px;">'
            + '<tr>'
              + '<td style="padding:10px 18px;">'
                + '<span style="font-size:15px;font-weight:700;letter-spacing:0.06em;color:#f4f6fb;vertical-align:middle;">ASAX</span>'
                + '<span style="display:inline-block;margin-left:8px;padding:4px 10px;border-radius:7px;background:#22242c;border:1px solid rgba(255,255,255,0.12);font-family:\'JetBrains Mono\',ui-monospace,Menlo,monospace;font-size:10px;font-weight:600;letter-spacing:0.16em;color:#c9cdd8;vertical-align:middle;">MAIL</span>'
              + '</td>'
            + '</tr>'
          + '</table>'
        + '</td></tr>'
        // Main Card
        + '<tr><td style="background-color:#14161b;background-image:linear-gradient(180deg,#171920 0%,#121318 100%);border:1px solid rgba(255,255,255,0.09);border-radius:22px;padding:28px 26px;box-shadow:0 24px 60px -24px rgba(0,0,0,0.85);">'
          // Sender Row
          + '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-bottom:1px solid rgba(255,255,255,0.09);padding-bottom:16px;margin-bottom:20px;">'
            + '<tr>'
              + '<td width="46" valign="middle" style="padding-bottom:16px;">'
                + '<div style="width:38px;height:38px;line-height:38px;text-align:center;border-radius:50%;background:linear-gradient(145deg,#2b2e37,#15171c);border:1px solid rgba(255,255,255,0.16);color:#eceef2;font-size:13px;font-weight:600;">' + e(ini) + '</div>'
              + '</td>'
              + '<td valign="middle" style="padding-bottom:16px;">'
                + '<div style="font-size:14.5px;font-weight:600;color:#eceef2;line-height:1.3;">' + e(name) + '</div>'
                + '<div style="font-family:\'JetBrains Mono\',ui-monospace,Menlo,monospace;font-size:11.5px;color:#a3a8b5;margin-top:2px;word-break:break-all;"><a href="mailto:' + e(addr) + '" style="color:#a3a8b5 !important;text-decoration:none !important;pointer-events:none;cursor:default;">' + e(addr) + '</a></div>'
              + '</td>'
            + '</tr>'
          + '</table>'
          // Message Body
          + '<div style="font-size:15px;line-height:1.7;color:#eceef2;word-break:break-word;">' + safeBody + '</div>'
        + '</td></tr>'
        // Footer
        + '<tr><td align="center" style="padding:20px 12px 0 12px;">'
          + '<div style="font-family:Inter,-apple-system,BlinkMacSystemFont,\'Segoe UI\',Helvetica,Arial,sans-serif;font-size:12.5px;color:#6c7280;letter-spacing:0.01em;">'
            + 'powered by <strong style="font-weight:600;color:#a3a8b5;letter-spacing:0.03em;">ASAX CLOUD</strong>'
          + '</div>'
        + '</td></tr>'
      + '</table>'
    + '</div>';
}
function mlFiles_(arr) {
  arr = Array.isArray(arr) ? arr.slice(0, 3) : []; let tot = 0;
  return arr.map(function (f) {
    const name = String(f && f.name || 'file').replace(/[\\\/:*?"<>|\r\n]+/g, '_').slice(0, 100) || 'file';
    if (/\.(exe|bat|cmd|scr|js|vbs|msi|jar|com|ps1|dll)$/i.test(name)) throw fail_('BAD', '"' + name + '" is a blocked file type.');
    let bytes; try { bytes = Utilities.base64Decode(String(f && f.data || '')); } catch (e) { throw fail_('BAD', 'Could not read "' + name + '".'); }
    if (!bytes.length) throw fail_('BAD', '"' + name + '" is empty.');
    tot += bytes.length; if (bytes.length > 5 * 1048576 || tot > 7 * 1048576) throw fail_('BAD', 'Attachments are limited to 5 MB per file and 7 MB total.');
    return { name: name, type: str_(f.type, 80) || 'application/octet-stream', bytes: bytes };
  });
}
function mlDeliver_(from, name, to, subject, text, html, files) {   // Resend first, Google as fallback
  const key = PropertiesService.getScriptProperties().getProperty('RESEND_KEY'); let why = '';
  if (key) {
    try {
      const r = UrlFetchApp.fetch('https://api.resend.com/emails', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key },
        payload: JSON.stringify({ from: name + ' <' + from + '>', to: to, reply_to: from, subject: subject, text: text, html: html, attachments: files.length ? files.map(function (f) { return { filename: f.name, content: Utilities.base64Encode(f.bytes) }; }) : undefined }) });
      if (r.getResponseCode() < 300) return 'resend'; why = 'Resend ' + r.getResponseCode();
    } catch (e) { why = String(e.message || e); }
  }
  if (MailApp.getRemainingDailyQuota() < to.length) throw fail_('MAIL', 'Could not send right now (' + (why || 'daily limit reached') + '). Try again later.');
  MailApp.sendEmail({ to: to.join(','), name: name + ' via ASAX MAIL', replyTo: from, subject: subject, body: text, htmlBody: html, attachments: files.map(function (f) { return Utilities.newBlob(f.bytes, f.type, f.name); }) });
  return 'google';
}
function mlSend_(p, a) {
  mlGate_(a);
  const uid = a.u.Uid;
  rate_('mls:' + uid, 30, 3600);
  rate_('mls24:' + uid, 120, 86400);
  if (sentLevel_(uid) >= 2) throw fail_('SENTINEL', 'Sentinel paused sending on your account for now.');

  const bx = mlBoxes_(uid);
  if (!bx.length) throw fail_('BAD', 'Choose your ASAX address first.');
  const from = bx.filter(function (x) { return x.h === String(p.from || ''); })[0] || bx[0];

  const to = [];
  String(p.to || '').split(/[\s,;]+/).forEach(function (x) {
    x = x.trim().toLowerCase();
    if (!x) return;
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(x)) {
      throw fail_('BAD', '"' + str_(x, 40) + '" is not a valid email address.');
    }
    if (to.indexOf(x) < 0) to.push(x);
  });
  if (!to.length) throw fail_('BAD', 'Add at least one recipient.');
  if (to.length > 10) throw fail_('BAD', 'You can send to up to 10 people at once.');

  const subject = str_(p.subject, 150).replace(/[\r\n]+/g, ' ') || '(no subject)';
  const body = String(p.body || '').slice(0, 20000);
  const files = mlFiles_(p.files);
  if (!body.trim() && !files.length) throw fail_('BAD', 'Write a message first.');

  const dom = mlDomain_();
  const addr = from.h + '@' + dom;
  const name = mlFromName_(a, from, bx[0].h);
  const inside = [];
  const outside = [];

  to.forEach(function (t) {
    const m = /^(.+)@(.+)$/.exec(t);
    const o = m && m[2] === dom ? mlOwner_(m[1]) : '';
    if (o) {
      const tb = mlBoxes_(o).filter(function (x) { return x.h === m[1]; })[0];
      if (tb && !mlPolicy_(tb).open) throw fail_('BAD', t + " isn't accepting mail right now.");
      inside.push({ uid: o, box: m[1] });
    } else {
      outside.push(t);
    }
  });

  const nr = !mlPolicy_(from).open;
  const sendBody = nr ? body + "\n\n— This address doesn't accept replies." : body;

  if (outside.length) {
    mlDeliver_(addr, name, outside, subject, sendBody, mlHtml_(name, addr, sendBody), files);
  }

  let att = [];
  if (files.length) {
    const fo = mlFolder_();
    att = files.map(function (f) {
      const fl = fo.createFile(Utilities.newBlob(f.bytes, f.type, f.name));
      return { id: 'd:' + fl.getId(), name: f.name, type: f.type, size: f.bytes.length };
    });
  }

  lock_(function () {
    mlAdd_(uid, 'out', to.join(', '), subject, sendBody, true, '', from.h, att);
    inside.forEach(function (x) {
      mlAdd_(x.uid, 'in', name + ' <' + addr + '>', subject, sendBody, false, '', x.box, att);
    });
    if (p.id) {
      del_('Mail', table_('Mail').filter(function (r) {
        return r.Uid === uid && String(r.Id) === String(p.id) && r.Box === 'draft';
      }).map(function (r) { return r._row; }));
    }
    log_(uid, 'mail_sent', 'Mail from ' + addr + ' to ' + to.join(', ') + ': ' + subject, a.s.Device);
  });

  return { sent: to.length };
}
function mlAct_(p, a) {
  mlGate_(a); const uid = a.u.Uid, ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 100).map(String), op = String(p.op || '');
  if (['star', 'unstar', 'trash', 'restore', 'read', 'unread', 'delete'].indexOf(op) < 0) throw fail_('BAD', 'Unknown action.');
  return lock_(function () {
    const rows = mlTable_().filter(function (r) { return r.Uid === uid && ids.indexOf(String(r.Id)) >= 0; });
    if (op === 'delete') { const del = rows.filter(function (r) { return +r.Trashed || r.Box === 'draft'; }); if (del.length) del_('Mail', del.map(function (r) { return r._row; })); return { n: del.length }; }
    rows.forEach(function (r) {
      if (op === 'star') r.Star = '1'; else if (op === 'unstar') r.Star = '0'; else if (op === 'trash') r.Trashed = Date.now(); else if (op === 'restore') r.Trashed = '';
      else if (op === 'read') r.Read = '1'; else r.Read = '0';
      put_('Mail', r._row, r);
    });
    return { n: rows.length };
  });
}
/* open / download one attachment (returns base64; only the owner of the message can ask) */
function mlAtt_(p, a) {
  mlGate_(a); const uid = a.u.Uid; rate_('mla:' + uid, 80, 600);
  const r = mlTable_().filter(function (x) { return x.Uid === uid && String(x.Id) === String(p.id); })[0]; if (!r) throw fail_('BAD', 'Message not found.');
  const at = jp_(r.Att).filter(function (x) { return x.id === String(p.att); })[0]; if (!at) throw fail_('BAD', 'Attachment not found.');
  let blob;
  if (at.id.indexOf('d:') === 0) { try { blob = DriveApp.getFileById(at.id.slice(2)).getBlob(); } catch (e) { throw fail_('BAD', 'This file is no longer available.'); } }
  else {
    const key = PropertiesService.getScriptProperties().getProperty('RESEND_KEY'), rid = String(r.Rid).split('.')[0]; if (!key || !rid) throw fail_('BAD', 'This file can\'t be loaded.');
    const m = UrlFetchApp.fetch('https://api.resend.com/emails/receiving/' + encodeURIComponent(rid) + '/attachments/' + encodeURIComponent(at.id), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key } });
    if (m.getResponseCode() >= 300) throw fail_('BAD', 'Could not fetch the file (HTTP ' + m.getResponseCode() + ').');
    let url = ''; try { url = JSON.parse(m.getContentText()).download_url || ''; } catch (e) {}
    if (!url) throw fail_('BAD', 'The file link was not provided.');
    const f = UrlFetchApp.fetch(url, { muteHttpExceptions: true }); if (f.getResponseCode() >= 300) throw fail_('BAD', 'Could not download the file.');
    blob = f.getBlob();
  }
  const bytes = blob.getBytes(); if (bytes.length > 8 * 1048576) throw fail_('BAD', 'This file is too large to open here (8 MB max).');
  return { name: at.name, type: at.type || blob.getContentType() || 'application/octet-stream', data: Utilities.base64Encode(bytes) };
}

/* ── inbound: Resend webhook (email.received) ── */
function mailHook_(e) {
  const P = PropertiesService.getScriptProperties();
  if (!safeEq_(P.getProperty('MAIL_HOOK') || 'x', String(e.parameter.k || ''))) return json_({ ok: false });
  MEMO = {};
  try {
    const b = JSON.parse((e.postData && e.postData.contents) || '{}'); if (b.type !== 'email.received') return json_({ ok: true });
    const d = b.data || {}, rid = str_(d.email_id, 80), from = str_(d.from, 200), subject = str_(d.subject, 150) || '(no subject)', dom = mlDomain_();
    const f = rid ? mlFetchBody_(rid) : { ok: false, err: 'no id' };
    const text = f.ok ? f.text : '', att = f.ok && f.att.length ? f.att : mlAttMeta_(d.attachments), done = {};
    [].concat(d.to || [], d.cc || []).forEach(function (s) {
      const m = /([^<>\s,"]+)@([^<>\s,"]+)/.exec(String(s || '')); if (!m || m[2].replace(/>$/, '').toLowerCase() !== dom) return;
      const h = m[1].toLowerCase(), uid = mlOwner_(h), u = uid && userBy_('Uid', uid); if (!u || u.Status !== 'active' || done[uid]) return;
const bb = mlBoxes_(uid).filter(function (x) { return x.h === h; })[0]; if (bb && !mlPolicy_(bb).open) return;   // address is closed to replies
done[uid] = 1;
      lock_(function () {
        const key = rid + '.' + uid; if (rid && table_('Mail').some(function (r) { return r.Rid === key; })) return;
        if (table_('Mail').filter(function (r) { return r.Uid === uid; }).length >= ML_.MAX) return;
        mlAdd_(uid, 'in', from, subject, text.slice(0, 20000), false, key, h, att, f.ok);
      });
    });
    return json_({ ok: true });
  } catch (err) { return json_({ ok: false }); }
}
Object.assign(PRIVATE, { mailState: mlState_, mailClaim: mlClaim_, mailBox: mlBox_, mailList: mlList_, mailGet: mlGet_, mailDraft: mlDraft_, mailSend: mlSend_, mailAct: mlAct_, mailAtt: mlAtt_ });


function mailDiag() {
  const P = PropertiesService.getScriptProperties(), key = P.getProperty('RESEND_KEY');
  Logger.log('RESEND_KEY set: ' + !!key + ' | MAIL_HOOK set: ' + !!P.getProperty('MAIL_HOOK') + ' | domain: ' + mlDomain_());
  if (key) {
    const r = UrlFetchApp.fetch('https://api.resend.com/emails/receiving', { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key } });
    Logger.log('Resend received-list -> HTTP ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 300));
  }
  const rows = table_('Mail');
  Logger.log('Mail rows in sheet: ' + rows.length);
  rows.slice(-5).forEach(function (r) { Logger.log('row ' + r._row + ' box=' + r.Box + ' addr=' + r.Addr + ' load=' + r.Load + ' rid=' + r.Rid + ' body=' + mlUn_(r.Body).slice(0, 60)); });
  let fixed = 0;
  rows.forEach(function (r) {
    if (r.Box !== 'in' || !r.Rid || !mlStuck_(r)) return;
    const f = mlFetchBody_(String(r.Rid).split('.')[0]);
    Logger.log('retry ' + r.Rid + ' -> ' + (f.ok ? 'OK' : f.err));
    if (f.ok) { r.Body = 'm:' + f.text.slice(0, 20000); if (!jp_(r.Att).length && f.att.length) r.Att = JSON.stringify(f.att); r.Load = '1'; put_('Mail', r._row, r); fixed++; }
  });
  Logger.log('Fixed: ' + fixed);
  try {
    const el = table_('EmailLog'), fail = el.filter(function (r) { return r.Result === 'fail'; }), ok = el.filter(function (r) { return r.Result === 'ok'; });
    const byTo = {}; el.forEach(function (r) { byTo[r.To] = (byTo[r.To] || 0) + 1; });
    const top = Object.keys(byTo).sort(function (a, b) { return byTo[b] - byTo[a]; }).slice(0, 5);
    Logger.log('EmailLog: ' + el.length + ' total · ' + ok.length + ' ok · ' + fail.length + ' fail');
    fail.slice(-10).forEach(function (r) { Logger.log('FAIL ' + r.To + ' · ' + r.Subject + ' · ' + (r.Error || '').slice(0, 120)); });
    Logger.log('Top recipients: ' + top.map(function (t) { return t + '(' + byTo[t] + ')'; }).join(', '));
  } catch (e) { Logger.log('EmailLog diag: ' + e.message); }
}

/* ═════════ ASAX ECHO · backend — APPEND this whole block to the END of Code.gs ═════════
   Then: run setup() once (creates the Echo sheets) → Deploy > Manage deployments > Edit > New version.
   (First deploy asks to re-authorise because of Drive access for voice notes — same as profile photos.) */
Object.assign(SHEETS, {
  EchoProfiles: ['Uid', 'Username', 'Dial', 'CreatedAt'],
  EchoMsgs:     ['Id', 'From', 'To', 'Type', 'Text', 'Media', 'Secs', 'Ts', 'Read', 'Upd', 'Edited', 'Del'],
  EchoGroups:   ['Id', 'Name', 'Owner', 'Join', 'Code', 'CreatedAt'],
  EchoMembers:  ['Gid', 'Uid', 'Role', 'At', 'LastRead'],
  EchoCalls:    ['Id', 'Caller', 'Callee', 'Kind', 'Offer', 'Answer', 'Status', 'Ts', 'Secs', 'Upd'],
  EchoDials:    ['Uid', 'Q', 'Kind', 'Ts']
});
const EC_ = { RESERVED: ['admin', 'asax', 'support', 'system', 'root', 'echo', 'finance', 'help', 'security'], RING_MS: 50000 };

function ecEnc_(s) { return 'e:' + s; }                                   // "e:" prefix stops Sheets turning text into formulas/numbers
function ecDec_(s) { return String(s == null ? '' : s).replace(/^e:/, ''); }
function ecProf_(uid) { return table_('EchoProfiles').filter(function (r) { return r.Uid === uid; })[0]; }
function ecPeer_(uid) {
  if (ecIsG_(uid)) return ecGroupPeer_(uid);
  const u = userBy_('Uid', uid); if (!u || u.Status !== 'active') return { uid: uid, name: 'Member', username: '' };
  const pr = ecProf_(uid); let ph = ''; try { ph = photoRef_(uid).v; } catch (e) {}
  return { uid: uid, name: (u.FirstName + ' ' + u.LastName).trim(), username: pr ? ecDec_(pr.Username) : '', dial: pr ? ecDec_(pr.Dial) : '', ph: ph, online: ecOn_(uid) };
}
function ecOn_(uid) { return !!CacheService.getScriptCache().get('echon:' + uid); }   // online = polled in the last ~40 s
function ecBump_(uid) { CacheService.getScriptCache().put('echn:' + uid, String(Date.now()), 21600); }   // "something changed for this user" flag → cheap polling
function ecName_(uid) { const u = userBy_('Uid', uid); return u ? (u.FirstName + ' ' + u.LastName).trim() : 'Member'; }
function ecMsgView_(m) {
  const del = String(m.Del) === '1', gr = ecIsG_(m.To);
  return { id: m.Id, from: m.From, to: m.To, type: m.Type, text: del ? '' : ecDec_(m.Text), media: del ? '' : (m.Media || ''), secs: +m.Secs || 0, ts: +m.Ts, read: String(m.Read) === '1', edited: String(m.Edited) === '1', del: del, fromName: gr && m.From ? ecName_(m.From) : undefined };
}
/* ── groups ── */
function ecIsG_(s) { return /^G/.test(String(s || '')); }
function ecGroup_(gid) { return table_('EchoGroups').filter(function (r) { return r.Id === gid; })[0]; }
function ecMem_(gid, uid) { return table_('EchoMembers').filter(function (r) { return r.Gid === gid && r.Uid === uid; })[0]; }
function ecMemOk_(gid, uid) { const r = ecMem_(gid, uid); return !!r && r.Role !== 'pending'; }
function ecIsAdmin_(gid, uid) { const r = ecMem_(gid, uid); return !!r && (r.Role === 'owner' || r.Role === 'admin'); }
function ecMyGroups_(uid) { const o = {}; table_('EchoMembers').forEach(function (r) { if (r.Uid === uid && r.Role !== 'pending') o[r.Gid] = r; }); return o; }
function ecMembersOf_(gid) { return table_('EchoMembers').filter(function (r) { return r.Gid === gid && r.Role !== 'pending'; }); }
function ecGroupPeer_(gid, viewer) {
  const g = ecGroup_(gid); if (!g) return { uid: gid, name: 'Group', group: true, members: 0 };
  const o = { uid: gid, name: ecDec_(g.Name), group: true, members: ecMembersOf_(gid).length, join: g.Join };
  if (viewer && ecIsAdmin_(gid, viewer)) o.requests = table_('EchoMembers').filter(function (r) { return r.Gid === gid && r.Role === 'pending'; }).length;
  return o;
}
function ecSys_(gid, text) { const now = Date.now(); add_('EchoMsgs', { Id: 'M' + now.toString(36) + Utilities.getUuid().slice(0, 4), From: '', To: gid, Type: 'sys', Text: ecEnc_(text), Media: '', Secs: 0, Ts: now, Read: 1, Upd: now, Edited: 0, Del: 0 }); }
function ecBumpGroup_(gid) { ecMembersOf_(gid).forEach(function (r) { ecBump_(r.Uid); }); }
function ecBumpMsg_(m) { if (ecIsG_(m.To)) ecBumpGroup_(m.To); else { ecBump_(m.From); ecBump_(m.To); } }
function ecCallView_(c, uid) {
  const out = c.Caller === uid, s = String(c.Status);
  return { id: c.Id, peer: ecPeer_(out ? c.Callee : c.Caller), kind: c.Kind, dir: out ? 'out' : 'in', status: s, secs: +c.Secs || 0, ts: +c.Ts };
}
function ecDial_() { for (let i = 0; i < 30; i++) { const d = '7' + ('' + Math.floor(Math.random() * 9000000) + 1000000).slice(0, 7); if (!table_('EchoProfiles').some(function (r) { return ecDec_(r.Dial) === d; })) return d; } throw fail_('BAD', 'Try again.'); }

function echoMe_(p, a) { const r = ecProf_(a.u.Uid); return r ? { username: ecDec_(r.Username), dial: ecDec_(r.Dial) } : {}; }
function echoClaim_(p, a) {
  rate_('ecc:' + a.u.Uid, 10, 900);
  const un = String(p.username || '').trim().toLowerCase();
  if (!/^[a-z0-9_.]{3,20}$/.test(un)) throw fail_('BAD', 'Use 3–20 letters, numbers, _ or .');
  if (EC_.RESERVED.indexOf(un) >= 0) throw fail_('BAD', 'That username is reserved.');
  return lock_(function () {
    if (ecProf_(a.u.Uid)) throw fail_('BAD', 'You already have a username.');
    if (table_('EchoProfiles').some(function (r) { return ecDec_(r.Username) === un; })) throw fail_('BAD', 'That username is taken.');
    const dial = ecDial_(); add_('EchoProfiles', { Uid: a.u.Uid, Username: ecEnc_(un), Dial: ecEnc_(dial), CreatedAt: Date.now() });
    log_(a.u.Uid, 'echo_username', 'Echo username @' + un + ' claimed', a.s.Device); return { username: un, dial: dial };
  });
}
function ecFind_(q) {            // username / @username / email / dial number → uid
  q = String(q || '').trim().toLowerCase().replace(/^@/, ''); if (!q) return '';
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q)) { const u = userBy_('Email', q); return u && u.Status === 'active' ? u.Uid : ''; }
  const digits = q.replace(/[\s+\-()]/g, '');
  const hit = table_('EchoProfiles').filter(function (r) { return ecDec_(r.Username) === q || (/^\d{6,}$/.test(digits) && ecDec_(r.Dial) === digits); })[0];
  return hit ? hit.Uid : '';
}
function echoSearch_(p, a) {
  rate_('ecs:' + a.u.Uid, 120, 600);
  const q = String(p.q || '').trim().toLowerCase().replace(/^@/, ''); if (q.length < 2) return { people: [] };
  const seen = {}, out = [], add = function (uid) { if (uid && uid !== a.u.Uid && !seen[uid]) { seen[uid] = 1; out.push(ecPeer_(uid)); } };
  add(ecFind_(q));                                                          // exact email / username / dial
  table_('EchoProfiles').forEach(function (r) {                             // partial username or name — only people who joined Echo
    if (out.length >= 12) return; const u = userBy_('Uid', r.Uid); if (!u || u.Status !== 'active') return;
    if (ecDec_(r.Username).indexOf(q) === 0 || (u.FirstName + ' ' + u.LastName).toLowerCase().indexOf(q) >= 0) add(r.Uid);
  });
  return { people: out };
}
function echoInbox_(p, a) {
  const now = Date.now(), uid = a.u.Uid, by = {}, mine = ecMyGroups_(uid);
  table_('EchoMsgs').forEach(function (m) {
    const gr = ecIsG_(m.To); if (gr ? !mine[m.To] : (m.From !== uid && m.To !== uid)) return;
    const key = gr ? m.To : (m.From === uid ? m.To : m.From), c = by[key] || (by[key] = { last: null, unread: 0 });
    if (!c.last || +m.Ts >= +c.last.Ts) c.last = m;
    if (gr) { if (m.From !== uid && m.Type !== 'sys' && String(m.Del) !== '1' && +m.Ts > (+mine[m.To].LastRead || 0)) c.unread++; } else if (m.To === uid && String(m.Read) !== '1') c.unread++;
  });
  Object.keys(mine).forEach(function (k) { if (!by[k]) by[k] = { last: null, unread: 0 }; });
  const convos = Object.keys(by).map(function (k) { return { peer: ecIsG_(k) ? ecGroupPeer_(k, uid) : ecPeer_(k), last: by[k].last ? ecMsgView_(by[k].last) : null, unread: by[k].unread }; }).sort(function (x, y) { return (y.last ? y.last.ts : 0) - (x.last ? x.last.ts : 0); }).slice(0, 80);
  const calls = table_('EchoCalls').filter(function (c) { return (c.Caller === uid || c.Callee === uid) && ['done', 'missed', 'declined'].indexOf(String(c.Status)) >= 0; }).sort(function (x, y) { return y.Ts - x.Ts; }).slice(0, 40).map(function (c) { return ecCallView_(c, uid); });
  const dials = table_('EchoDials').filter(function (d) { return d.Uid === uid; }).sort(function (x, y) { return y.Ts - x.Ts; }).slice(0, 15).map(function (d) { return { q: ecDec_(d.Q), kind: d.Kind, ts: +d.Ts }; });
  return { convos: convos, calls: calls, dials: dials, now: now };
}
function echoHistory_(p, a) {
  const uid = a.u.Uid, peer = str_(p.peer, 20), before = +p.before || 0, gr = ecIsG_(peer);
  if (gr && !ecMemOk_(peer, uid)) throw fail_('BAD', 'You\'re not in this group.');
  const rows = table_('EchoMsgs').filter(function (m) { return (gr ? m.To === peer : ((m.From === uid && m.To === peer) || (m.From === peer && m.To === uid))) && (!before || +m.Ts < before); }).sort(function (x, y) { return x.Ts - y.Ts; });
  return { msgs: rows.slice(-100).map(ecMsgView_) };
}
function ecFolder_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('ECHO_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('ASAX ECHO · Voice notes'); f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); P.setProperty('ECHO_FOLDER', f.getId()); return f;
}
function echoSend_(p, a) {
  const uid = a.u.Uid, to = str_(p.to, 20), gr = ecIsG_(to); rate_('ecm:' + uid, 120, 60);
  if (gr) { if (!ecMemOk_(to, uid)) throw fail_('BAD', 'You\'re not in this group.'); }
  else { const t = userBy_('Uid', to); if (!t || t.Status !== 'active' || to === uid) throw fail_('BAD', 'That person isn\'t available.'); }
  const type = p.type === 'voice' ? 'voice' : 'text', now = Date.now(), id = 'M' + now.toString(36) + Utilities.getUuid().slice(0, 4); let text = '', media = '', secs = 0;
  if (type === 'text') { text = String(p.text || '').trim().slice(0, 1000); if (!text) throw fail_('BAD', 'Write a message first.'); }
  else {
    const data = String(p.data || ''), mime = String(p.mime || '').split(';')[0]; secs = Math.max(1, Math.min(90, Math.round(+p.secs || 1)));
    if (!/^audio\/(webm|mp4|ogg|mpeg|aac|x-m4a)$/.test(mime) || data.length < 100 || data.length > 1500000) throw fail_('BAD', 'That voice note can\'t be sent.');
    const f = ecFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(data), mime, id + '.' + (mime.split('/')[1] || 'bin'))); media = f.getId();
  }
  const o = { Id: id, From: uid, To: to, Type: type, Text: ecEnc_(text), Media: media, Secs: secs, Ts: now, Read: 0, Upd: now, Edited: 0, Del: 0 };
  lock_(function () { add_('EchoMsgs', o); }); ecBumpMsg_(o);
  return { msg: ecMsgView_(o) };
}
function echoEdit_(p, a) {
  rate_('ece:' + a.u.Uid, 60, 600); const text = String(p.text || '').trim().slice(0, 1000); if (!text) throw fail_('BAD', 'Message can\'t be empty.');
  return lock_(function () {
    const m = table_('EchoMsgs').filter(function (r) { return r.Id === str_(p.id, 40) && r.From === a.u.Uid; })[0];
    if (!m || m.Type !== 'text' || String(m.Del) === '1') throw fail_('BAD', 'You can\'t edit that message.');
    m.Text = ecEnc_(text); m.Edited = 1; m.Upd = Date.now(); put_('EchoMsgs', m._row, m); ecBumpMsg_(m); return { msg: ecMsgView_(m) };
  });
}
function echoDel_(p, a) {
  rate_('ecx:' + a.u.Uid, 60, 600);
  return lock_(function () {
    const m = table_('EchoMsgs').filter(function (r) { return r.Id === str_(p.id, 40) && r.From === a.u.Uid; })[0]; if (!m) throw fail_('BAD', 'You can\'t delete that message.');
    if (m.Media) { try { DriveApp.getFileById(m.Media).setTrashed(true); } catch (e) {} }
    m.Del = 1; m.Text = ecEnc_(''); m.Media = ''; m.Upd = Date.now(); put_('EchoMsgs', m._row, m); ecBumpMsg_(m); return { msg: ecMsgView_(m) };
  });
}
function echoMedia_(p, a) {
  rate_('ecd:' + a.u.Uid, 200, 600); const id = str_(p.id, 80);
  const m = table_('EchoMsgs').filter(function (r) { return r.Media === id; })[0]; if (!m || (m.From !== a.u.Uid && m.To !== a.u.Uid)) throw fail_('BAD', 'Not found.');
  const b = DriveApp.getFileById(id).getBlob(); return { b64: Utilities.base64Encode(b.getBytes()), mime: b.getContentType() };
}
function echoRead_(p, a) {
  const uid = a.u.Uid, peer = str_(p.peer, 20);
  if (ecIsG_(peer)) { const r = ecMem_(peer, uid); if (r && r.Role !== 'pending') lock_(function () { const x = ecMem_(peer, uid); x.LastRead = Date.now(); put_('EchoMembers', x._row, x); }); return { read: 0 }; }
  const rows = table_('EchoMsgs').filter(function (m) { return m.From === peer && m.To === uid && String(m.Read) !== '1'; });
  if (rows.length) { lock_(function () { const now = Date.now(); table_('EchoMsgs').filter(function (m) { return m.From === peer && m.To === uid && String(m.Read) !== '1'; }).forEach(function (m) { m.Read = 1; m.Upd = now; put_('EchoMsgs', m._row, m); }); }); ecBump_(peer); }
  return { read: rows.length };
}
function echoTyping_(p, a) { rate_('ect:' + a.u.Uid, 60, 60); CacheService.getScriptCache().put('ectyp:' + a.u.Uid + ':' + str_(p.to, 20), '1', 5); return {}; }
function echoPoll_(p, a) {
  const now = Date.now(), uid = a.u.Uid, since = +p.since || 0, peer = str_(p.peer, 20), cache = CacheService.getScriptCache();
  cache.put('echon:' + uid, '1', 40);
  const out = { msgs: [], call: null, now: now, typing: !!(peer && cache.get('ectyp:' + peer + ':' + uid)), peerOnline: peer ? ecOn_(peer) : undefined };
  const flag = +cache.get('echn:' + uid) || 0;
  if (flag && flag <= since) return out;                                   // nothing changed since last poll — no sheet reads at all
  const mine = ecMyGroups_(uid);
  out.msgs = table_('EchoMsgs').filter(function (m) { return (m.From === uid || m.To === uid || (ecIsG_(m.To) && mine[m.To])) && +m.Upd > since; }).sort(function (x, y) { return x.Upd - y.Upd; }).slice(-60)
    .map(function (m) { const v = ecMsgView_(m); v.peer = ecIsG_(m.To) ? ecGroupPeer_(m.To, uid) : ecPeer_(m.From === uid ? m.To : m.From); return v; });
  const calls = table_('EchoCalls').filter(function (c) { return (c.Caller === uid || c.Callee === uid) && (+c.Upd > now - 20000 || ['ringing', 'active'].indexOf(String(c.Status)) >= 0); }).sort(function (x, y) { return y.Upd - x.Upd; });
  const c = calls[0];
  if (c) {
    let s = String(c.Status);
    if (s === 'ringing' && now - +c.Ts > EC_.RING_MS) { lock_(function () { c.Status = s = 'missed'; c.Upd = now; put_('EchoCalls', c._row, c); }); ecBump_(c.Caller); ecBump_(c.Callee); }
    const caller = c.Caller === uid;
    if (!caller && s === 'ringing') cache.put('ecring:' + c.Id, '1', 120);   // callee's device got the call → caller sees "Ringing…"
    out.call = { id: c.Id, peer: ecPeer_(caller ? c.Callee : c.Caller), kind: c.Kind, role: caller ? 'caller' : 'callee', status: s === 'ringing' ? 'ringing' : s === 'active' ? 'active' : s === 'declined' ? 'declined' : 'ended',
      offer: caller ? undefined : c.Offer, ringing: caller && s === 'ringing' && !!cache.get('ecring:' + c.Id), answer: caller && s === 'active' ? c.Answer : undefined };
  }
  return out;
}
function echoCallStart_(p, a) {
  const uid = a.u.Uid, to = str_(p.to, 20); rate_('ecb:' + uid, 20, 600);
  const t = userBy_('Uid', to); if (!t || t.Status !== 'active' || to === uid) throw fail_('BAD', 'That person isn\'t available.');
  const kind = p.kind === 'video' ? 'video' : 'voice', offer = String(p.offer || ''); if (offer.length < 50 || offer.length > 45000) throw fail_('BAD', 'Bad call offer.');
  const now = Date.now(), id = 'C' + now.toString(36) + Utilities.getUuid().slice(0, 4);
  lock_(function () {
    if (table_('EchoCalls').some(function (c) { return (c.Callee === to || c.Caller === to) && ['ringing', 'active'].indexOf(String(c.Status)) >= 0 && now - +c.Upd < 120000; })) throw fail_('BUSY', 'They\'re on another call.');
    add_('EchoCalls', { Id: id, Caller: uid, Callee: to, Kind: kind, Offer: offer, Answer: '', Status: 'ringing', Ts: now, Secs: 0, Upd: now });
  });
  ecBump_(to); ecBump_(uid); return { id: id };
}
function echoCallAnswer_(p, a) {
  const answer = String(p.answer || ''); if (answer.length < 50 || answer.length > 45000) throw fail_('BAD', 'Bad answer.');
  return lock_(function () {
    const c = table_('EchoCalls').filter(function (r) { return r.Id === str_(p.id, 40) && r.Callee === a.u.Uid; })[0];
    if (!c || String(c.Status) !== 'ringing') throw fail_('BAD', 'This call is no longer ringing.');
    c.Answer = answer; c.Status = 'active'; c.Upd = Date.now(); put_('EchoCalls', c._row, c); ecBump_(c.Caller); ecBump_(c.Callee); return {};
  });
}
function echoCallEnd_(p, a) {
  return lock_(function () {
    const uid = a.u.Uid, c = table_('EchoCalls').filter(function (r) { return r.Id === str_(p.id, 40) && (r.Caller === uid || r.Callee === uid); })[0];
    if (!c) return {}; const s = String(c.Status); if (['done', 'missed', 'declined'].indexOf(s) >= 0) return {};
    c.Status = s === 'ringing' ? (c.Callee === uid ? 'declined' : 'missed') : 'done';
    c.Secs = c.Status === 'done' ? Math.max(0, Math.min(86400, Math.round(+p.secs || 0))) : 0; c.Upd = Date.now(); put_('EchoCalls', c._row, c); ecBump_(c.Caller); ecBump_(c.Callee); return {};
  });
}
function echoPhoto_(p, a) {   // any signed-in member can see another member's avatar (private Drive file, served through the API)
  rate_('ecp:' + a.u.Uid, 400, 600); const uid = str_(p.uid, 20), u = userBy_('Uid', uid); if (!u || u.Status !== 'active') return { ph: '', data: '' };
  const r = photoRef_(uid); if (!r.id) return { ph: '', data: '' };
  const c = CacheService.getScriptCache(), k = 'ecph:' + uid + ':' + r.v, hit = c.get(k); if (hit) return { ph: r.v, data: hit };
  try { const b = DriveApp.getFileById(r.id).getBlob(), data = 'data:image/jpeg;base64,' + Utilities.base64Encode(b.getBytes()); if (data.length < 95000) c.put(k, data, 21600); return { ph: r.v, data: data }; } catch (e) { return { ph: '', data: '' }; }
}
function echoPresence_(p, a) { const o = {}; (Array.isArray(p.uids) ? p.uids : []).slice(0, 40).forEach(function (u) { o[String(u)] = ecOn_(String(u)); }); return { online: o }; }
function echoDial_(p, a) {
  rate_('ecl:' + a.u.Uid, 60, 600);
  const q = str_(p.q, 120), uid = ecFind_(q); if (!uid || uid === a.u.Uid) throw fail_('BAD', 'No one found for “' + q + '”. Try a username, email or Echo number.');
  lock_(function () {
    add_('EchoDials', { Uid: a.u.Uid, Q: ecEnc_(q), Kind: p.kind === 'video' ? 'video' : 'voice', Ts: Date.now() });
    const mine = table_('EchoDials').filter(function (d) { return d.Uid === a.u.Uid; }).sort(function (x, y) { return y.Ts - x.Ts; }).slice(30).map(function (d) { return d._row; }); if (mine.length) del_('EchoDials', mine);
  });
  return { peer: ecPeer_(uid) };
}
/* ── group actions ── */
function ecGroupFull_(gid, uid) {
  const g = ecGroup_(gid), me = ecMem_(gid, uid); if (!g || !me || me.Role === 'pending') throw fail_('BAD', 'You\'re not in this group.');
  const rank = { owner: 0, admin: 1, member: 2 }, ms = ecMembersOf_(gid).sort(function (x, y) { return rank[x.Role] - rank[y.Role] || x.At - y.At; });
  const admin = me.Role === 'owner' || me.Role === 'admin', pr = ecGroupPeer_(gid, uid);
  pr.role = me.Role; pr.code = g.Code; pr.count = ms.length;
  return { group: pr, members: ms.map(function (r) { const x = ecPeer_(r.Uid); x.role = r.Role; return x; }),
    pending: admin ? table_('EchoMembers').filter(function (r) { return r.Gid === gid && r.Role === 'pending'; }).map(function (r) { return ecPeer_(r.Uid); }) : [] };
}
function ecAddMember_(gid, uid, role) { if (ecMembersOf_(gid).length >= 256) throw fail_('BAD', 'Groups can have up to 256 people.'); const cur = ecMem_(gid, uid), o = { Gid: gid, Uid: uid, Role: role, At: Date.now(), LastRead: Date.now() }; if (cur) put_('EchoMembers', cur._row, o); else add_('EchoMembers', o); }
function ecValidUids_(list, self) { const seen = {}; return (Array.isArray(list) ? list : []).map(String).filter(function (u) { if (seen[u] || u === self) return false; seen[u] = 1; const x = userBy_('Uid', u); return !!x && x.Status === 'active'; }).slice(0, 100); }
function echoGroupCreate_(p, a) {
  rate_('ecg:' + a.u.Uid, 10, 3600); const uid = a.u.Uid, name = String(p.name || '').trim().slice(0, 40); if (!name) throw fail_('BAD', 'Give the group a name.');
  const join = p.join === 'open' ? 'open' : 'approve', ids = ecValidUids_(p.uids, uid), gid = 'G' + Date.now().toString(36).toUpperCase() + Utilities.getUuid().slice(0, 3).toUpperCase();
  return lock_(function () {
    add_('EchoGroups', { Id: gid, Name: ecEnc_(name), Owner: uid, Join: join, Code: newToken_().slice(0, 16), CreatedAt: Date.now() });
    ecAddMember_(gid, uid, 'owner'); ids.forEach(function (u) { ecAddMember_(gid, u, 'member'); });
    ecSys_(gid, ecName_(uid) + ' created the group' + (ids.length ? ' and added ' + ids.length + (ids.length > 1 ? ' people' : ' person') : ''));
    ecBumpGroup_(gid); const last = table_('EchoMsgs').filter(function (m) { return m.To === gid; }).slice(-1)[0];
    return { group: ecGroupPeer_(gid, uid), last: last ? ecMsgView_(last) : null };
  });
}
function echoGroupInfo_(p, a) { return ecGroupFull_(str_(p.id, 24), a.u.Uid); }
function echoGroupAdd_(p, a) {
  const gid = str_(p.id, 24), uid = a.u.Uid; if (!ecIsAdmin_(gid, uid)) throw fail_('BAD', 'Only admins can add people.');
  const ids = ecValidUids_(p.uids, uid).filter(function (u) { return !ecMemOk_(gid, u); });
  return lock_(function () { ids.forEach(function (u) { ecAddMember_(gid, u, 'member'); ecSys_(gid, ecName_(uid) + ' added ' + ecName_(u)); }); ecBumpGroup_(gid); return { added: ids.length }; });
}
function echoGroupRemove_(p, a) {
  const gid = str_(p.id, 24), uid = a.u.Uid, target = str_(p.uid, 20) || uid; rate_('ecr:' + uid, 60, 600);
  return lock_(function () {
    const me = ecMem_(gid, uid), t = ecMem_(gid, target); if (!me || !t) throw fail_('BAD', 'Not found.');
    if (target !== uid) { if (!ecIsAdmin_(gid, uid) || t.Role === 'owner' || (t.Role === 'admin' && me.Role !== 'owner')) throw fail_('BAD', 'You can\'t remove that person.'); }
    const was = t.Role; del_('EchoMembers', [t._row]); if (was === 'pending') { ecBump_(target); return {}; }
    ecSys_(gid, target === uid ? ecName_(uid) + ' left' : ecName_(uid) + ' removed ' + ecName_(target));
    if (was === 'owner') {                                                  // hand the group to the next admin / oldest member, or close it
      const rest = ecMembersOf_(gid).sort(function (x, y) { return (x.Role === 'admin' ? 0 : 1) - (y.Role === 'admin' ? 0 : 1) || x.At - y.At; });
      if (rest.length) { rest[0].Role = 'owner'; put_('EchoMembers', rest[0]._row, rest[0]); const g = ecGroup_(gid); g.Owner = rest[0].Uid; put_('EchoGroups', g._row, g); }
      else { del_('EchoGroups', [ecGroup_(gid)._row]); }
    }
    ecBumpGroup_(gid); ecBump_(target); return {};
  });
}
function echoGroupSet_(p, a) {
  const gid = str_(p.id, 24), uid = a.u.Uid; if (!ecIsAdmin_(gid, uid)) throw fail_('BAD', 'Only admins can change this.');
  return lock_(function () {
    const g = ecGroup_(gid); if (!g) throw fail_('BAD', 'Group not found.');
    if (p.name !== undefined) { const n = String(p.name).trim().slice(0, 40); if (!n) throw fail_('BAD', 'Name can\'t be empty.'); if (ecDec_(g.Name) !== n) { g.Name = ecEnc_(n); ecSys_(gid, ecName_(uid) + ' renamed the group to “' + n + '”'); } }
    if (p.join === 'open' || p.join === 'approve') g.Join = p.join;
    if (p.reset) { g.Code = newToken_().slice(0, 16); ecSys_(gid, ecName_(uid) + ' reset the invite link'); }
    put_('EchoGroups', g._row, g); ecBumpGroup_(gid); return {};
  });
}
function echoGroupRole_(p, a) {
  const gid = str_(p.id, 24), me = ecMem_(gid, a.u.Uid); if (!me || me.Role !== 'owner') throw fail_('BAD', 'Only the owner can do that.');
  return lock_(function () { const t = ecMem_(gid, str_(p.uid, 20)); if (!t || t.Role === 'owner' || t.Role === 'pending') throw fail_('BAD', 'Not found.'); t.Role = p.admin ? 'admin' : 'member'; put_('EchoMembers', t._row, t); ecSys_(gid, ecName_(t.Uid) + (p.admin ? ' is now an admin' : ' is no longer an admin')); ecBumpGroup_(gid); return {}; });
}
function ecByCode_(code) { code = String(code || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return code.length >= 8 ? table_('EchoGroups').filter(function (g) { return g.Code === code; })[0] : null; }
function echoGroupPreview_(p, a) {
  rate_('ecj:' + a.u.Uid, 40, 600); const g = ecByCode_(p.code); if (!g) throw fail_('BAD', 'This invite link is no longer valid.');
  const m = ecMem_(g.Id, a.u.Uid); return { name: ecDec_(g.Name), count: ecMembersOf_(g.Id).length, join: g.Join, state: m ? (m.Role === 'pending' ? 'pending' : 'member') : 'none', id: m && m.Role !== 'pending' ? g.Id : '' };
}
function echoGroupJoin_(p, a) {
  rate_('ecj:' + a.u.Uid, 40, 600); const g = ecByCode_(p.code); if (!g) throw fail_('BAD', 'This invite link is no longer valid.'); const uid = a.u.Uid;
  return lock_(function () {
    const cur = ecMem_(g.Id, uid); if (cur && cur.Role !== 'pending') return { status: 'member', id: g.Id };
    if (g.Join === 'open') { ecAddMember_(g.Id, uid, 'member'); ecSys_(g.Id, ecName_(uid) + ' joined using the invite link'); ecBumpGroup_(g.Id); return { status: 'joined', id: g.Id }; }
    if (!cur) { ecAddMember_(g.Id, uid, 'pending'); ecBumpGroup_(g.Id); } return { status: 'requested', id: g.Id };
  });
}
function echoGroupApprove_(p, a) {
  const gid = str_(p.id, 24), uid = a.u.Uid; if (!ecIsAdmin_(gid, uid)) throw fail_('BAD', 'Only admins can approve.');
  return lock_(function () {
    const t = ecMem_(gid, str_(p.uid, 20)); if (!t || t.Role !== 'pending') throw fail_('BAD', 'Request not found.');
    if (p.yes) { ecAddMember_(gid, t.Uid, 'member'); ecSys_(gid, ecName_(t.Uid) + ' joined (approved by ' + ecName_(uid) + ')'); } else del_('EchoMembers', [t._row]);
    ecBumpGroup_(gid); ecBump_(t.Uid); return {};
  });
}

Object.assign(PRIVATE, { echoMe: echoMe_, echoClaim: echoClaim_, echoSearch: echoSearch_, echoInbox: echoInbox_, echoHistory: echoHistory_, echoSend: echoSend_, echoMedia: echoMedia_, echoRead: echoRead_,
  echoTyping: echoTyping_, echoPoll: echoPoll_, echoCallStart: echoCallStart_, echoCallAnswer: echoCallAnswer_, echoCallEnd: echoCallEnd_, echoDial: echoDial_, echoPhoto: echoPhoto_, echoPresence: echoPresence_,
  echoEdit: echoEdit_, echoDel: echoDel_, echoGroupCreate: echoGroupCreate_, echoGroupInfo: echoGroupInfo_, echoGroupAdd: echoGroupAdd_, echoGroupRemove: echoGroupRemove_, echoGroupSet: echoGroupSet_, echoGroupRole: echoGroupRole_, echoGroupPreview: echoGroupPreview_, echoGroupJoin: echoGroupJoin_, echoGroupApprove: echoGroupApprove_ });

  /* ═════ ASAX QR SIGN-IN · backend ═════
   APPEND to the VERY END of Code.gs (after the Echo block), then Deploy > Manage deployments > Edit > New version.
   No new sheets: requests live in CacheService for 2 minutes and expire by themselves. */
const QR_ = { TTL: 120 };
function qrGet_(id) { const r = CacheService.getScriptCache().get('qr:' + String(id || '')); return r ? JSON.parse(r) : null; }
function qrPut_(id, o) { CacheService.getScriptCache().put('qr:' + id, JSON.stringify(o), QR_.TTL + 30); }

/* PUBLIC · desktop asks for a QR code */
function qrStart_(p) {
  const geo = geo_(p), did = didOf_(p), fp = fpOf_(p);
  rate_('qrs:' + (geo.ip || 'x'), 20, 600);
  if (!did) throw fail_('BAD', 'Your browser blocked device storage. Enable it and reload.');
  if (fp.wd) throw fail_('BOT', 'Automated sign-in is not allowed.');
  const id = newToken_().slice(0, 16), poll = newToken_(), token = newToken_();
  qrPut_(id, { th: sha_(token), ph: sha_(poll), did: did, fp: fp, geo: geo, device: str_(p.device, 120), status: 'pending', uid: '', exp: Date.now() + QR_.TTL * 1000 });
  return { id: id, poll: poll, token: token, ttl: QR_.TTL };
}

/* PUBLIC · desktop polls; when the phone approved, it receives a session */
function qrStatus_(p) {
  const id = str_(p.id, 20); rate_('qrp:' + id, 120, 300);
  const q = qrGet_(id);
  if (!q || q.exp < Date.now() || !safeEq_(q.ph, sha_(String(p.poll || ''))) || q.did !== didOf_(p)) return { status: 'expired' };
  if (q.status === 'pending') return { status: 'pending' };
  CacheService.getScriptCache().remove('qr:' + id);   // one-time: approved or denied is consumed here
  if (q.status === 'denied') return { status: 'denied' };
  const u = userBy_('Uid', q.uid); if (!u || u.Status !== 'active') return { status: 'expired' };
  const sess = openSession_(u, q.device, 'qr', q.geo, q.did, q.fp);   // 'qr' skips the 2-step prompt: the approving phone already passed it
  try { mail_(u.Email, 'New device signed in with a QR code', 'Device added', '<b style="color:#e9ebf0">' + String(q.device).replace(/</g, '&lt;') + '</b> (' + (q.geo.place || 'unknown location') + ') signed in after you approved it from your phone. Sensitive settings stay locked on it for ' + APP.COOL_H + ' hours. If this wasn\'t you, remove it under Security › Trusted devices.'); } catch (e) {}
  return { status: 'approved', token: sess.token, expires: sess.expires, user: userView_(u) };
}

/* PRIVATE · the signed-in phone looks at the request */
function qrInfo_(p, a) {
  rate_('qri:' + a.u.Uid, 30, 600);
  const q = qrGet_(str_(p.id, 20));
  if (!q || q.exp < Date.now() || q.status !== 'pending' || !safeEq_(q.th, sha_(String(p.token || '')))) throw fail_('QR', 'This QR code expired. Ask for a new one.');
  return { device: q.device, place: q.geo.place || '', ip: q.geo.ip || '' };
}

/* PRIVATE · the signed-in phone approves or declines */
function qrApprove_(p, a) {
  rate_('qra:' + a.u.Uid, 20, 600);
  const id = str_(p.id, 20);
  return lock_(function () {
    const q = qrGet_(id);
    if (!q || q.exp < Date.now() || q.status !== 'pending' || !safeEq_(q.th, sha_(String(p.token || '')))) throw fail_('QR', 'This QR code expired. Ask for a new one.');
    const yes = p.yes === true;
    q.status = yes ? 'approved' : 'denied'; q.uid = a.u.Uid; qrPut_(id, q);
    log_(a.u.Uid, yes ? 'challenge_ok' : 'challenge_denied', (yes ? 'Approved' : 'Declined') + ' QR sign-in for ' + q.device, a.s.Device, q.geo);
    if (!yes) sentEvent_(a.u.Uid, 'qr_declined', 15, 'You declined a QR sign-in', { ip: q.geo.ip, did: q.did });
    return { answered: true, yes: yes };
  });
}

AUTH_ACTS.push('qrStart', 'qrStatus');          // Sentinel IP/device bans apply to QR requests too
SENSITIVE.push('qrApprove');                    // blocked from brand-new (cooling) devices and while Sentinel is at level 2+
Object.assign(PUBLIC, { qrStart: qrStart_, qrStatus: qrStatus_ });
Object.assign(PRIVATE, { qrInfo: qrInfo_, qrApprove: qrApprove_ });

/* ═════ ASAX MAIL · ORIGINAL-DESIGN EMAILS (HTML) · APPEND TO THE VERY END of Code.gs ═════
   Later function declarations win in Apps Script, so this block safely replaces the old versions of
   mlFetchBody_, mlAdd_, mlItem_, mlGet_ and mailHook_. Nothing else in Code.gs needs editing.
   Then:  1) run setup()  (adds the "Html" column)   2) run mailBackfillHtml() a few times (gives OLD mail its design too)
          3) Deploy > Manage deployments > Edit > New version */

Object.assign(SHEETS, { Mail: ['Id', 'Uid', 'Box', 'Peer', 'Subject', 'Body', 'At', 'Read', 'Star', 'Rid', 'Trashed', 'Addr', 'Att', 'Load', 'Nr', 'Html'] });

/* clean + shrink the sender's HTML so it fits one sheet cell (50,000 char limit); the app also sandboxes it */
function mlCleanHtml_(h) {
  h = String(h || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|iframe|object|form|noscript)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(embed|link|meta|base)\b[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2')
    .replace(/[ \t]+/g, ' ').replace(/>\s+</g, '><').trim();
  return h.length > 45000 ? '' : h;   // too big: the app falls back to the text version
}

/* fetch a received email from Resend (3 tries) — now also returns the HTML */
function mlFetchBody_(id) {
  const key = PropertiesService.getScriptProperties().getProperty('RESEND_KEY'); if (!key) return { ok: false, err: 'RESEND_KEY is not set. Run mailSetup().' };
  let code = 0, last = '';
  for (let i = 0; i < 3; i++) {
    try {
      const r = UrlFetchApp.fetch('https://api.resend.com/emails/receiving/' + encodeURIComponent(id), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + key } });
      code = r.getResponseCode();
      if (code < 300) {
        const j = JSON.parse(r.getContentText()); let t = String(j.text || '').trim();
        if (!t && j.html) t = mlHtmlText_(j.html);
        return { ok: true, text: t || '(This message has no text.)', html: mlCleanHtml_(j.html), att: mlAttMeta_(j.attachments) };
      }
      last = r.getContentText().slice(0, 140);
      if (code === 404 || code === 429 || code >= 500) { Utilities.sleep(1200 * (i + 1)); continue; }
      break;
    } catch (e) { last = String(e.message || e); Utilities.sleep(800); }
  }
  return { ok: false, err: (code === 401 || code === 403) ? 'Resend refused to read this email (HTTP ' + code + '). Use a Full access API key.' : 'Could not load the message (HTTP ' + code + ') ' + last };
}

/* store a message (html is the 11th, optional argument) */
function mlAdd_(uid, box, peer, subject, body, read, rid, addr, att, loaded, html) {
  add_('Mail', { Id: mlId_(), Uid: uid, Box: box, Peer: 'm:' + peer, Subject: 'm:' + subject, Body: 'm:' + body, At: Date.now(), Read: read ? '1' : '0', Star: '0', Rid: rid || '', Trashed: '', Addr: addr || '',
    Att: att && att.length ? JSON.stringify(att) : '', Load: loaded === false ? '0' : '1', Nr: '', Html: html ? 'm:' + html : '' });
}

/* what the app receives: full messages now include "html" */
function mlItem_(r, full, pr) {
  const body = mlUn_(r.Body), att = jp_(r.Att), stuck = mlStuck_(r);
  const o = { id: String(r.Id), box: r.Box, peer: mlUn_(r.Peer), subject: mlUn_(r.Subject), at: +r.At || 0, read: String(r.Read) === '1', star: String(r.Star) === '1', trash: +r.Trashed || 0, addr: r.Addr || pr || '', na: att.length, nr: String(r.Nr) === '1' };
  if (full) {
    o.body = stuck ? '' : body;
    o.loaded = !stuck;
    o.html = stuck ? '' : mlUn_(r.Html);
    o.att = att.map(function (x) { return { id: x.id, name: x.name, type: x.type, size: x.size }; });
  } else {
    o.preview = stuck ? '' : body.replace(/\s+/g, ' ').slice(0, 120);
  }
  return o;
}

/* open one message (retries the body AND html if it was never loaded) */
function mlGet_(p, a) {
  mlGate_(a); const uid = a.u.Uid, bx = mlBoxes_(uid), pr = bx[0] ? bx[0].h : '', r = mlTable_().filter(function (x) { return x.Uid === uid && String(x.Id) === String(p.id); })[0];
  if (!r) throw fail_('BAD', 'Message not found.');
  let err = '';
  if (mlStuck_(r) && r.Rid) {
    const f = mlFetchBody_(String(r.Rid).split('.')[0]);
    if (f.ok) lock_(function () { r.Body = 'm:' + f.text.slice(0, 20000); r.Html = f.html ? 'm:' + f.html : ''; if (!jp_(r.Att).length && f.att.length) r.Att = JSON.stringify(f.att); r.Load = '1'; put_('Mail', r._row, r); });
    else err = f.err;
  }
  if (r.Box === 'in' && String(r.Read) !== '1') lock_(function () { r.Read = '1'; put_('Mail', r._row, r); });
  const it = mlItem_(r, true, pr); if (err) it.error = err; return { item: it };
}

/* inbound webhook (Resend email.received) — saves the HTML with the message */
function mailHook_(e) {
  const P = PropertiesService.getScriptProperties();
  if (!safeEq_(P.getProperty('MAIL_HOOK') || 'x', String(e.parameter.k || ''))) return json_({ ok: false });
  MEMO = {};
  try {
    const b = JSON.parse((e.postData && e.postData.contents) || '{}'); if (b.type !== 'email.received') return json_({ ok: true });
    const d = b.data || {}, rid = str_(d.email_id, 80), from = str_(d.from, 200), subject = str_(d.subject, 150) || '(no subject)', dom = mlDomain_();
    const f = rid ? mlFetchBody_(rid) : { ok: false, err: 'no id' };
    const text = f.ok ? f.text : '', html = f.ok ? f.html : '', att = f.ok && f.att.length ? f.att : mlAttMeta_(d.attachments), done = {};
    [].concat(d.to || [], d.cc || []).forEach(function (s) {
      const m = /([^<>\s,"]+)@([^<>\s,"]+)/.exec(String(s || '')); if (!m || m[2].replace(/>$/, '').toLowerCase() !== dom) return;
      const h = m[1].toLowerCase(), uid = mlOwner_(h), u = uid && userBy_('Uid', uid); if (!u || u.Status !== 'active' || done[uid]) return;
      const bb = mlBoxes_(uid).filter(function (x) { return x.h === h; })[0]; if (bb && !mlPolicy_(bb).open) return;   // address is closed to replies
      done[uid] = 1;
      lock_(function () {
        const key = rid + '.' + uid; if (rid && table_('Mail').some(function (r) { return r.Rid === key; })) return;
        if (table_('Mail').filter(function (r) { return r.Uid === uid; }).length >= ML_.MAX) return;
        mlAdd_(uid, 'in', from, subject, text.slice(0, 20000), false, key, h, att, f.ok, html);
      });
    });
    return json_({ ok: true });
  } catch (err) { return json_({ ok: false }); }
}

/* run this a few times (it does 40 messages per run) so mail received BEFORE this update also shows its original design */
function mailBackfillHtml() {
  let n = 0;
  table_('Mail').forEach(function (r) {
    if (n >= 40 || r.Box !== 'in' || !r.Rid || r.Html) return;
    const f = mlFetchBody_(String(r.Rid).split('.')[0]);
    if (f.ok && f.html) { r.Html = 'm:' + f.html; put_('Mail', r._row, r); n++; }
  });
  Logger.log('Backfilled ' + n + ' message(s). Run again until it says 0.');
}

/* ASAX MAIL · any file format, up to 10 attachments.
   APPEND to the VERY END of Code.gs, then Deploy > Manage deployments > Edit > New version.
   (The later declaration replaces the old mlFiles_.) */
function mlFiles_(arr) {
  arr = Array.isArray(arr) ? arr : [];
  if (arr.length > 10) throw fail_('BAD', 'You can attach up to 10 files.');
  let tot = 0;
  return arr.map(function (f) {
    const name = String(f && f.name || 'file').replace(/[\\\/:*?"<>|\r\n]+/g, '_').slice(0, 100) || 'file';
    let bytes; try { bytes = Utilities.base64Decode(String(f && f.data || '')); } catch (e) { throw fail_('BAD', 'Could not read "' + name + '".'); }
    if (!bytes.length) throw fail_('BAD', '"' + name + '" is empty.');
    tot += bytes.length;
    if (bytes.length > 5 * 1048576 || tot > 7 * 1048576) throw fail_('BAD', 'Attachments are limited to 5 MB per file and 7 MB total.');
    return { name: name, type: str_(f.type, 80) || 'application/octet-stream', bytes: bytes };
  });
}

/* ASAX MAIL · codes in the inbox list. APPEND to the VERY END of Code.gs, then deploy a New version.
   Replaces mlItem_ so each list item carries its verification code, even when it is deep in the message. */
function mlCode_(s) {
  s = String(s || '').slice(0, 4000);
  const m = /\b(?:code|otp|pin|passcode|verification)\b[^\d\n]{0,40}?(?:\n\s*)?(?:^|[^\d])(\d{3}[ -]\d{3}|\d{4,8})(?!\d)/i.exec(s) || /(?:^|[^\d.])(\d{4,8})(?![\d.])[^\n]{0,30}\bis (?:your|the)\b/i.exec(s);
  const c = m ? m[1].replace(/\D/g, '') : '';
  return /^(19|20)\d\d$/.test(c) ? '' : c;
}
function mlItem_(r, full, pr) {
  const body = mlUn_(r.Body), att = jp_(r.Att), stuck = mlStuck_(r);
  const o = { id: String(r.Id), box: r.Box, peer: mlUn_(r.Peer), subject: mlUn_(r.Subject), at: +r.At || 0, read: String(r.Read) === '1', star: String(r.Star) === '1', trash: +r.Trashed || 0, addr: r.Addr || pr || '', na: att.length, nr: String(r.Nr) === '1' };
  if (full) {
    o.body = stuck ? '' : body; o.loaded = !stuck; o.html = stuck ? '' : mlUn_(r.Html);
    o.att = att.map(function (x) { return { id: x.id, name: x.name, type: x.type, size: x.size }; });
  } else {
    o.preview = stuck ? '' : body.replace(/\s+/g, ' ').slice(0, 120);
    o.code = r.Box === 'in' && !stuck ? mlCode_(o.subject + '\n' + body) : '';
  }
  return o;
}

/* ASAX MAIL · account sync for notes, labels, pins, VIP, blocked, to-dos, groups, templates, signature, contacts.
   1. APPEND to the VERY END of Code.gs.  2. Run setup() once (creates the MailMeta sheet).
   3. Add 'MailMeta' to the sheet-name arrays in purgeDeleted() and admPurge_().  4. Deploy a New version. */
Object.assign(SHEETS, { MailMeta: ['Uid', 'Key', 'Val', 'Rev', 'UpdatedAt'] });
const MM_KEYS = ['Pins', 'Lbl', 'Notes', 'Vip', 'Blk', 'Tasks', 'Grp', 'Tpl', 'Sig', 'Ct', 'Mute'];

function mailMetaGet_(p, a) {
  mlGate_(a); rate_('mmg:' + a.u.Uid, 300, 600);
  const items = {};
  table_('MailMeta').forEach(function (r) {
    if (r.Uid !== a.u.Uid) return;
    try { items[r.Key] = { v: JSON.parse(String(r.Val).slice(2)), rev: Number(r.Rev) || 0 }; } catch (e) {}
  });
  return { items: items };
}
function mailMetaSet_(p, a) {
  mlGate_(a); rate_('mms:' + a.u.Uid, 200, 600);
  const uid = a.u.Uid, items = p.items || {}, saved = [], stale = [], tooBig = [];
  lock_(function () {
    MM_KEYS.forEach(function (k) {
      if (!items.hasOwnProperty(k) || !items[k] || items[k].v === undefined) return;
      const val = 'j:' + JSON.stringify(items[k].v);   // "j:" stops Sheets reading text as a formula or number
      if (val.length > 45000) { tooBig.push(k); return; }
      const cur = table_('MailMeta').filter(function (r) { return r.Uid === uid && r.Key === k; })[0];
      const rev = cur ? Number(cur.Rev) || 0 : 0;
      if (rev !== (Number(items[k].rev) || 0)) { stale.push(k); return; }   // another device saved first: merge and retry
      const o = { Uid: uid, Key: k, Val: val, Rev: rev + 1, UpdatedAt: Date.now() };
      if (cur) put_('MailMeta', cur._row, o); else add_('MailMeta', o);
      saved.push(k);
    });
  });
  return { saved: saved, stale: stale, tooBig: tooBig };
}
Object.assign(PRIVATE, { mailMetaGet: mailMetaGet_, mailMetaSet: mailMetaSet_ });

/* ═════ ASAX QR LINK · a signed-in device shows the QR, a new device scans it ═════
   APPEND to the VERY END of Code.gs, then Deploy > Manage deployments > Edit > New version.
   Nobody gets in by scanning alone: the signed-in device must pick the number shown on the new device. */
const QL_ = { TTL: 120 };
function qlGet_(id) { const r = CacheService.getScriptCache().get('ql:' + str_(id, 20)); const q = r ? JSON.parse(r) : null; return q && q.exp > Date.now() ? q : null; }
function qlPut_(id, q) { CacheService.getScriptCache().put('ql:' + str_(id, 20), JSON.stringify(q), QL_.TTL + 30); }
function qlMine_(p, a) { const q = qlGet_(p.id); if (!q || q.uid !== a.u.Uid || q.sid !== a.s.Token) throw fail_('QR', 'This code expired. Make a new one.'); return q; }

function qlStart_(p, a) {
  rate_('qls:' + a.u.Uid, 15, 600);
  const id = newToken_().slice(0, 16), token = newToken_();
  qlPut_(id, { uid: a.u.Uid, sid: a.s.Token, th: sha_(token), status: 'waiting', exp: Date.now() + QL_.TTL * 1000 });
  return { id: id, token: token, ttl: QL_.TTL };
}
function qlClaim_(p) {   // public: the new device, right after scanning
  const geo = geo_(p), did = didOf_(p), fp = fpOf_(p);
  rate_('qlc:' + (geo.ip || 'x'), 20, 600);
  if (!did) throw fail_('BAD', 'Your browser blocked device storage. Enable it and reload.');
  if (fp.wd) throw fail_('BOT', 'Automated sign-in is not allowed.');
  return lock_(function () {
    const q = qlGet_(p.id);
    if (!q || q.status !== 'waiting' || !safeEq_(q.th, sha_(String(p.token || '')))) throw fail_('QR', 'This code expired or was already used. Make a new one.');
    const poll = newToken_(), num = Math.floor(Math.random() * 90) + 10;
    Object.assign(q, { status: 'claimed', ph: sha_(poll), num: num, did: did, fp: fp, geo: geo, device: str_(p.device, 120) });
    qlPut_(p.id, q);
    return { poll: poll, num: num };
  });
}
function qlCheck_(p, a) {   // signed-in device polls while showing the QR
  rate_('qlk:' + a.u.Uid, 400, 300);
  const q = qlMine_(p, a);
  if (q.status !== 'claimed') return { status: q.status };
  const set = {}; set[q.num] = 1;
  for (let k = 0; Object.keys(set).length < 3 && k < 40; k++) set[parseInt(sha_(q.th + k).slice(0, 5), 16) % 90 + 10] = 1;
  return { status: 'claimed', device: q.device, place: q.geo.place || '', ip: q.geo.ip || '', opts: Object.keys(set).map(Number).sort(function (x, y) { return x - y; }) };
}
function qlAnswer_(p, a) {
  rate_('qla:' + a.u.Uid, 20, 600);
  return lock_(function () {
    const q = qlMine_(p, a);
    if (q.status !== 'claimed') throw fail_('QR', 'This request was already answered.');
    const right = Number(p.pick) === q.num, yes = p.yes === true && right;   // one guess only
    q.status = yes ? 'approved' : 'denied'; qlPut_(p.id, q);
    log_(a.u.Uid, yes ? 'challenge_ok' : 'challenge_denied', (yes ? 'Approved' : 'Declined') + ' QR link for ' + q.device, a.s.Device, q.geo);
    return { yes: yes, wrong: p.yes === true && !right };
  });
}
function qlStatus_(p) {   // public: the new device waits for its session
  rate_('qlp:' + str_(p.id, 20), 120, 300);
  const q = lock_(function () {
    const x = qlGet_(p.id);
    if (!x || !x.ph || !safeEq_(x.ph, sha_(String(p.poll || ''))) || x.did !== didOf_(p)) return null;
    if (x.status !== 'claimed') CacheService.getScriptCache().remove('ql:' + str_(p.id, 20));   // one-time
    return x;
  });
  if (!q) return { status: 'expired' };
  if (q.status !== 'approved') return { status: q.status === 'claimed' ? 'pending' : 'denied' };
  const u = userBy_('Uid', q.uid); if (!u || u.Status !== 'active') return { status: 'expired' };
  const sess = openSession_(u, q.device, 'qr', q.geo, q.did, q.fp);
  try { mail_(u.Email, 'New device signed in with a QR code', 'Device added', '<b style="color:#e9ebf0">' + String(q.device).replace(/</g, '&lt;') + '</b> (' + String(q.geo.place || 'unknown location').replace(/</g, '&lt;') + ') signed in after you approved it. If this wasn\'t you, remove it under Security › Trusted devices.'); } catch (e) {}
  return { status: 'approved', token: sess.token, expires: sess.expires, user: userView_(u) };
}
AUTH_ACTS.push('qlClaim', 'qlStatus');
SENSITIVE.push('qlStart', 'qlAnswer');
Object.assign(PUBLIC, { qlClaim: qlClaim_, qlStatus: qlStatus_ });
Object.assign(PRIVATE, { qlStart: qlStart_, qlCheck: qlCheck_, qlAnswer: qlAnswer_ });

/* ═════ ASAX ADMIN CONTROL · kill switches, per-user blocks, force overrides
   APPEND to the VERY END of Code.gs, then deploy a New version. ═════ */
const CTL_ = {   // feature: actions it switches off
  signups: /^register$/, passkeys: /^passkey(Challenge|Login|Register)$/, qr: /^(qr|ql)[A-Z]/, mail: /^mail/, mailSend: /^mailSend$/,
  echo: /^echo/, calls: /^echoCall(Start|Answer)$/, notes: /^note/, location: /^geo/, photos: /^photoSet$/,
  payShare: /^share(Make|View)$/, developers: /^(registerService|updateService|rotateSecret)$/, sso: /^issueTicket$/, maintenance: /(?!)/ };
function ctlCfg_() { const c = CacheService.getScriptCache(); let v = c.get('ctl'); if (!v) { v = PropertiesService.getScriptProperties().getProperty('CTL') || '{}'; c.put('ctl', v, 60); } return jp2_(v); }
function ctlUserOff_(uid) { return jp_(prefGet_(uid, 'admblk')); }
function ctlCheck_(act, off) { off.forEach(function (f) { if (CTL_[f] && CTL_[f].test(act)) throw fail_('OFF', 'This feature has been turned off by an administrator.'); }); }
function ctlIsAdmin_(u) { return String(PropertiesService.getScriptProperties().getProperty('ADMINS') || '').toLowerCase().split(/[\s,]+/).indexOf(String(u.Email).toLowerCase()) >= 0; }

const ctlGate0_ = sentGate_;
sentGate_ = function (act, b) { ctlGate0_(act, b); const c = ctlCfg_(); ctlCheck_(act, Object.keys(c).filter(function (k) { return c[k]; })); if (c.maintenance && act === 'register') throw fail_('OFF', 'ASAX is under maintenance.'); };
const ctlGuard0_ = guard_;
guard_ = function (act, b) {
  const a = ctlGuard0_(act, b);
  if (!ctlIsAdmin_(a.u)) { if (ctlCfg_().maintenance && act !== 'logout') throw fail_('OFF', 'ASAX is under maintenance. Try again soon.'); ctlCheck_(act, ctlUserOff_(a.u.Uid)); }
  return a;
};
const ctlPk0_ = PUBLIC.passkeyLogin;
PUBLIC.passkeyLogin = function (p) { const r = pkTable_().filter(function (x) { return x.CredId === String(p.credId || ''); })[0]; if (r) ctlCheck_('passkeyLogin', ctlUserOff_(r.Uid)); return ctlPk0_(p); };
const ctlHook0_ = mailHook_;
mailHook_ = function (e) { return ctlCfg_().mail ? json_({ ok: false }) : ctlHook0_(e); };   // not accepted, so Resend retries later

function admCtl_(p, a) {
  admOk_(a); const U = {}, boxes = [], blocked = [];
  table_('Users').forEach(function (u) { U[u.Uid] = u.Email; });
  Object.keys(U).forEach(function (uid) { mlBoxes_(uid).forEach(function (b) { boxes.push({ uid: uid, email: U[uid], h: b.h }); }); });
  table_('Prefs').forEach(function (r) { if (r.Key === 'admblk') blocked.push({ uid: r.Uid, email: U[r.Uid] || r.Uid, off: jp_(r.Val) }); });
  return { flags: ctlCfg_(), features: Object.keys(CTL_), boxes: boxes, blocked: blocked, domain: mlDomain_(), sent: sentOverview_(p, a) };
}
function admCtlSet_(p, a) {
  admOk_(a); const f = String(p.feature || ''); if (!CTL_.hasOwnProperty(f)) throw fail_('BAD', 'Unknown feature.');
  lock_(function () {
    if (p.uid) {
      const u = userBy_('Uid', str_(p.uid, 20)); if (!u) throw fail_('BAD', 'User not found.'); if (f === 'maintenance' || f === 'signups') throw fail_('BAD', 'That one is site-wide only.');
      const l = ctlUserOff_(u.Uid).filter(function (x) { return x !== f; }); if (p.off) l.push(f); prefSet_(u.Uid, 'admblk', l.length ? JSON.stringify(l) : '');
      admLog_(a, (p.off ? 'block:' : 'allow:') + f, u.Uid, u.Email);
    } else {
      const P = PropertiesService.getScriptProperties(), c = jp2_(P.getProperty('CTL')); if (p.off) c[f] = 1; else delete c[f];
      P.setProperty('CTL', JSON.stringify(c)); CacheService.getScriptCache().remove('ctl'); admLog_(a, (p.off ? 'off:' : 'on:') + f, 'everyone', '');
    }
  });
  return {};
}
function admForce_(p, a) {
  admOk_(a); const u = userBy_('Uid', str_(p.uid, 20)), k = String(p.kind || ''); if (!u) throw fail_('BAD', 'User not found.');
  const id = u.Uid, rowsOf = function (n) { return table_(n).filter(function (r) { return r.Uid === id; }).map(function (r) { return r._row; }); };
  if (u.Uid === a.u.Uid && (k === 'mfa' || k === 'devices')) throw fail_('BAD', 'You can\'t do that to your own account.');
  lock_(function () {
    if (k === 'mfa') ['totp', 'rc', 'totp_last', 'totp_p'].forEach(function (x) { prefSet_(id, x, ''); });
    else if (k === 'passkeys') del_('Passkeys', rowsOf('Passkeys'));
    else if (k === 'devices') { del_('Devices', rowsOf('Devices')); del_('Sessions', rowsOf('Sessions')); }
    else if (k === 'cooling') table_('Devices').filter(function (d) { return d.Uid === id; }).forEach(function (d) { d.FirstAt = Math.min(+d.FirstAt, Date.now() - APP.COOL_H * 3600000 - 1000); put_('Devices', d._row, d); });
    else if (k === 'photo') photoTrash_(id);
    else if (k === 'location') { del_('Live', rowsOf('Live')); del_('GeoLinks', rowsOf('GeoLinks')); prefSet_(id, 'geo', ''); prefSet_(id, 'geotok', ''); }
    else if (k === 'mailbox') { const l = mlBoxes_(id).filter(function (x) { return x.h !== String(p.h); }); mlSaveBoxes_(id, l); if (!l.length) prefSet_(id, 'mailh', ''); }
    else throw fail_('BAD', 'Unknown action.');
    log_(id, 'admin_override', 'Administrator reset: ' + k); admLog_(a, 'force:' + k, id, u.Email);
  });
  try { mail_(u.Email, 'An administrator changed your ASAX ACCOUNT', 'Account changed', 'An ASAX administrator reset this on your account: <b style="color:#e9ebf0">' + k + '</b>. Contact ASAX support if you did not expect it.'); } catch (e) {}
  return {};
}
Object.assign(PRIVATE, { admCtl: admCtl_, admCtlSet: admCtlSet_, admForce: admForce_ });

/* ═════ APPEND to the VERY END of Code.gs, then Deploy > Manage deployments > Edit > New version ═════ */

/* QR fix: the app's session `token` overwrote the QR's token, so the QR secret now travels as `qr` */
QR_.TTL = 300; QL_.TTL = 300;
['qrInfo', 'qrApprove'].forEach(function (k) {
  const run = PRIVATE[k];
  PRIVATE[k] = function (p, a) { return run(Object.assign({}, p, { token: p.qr }), a); };
});

/* system emails: sent from our own ASAX MAIL domain (Google is the fallback), with seasonal greetings */
function season_() {
  const tz = 'Africa/Nairobi', D = 864e5, t = Date.parse(Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd')), y = new Date(t).getUTCFullYear();
  let best = null;
  [y, y + 1].forEach(function (yy) {
    const a = yy % 19, b = Math.floor(yy / 100), c = yy % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114,
      E = Date.UTC(yy, Math.floor(n / 31) - 1, n % 31 + 1);
    const fix = function (name, mo, d) { const s = Date.UTC(yy, mo - 1, d); return [name, s, new Date(s).getUTCDay() ? s : s + D]; }, one = function (name, s) { return [name, s, s]; };
    const list = [fix('New Year', 1, 1), one('Valentine’s Day', Date.UTC(yy, 1, 14)), one('Good Friday', E - 2 * D), one('Easter', E), one('Easter Monday', E + D), fix('Labour Day', 5, 1), fix('Madaraka Day', 6, 1),
      fix('Mazingira Day', 10, 10), fix('Mashujaa Day', 10, 20), fix('Jamhuri Day', 12, 12), fix('Christmas', 12, 25), fix('Boxing Day', 12, 26)];
    if (yy === 2027) list.push(one('Idd-ul-Fitr', Date.UTC(yy, 2, 10)), one('Idd-ul-Adha', Date.UTC(yy, 4, 17)), one('Election Day', Date.UTC(yy, 7, 10)), one('Diwali', Date.UTC(yy, 9, 29)));   // expected dates
    list.forEach(function (e) { if (e[2] >= t && e[1] - t <= 10 * D && (!best || e[1] < best[1])) best = e; });
  });
  if (!best) return '';
  if (best[1] > t) return best[0] + ' is around the corner';
  return (/Good Friday|Election/.test(best[0]) ? 'Today is ' : 'Happy ') + best[0] + ' from ASAX';
}
function mail_(to, subject, headline, body, code, btn) {
  const s = season_(), font = 'font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;';
  const html = '<div style="background:#0c0d10;padding:32px 12px;' + font + '"><div style="max-width:520px;margin:0 auto;background:#14161b;border:1px solid #262a33;border-radius:22px;padding:30px 28px;color:#a3a8b5">' +
    '<div style="font-size:13px;font-weight:700;letter-spacing:.16em;color:#fff"><img src="https://accounts.asax.co.ke/icons/icon-192.png" width="44" height="44" alt="" style="border-radius:50%;vertical-align:middle;margin-right:12px">ASAX ACCOUNT</div>' +
    (s ? '<div style="margin-top:16px;padding:10px 14px;border-radius:12px;background:#1d2027;color:#eceef2;font-size:13px">✨ ' + s + '</div>' : '') +
    '<div style="margin-top:24px;font-size:26px;font-weight:650;letter-spacing:-.03em;color:#f4f6fb">' + headline + '</div>' +
    '<div style="margin-top:12px;font-size:15px;line-height:1.65">' + body + '</div>' +
    (code ? '<div style="margin-top:22px;padding:18px;text-align:center;border-radius:16px;background:#0b0c10;border:1px solid #2c313c;font:600 34px ui-monospace,Menlo,monospace;letter-spacing:.3em;color:#fff">' + code + '</div><div style="margin-top:10px;text-align:center;font-size:12.5px">Expires in ' + APP.OTP_MIN + ' minutes. Never share this code.</div>' : '') +
    (btn ? '<div style="margin-top:24px;text-align:center"><a href="' + btn.url + '" style="display:inline-block;background:#f4f6fb;color:#0c0d10;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:13px">' + btn.text + '</a></div>' : '') +
    '<div style="margin-top:28px;border-top:1px solid #262a33;padding-top:16px;font-size:12px;color:#6c7280">If this wasn’t you, secure your account from the sign-in page.<br>powered by ASAX CLOUD</div></div></div>';
  const text = headline + '\n\n' + body.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '') + (code ? '\n\nYour code: ' + code : '') + (btn ? '\n\n' + btn.text + ': ' + btn.url : '');
  mlDeliver_('accounts@' + mlDomain_(), 'ASAX ACCOUNT', [to], subject, text, html, []);
}

/* ═════ APPEND to the VERY END of Code.gs, then Deploy > Manage deployments > Edit > New version ═════ */

/* QR fix: the app's session `token` overwrote the QR's token, so the QR secret now travels as `qr` */
QR_.TTL = 300; QL_.TTL = 300;
['qrInfo', 'qrApprove'].forEach(function (k) {
  const run = PRIVATE[k];
  PRIVATE[k] = function (p, a) { return run(Object.assign({}, p, { token: p.qr }), a); };
});

/* system emails: sent from our own ASAX MAIL domain (Google is the fallback), with seasonal greetings */
function season_() {
  const tz = 'Africa/Nairobi', D = 864e5, t = Date.parse(Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd')), y = new Date(t).getUTCFullYear();
  let best = null;
  [y, y + 1].forEach(function (yy) {
    const a = yy % 19, b = Math.floor(yy / 100), c = yy % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114,
      E = Date.UTC(yy, Math.floor(n / 31) - 1, n % 31 + 1);
    const fix = function (name, mo, d) { const s = Date.UTC(yy, mo - 1, d); return [name, s, new Date(s).getUTCDay() ? s : s + D]; }, one = function (name, s) { return [name, s, s]; };
    const list = [fix('New Year', 1, 1), one('Valentine’s Day', Date.UTC(yy, 1, 14)), one('Good Friday', E - 2 * D), one('Easter', E), one('Easter Monday', E + D), fix('Labour Day', 5, 1), fix('Madaraka Day', 6, 1),
      fix('Mazingira Day', 10, 10), fix('Mashujaa Day', 10, 20), fix('Jamhuri Day', 12, 12), fix('Christmas', 12, 25), fix('Boxing Day', 12, 26)];
    if (yy === 2027) list.push(one('Idd-ul-Fitr', Date.UTC(yy, 2, 10)), one('Idd-ul-Adha', Date.UTC(yy, 4, 17)), one('Election Day', Date.UTC(yy, 7, 10)), one('Diwali', Date.UTC(yy, 9, 29)));   // expected dates
    list.forEach(function (e) { if (e[2] >= t && e[1] - t <= 10 * D && (!best || e[1] < best[1])) best = e; });
  });
  if (!best) return '';
  if (best[1] > t) return best[0] + ' is around the corner';
  return (/Good Friday|Election/.test(best[0]) ? 'Today is ' : 'Happy ') + best[0] + ' from ASAX';
}
/* ───────── system email (single recipient) ─────────
   Validates the recipient, sends via ASAX MAIL (Resend → Google MailApp fallback),
   logs every attempt to the EmailLog sheet, and NEVER throws — callers that ignore
   the result still get silent delivery, but failures are now visible in the sheet. */
function mail_(to, subject, headline, body, code, btn) {
  const s = season_(), font = 'font-family:Inter,-apple-system,Segoe UI,Arial,sans-serif;';
  const html = '<div style="background:#0c0d10;padding:32px 12px;' + font + '"><div style="max-width:520px;margin:0 auto;background:#14161b;border:1px solid #262a33;border-radius:22px;padding:30px 28px;color:#a3a8b5">' +
    '<div style="font-size:13px;font-weight:700;letter-spacing:.16em;color:#fff"><img src="https://accounts.asax.co.ke/icons/icon-192.png" width="44" height="44" alt="" style="border-radius:50%;vertical-align:middle;margin-right:12px">ASAX ACCOUNT</div>' +
    (s ? '<div style="margin-top:16px;padding:10px 14px;border-radius:12px;background:#1d2027;color:#eceef2;font-size:13px">✨ ' + s + '</div>' : '') +
    '<div style="margin-top:24px;font-size:26px;font-weight:650;letter-spacing:-.03em;color:#f4f6fb">' + headline + '</div>' +
    '<div style="margin-top:12px;font-size:15px;line-height:1.65">' + body + '</div>' +
    (code ? '<div style="margin-top:22px;padding:18px;text-align:center;border-radius:16px;background:#0b0c10;border:1px solid #2c313c;font:600 34px ui-monospace,Menlo,monospace;letter-spacing:.3em;color:#fff">' + code + '</div><div style="margin-top:10px;text-align:center;font-size:12.5px">Expires in ' + APP.OTP_MIN + ' minutes. Never share this code.</div>' : '') +
    (btn ? '<div style="margin-top:24px;text-align:center"><a href="' + btn.url + '" style="display:inline-block;background:#f4f6fb;color:#0c0d10;text-decoration:none;font-weight:600;padding:14px 26px;border-radius:13px">' + btn.text + '</a></div>' : '') +
    '<div style="margin-top:28px;border-top:1px solid #262a33;padding-top:16px;font-size:12px;color:#6c7280">If this wasn’t you, secure your account from the sign-in page.<br>powered by ASAX CLOUD</div></div></div>';
  const text = headline + '\n\n' + body.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '') + (code ? '\n\nYour code: ' + code : '') + (btn ? '\n\n' + btn.text + ': ' + btn.url : '');
  const now = Date.now(), em = String(to || '').toLowerCase();
  let via = '', err = '', ok = false;
  try {
    email_(em);                                  // reject malformed addresses before touching the network
    via = mlDeliver_('account@' + mlDomain_(), 'ASAX ACCOUNT', [em], subject, text, html, []);
    ok = true;
  } catch (e) { err = String(e.message || e); }
  try { add_('EmailLog', { At: now, To: em, Subject: str_(subject, 150), Via: via, Result: ok ? 'ok' : 'fail', Error: str_(err, 300) }); } catch (x) {}
  return { ok: ok, via: via || undefined, error: err || undefined };
}

/* safe wrapper: call this when you want to know if an admin/important email actually went through */
function mailSafe_(to, subject, headline, body) {
  const r = mail_(to, subject, headline, body);
  if (!r.ok) { try { Logger.log('mailSafe failed to ' + String(to || '').slice(0, 80) + ' · ' + subject + ' · ' + (r.error || 'unknown')); } catch (e) {} }
  return r;
}

/* a system connects for the first time: in-app notification, email, and a copy in ASAX MAIL */
(function () {
  const run = PRIVATE.issueTicket;
  PRIVATE.issueTicket = function (p, a) {
    const uid = a.u.Uid, sid = str_(p.service, 40);
    const isNew = !table_('Links').some(function (l) { return l.Uid === uid && l.ServiceId === sid; });
    const out = run(p, a);
    if (!isNew) return out;
    try {
      const s = svcBy_(sid), title = s.Name + ' connected to your account';
      const body = s.Name + ' can now sign you in with your ASAX ACCOUNT. Device: ' + str_(a.s.Device, 120) + '. If this wasn’t you, open accounts.asax.co.ke and review your security.';
      try { sendNotification(title, body, 'success', a.u.Email, APP.ORIGIN); } catch (e) {}
      try { mail_(a.u.Email, title, 'System connected', body.replace(/</g, '&lt;')); } catch (e) {}
      const box = mlBoxes_(uid)[0];
      if (box && String(a.u.Email).toLowerCase() !== box.h + '@' + mlDomain_()) lock_(function () { mlAdd_(uid, 'in', 'ASAX ACCOUNT <account@' + mlDomain_() + '>', title, body, false, '', box.h, [], true); });
    } catch (e) {}
    return out;
  };
})();

/* ═════ ASAX PUSH · Firebase Cloud Messaging (HTTP v1) · backend ═════
   APPEND to the VERY END of Code.gs (after the last block), then:
   1) Firebase console > Project settings > Service accounts > Generate new private key (JSON file).
   2) Apps Script > Project Settings > Script properties > add   FCM_SA   = the WHOLE JSON file content.
   3) run setup() once (creates the PushTokens sheet), then Deploy > Manage deployments > Edit > New version.
   4) First deploy re-asks permission (external requests are already approved, nothing new is needed).
   Covers: every sendNotification() (security, location, systems, broadcasts, admin), ASAX ECHO messages + incoming calls, ASAX MAIL new mail. */

Object.assign(SHEETS, { PushTokens: ['Uid', 'Did', 'Token', 'Device', 'CreatedAt', 'LastAt'] });
CTL_.push = /^push(Register|Off|Test)$/;   // admin kill-switch "push"

/* ── Google OAuth token from the service account (cached ~55 min) ── */
function pushSA_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('FCM_SA') || ''); } catch (e) { return null; } }
function pushAccess_() {
  const c = CacheService.getScriptCache(), hit = c.get('fcm_at'); if (hit) return hit;
  const sa = pushSA_(); if (!sa || !sa.private_key) return '';
  const b64 = function (s) { return Utilities.base64EncodeWebSafe(s).replace(/=+$/, ''); }, now = Math.floor(Date.now() / 1000);
  const un = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const sig = Utilities.base64EncodeWebSafe(Utilities.computeRsaSha256Signature(un, sa.private_key)).replace(/=+$/, '');
  const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', muteHttpExceptions: true, payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: un + '.' + sig } });
  if (r.getResponseCode() !== 200) { Logger.log('FCM auth failed: ' + r.getContentText().slice(0, 200)); return ''; }
  const t = JSON.parse(r.getContentText()).access_token; c.put('fcm_at', t, 3300); return t;
}

/* ── send: uid = user id, '*' = everyone. o = { url, tag, kind, urgent } ── */
function pushTo_(uid, title, body, o) {
  o = o || {};
  if (ctlCfg_().push) return;
  const sa = pushSA_(); if (!sa) return;
  const at = pushAccess_(); if (!at) return;
  const seen = {}, rows = table_('PushTokens').filter(function (r) { if ((uid !== '*' && r.Uid !== uid) || seen[r.Token]) return false; seen[r.Token] = 1; return true; }).slice(0, 400);
  if (!rows.length) return;
  const data = { title: str_(title, 100), body: str_(body, 240), url: o.url || '/', tag: o.tag || '', kind: o.kind || 'info', ts: String(Date.now()) };
  const url = 'https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send', dead = [];
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50), res = UrlFetchApp.fetchAll(batch.map(function (r) {
      return { url: url, method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + at },
        payload: JSON.stringify({ message: { token: r.Token, data: data, webpush: { headers: { Urgency: o.urgent ? 'high' : 'normal', TTL: o.urgent ? '60' : '86400' } } } }) };
    }));
    res.forEach(function (x, j) { const c = x.getResponseCode(); if (c === 404 || (c === 400 && /UNREGISTERED|INVALID_ARGUMENT.*token/i.test(x.getContentText()))) dead.push(batch[j].Token); });
  }
  if (dead.length) lock_(function () { del_('PushTokens', table_('PushTokens').filter(function (r) { return dead.indexOf(r.Token) >= 0; }).map(function (r) { return r._row; })); });
}
function pushSafe_(uid, title, body, o) { try { pushTo_(uid, title, body, o); } catch (e) { Logger.log('push: ' + e.message); } }

/* ── register / unregister this device ── */
function pushRegister_(p, a) {
  rate_('pkr:' + a.u.Uid, 30, 3600);
  const tok = String(p.fcm || ''); if (!/^[A-Za-z0-9_:\-]{60,400}$/.test(tok)) throw fail_('BAD', 'Invalid push token.');
  const did = a.s.Dev || '', now = Date.now();
  lock_(function () {
    const all = table_('PushTokens'), drop = all.filter(function (r) { return r.Token === tok || (r.Uid === a.u.Uid && did && r.Did === did); }).map(function (r) { return r._row; });
    if (drop.length) del_('PushTokens', drop);
    const mine = table_('PushTokens').filter(function (r) { return r.Uid === a.u.Uid; });
    if (mine.length >= 8) del_('PushTokens', mine.slice(0, mine.length - 7).map(function (r) { return r._row; }));
    add_('PushTokens', { Uid: a.u.Uid, Did: did, Token: tok, Device: str_(p.device || a.s.Device, 120), CreatedAt: now, LastAt: now });
  });
  return { on: true };
}
function pushOff_(p, a) {
  lock_(function () { del_('PushTokens', table_('PushTokens').filter(function (r) { return r.Uid === a.u.Uid && r.Did === (a.s.Dev || ''); }).map(function (r) { return r._row; })); });
  return { on: false };
}
function pushTest_(p, a) {
  rate_('pkt:' + a.u.Uid, 6, 600);
  if (!pushSA_()) throw fail_('BAD', 'Push is not configured on the server yet (FCM_SA missing).');
  pushTo_(a.u.Uid, 'Push notifications are on', 'You will now get ASAX alerts on this device, even when the app is closed.', { tag: 'push-test' });
  return {};
}
Object.assign(PRIVATE, { pushRegister: pushRegister_, pushOff: pushOff_, pushTest: pushTest_ });

/* sign-out removes this device's push token */
(function () {
  const run = PRIVATE.logout;
  PRIVATE.logout = function (p, a) { try { pushOff_(p, a); } catch (e) {} return run(p, a); };
})();

/* ── 1) EVERY in-app notification also becomes a push (security, location, systems, admin broadcasts…) ── */
(function () {
  const run = sendNotification;
  sendNotification = function (title, body, type, to, link, hours) {
    const id = run.apply(this, arguments);
    try {
      const uid = to ? (userBy_('Email', to) || {}).Uid : '*';
      if (uid) pushSafe_(uid, title, body, { url: /^\//.test(link || '') ? link : '/#notifications', tag: 'n-' + id, kind: type === 'alert' ? 'alert' : 'info', urgent: type === 'alert' });
    } catch (e) {}
    return id;
  };
})();

/* ── 2) ASAX ECHO: new messages and incoming calls ── */
(function () {
  const send = PRIVATE.echoSend, call = PRIVATE.echoCallStart;
  PRIVATE.echoSend = function (p, a) {
    const r = send(p, a);
    try {
      const m = r.msg, gr = ecIsG_(m.to), me = a.u.Uid, who = ecName_(me), txt = m.type === 'voice' ? '🎤 Voice message' : String(m.text || '').slice(0, 140);
      if (gr) { const g = ecGroup_(m.to), t = (g ? ecDec_(g.Name) : 'Group') + ' · ' + who; ecMembersOf_(m.to).forEach(function (x) { if (x.Uid !== me) pushSafe_(x.Uid, t, txt, { url: '/#echo', tag: 'echo-' + m.to, kind: 'echo' }); }); }
      else pushSafe_(m.to, who, txt, { url: '/#echo', tag: 'echo-' + me, kind: 'echo' });
    } catch (e) {}
    return r;
  };
  PRIVATE.echoCallStart = function (p, a) {
    const r = call(p, a);
    try { pushSafe_(str_(p.to, 20), 'Incoming ' + (p.kind === 'video' ? 'video' : 'voice') + ' call', ecName_(a.u.Uid) + ' is calling you on ASAX ECHO', { url: '/#echo', tag: 'call', kind: 'call', urgent: true }); } catch (e) {}
    return r;
  };
})();

/* ── 3) ASAX MAIL: every new inbox message (ASAX-to-ASAX and from outside via the webhook) ── */
(function () {
  const run = mlAdd_;
  mlAdd_ = function (uid, box, peer, subject, body) {
    const out = run.apply(this, arguments);
    try { if (box === 'in' && !arguments[5]) pushSafe_(uid, String(peer || 'New mail').replace(/\s*<[^>]*>\s*$/, '').replace(/^"|"$/g, '') || 'New mail', subject || '(no subject)', { url: '/#mail', tag: 'mail', kind: 'mail' }); } catch (e) {}
    return out;
  };
})();

function pushCheck() {
  const sa = pushSA_();
  Logger.log('FCM_SA found: ' + !!sa + (sa ? ' · project: ' + sa.project_id : ''));
  Logger.log('Access token: ' + (pushAccess_() ? 'OK' : 'FAILED'));
  Logger.log('Saved push devices: ' + table_('PushTokens').length);
}

/* ═════ ASAX · new recovery codes with just your password (signed-in account) ═════
   APPEND to the VERY END of Code.gs, then Deploy > Manage deployments > Edit > New version. */
function mfaCodesPw_(p, a) {
  pwOk_(a, p.password); rate_('mfc:' + a.u.Uid, 8, 900);
  if (!mfaOn_(a.u.Uid)) throw fail_('BAD', 'Turn on two-step verification first.');
  const codes = newCodes_(a.u.Uid);   // old codes stop working immediately
  lock_(function () { log_(a.u.Uid, 'mfa_codes', 'Recovery codes regenerated (password)', a.s.Device); });
  try { mail_(a.u.Email, 'New recovery codes created', 'Recovery codes replaced', 'New recovery codes were generated for your ASAX ACCOUNT and the old ones stopped working. If this wasn\'t you, reset your password immediately.'); } catch (e) {}
  return { codes: codes };
}
SENSITIVE.push('mfaCodesPw');
Object.assign(PRIVATE, { mfaCodesPw: mfaCodesPw_ });

/* ═════ ASAX ACCOUNT · receive push/notifications from registered systems (ASAX FINANCE / ASAX PAY) ═════
   APPEND to the VERY END of the ASAX ACCOUNT Code.gs (after push-backend.gs), then
   Deploy > Manage deployments > Edit > New version.
   The system proves itself with its service secret (the same one it uses for verifyTicket). Each item becomes an in-app
   notification AND a Firebase push to that person's ASAX ACCOUNT devices. */
function servicePush_(p) {
  rate_('spush', 300, 600);
  const s = svcBy_(p.service);
  if (!s || !safeEq_(s.Secret, String(p.secret || ''))) throw fail_('SERVICE', 'Service not authorised.');
  const c = CacheService.getScriptCache(); let sent = 0;
  (Array.isArray(p.items) ? p.items : []).slice(0, 40).forEach(function (it) {
    try {
      const em = str_(it.e, 120).toLowerCase(), key = it.k ? 'sp:' + s.Id + ':' + str_(it.k, 80) : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return;
      if (key && c.get(key)) return;                                   // already delivered
      const u = userBy_('Email', em); if (!u || u.Status !== 'active') return;
      if (key) c.put(key, '1', 21600);
      const t = ['info', 'success', 'warn', 'alert'].indexOf(it.ty) >= 0 ? it.ty : 'info', title = str_(it.t, 90);
      sendNotification(/^ASAX/.test(title) ? title : s.Name + ' · ' + title, str_(it.b, 300), t, em, '/#notifications');
      sent++;
    } catch (e) { Logger.log('servicePush: ' + e.message); }
  });
  return { sent: sent };
}
Object.assign(PUBLIC, { servicePush: servicePush_ });

/* ═════ ASAX ACCOUNT · servicePush_ upgrade (bulk, per-person dedupe, one push per person) ═════
   APPEND to the VERY END of Code.gs (after everything else). Do NOT delete or edit anything above.
   Apps Script keeps the LAST declaration of a function, so this replaces the old servicePush_ and the
   existing line  Object.assign(PUBLIC, { servicePush: servicePush_ });  automatically picks it up.
   Then: Deploy > Manage deployments > Edit > New version. */

function addMany_(name, objs) {   // one sheet write for many rows
  if (!objs.length) return;
  delete MEMO[name];
  const sh = ss_().getSheetByName(name), cols = SHEETS[name];
  sh.getRange(sh.getLastRow() + 1, 1, objs.length, cols.length)
    .setValues(objs.map(function (o) { return cols.map(function (k) { return o[k] === undefined ? '' : o[k]; }); }));
}

function servicePush_(p) {
  rate_('spush', 300, 600);
  const s = svcBy_(p.service);
  if (!s || !safeEq_(s.Secret, String(p.secret || ''))) throw fail_('SERVICE', 'Service not authorised.');
  const t0 = Date.now(), BUDGET = 200000, MAX = 1000, c = CacheService.getScriptCache();
  const items = (Array.isArray(p.items) ? p.items : []).slice(0, MAX);

  // 1) one pass over users, one cache lookup for all dedupe keys
  const byEmail = {}; table_('Users').forEach(function (u) { if (u.Status === 'active') byEmail[String(u.Email).toLowerCase()] = u; });
  const list = [];
  items.forEach(function (it) {
    const em = str_(it && it.e, 120).toLowerCase(); if (!byEmail[em]) return;
    list.push({ it: it, u: byEmail[em], key: it.k ? 'sp:' + sha_(s.Id + '|' + em + '|' + str_(it.k, 80)).slice(0, 40) : '' });
  });
  const keys = list.filter(function (x) { return x.key; }).map(function (x) { return x.key; });
  const seen = keys.length ? c.getAll(keys) : {};
  const fresh = list.filter(function (x) { return !(x.key && seen[x.key]); });

  // 2) all in-app notifications in ONE sheet write
  const now = Date.now(), rows = [], done = {}, perUser = {};
  fresh.forEach(function (x, i) {
    const it = x.it, t = ['info', 'success', 'warn', 'alert'].indexOf(it.ty) >= 0 ? it.ty : 'info', title = str_(it.t, 90), full = /^ASAX/.test(title) ? title : s.Name + ' · ' + title;
    rows.push({ Id: 'N' + (now + i).toString(36) + Utilities.getUuid().slice(0, 4), Uid: x.u.Uid, Title: str_(full, 100), Body: str_(it.b, 300), Type: t, Link: '/#notifications', CreatedAt: now + i, ExpiresAt: '' });
    if (x.key) done[x.key] = '1';
    const g = perUser[x.u.Uid] || (perUser[x.u.Uid] = { n: 0, title: '', body: '', alert: false });
    g.n++; g.title = str_(full, 100); g.body = str_(it.b, 240); if (t === 'alert') g.alert = true;
  });
  lock_(function () { addMany_('Notifs', rows); });
  if (keys.length) c.putAll(done, 21600);   // marked delivered only after the write succeeded

  // 3) ONE push per person (a burst becomes "12 new updates"), stops before the time limit
  const uids = Object.keys(perUser); let pushed = 0, left = 0;
  uids.forEach(function (uid) {
    if (Date.now() - t0 > BUDGET) { left++; return; }
    const g = perUser[uid];
    pushSafe_(uid, g.n === 1 ? g.title : g.n + ' new updates · ' + s.Name, g.n === 1 ? g.body : 'Latest: ' + g.title, { url: '/#notifications', tag: 'sp-' + s.Id, kind: g.alert ? 'alert' : 'info', urgent: g.alert });
    pushed++;
  });
  return { received: items.length, saved: rows.length, duplicates: list.length - fresh.length, unknownEmail: items.length - list.length, pushed: pushed, pushSkipped: left };
}

/* ═════ ASAX PUSH v2 · lead-dev upgrade of the Firebase layer ═════
   APPEND to the VERY END of Code.gs (after servicepush-upgrade.gs). Do not edit anything above it.
   Then: 1) run pushV2Install() once   2) Deploy > Manage deployments > Edit > New version.
   Adds: per-user notification types (mail / echo / calls / pay / location / system; security alerts can never be turned off),
   mail push that respects Blocked, Muted aliases and "VIP only" and collapses bursts, missed-call + "call ended" pushes,
   ECHO group request / added / approved pushes, security events that were email-only, SOS push to emergency contacts that
   have an ASAX account, follow-up reminders and deletion countdown from a 5-minute server trigger, "location sharing paused". */

let _PUSH_MUTE = false;
const PCATS_ = ['mail', 'echo', 'calls', 'pay', 'location', 'system'];

/* ── category + per-user settings ── */
function pushCat_(title, o) {
  o = o || {}; const k = o.kind || '', t = String(o.tag || ''), ti = String(title || '');
  if (o.cat) return o.cat;
  if (k === 'mail') return 'mail';
  if (k === 'call' || k === 'callend') return 'calls';
  if (k === 'echo') return 'echo';
  if (/^sp-(finance|pay)/.test(t)) return 'pay';
  if (k === 'alert') return 'security';
  if (/^(Arrived at|Left |Low battery|Location )/.test(ti)) return 'location';
  if (/^(Password|Two-step|Recovery|Account|New device|Passkey|Sign-in|Sentinel)/.test(ti)) return 'security';
  return 'system';
}
function pushCfgMap_() { const m = {}; table_('Prefs').forEach(function (r) { if (r.Key === 'pushcfg') m[r.Uid] = jp2_(r.Val); }); return m; }

/* replaces pushTo_: same delivery, now skips people who turned that type off, and supports quiet follow-ups */
function pushTo_(uid, title, body, o) {
  o = o || {};
  if (_PUSH_MUTE || ctlCfg_().push) return;
  const sa = pushSA_(); if (!sa) return;
  const at = pushAccess_(); if (!at) return;
  const cat = pushCat_(title, o), cfg = pushCfgMap_(), seen = {};
  const rows = table_('PushTokens').filter(function (r) {
    if ((uid !== '*' && r.Uid !== uid) || seen[r.Token]) return false;
    const c = cfg[r.Uid]; if (cat !== 'security' && c && Array.isArray(c.off) && c.off.indexOf(cat) >= 0) return false;
    seen[r.Token] = 1; return true;
  }).slice(0, 400);
  if (!rows.length) return;
  const data = { title: str_(title, 100), body: str_(body, 240), url: o.url || '/', tag: o.tag || '', kind: o.kind || 'info', quiet: o.quiet ? '1' : '0', ts: String(Date.now()) };
  const url = 'https://fcm.googleapis.com/v1/projects/' + sa.project_id + '/messages:send', dead = [];
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50), res = UrlFetchApp.fetchAll(batch.map(function (r) {
      return { url: url, method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + at },
        payload: JSON.stringify({ message: { token: r.Token, data: data, webpush: { headers: { Urgency: o.urgent ? 'high' : 'normal', TTL: o.urgent ? '60' : '86400' } } } }) };
    }));
    res.forEach(function (x, j) { const c = x.getResponseCode(); if (c === 404 || (c === 400 && /UNREGISTERED|INVALID_ARGUMENT.*token/i.test(x.getContentText()))) dead.push(batch[j].Token); });
  }
  if (dead.length) lock_(function () { del_('PushTokens', table_('PushTokens').filter(function (r) { return dead.indexOf(r.Token) >= 0; }).map(function (r) { return r._row; })); });
}

function pushPrefs_(p, a) {
  const uid = a.u.Uid;
  if (p.set === true) {
    const off = (Array.isArray(p.off) ? p.off : []).map(String).filter(function (c, i, s) { return PCATS_.indexOf(c) >= 0 && s.indexOf(c) === i; });
    prefSet_(uid, 'pushcfg', JSON.stringify({ off: off, mailVip: p.mailVip === true }));
  }
  const c = jp2_(prefGet_(uid, 'pushcfg'));
  return { off: Array.isArray(c.off) ? c.off : [], mailVip: !!c.mailVip };
}
Object.assign(PRIVATE, { pushPrefs: pushPrefs_ });

/* one-time marks that survive cache expiry (deletion countdown, device unlocked) */
function markOnce_(uid, key) {
  const m = jp2_(prefGet_(uid, 'pushmark')), now = Date.now();
  if (m[key]) return false;
  Object.keys(m).forEach(function (k) { if (now - m[k] > 60 * 864e5) delete m[k]; });
  m[key] = now; const ks = Object.keys(m); if (ks.length > 40) ks.sort(function (x, y) { return m[x] - m[y]; }).slice(0, ks.length - 40).forEach(function (k) { delete m[k]; });
  prefSet_(uid, 'pushmark', JSON.stringify(m)); return true;
}

/* ── MAIL: respect Blocked / Muted alias / VIP-only, and collapse bursts into one quiet update ── */
function mailMetaOf_(uid) {
  const o = { Vip: {}, Blk: {}, Mute: {}, Tasks: [] };
  try { table_('MailMeta').forEach(function (r) { if (r.Uid !== uid || !o.hasOwnProperty(r.Key)) return; try { const v = JSON.parse(String(r.Val).slice(2)); if (v && typeof v === 'object') o[r.Key] = v; } catch (e) {} }); } catch (e) {}
  return o;
}
function mailPush_(uid, peer, subject, handle) {
  const cfg = jp2_(prefGet_(uid, 'pushcfg')), meta = mailMetaOf_(uid);
  const m = /([^<>\s,"]+@[^<>\s,"]+)/.exec(String(peer || '')), from = m ? m[1].toLowerCase().replace(/>$/, '') : '';
  const name = String(peer || 'New mail').replace(/\s*<[^>]*>\s*$/, '').replace(/^"|"$/g, '') || 'New mail';
  if (from && meta.Blk[from]) return;
  if (handle && meta.Mute[String(handle).toLowerCase()]) return;
  if (cfg.mailVip && !(from && meta.Vip[from])) return;
  const c = CacheService.getScriptCache(), k = 'pm:' + uid, n = (+c.get(k) || 0) + 1; c.put(k, String(n), 90);
  const burst = n > 1;
  pushSafe_(uid, burst ? n + ' new emails' : name, burst ? 'Latest: ' + name + ' · ' + (subject || '(no subject)') : (subject || '(no subject)'), { url: '/#mail', tag: 'mail', kind: 'mail', quiet: burst });
}
(function () {
  const run = mlAdd_;   // the push-enabled version from the first push block
  mlAdd_ = function (uid, box, peer, subject, body, read) {
    let out; _PUSH_MUTE = true; try { out = run.apply(this, arguments); } finally { _PUSH_MUTE = false; }   // silence the old unfiltered push
    try { if (box === 'in' && !read) mailPush_(uid, peer, subject, arguments[7]); } catch (e) {}
    return out;
  };
})();

/* ── ECHO: missed calls, "call ended" (dismisses the ringing notification), groups ── */
function callMissedPush_(c) {
  const ch = CacheService.getScriptCache(), k = 'cm:' + c.Id; if (ch.get(k)) return; ch.put(k, '1', 3600);
  pushSafe_(c.Callee, '', '', { kind: 'callend', tag: 'call' });
  pushSafe_(c.Callee, 'Missed ' + (c.Kind === 'video' ? 'video' : 'voice') + ' call', ecName_(c.Caller) + ' tried to call you on ASAX ECHO', { url: '/#echo', tag: 'missed-' + c.Id, kind: 'echo', cat: 'calls' });
}
(function () {
  const start = PRIVATE.echoCallStart, end = PRIVATE.echoCallEnd, poll = PRIVATE.echoPoll, gj = PRIVATE.echoGroupJoin, ga = PRIVATE.echoGroupAdd, gc = PRIVATE.echoGroupCreate, gp = PRIVATE.echoGroupApprove;
  const gname = function (gid) { const g = ecGroup_(gid); return g ? ecDec_(g.Name) : 'Group'; };

  PRIVATE.echoCallStart = function (p, a) {   // remember the call so polling only checks for a timeout while one is ringing
    const r = start(p, a); try { CacheService.getScriptCache().put('rg:' + a.u.Uid, String(r.id), 120); } catch (e) {} return r;
  };
  PRIVATE.echoCallEnd = function (p, a) {
    let was = null; try { was = table_('EchoCalls').filter(function (c) { return c.Id === str_(p.id, 40) && c.Caller === a.u.Uid && String(c.Status) === 'ringing'; })[0]; } catch (e) {}
    const snap = was ? { Id: was.Id, Caller: was.Caller, Callee: was.Callee, Kind: was.Kind } : null;
    const r = end(p, a); try { if (snap) callMissedPush_(snap); CacheService.getScriptCache().remove('rg:' + a.u.Uid); } catch (e) {} return r;
  };
  PRIVATE.echoPoll = function (p, a) {
    const ch = CacheService.getScriptCache(), id = ch.get('rg:' + a.u.Uid);
    const r = poll(p, a);
    if (id) try {   // caller's call timed out unanswered
      const row = table_('EchoCalls').filter(function (c) { return c.Id === id; })[0];
      if (row && String(row.Status) === 'missed' && row.Caller === a.u.Uid) { callMissedPush_({ Id: row.Id, Caller: row.Caller, Callee: row.Callee, Kind: row.Kind }); ch.remove('rg:' + a.u.Uid); }
    } catch (e) {}
    return r;
  };
  PRIVATE.echoGroupJoin = function (p, a) {
    const r = gj(p, a);
    try { if (r && r.status === 'requested' && r.id) { const k = 'gr:' + r.id + ':' + a.u.Uid, c = CacheService.getScriptCache();
      if (!c.get(k)) { c.put(k, '1', 3600); ecMembersOf_(r.id).forEach(function (m) { if (m.Role === 'owner' || m.Role === 'admin') pushSafe_(m.Uid, gname(r.id), ecName_(a.u.Uid) + ' asked to join', { url: '/#echo', tag: 'greq-' + r.id, kind: 'echo' }); }); } } } catch (e) {}
    return r;
  };
  PRIVATE.echoGroupAdd = function (p, a) {
    const gid = str_(p.id, 24), before = {}; try { ecMembersOf_(gid).forEach(function (m) { before[m.Uid] = 1; }); } catch (e) {}
    const r = ga(p, a);
    try { ecMembersOf_(gid).forEach(function (m) { if (!before[m.Uid] && m.Uid !== a.u.Uid) pushSafe_(m.Uid, gname(gid), ecName_(a.u.Uid) + ' added you to the group', { url: '/#echo', tag: 'gadd-' + gid, kind: 'echo' }); }); } catch (e) {}
    return r;
  };
  PRIVATE.echoGroupCreate = function (p, a) {
    const r = gc(p, a);
    try { const gid = r.group.uid; ecMembersOf_(gid).forEach(function (m) { if (m.Uid !== a.u.Uid) pushSafe_(m.Uid, gname(gid), ecName_(a.u.Uid) + ' added you to the group', { url: '/#echo', tag: 'gadd-' + gid, kind: 'echo' }); }); } catch (e) {}
    return r;
  };
  PRIVATE.echoGroupApprove = function (p, a) {
    const gid = str_(p.id, 24), tu = str_(p.uid, 20), r = gp(p, a);
    try { if (p.yes && tu && ecMemOk_(gid, tu)) pushSafe_(tu, gname(gid), 'Your request to join was approved', { url: '/#echo', tag: 'gok-' + gid, kind: 'echo' }); } catch (e) {}
    return r;
  };
})();

/* ── SECURITY events that were email-only ── */
(function () {
  const cp = PRIVATE.changePassword, md = PRIVATE.mfaDisable, rf = PUBLIC.recoverFinish, lg = PUBLIC.login, sos = PRIVATE.geoSos;
  PRIVATE.changePassword = function (p, a) { const r = cp(p, a); try { sendNotification('Password changed', 'Your password was changed and your other devices were signed out.', 'warn', a.u.Email); } catch (e) {} return r; };
  PRIVATE.mfaDisable = function (p, a) { const r = md(p, a); try { sendNotification('Two-step verification turned off', 'If this wasn’t you, reset your password immediately.', 'warn', a.u.Email); } catch (e) {} return r; };
  PUBLIC.recoverFinish = function (p) { const r = rf(p); try { sendNotification('Password reset', 'Your ASAX ACCOUNT password was reset and all devices were signed out. If this wasn’t you, act now.', 'alert', email_(p.email)); } catch (e) {} return r; };
  PUBLIC.login = function (p) {
    try { return lg(p); } catch (err) {
      try { if (err && err.code === 'LOGIN') {   // this attempt just triggered the lock
        const u = userBy_('Email', str_(p.email, 120).toLowerCase()), c = CacheService.getScriptCache();
        if (u && u.Status === 'active' && u.LockUntil && u.LockUntil > Date.now() && !c.get('lkn:' + u.Uid)) { c.put('lkn:' + u.Uid, '1', 600); sendNotification('Account temporarily locked', 'Too many incorrect passwords. Sign-in is paused for ' + APP.LOCK_MIN + ' minutes.', 'alert', u.Email); } } } catch (e) {}
      throw err;
    }
  };
  /* SOS: contacts who have an ASAX account get an urgent push + in-app alert (everyone still gets the email) */
  PRIVATE.geoSos = function (p, a) {
    const r = sos(p, a);
    try { if (r && r.sos === true && r.token) {
      const who = ((a.u.FirstName || '') + ' ' + (a.u.LastName || '')).trim() || 'Someone';
      geoContactsOf_(a.u.Uid).forEach(function (em) { const u = userBy_('Email', em); if (u && u.Status === 'active') { try { sendNotification('SOS · ' + who + ' needs help', who + ' triggered an SOS and is sharing live location with you. Tap to open.', 'alert', em, '/location.html#view=' + r.uid + '.' + r.token, 6); } catch (e) {} } });
    } } catch (e) {}
    return r;
  };
})();

/* ── server trigger: things that must happen even when nobody has the app open ── */
function pushV2Install() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pushSweep') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pushSweep').timeBased().everyMinutes(5).create();
  Logger.log('Push sweep installed (every 5 minutes).');
}
function pushSweep() {
  MEMO = {};
  const now = Date.now(), c = CacheService.getScriptCache(), once = function (k, ttl) { if (c.get(k)) return false; c.put(k, '1', ttl); return true; };

  /* mail follow-ups that came due (synced from the app's to-do list) */
  try { table_('MailMeta').forEach(function (r) {
    if (r.Key !== 'Tasks') return; let L = []; try { L = JSON.parse(String(r.Val).slice(2)); } catch (e) {}
    (Array.isArray(L) ? L : []).forEach(function (x) {
      if (!x || x.done || !x.at || x.at > now || x.at < now - 5 * 3600000) return;
      if (once('td:' + sha_(r.Uid + '|' + x.t + '|' + x.at).slice(0, 24), 21600)) pushSafe_(r.Uid, 'Follow-up due', str_(x.t, 160), { url: '/#mail', tag: 'task', kind: 'mail' });
    });
  }); } catch (e) {}

  /* account deletion countdown: 5 days and 1 day left */
  try { table_('Users').forEach(function (u) {
    if (u.Status !== 'deleted' || !u.DeletedAt) return; const left = APP.RECOVER_DAYS * 864e5 - (now - Number(u.DeletedAt)); if (left <= 0) return;
    const d = Math.ceil(left / 864e5), lvl = d <= 1 ? 'del1' : d <= 5 ? 'del5' : ''; if (!lvl) return;
    if (markOnce_(u.Uid, lvl + ':' + u.DeletedAt)) pushSafe_(u.Uid, 'Your account will be deleted in ' + d + (d === 1 ? ' day' : ' days'), 'Sign in at accounts.asax.co.ke and choose “Restore account” to keep it.', { url: '/', tag: 'del', kind: 'info' });
  }); } catch (e) {}

  /* a new device finished its 24 h cooling period */
  try { table_('Devices').forEach(function (d) {
    if (d.Trusted !== '1' || !d.FirstAt) return; const t = Number(d.FirstAt) + APP.COOL_H * 3600000; if (t > now || t < now - 3600000) return;
    if (devRows_(d.Uid).filter(function (x) { return x.Trusted === '1'; }).length < 2) return;
    const u = userBy_('Uid', d.Uid); if (!u || u.Status !== 'active') return;
    if (markOnce_(d.Uid, 'cool:' + String(d.Did).slice(0, 10))) sendNotification('New device unlocked', str_(d.Name, 80) + ' can now change sensitive settings.', 'info', u.Email);
  }); } catch (e) {}

  /* location sharing went quiet while someone holds a live link */
  try { table_('Live').forEach(function (r) {
    const age = now - Number(r.At); if (age > 5 * 3600000) return;
    const cfg = geoCfg_(r.Uid); if (cfg.mode === 'off' || cfg.mode === 'once') return;
    if (age < Math.max(15 * 60000, cfg.mode === 'interval' ? cfg.every * 3000 : 0)) return;
    if (!geoLinksOf_(r.Uid).length) return;
    if (!once('gs:' + r.Uid + ':' + String(r.Did).slice(0, 10) + ':' + Math.floor(Number(r.At) / 60000), 21600)) return;
    const u = userBy_('Uid', r.Uid); if (u && u.Status === 'active') sendNotification('Location sharing paused', str_(r.Device, 60) + ' stopped updating. It may be offline, out of battery, or the app was closed.', 'warn', u.Email);
  }); } catch (e) {}
}
