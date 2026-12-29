/* ASAX ADMIN · Manage tab (magic links, vault, PAY, Echo, systems, notifications) */
(function () {
  var D = null, M = [], made = '';
  var card = function (t, h) { return '<div class="card mt"><h3>' + t + '</h3><div class="mt">' + h + '</div></div>'; };
  var btn = function (label, kind, id, cls) { return '<button class="btn ' + (cls || '') + '" data-k="' + esc(label + id) + '" data-do="' + kind + '" data-id="' + esc(id) + '">' + esc(label) + '</button> '; };
  var line = function (text, buttons) { return '<div class="row mt" style="justify-content:space-between"><span>' + esc(text) + '</span><span>' + buttons + '</span></div>'; };
  var opts = function (list) { return list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); };

  function view() {
    if (!D) return '<div class="card">Loading…</div>';
    var users = (ST.users && ST.users.users) || [];
    var h = card('Magic links', '<input id="mgE" list="mgU" placeholder="User’s email"><datalist id="mgU">' + users.map(function (u) { return '<option value="' + esc(u.email) + '">'; }).join('') + '</datalist>' +
      '<div class="row mt"><label>Link valid <select id="mgV">' + opts([[60, '1 hour'], [15, '15 minutes'], [1440, '1 day'], [10080, '7 days']]) + '</select></label><label>Signed in for <select id="mgS">' + opts([[480, '8 hours'], [60, '1 hour'], [1440, '1 day'], [43200, '30 days']]) + '</select></label><label>Uses <select id="mgN">' + opts([[1, '1'], [3, '3'], [10, '10']]) + '</select></label></div>' +
      '<div class="row mt"><label><input type="checkbox" id="mgT"> Trust the device</label><label><input type="checkbox" id="mgM" checked> Email it to the user</label><button class="btn p" data-do="magic">Make link</button></div>' +
      (made ? '<input class="mt" readonly value="' + esc(made) + '" onfocus="this.select()">' : '') +
      M.map(function (l) { return line(l.email + ' · ' + l.status + ' · ' + l.uses + '/' + l.max + ' · expires ' + fmt(l.exp), l.status === 'active' ? (l.url ? btn('Copy', 'copy', l.id) : '') + btn('Cancel', 'revoke', l.id, 'd') : ''); }).join(''));

    h += card('ASAX PAY', '<select id="payU">' + users.map(function (u) { return '<option value="' + esc(u.uid) + '">' + esc(u.email) + '</option>'; }).join('') + '</select> ' + btn('Turn on', 'payOn', '') + btn('Turn off', 'payOff', '', 'd') +
      '<p class="sub mt">To stop someone turning it back on, block “ASAX PAY” in the Control tab.</p>');
    h += card('Vaults', D.vaults.map(function (v) { return line(v.email + ' · ' + v.items + ' items', btn('Erase', 'vaultErase', v.uid, 'd')); }).join('') || 'No vaults yet.');
    h += card('Echo usernames', D.names.map(function (n) { return line('@' + n.name + ' · ' + n.email, btn('Release', 'echoName', n.uid, 'd')); }).join('') || 'None yet.');
    h += card('Echo groups', D.groups.map(function (g) { return line(g.name + ' · ' + g.members + ' members · ' + g.owner, btn('Delete', 'echoGroup', g.id, 'd')); }).join('') || 'None yet.');
    h += card('Developer systems', D.systems.map(function (s) { return line(s.name + ' · ' + s.owner, s.owner === 'system' ? 'Built in' : btn('New secret', 'svcSecret', s.id) + btn('Delete', 'svcDelete', s.id, 'd')); }).join(''));
    h += card('Notifications', D.notifs.map(function (n) { return line(n.title + ' · ' + n.to + ' · ' + fmt(n.at), btn('Delete', 'notifDelete', n.id, 'd')); }).join('') || 'None.');
    return h;
  }
  function fail(e) { toast(e.message); }
  function load() {
    return Promise.all([api('admMore'), api('admMagicList')]).then(function (r) { D = r[0]; M = r[1].links; if (V === 'man') paint(); }).catch(fail);
  }

  /* the OTP monitor is gone: codes are no longer stored */
  delete TABS.otp; delete KEY.otp; var i = ALL.indexOf('otp'); if (i >= 0) ALL.splice(i, 1);
  var ob = document.querySelector('#nav [data-v="otp"]'); if (ob) ob.remove();

  TABS.man = 'Manage';
  var nb = document.createElement('button'); nb.dataset.v = 'man'; nb.textContent = 'Manage'; nb.onclick = function () { go('man'); load(); }; $('#nav').appendChild(nb);
  var body0 = body; body = function () { return V === 'man' ? view() : body0(); };

  app.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-do]'); if (!b || V !== 'man') return;
    var k = b.dataset.do, id = b.dataset.id;
    if (k === 'magic') {
      return api('admMagicMake', { email: $('#mgE').value.trim(), validMin: +$('#mgV').value, sessionMin: +$('#mgS').value, maxUses: +$('#mgN').value, trust: $('#mgT').checked, send: $('#mgM').checked })
        .then(function (r) { made = r.url; toast(r.emailed ? 'Link made and emailed' : 'Link made'); return load(); }).catch(fail);
    }
    if (k === 'copy') { var l = M.filter(function (x) { return x.id === id; })[0]; return navigator.clipboard.writeText(l.url).then(function () { toast('Copied'); }, fail); }
    if (k === 'payOn' || k === 'payOff') id = $('#payU').value;
    if (k === 'vaultErase') {
      var v = D.vaults.filter(function (x) { return x.uid === id; })[0];
      if (prompt('This permanently deletes the vault. Type ' + v.email + ' to confirm.') !== v.email) return;
    } else if (!confirm(b.textContent + '?')) return;
    api(k === 'revoke' ? 'admMagicRevoke' : 'admDo', { kind: k, id: id }).then(function () { toast('Done'); return load(); }).catch(fail);
  });
  if (location.hash === '#man') V = 'man';
  if (V === 'otp') V = 'over';
  if (!dead) { paint(); load(); }
})();
