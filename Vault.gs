/**
 * ASAX VAULT · backend (zero-knowledge password manager) — its own file in the same Apps Script project.
 * License: MIT (open source). Same project as Code.gs, so it reuses auth_, guard_, rate_, lock_, table_, add_, put_, del_, pwOk_, log_, mail_.
 *
 * SETUP
 *  1. Apps Script editor: + > Script, name it Vault, paste this file.   (Keep it AFTER Code.gs in the file list — drag to reorder.)
 *  2. Run setup() once (Code.gs). It now creates the VaultMeta + VaultItems sheets because this file registers them in SHEETS.
 *  3. In purgeDeleted() and admPurge_() add one line inside the per-user loop:   try { vaultPurge_(u.Uid); } catch (e) {}
 *  4. Deploy > Manage deployments > Edit > New version.  Then upload vault.html next to index.html.
 *
 * SECURITY MODEL
 *  - The server NEVER sees your vault password or vault key. The browser derives a key (PBKDF2-SHA256, 600k rounds), unwraps a random
 *    256-bit vault key, and encrypts every item with AES-256-GCM (item id bound as AAD). The sheet only holds ciphertext.
 *  - A second copy of the vault key is wrapped with a random recovery key that only the user holds.
 *  - Changing the vault password / recovery key / resetting the vault needs the ASAX ACCOUNT password and passes Sentinel's SENSITIVE guard.
 */
Object.assign(SHEETS, {
  VaultMeta:  ['Uid', 'Salt', 'Iter', 'Wrapped', 'WrappedRec', 'CreatedAt', 'UpdatedAt'],
  VaultItems: ['Id', 'Uid', 'Kind', 'Blob', 'Fav', 'Trashed', 'CreatedAt', 'UpdatedAt', 'Ver']
});
const VT_ = { MAX: 3000, BLOB: 44000, BATCH: 60, TRASH_DAYS: 30, KINDS: ['login', 'passkey', 'card', 'note', 'identity', 'wifi', 'api'] };
const VT_B64 = /^[A-Za-z0-9_-]+$/;

function vtUn_(v) { return String(v == null ? '' : v).replace(/^v:/, ''); }
function vtMeta_(uid) { return table_('VaultMeta').filter(function (r) { return r.Uid === uid; })[0]; }

function vaultState_(p, a) {
  const m = vtMeta_(a.u.Uid);
  if (!m) return { init: false };
  return { init: true, salt: vtUn_(m.Salt), iter: +m.Iter, wrapped: vtUn_(m.Wrapped), rec: vtUn_(m.WrappedRec), created: +m.CreatedAt,
    count: table_('VaultItems').filter(function (r) { return r.Uid === a.u.Uid && !+r.Trashed; }).length };
}
function vaultInit_(p, a) {
  const uid = a.u.Uid; rate_('vti:' + uid, 6, 3600);
  const salt = String(p.salt || ''), wr = String(p.wrapped || ''), rec = String(p.rec || ''), iter = Number(p.iter);
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(salt) || !/^[A-Za-z0-9_-]{40,200}$/.test(wr) || !/^[A-Za-z0-9_-]{40,200}$/.test(rec) || !(iter >= 200000 && iter <= 3000000)) throw fail_('BAD', 'Invalid vault setup.');
  return lock_(function () {
    if (vtMeta_(uid)) throw fail_('EXISTS', 'You already have a vault.');
    const now = Date.now(); add_('VaultMeta', { Uid: uid, Salt: 'v:' + salt, Iter: iter, Wrapped: 'v:' + wr, WrappedRec: 'v:' + rec, CreatedAt: now, UpdatedAt: now });
    log_(uid, 'vault_created', 'ASAX VAULT created', a.s.Device);
    return {};
  });
}
function vaultRewrap_(p, a) {   // change vault password and/or recovery key (client already re-wrapped the SAME vault key)
  pwOk_(a, p.password); const uid = a.u.Uid;
  return lock_(function () {
    const m = vtMeta_(uid); if (!m) throw fail_('BAD', 'No vault yet.');
    if (p.wrapped !== undefined) {
      const salt = String(p.salt || ''), wr = String(p.wrapped || ''), iter = Number(p.iter);
      if (!/^[A-Za-z0-9_-]{16,64}$/.test(salt) || !/^[A-Za-z0-9_-]{40,200}$/.test(wr) || !(iter >= 200000 && iter <= 3000000)) throw fail_('BAD', 'Invalid vault data.');
      m.Salt = 'v:' + salt; m.Wrapped = 'v:' + wr; m.Iter = iter;
    }
    if (p.rec !== undefined) { const rec = String(p.rec || ''); if (!/^[A-Za-z0-9_-]{40,200}$/.test(rec)) throw fail_('BAD', 'Invalid recovery data.'); m.WrappedRec = 'v:' + rec; }
    m.UpdatedAt = Date.now(); put_('VaultMeta', m._row, m);
    log_(uid, 'vault_rewrap', p.wrapped !== undefined ? 'Vault password changed' : 'Recovery key regenerated', a.s.Device);
    try { mail_(a.u.Email, 'Your ASAX VAULT security changed', 'Vault protection updated', (p.wrapped !== undefined ? 'Your vault password was changed.' : 'Your vault recovery key was regenerated.') + ' If this wasn\'t you, reset your ASAX ACCOUNT password immediately.'); } catch (e) {}
    return {};
  });
}
function vaultReset_(p, a) {
  pwOk_(a, p.password); const uid = a.u.Uid;
  lock_(function () { vaultPurge_(uid); log_(uid, 'vault_reset', 'Vault erased', a.s.Device); });
  try { mail_(a.u.Email, 'Your ASAX VAULT was erased', 'Vault erased', 'Your vault and everything in it were permanently deleted. If this wasn\'t you, reset your ASAX ACCOUNT password immediately.'); } catch (e) {}
  return {};
}
function vaultPurge_(uid) {
  const it = table_('VaultItems').filter(function (r) { return r.Uid === uid; }).map(function (r) { return r._row; }); if (it.length) del_('VaultItems', it);
  const mt = table_('VaultMeta').filter(function (r) { return r.Uid === uid; }).map(function (r) { return r._row; }); if (mt.length) del_('VaultMeta', mt);
}

