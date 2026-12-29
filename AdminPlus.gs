/* ═════ ASAX ADMIN PLUS · new script file "AdminPlus", LAST in the file list (below Code.gs, Vault, MagicLink) ═════ */
Object.assign(CTL_, { pay: /^(prefSet|shareMake)$/, vault: /^vault/, magic: /^magic/ });

const apPrefs0_ = prefs_;   // PAY off (site-wide or one user) also shows as off in the app
prefs_ = function (p, a) { const o = apPrefs0_(p, a); if (ctlCfg_().pay || ctlUserOff_(a.u.Uid).indexOf('pay') >= 0) o.pay = 0; return o; };
PRIVATE.prefs = prefs_;
const apMagic0_ = PUBLIC.magicUse;
PUBLIC.magicUse = function (p) { const r = mgRow_(p.id, p.token); if (r) ctlCheck_('magicUse', ctlUserOff_(r.Uid)); return apMagic0_(p); };
const apPurge0_ = PRIVATE.admPurge;
PRIVATE.admPurge = function (p, a) {
  const out = apPurge0_(p, a), id = str_(p.uid, 20);   // only reached if the purge passed its own checks
  lock_(function () { vaultPurge_(id); const m = table_('MagicLinks').filter(function (r) { return r.Uid === id; }).map(function (r) { return r._row; }); if (m.length) del_('MagicLinks', m); });
  return out;
};

function admMore_(p, a) {
  admOk_(a); const U = {}; table_('Users').forEach(function (u) { U[u.Uid] = u.Email; });
  const n = {}; table_('VaultItems').forEach(function (r) { n[r.Uid] = (n[r.Uid] || 0) + 1; });
  return {
    vaults: table_('VaultMeta').map(function (r) { return { uid: r.Uid, email: U[r.Uid] || r.Uid, items: n[r.Uid] || 0, created: +r.CreatedAt }; }),
    names: table_('EchoProfiles').map(function (r) { return { uid: r.Uid, email: U[r.Uid] || r.Uid, name: ecDec_(r.Username) }; }),
    groups: table_('EchoGroups').map(function (g) { return { id: g.Id, name: ecDec_(g.Name), owner: U[g.Owner] || g.Owner, members: ecMembersOf_(g.Id).length }; }),
    systems: table_('Services').map(function (s) { return { id: s.Id, name: s.Name, owner: U[s.Owner] || s.Owner }; }),
    notifs: table_('Notifs').slice(-60).reverse().map(function (r) { return { id: r.Id, title: r.Title, to: r.Uid === '*' ? 'everyone' : (U[r.Uid] || r.Uid), at: +r.CreatedAt }; })
  };
}
function admDo_(p, a) {
  admOk_(a); const k = String(p.kind || ''), id = str_(p.id, 40);
  const drop = function (sheet, test) { const rows = table_(sheet).filter(test).map(function (r) { return r._row; }); if (rows.length) del_(sheet, rows); return rows.length; };
  const user = function () { const u = userBy_('Uid', id); if (!u) throw fail_('BAD', 'User not found.'); return u; };
  lock_(function () {
    if (k === 'payOn' || k === 'payOff') { user(); prefSet_(id, 'pay', k === 'payOn' ? '1' : '0'); }
    else if (k === 'vaultErase') { const u = user(); vaultPurge_(id); log_(id, 'vault_reset', 'Vault erased by administrator'); try { mail_(u.Email, 'Your ASAX VAULT was erased', 'Vault erased', 'An ASAX administrator permanently erased your vault. Contact ASAX support if you did not expect this.'); } catch (e) {} }
    else if (k === 'echoName') drop('EchoProfiles', function (r) { return r.Uid === id; });
    else if (k === 'echoGroup') {
      table_('EchoMsgs').forEach(function (m) { if (m.To === id && m.Media) try { DriveApp.getFileById(m.Media).setTrashed(true); } catch (e) {} });
      const who = ecMembersOf_(id).map(function (r) { return r.Uid; });
      drop('EchoMsgs', function (m) { return m.To === id; }); drop('EchoMembers', function (r) { return r.Gid === id; }); drop('EchoGroups', function (r) { return r.Id === id; }); who.forEach(ecBump_);
    }
    else if (k === 'svcDelete' || k === 'svcSecret') {
      const s = svcBy_(id); if (!s) throw fail_('BAD', 'System not found.'); if (s.Owner === 'system') throw fail_('DENIED', 'Built-in systems are protected.');
      const o = userBy_('Uid', s.Owner);
      if (k === 'svcDelete') { del_('Services', [s._row]); drop('Links', function (r) { return r.ServiceId === id; }); }
      else { s.Secret = newToken_(); put_('Services', s._row, s); if (o) svcMail_(o, s, 'has a new secret'); }
    }
    else if (k === 'notifDelete') { drop('Notifs', function (r) { return r.Id === id; }); drop('NotifReads', function (r) { return r.Nid === id; }); }
    else throw fail_('BAD', 'Unknown action.');
    admLog_(a, k, id, '');
  });
  return {};
}
Object.assign(PRIVATE, { admMore: admMore_, admDo: admDo_ });
