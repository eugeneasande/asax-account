/* ASAX ADMIN · Control tab */
(function () {
  var D = null, sel = '';
  var NAMES = { signups: 'New sign-ups', passkeys: 'Passkeys', qr: 'QR sign-in', mail: 'Mail (all)', mailSend: 'Sending mail', echo: 'Echo', calls: 'Echo calls', notes: 'Notes', location: 'Location', photos: 'Photo uploads', payShare: 'Pay share links', developers: 'Developer systems', sso: 'Sign in with ASAX', maintenance: 'Maintenance mode', pay: 'ASAX PAY', vault: 'Vault', magic: 'Magic links' };
  var FORCE = { mfa: 'Turn off two-step', passkeys: 'Delete passkeys', devices: 'Reset devices and sign out', cooling: 'Skip 24 h device wait', photo: 'Remove photo', location: 'Stop location sharing' };
  var btn = function (label, cls, data) { return '<button class="btn ' + cls + '" ' + Object.keys(data).map(function (k) { return 'data-' + k + '="' + esc(data[k]) + '"'; }).join(' ') + '>' + esc(label) + '</button> '; };
  var card = function (title, html) { return '<div class="card mt"><h3>' + title + '</h3><div class="mt">' + html + '</div></div>'; };

  function view() {
    if (!D) return '<div class="card">Loading…</div>';
    var users = (ST.users && ST.users.users) || [], u = users.filter(function (x) { return x.uid === sel; })[0];
    var mine = (D.blocked.filter(function (x) { return x.uid === sel; })[0] || {}).off || [], s = D.sent;
    var h = card('Site-wide switches', D.features.map(function (f) { var off = !!D.flags[f];
      var label = f === 'maintenance' ? NAMES[f] + (off ? ': on' : ': off') : (NAMES[f] || f) + (off ? ': off' : ': on');
      return btn(label, off ? 'd' : '', { set: f, off: off ? '' : '1' }); }).join(''));

    h += card('One user', '<input id="ctlq" list="ctlu" placeholder="Type an email, then press Enter"><datalist id="ctlu">' + users.map(function (x) { return '<option value="' + esc(x.email) + '">'; }).join('') + '</datalist>' +
      (u ? '<p class="sub mt">' + esc(u.email) + '</p><div class="mt">' + D.features.filter(function (f) { return f !== 'maintenance' && f !== 'signups'; }).map(function (f) { var off = mine.indexOf(f) >= 0;
        return btn((NAMES[f] || f) + (off ? ': blocked' : ': allowed'), off ? 'd' : '', { set: f, off: off ? '' : '1', uid: sel }); }).join('') + '</div><h3 class="mt">Force override</h3><div class="mt">' +
        Object.keys(FORCE).map(function (k) { return btn(FORCE[k], 'd', { force: k, uid: sel }); }).join('') + btn('Freeze', 'd', { sent: 'freeze', uid: sel }) + btn('Unfreeze and clear threat', '', { sent: 'unfreeze', uid: sel }) + '</div>' : ''));

    h += card('Mail addresses (' + D.boxes.length + ')', D.boxes.map(function (b) { return '<div class="row mt" style="justify-content:space-between"><span>' + esc(b.h + '@' + D.domain) + ' · ' + esc(b.email) + '</span>' + btn('Remove', 'd', { force: 'mailbox', uid: b.uid, h: b.h }) + '</div>'; }).join('') || 'No addresses yet.');

    h += card('Sentinel: threat level ' + s.defcon.lvl, [0, 1, 2, 3].map(function (n) { return btn('Level ' + n, s.defcon.lvl === n ? 'p' : '', { sent: 'defcon', level: n }); }).join('') +
      '<div class="row mt"><input id="ctlban" placeholder="IP address to block">' + btn('Block IP', 'd', { ban: '1' }) + '</div>' +
      s.bans.map(function (b) { return '<div class="row mt" style="justify-content:space-between"><span>' + esc(b.key) + ' · ' + esc(b.why) + '</span>' + btn('Unblock', '', { sent: 'unban', key: b.key }) + '</div>'; }).join('') +
      s.states.map(function (x) { return '<div class="row mt" style="justify-content:space-between"><span>' + esc(x.email) + ' · level ' + x.level + ' · ' + esc(x.why) + '</span>' + btn('Clear', '', { sent: 'clear', uid: x.uid }) + '</div>'; }).join(''));
    h += card('Sentinel events', tbl(s.events.slice(0, 40), [['When', 't', fmt], ['User', 'email'], ['Kind', 'kind'], ['Detail', 'detail'], ['IP', 'ip']]));
    return h;
  }
  function load() { return api('admCtl').then(function (d) { D = d; if (V === 'ctl') paint(); }).catch(function (e) { toast(e.message); }); }
  function run(action, data) { api(action, data).then(function () { toast('Done'); return load(); }).catch(function (e) { toast(e.message); }); }

  TABS.ctl = 'Control';
  var nb = document.createElement('button'); nb.dataset.v = 'ctl'; nb.textContent = 'Control'; nb.onclick = function () { go('ctl'); load(); }; $('#nav').appendChild(nb);
  var body0 = body; body = function () { return V === 'ctl' ? view() : body0(); };

  app.addEventListener('change', function (e) {
    if (e.target.id !== 'ctlq') return;
    var u = ((ST.users && ST.users.users) || []).filter(function (x) { return x.email.toLowerCase() === e.target.value.trim().toLowerCase(); })[0];
    sel = u ? u.uid : ''; if (!u) toast('User not found'); paint();
  });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || V !== 'ctl') return; var d = b.dataset;
    if (d.set) { if (!d.off || confirm('Turn off ' + NAMES[d.set] + (d.uid ? ' for this user?' : (d.set === 'maintenance' ? '?' : ' for everyone?')))) run('admCtlSet', { feature: d.set, uid: d.uid || '', off: d.set === 'maintenance' ? !D.flags.maintenance : !!d.off }); }
    else if (d.force) { if (confirm((FORCE[d.force] || 'Remove this mail address') + '?')) run('admForce', { uid: d.uid, kind: d.force, h: d.h }); }
    else if (d.sent) { if (confirm('Apply ' + d.sent + '?')) run('sentAdmin', { kind: d.sent, uid: d.uid, key: d.key, level: d.level, minutes: 60 }); }
    else if (d.ban) { var ip = $('#ctlban').value.trim(); if (ip && confirm('Block ' + ip + '?')) run('sentAdmin', { kind: 'ban', type: 'ip', value: ip }); }
  });
  if (location.hash === '#ctl') { V = 'ctl'; paint(); }
  if (!dead) load();
})();