function vtClean_(x) {
  x = x || {}; const id = String(x.id || ''), kind = String(x.kind || ''), blob = String(x.blob || '');
  if (!/^v[a-z0-9]{8,30}$/.test(id)) throw fail_('BAD', 'Invalid item.');
  if (VT_.KINDS.indexOf(kind) < 0) throw fail_('BAD', 'Unknown item type.');
  if (!VT_B64.test(blob) || blob.length < 30 || blob.length > VT_.BLOB) throw fail_('BAD', 'This item is too large to store (max ~32 KB).');
  return { id: id, kind: kind, blob: blob, fav: x.fav ? 1 : 0, trash: x.trash ? 1 : 0 };
}
function vtRow_(uid, it, now, cur) {
  return { Id: it.id, Uid: uid, Kind: it.kind, Blob: 'v:' + it.blob, Fav: it.fav ? '1' : '', Trashed: it.trash ? (cur && +cur.Trashed ? cur.Trashed : now) : '',
    CreatedAt: cur ? cur.CreatedAt : now, UpdatedAt: now, Ver: (cur ? +cur.Ver || 0 : 0) + 1 };
}
function vaultList_(p, a) {   // { since } -> changed items + every live id (so the app can drop deleted ones)
  const uid = a.u.Uid, since = +p.since || 0, now = Date.now(), cut = now - VT_.TRASH_DAYS * 864e5;
  let rows = table_('VaultItems').filter(function (r) { return r.Uid === uid; });
  const old = rows.filter(function (r) { return +r.Trashed && +r.Trashed < cut; });
  if (old.length) { const ids = old.map(function (r) { return r.Id; }); lock_(function () { del_('VaultItems', table_('VaultItems').filter(function (r) { return ids.indexOf(r.Id) >= 0; }).map(function (r) { return r._row; })); }); rows = rows.filter(function (r) { return ids.indexOf(r.Id) < 0; }); }
  return { now: now, ids: rows.map(function (r) { return r.Id; }),
    items: rows.filter(function (r) { return +r.UpdatedAt > since; }).map(function (r) { return { id: r.Id, kind: r.Kind, blob: vtUn_(r.Blob), fav: String(r.Fav) === '1', trash: +r.Trashed || 0, at: +r.CreatedAt, up: +r.UpdatedAt }; }) };
}
function vaultSave_(p, a) {
  const uid = a.u.Uid; rate_('vts:' + uid, 400, 600); const it = vtClean_(p.item);
  return lock_(function () {
    const all = table_('VaultItems'), cur = all.filter(function (r) { return r.Id === it.id && r.Uid === uid; })[0], now = Date.now();
    if (!cur) {
      if (all.some(function (r) { return r.Id === it.id; })) throw fail_('BAD', 'Invalid item.');
      if (all.filter(function (r) { return r.Uid === uid; }).length >= VT_.MAX) throw fail_('BAD', 'Your vault is full (' + VT_.MAX + ' items).');
    }
    const o = vtRow_(uid, it, now, cur); if (cur) put_('VaultItems', cur._row, o); else add_('VaultItems', o);
    return { up: now, at: +o.CreatedAt };
  });
}
function vaultBulk_(p, a) {   // import: up to 60 items per request, one sheet write
  const uid = a.u.Uid; rate_('vtb:' + uid, 80, 600);
  const list = (Array.isArray(p.items) ? p.items : []).slice(0, VT_.BATCH).map(vtClean_);
  return lock_(function () {
    const all = table_('VaultItems'), mine = {}, ids = {}; all.forEach(function (r) { ids[r.Id] = 1; if (r.Uid === uid) mine[r.Id] = r; });
    let cnt = Object.keys(mine).length; const now = Date.now(), add = [];
    list.forEach(function (it) {
      const cur = mine[it.id];
      if (cur) put_('VaultItems', cur._row, vtRow_(uid, it, now, cur));
      else if (!ids[it.id] && cnt < VT_.MAX) { cnt++; add.push(vtRow_(uid, it, now, null)); }
    });
    if (add.length) {
      delete MEMO.VaultItems; const sh = ss_().getSheetByName('VaultItems');
      sh.getRange(sh.getLastRow() + 1, 1, add.length, SHEETS.VaultItems.length).setValues(add.map(function (o) { return SHEETS.VaultItems.map(function (k) { return o[k] === undefined ? '' : o[k]; }); }));
    }
    return { added: add.length, full: cnt >= VT_.MAX };
  });
}
function vaultDel_(p, a) {   // permanent delete: { ids } or { emptyTrash: true }
  const uid = a.u.Uid, ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 200).map(String), et = p.emptyTrash === true;
  return lock_(function () {
    const rows = table_('VaultItems').filter(function (r) { return r.Uid === uid && (et ? +r.Trashed > 0 : (ids.indexOf(r.Id) >= 0 && +r.Trashed > 0)); }).map(function (r) { return r._row; });
    if (rows.length) del_('VaultItems', rows); return { removed: rows.length };
  });
}
function vaultEvent_(p, a) {   // audit trail written by the app: exports/imports and failed unlocks
  const uid = a.u.Uid, k = String(p.kind || ''); rate_('vte:' + uid, 60, 600);
  if (k === 'unlock_fail') {
    const c = CacheService.getScriptCache(), key = 'vtf:' + uid, n = (+c.get(key) || 0) + 1; c.put(key, String(n), 600);
    if (n >= 5) sentEvent_(uid, 'vault_fail', 6, 'Repeated wrong vault passwords', { ip: geo_(p).ip, did: didOf_(p) });
    lock_(function () { log_(uid, 'vault_fail', 'Wrong vault password', a.s.Device); }); return {};
  }
  const T = { export_plain: 'Vault exported UNENCRYPTED', export_enc: 'Vault exported (encrypted file)', import: 'Imported ' + Math.min(5000, Number(p.n) || 0) + ' items' };
  if (!T[k]) throw fail_('BAD', 'Unknown event.');
  lock_(function () { log_(uid, 'vault_' + k, T[k], a.s.Device); });
  if (k !== 'import') try { sendNotification('Vault export', T[k] + ' from ' + a.s.Device + '. If this wasn\'t you, change your passwords now.', 'warn', a.u.Email); } catch (e) {}
  if (k === 'export_plain') try { mail_(a.u.Email, 'Your ASAX VAULT was exported', 'Unencrypted export', 'A plain-text copy of your vault was downloaded on <b style="color:#e9ebf0">' + String(a.s.Device).replace(/</g, '&lt;') + '</b>. If this wasn\'t you, reset your ASAX ACCOUNT password immediately.'); } catch (e) {}
  return {};
}

SENSITIVE.push('vaultRewrap', 'vaultReset');
Object.assign(PRIVATE, { vaultState: vaultState_, vaultInit: vaultInit_, vaultRewrap: vaultRewrap_, vaultReset: vaultReset_, vaultList: vaultList_, vaultSave: vaultSave_, vaultBulk: vaultBulk_, vaultDel: vaultDel_, vaultEvent: vaultEvent_ });
