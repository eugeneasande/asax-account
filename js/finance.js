/* ASAX ADMIN · finance.js — ASAX FINANCE tools. To add a feature: add one entry to TABS (load → view) and, if needed, a handler on FIN. */
(function () {
const A = ADM, U = A.u, esc = U.esc, fmt = U.fmt, ago = U.ago, toast = U.toast, $ = U.$;
const API = 'https://script.google.com/macros/s/AKfycbxYUAqclRg8QeqmK1OWlKwoJEbHD-mVjE8y96vsopIU55yJXwHXbrUHfwjGFsuyfny7Zw/exec';
const KES = n => 'KES ' + (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
let BG = 0, STAMP = 0, NB = null, WQ = false, WT = 0, S = null, GEO = {}, EL = null, TAB = 'over', SEQ = 0, CUR = null, AC = { code: '', q: '', d: null }, LQ = '';
try { S = JSON.parse(sessionStorage.getItem('asax_fin') || 'null'); } catch (e) {}
const geoP = (async () => { try { const c = new AbortController(); setTimeout(() => c.abort(), 3500); const j = await (await fetch('https://ipapi.co/json/', { signal: c.signal })).json(); GEO = { ip: j.ip, cc: j.country_code, rg: j.region || j.city, la: j.latitude, lo: j.longitude }; } catch (e) {} })();
function fp() {
  const u = navigator.userAgent, os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'macOS' : /Linux/.test(u) ? 'Linux' : 'Device';
  let d = localStorage.getItem('asax_fin_dev'); if (!d) { d = 'adm' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('asax_fin_dev', d); }
  return Object.assign({ d: d, dn: os + ' · ASAX Admin', dt: /Mobi|Android/i.test(u) ? 'mobile' : 'desktop', tz: Intl.DateTimeFormat().resolvedOptions().timeZone, lg: navigator.language, hr: new Date().getHours(), bot: !!navigator.webdriver,
    sp: Object.assign({ os: os, br: (u.match(/(Edg|Chrome|Firefox|Safari)\/[\d.]+/) || [''])[0], scr: screen.width + 'x' + screen.height, cores: navigator.hardwareConcurrency, mem: navigator.deviceMemory, touch: navigator.maxTouchPoints }, GEO) }, GEO);
}
function f(action, d) {
  const p = fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: action, token: S && S.token, fp: fp() }, d || {})) })
    .then(r => r.json()).catch(() => ({ ok: false, error: 'No connection.' }))
    .then(r => { if (!r.ok) { const e = new Error(r.error || 'Failed'); e.code = r.code; e.sec = r.sec; throw e; } return r; });
  return (BG > 0 && !A.clicked ? p : A.track(p)).catch(e => { if (e.code === 'AUTH') { S = null; sessionStorage.removeItem('asax_fin'); draw(); } else if (e.code === 'LOCKDOWN') unlock(e.sec); throw e; });
}
const ask = (...q) => { const o = []; for (const x of q) { const v = prompt(x); if (v === null) return null; o.push(v.trim()); } return o; };
async function act(a, d, ok) { try { const r = await f(a, d); toast(ok || 'Done'); draw(); return r; } catch (e) { toast(e.message); } }
const T = (rows, cols, empty) => rows && rows.length ? `<div class="wrap"><table><tr>${cols.map(c => `<th>${c[0]}</th>`).join('')}</tr>${rows.map(r => `<tr>${cols.map(c => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</table></div>` : `<div class="empty">${empty || 'Nothing here'}</div>`;
const chip = (t, c) => `<span class="chip ${c || ''}">${esc(t)}</span>`;
const stat = (k, v, s) => `<div class="card" style="margin:0"><span class="mono">${k}</span><div class="stat">${v}</div>${s ? `<div class="sub">${s}</div>` : ''}</div>`;
const btn = (l, fn, c) => `<button class="btn ${c || ''}" onclick="${fn}">${l}</button>`;
const hd = (k, t, r) => `<span class="mono">ASAX FINANCE · ${k}</span><div class="row" style="justify-content:space-between;margin-top:2px"><h1>${t}</h1><div class="row">${r || ''}</div></div>`;
const kv = o => Object.keys(o).map(k => `<div class="row" style="justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--rim)"><span class="sub">${esc(k)}</span><b>${o[k]}</b></div>`).join('');
const sgn = n => (n > 0 ? '+' : '') + KES(n);
const stc = s => /active|approved|paid|COMPLETED|SENT|ok/i.test(s) ? 'ok' : /reject|fail|suspend|disabled|cancel|declin|locked|expired/i.test(s) ? 'bad' : 'warn';
const nx = r => ({ ref: r.Ref, t: +r.Timestamp, what: r.Counterparty || r.Method, m: r.Method, st: r.Status, amt: +r.AmountKES || +r.Amount || 0, in: /^(in|deposit)$/.test(r.Mode), err: r.Error });

/* ───────── connect / unlock ───────── */
const loginHtml = () => `<div class="card gate"><span class="mono">ASAX FINANCE</span><h1 style="font-size:26px">Connect Finance</h1><p class="sub">Staff code and PIN. CEO / Admin role gives full access.</p>
<label>Staff code</label><input id="fc" value="${esc(localStorage.getItem('asax_fin_code') || '')}" autocapitalize="off" onchange="FIN.look(this.value)"><label>Role</label><select id="fr"><option value="">Auto (CEO / Admin)</option></select>
<label>PIN</label><input id="fpn" type="password" inputmode="numeric" maxlength="4"><button class="btn p mt" style="width:100%" onclick="FIN.login()">Connect</button></div>`;
const pickRole = r => r.find(x => /^(ceo|admin)$/i.test(x)) || r[0];
function unlock(s) {
  U.modal(`<div class="card"><span class="mono">SENTINEL</span><h1 style="font-size:22px">${s && s.ask ? 'New device' : 'Security lockdown'}</h1><p class="sub">${esc((s && s.why) || 'Enter your 6-digit master key to continue.')}</p>
<input id="mk" type="password" inputmode="numeric" maxlength="6" placeholder="Master key" class="mt"><div class="row mt"><button class="btn p" onclick="FIN.unlock()">Unlock</button><button class="btn" onclick="U_close()">Cancel</button></div></div>`);
}
window.U_close = () => U.closeModal();

/* ───────── tabs ───────── */
const TABS = {
  over: { l: 'Overview', i: '◈', load: async () => ({ c: await f('econCompany'), o: await f('finOverview'), p: await f('ping') }),
    view: ({ c, o, p }) => hd('COMMAND', 'Overview', chip('backend v' + p.version, 'ok') + btn('Verify ledger', 'FIN.verify()') + btn('Sign out', 'FIN.out()')) + attCard() +
      `<div class="grid g4 mt">${stat('Company fund', KES(c.fund), 'Reserve ' + KES(c.reserve))}${stat('In Kian accounts', KES(c.users), 'Staked ' + KES(c.locked))}${stat('Ledger', c.ok ? 'Intact' : 'BROKEN', 'Block #' + c.height)}${stat('Staff', o.staff, o.withSalary + ' on payroll')}</div>
<div class="grid g4">${stat('Monthly gross', KES(o.gross))}${stat('Net pay', KES(o.net))}${stat('PAYE', KES(o.paye))}${stat('Employer cost', KES(o.employer))}</div>
<div class="grid g2"><div class="card"><h3>Fund value · 30 days</h3>${U.bars(c.daily.map(d => d.close))}</div><div class="card"><h3>Last 30 days</h3>${kv({ Market: sgn(c.month.mkt), Desks: sgn(c.month.deskNet), Fees: KES(c.month.fees), Payroll: KES(c.month.pay), Expenses: KES(c.month.exp), 'Kian yield': sgn(c.month.usr), Bonuses: KES(c.month.bonus), Dividends: KES(c.month.div) })}</div></div>
<div class="card"><div class="row" style="justify-content:space-between"><h3>Market events</h3>${btn('Add event', 'FIN.evAdd()')}</div>${T(c.events, [['Event', r => esc(r.t)], ['Impact', r => r.imp + '%/day'], ['Until', r => fmt(r.end)], ['State', r => chip(r.live ? 'live' : r.st, r.live ? 'ok' : '')], ['', r => r.live ? btn('End', `FIN.evEnd('${esc(r.id)}')`) : '']])}</div>` },
  users: { l: 'Users', i: '☷', load: () => f('userList'),
    view: d => hd('DIRECTORY', 'Staff accounts', btn('Export CSV', 'FIN.expU()') + btn('Add user', 'FIN.addUser()', 'p')) + `<div class="card">${T(d.users, [['Staff', r => `<b>${esc(r.name)}</b><br><span class="sub">${esc(r.code)}</span>`], ['Roles', r => esc(r.roles.join(', '))], ['Status', r => chip(r.status, stc(r.status))], ['Last login', r => ago(r.lastLogin)],
      ['', r => `<div class="row">${btn('Edit', `FIN.edit('${esc(r.code)}')`)}${btn('Statement', `FIN.openAcct('${esc(r.code)}')`)}${btn('Dossier', `FIN.dossier('${esc(r.code)}')`)}${btn('Sign out', `FIN.kick('${esc(r.code)}')`, 'd')}</div>`]])}</div>` },
  acct: { nc: 1, l: 'Statements', i: '❏', load: async () => { const u = await f('userList'); if (AC.code && !AC.d) AC.d = await f('auditUser', { code: AC.code }); return u; },
    view: u => hd('RECORDS', 'Statements & receipts', btn('Search all accounts', 'FIN.deep()')) + `<div class="card"><div class="row"><select id="ac" onchange="FIN.pick(this.value)"><option value="">Choose account…</option>${u.users.map(x => `<option value="${esc(x.code)}" ${x.code === AC.code ? 'selected' : ''}>${esc(x.name)} · ${esc(x.code)}</option>`).join('')}</select>
<input placeholder="Search ref, name, amount, method…" value="${esc(AC.q)}" oninput="FIN.aq(this.value)">${btn('Statement PDF', 'FIN.stmt()', 'p')}${btn('CSV', 'FIN.csv()')}</div></div><div id="at">${acTable()}</div>` },
  sec: { l: 'Security', i: '⛨', load: () => f('secAdminList'),
    view: d => hd('SENTINEL', 'Security & devices') + `<div class="card">${T(d.users, [['User', r => `<b>${esc(r.name)}</b><br><span class="sub">${esc(r.code)}</span>`], ['Key', r => chip(r.sec.keySet ? 'master key set' : 'no key', r.sec.keySet ? 'ok' : 'warn') + (r.sec.fails ? ' ' + chip(r.sec.fails + ' fails', 'bad') : '')],
      ['Known devices', r => r.sec.devices.map(v => `<div>${esc(v.dn)} ${v.primary ? chip('usual', 'ok') : ''} <span class="sub">${ago(v.last)}</span> <a href="#" onclick="FIN.devDel('${esc(r.code)}','${esc(v.id)}');return false" style="color:var(--bad)">remove</a></div>`).join('') || '<span class="sub">none yet</span>'],
      ['Locks', r => r.locks.map(l => chip(l.ask ? 'approval pending' : l.adm ? 'admin only' : 'locked', 'bad') + ' <span class="sub">' + esc(l.why) + '</span>').join('<br>') || chip('clear', 'ok')],
      ['', r => `<div class="row">${btn('Lock', `FIN.lock('${esc(r.code)}')`, 'd')}${btn('Unlock', `FIN.unl('${esc(r.code)}')`)}${btn('Reset key', `FIN.rkey('${esc(r.code)}')`)}</div>`]])}</div>
<div class="card"><h3>Security events</h3>${T(d.events, [['When', r => fmt(r.t)], ['User', r => esc(r.c)], ['Event', r => esc(r.k)], ['Level', r => chip(r.v, r.v === 'high' ? 'bad' : r.v === 'medium' ? 'warn' : '')], ['Detail', r => esc(r.d)]])}</div>` },
  dev: { l: 'Devices', i: '▣', load: async () => ({ fl: await f('engFleet'), pp: await f('profAdminList') }),
    view: d => hd('FLEET', 'Device status', btn('Broadcast message', 'FIN.cast()') + btn('Snapshot all', 'FIN.snap()')) + `<div class="card"><h3>Live devices <span class="chip">${d.fl.fleet.filter(x => x.online).length} online</span></h3>${T(d.fl.fleet, [['Who', r => `<b>${esc(r.name)}</b><br><span class="sub">${esc(r.role)}</span>`], ['Device', r => esc(r.device) + '<br><span class="sub">v' + esc(r.ver) + '</span>'], ['State', r => chip(r.online ? 'online' : 'offline', r.online ? 'ok' : '')],
      ['Health', r => r.m ? `${r.m.fps || '-'} fps · ${esc(r.m.conn || '')} · ${r.m.mem ? r.m.mem + 'MB' : ''}<br><span class="sub">${esc(r.m.page || '')}</span>` : '—'], ['Seen', r => ago(r.last)], ['', r => btn('Command', `FIN.cmd('${esc(r.cid)}')`)]])}</div>
<div class="card"><h3>People profiles</h3>${T(d.pp.people, [['Person', r => `<b>${esc(r.name)}</b><br><span class="sub">${esc(r.code)}</span>`], ['Active', r => ago(r.last)], ['Requests', r => r.requests + ' · ' + r.minutes + ' min'], ['Devices / places', r => r.devices + ' / ' + r.places], ['Top area', r => esc(r.top || '—')], ['Balance', r => KES(r.balance)], ['', r => btn('Dossier', `FIN.dossier('${esc(r.code)}')`)]])}</div>` },
  pay: { l: 'Payroll', i: '＄', load: async () => ({ st: await f('payStaff'), rn: await f('runList'), ap: await f('apprList') }),
    view: d => hd('PEOPLE', 'Payroll & approvals', btn('New payroll run', 'FIN.runNew()', 'p')) + `<div class="card"><h3>Approvals <span class="chip warn">${d.ap.need} need you</span></h3>${T(d.ap.items.slice(0, 25), [['Request', r => `<b>${esc(r.title)}</b><br><span class="sub">${esc(r.label)} · ${esc(r.byName)} · ${fmt(r.at)}</span>`], ['Amount', r => r.amount ? KES(r.amount) : '—'], ['Stage', r => chip(r.status === 'pending' ? r.stage : r.status, stc(r.status))], ['', r => r.canAct ? `<div class="row">${btn('Approve', `FIN.appr('${esc(r.id)}',1)`, 'p')}${btn('Reject', `FIN.appr('${esc(r.id)}',0)`, 'd')}</div>` : '']])}</div>
<div class="card"><h3>Payroll runs</h3>${T(d.rn.runs, [['Period', r => esc(r.period)], ['Staff', r => r.n], ['Gross', r => KES(r.gross)], ['Net', r => KES(r.net)], ['Status', r => chip(r.status, stc(r.status))], ['', r => `<div class="row">${btn('Open', `FIN.run('${esc(r.id)}')`)}${r.status === 'approved' ? btn('Pay', `FIN.runPay('${esc(r.id)}')`, 'p') : ''}</div>`]])}</div>
<div class="card"><h3>Salaries</h3>${T(d.st.staff, [['Staff', r => `<b>${esc(r.name)}</b><br><span class="sub">${esc(r.dept || '')} ${esc(r.title || '')}</span>`], ['Gross', r => r.set ? KES(r.gross) : chip('not set', 'warn')], ['PAYE', r => KES(r.paye)], ['NSSF', r => KES(r.nssf)], ['SHIF', r => KES(r.shif)], ['Net', r => KES(r.net)], ['', r => btn('Set', `FIN.sal('${esc(r.code)}')`)]])}</div>` },
  mer: { l: 'Merchants', i: '⌂', load: () => f('merchantAdminList'),
    view: d => hd('ASAX PAY BUSINESS', 'Merchants') + `<div class="grid g4 mt">${stat('Pending', d.stats.PENDING)}${stat('Active', d.stats.APPROVED)}${stat('Volume', KES(d.volume), d.payments + ' payments')}${stat('Fees earned', KES(d.fees))}</div><div class="card">${T(d.merchants, [['Business', r => `<b>${esc(r.biz)}</b><br><span class="sub">${esc(r.cat)} · ${esc(r.ownerName)}</span>`], ['Till', r => esc(r.till || '—')], ['Status', r => chip(r.status, stc(r.status))], ['Sales', r => r.sales.n + ' · ' + KES(r.sales.gross)],
      ['', r => `<div class="row">${r.status === 'PENDING' ? btn('Approve', `FIN.mdec('${esc(r.id)}','approve')`, 'p') + btn('Reject', `FIN.mdec('${esc(r.id)}','reject')`, 'd') : ''}${r.status === 'APPROVED' ? btn('Suspend', `FIN.mdec('${esc(r.id)}','suspend')`, 'd') : ''}${r.status === 'SUSPENDED' ? btn('Reinstate', `FIN.mdec('${esc(r.id)}','reinstate')`) : ''}${btn('Details', `FIN.mer('${esc(r.id)}')`)}</div>`]])}</div>` },
  led: { l: 'Ledger', i: '⛓', load: () => f('econLedger', { n: 200 }), view: d => (CUR = d, hd('TAMPER-EVIDENT CHAIN', 'Ledger', btn('Export CSV', 'FIN.expL()') + btn('Verify chain', 'FIN.verify()')) + `<div class="card"><input placeholder="Search ref, kind, memo, account…" value="${esc(LQ)}" oninput="FIN.lq(this.value)"></div><div id="lt">${ledTable()}</div>`) },
  pool: { l: 'Trading', i: '↗', load: () => f('poolFeed'),
    view: d => hd('AUTO-TRADING', 'Trading pools & desk', btn(d.master ? 'Switch OFF all' : 'Switch ON all', `FIN.master(${!d.master})`, d.master ? 'd' : 'p') + btn(d.deskInfo.on ? 'Stop desk' : 'Start desk', `FIN.desk(${!d.deskInfo.on})`)) +
      `<div class="grid g4 mt">${stat('Master', d.master ? 'ON' : 'OFF')}${stat('Pools', d.books.pools, d.books.open + ' open trades')}${stat('Capital in pools', KES(d.books.cap), 'Result ' + sgn(d.books.pnl))}${stat('Loans owed', KES(d.books.loan), 'Fund ' + KES(d.fund))}</div>
<div class="card"><h3>Market</h3>${T(Object.keys(d.market.m || {}).map(k => Object.assign({ s: k }, d.market.m[k])).filter(x => x.sig).concat([]).slice(0, 12), [['Pair', r => esc(r.s)], ['Price', r => r.p], ['Signal', r => chip(r.sig > 0 ? 'LONG' : 'SHORT', r.sig > 0 ? 'ok' : 'bad')], ['Regime', r => esc(r.reg || '')], ['Score', r => r.score]], 'No active signals')}</div>
${d.pending.length ? `<div class="card"><h3>Loan requests</h3>${T(d.pending, [['User', r => esc(r.code)], ['Amount', r => KES(r.amt)], ['Note', r => esc(r.note)], ['', r => `<div class="row">${btn('Approve', `FIN.loan('${esc(r.code)}',1)`, 'p')}${btn('Reject', `FIN.loan('${esc(r.code)}',0)`, 'd')}</div>`]])}</div>` : ''}
<div class="card"><h3>Desk</h3>${kv({ State: d.deskInfo.on ? 'running' : 'stopped', 'Result': sgn(d.deskInfo.pnl), 'Wins / losses': d.deskInfo.wins + ' / ' + d.deskInfo.losses, 'Open': d.deskInfo.open })}</div>
<div class="card"><h3>Activity feed</h3>${T(d.feed.slice(0, 40), [['When', r => ago(r.t)], ['Who', r => esc(r.who)], ['Event', r => chip(r.k, r.k === 'win' ? 'ok' : r.k === 'loss' ? 'bad' : '')], ['', r => esc(r.x)]])}</div>` },
  ref: { l: 'Refunds', i: '↺', load: () => f('refundList'),
    view: d => hd('DISPUTES', 'Refunds', chip(d.rules.days + '-day window · ' + d.rules.hours + 'h to reply')) + `<div class="card"><h3>Awaiting your review <span class="chip ${d.review.length ? 'warn' : 'ok'}">${d.review.length}</span></h3>${T(d.review, [['Request', r => `<b>${esc(r.requester)}</b> → ${esc(r.payee)}<br><span class="sub">${esc(r.reason)}</span>`], ['Payment', r => KES(r.paid) + '<br><span class="sub">' + esc(r.ref) + ' · ' + esc(r.method) + '</span>'], ['Recipient balance', r => KES(r.payeeBal)], ['History', r => esc(r.note)], ['', r => `<div class="row">${btn('Approve', `FIN.rfd('${esc(r.id)}',1)`, 'p')}${btn('Reject', `FIN.rfd('${esc(r.id)}',0)`, 'd')}</div>`]], 'No escalated refunds')}</div>
<div class="card"><h3>Your requests</h3>${T(d.mine, [['Payee', r => esc(r.payee)], ['Amount', r => KES(r.paid)], ['Reason', r => esc(r.reason)], ['Status', r => chip(r.status, stc(r.status))], ['Sent', r => ago(r.at)]], 'None')}</div><div class="card"><h3>Sent to you</h3>${T(d.incoming, [['From', r => esc(r.requester)], ['Amount', r => KES(r.got)], ['Reason', r => esc(r.reason)], ['Status', r => chip(r.status, stc(r.status))], ['Sent', r => ago(r.at)]], 'None')}</div>` },
  ins: { l: 'Insights', i: '✦', load: async () => ({ s: await f('adminStats'), t: await f('tradeFeed') }),
    view: d => hd('TEAM ANALYTICS', 'Insights', btn('AI key', 'FIN.omni()')) + `<div class="grid g4 mt">${stat('Staff', d.s.totals.users, d.s.totals.active7 + ' active this week')}${stat('Avg XP', d.s.totals.avgXp)}${stat('Journal entries', d.s.totals.journal)}${stat('Plan saved', d.s.totals.planPct + '%', d.s.totals.breaks + ' rule breaks')}</div>
<div class="card"><h3>Learning &amp; trading discipline</h3>${T(d.s.rows, [['Person', r => `<b>${esc(r.name)}</b><br><span class="sub">${esc(r.code)}</span>`], ['Rank', r => esc(r.rank) + ' · ' + r.xp + ' XP'], ['Lessons', r => r.lessons], ['Journal', r => r.journal + ' · ' + r.win + '% won'], ['Total R', r => r.totalR], ['Breaks', r => chip(r.breaks, r.breaks ? 'warn' : 'ok')], ['Last login', r => ago(r.last)]])}</div>
<div class="card"><h3>Paper-trading leaderboard</h3>${T(d.t.leaders, [['Trader', r => esc(r.name)], ['Trades', r => r.n], ['Wins', r => r.wins], ['P&L', r => sgn(r.pnl)]], 'No closed trades')}</div>` },
  mail: { l: 'Mail', i: '✉', load: async () => ({ m: await f('mailAdminOverview'), g: await f('gmailLog', { limit: 40 }), s: await f('gmailStatus') }),
    view: d => hd('ASAX MAIL', 'Mail & email log', btn('Create all mailboxes', 'FIN.prov()') + btn('New mailbox', 'FIN.box()') + btn('New list', 'FIN.list()')) + `<div class="grid g4 mt">${stat('Messages', d.m.stats.messages)}${stat('Today', d.m.stats.today)}${stat('Bounces', d.m.stats.bounces)}${stat('Email quota left', d.s.quota, esc(d.s.from))}</div>
<div class="card"><h3>Mailboxes</h3>${T(d.m.boxes, [['Address', r => esc(r.address)], ['Owner', r => esc(r.name) + '<br><span class="sub">' + esc(r.code) + '</span>'], ['Status', r => chip(r.status, stc(r.status))], ['Inbox', r => r.inbox], ['', r => btn('Delete', `FIN.boxDel('${esc(r.local)}')`, 'd')]])}</div>
<div class="card"><h3>Lists</h3>${T(d.m.lists, [['Address', r => esc(r.address)], ['Name', r => esc(r.name)], ['Members', r => esc(r.members)], ['Who can send', r => esc(r.who)], ['', r => btn('Delete', `FIN.listDel('${esc(r.local)}')`, 'd')]])}</div>
<div class="card"><h3>Sent email log</h3>${T(d.g.log, [['When', r => fmt(r.t)], ['By', r => esc(r.by)], ['Subject', r => esc(r.sub)], ['To', r => esc(r.to)], ['#', r => r.n], ['Status', r => chip(r.st, stc(r.st)) + (r.err ? ' <span class="sub">' + esc(r.err) + '</span>' : '')]])}</div>` },
  eng: { l: 'Engine', i: '⚙', load: async () => ({ p: await f('engPolicyList'), c: await f('engCmdList'), l: await f('engLogList', { limit: 40 }), v: await f('appVersions') }),
    view: d => hd('CONTROL PLANE', 'Engine, policy & releases', btn('Set policy', 'FIN.pol()', 'p') + btn('Register release', 'FIN.rel()')) +
      `<div class="card"><h3>Policy</h3>${T(d.p.rows, [['Scope', r => esc(r.scope)], ['Setting', r => esc(r.key)], ['Value', r => esc(JSON.stringify(r.value))], ['Lock', r => chip(r.locked ? 'locked' : 'default', r.locked ? 'warn' : '')], ['', r => btn('Remove', `FIN.polDel('${esc(r.scope)}','${esc(r.key)}')`, 'd')]], 'No policy overrides')}</div>
<div class="card"><h3>Releases <span class="chip ok">latest ${esc(d.v.latest.v)}</span></h3>${T(d.v.list, [['Version', r => esc(r.v)], ['Released', r => fmt(r.at)], ['Devices', r => r.devices], ['Notes', r => esc(r.notes)], ['Force', r => btn(r.force ? 'Forced · turn off' : 'Make forced', `FIN.force('${esc(r.v)}',${!r.force})`)]])}</div>
<div class="card"><h3>Recent commands</h3>${T(d.c.cmds, [['When', r => fmt(r.at)], ['Command', r => esc(r.cmd)], ['Target', r => esc(r.target)], ['By', r => esc(r.by)], ['Acks', r => r.acks + (r.failed ? ' (' + r.failed + ' failed)' : '')]])}</div>
<div class="card"><h3>Device logs</h3>${T(d.l.log, [['When', r => ago(r.t)], ['User', r => esc(r.code)], ['Level', r => chip(r.lv, r.lv === 'error' ? 'bad' : r.lv === 'warn' ? 'warn' : '')], ['Message', r => esc(r.tag + ': ' + r.msg)]])}</div>` }
};
function attCard() {
  const L = { pay: 'approvals waiting for you', mer: 'merchant applications', pool: 'loan requests', sec: 'accounts with security locks', ref: 'refunds awaiting review', over: 'LEDGER CHAIN BROKEN' }, k = Object.keys(NB || {}).filter(x => NB[x]);
  return `<div class="card"><h3>Needs attention ${chip(k.length ? k.length + ' area(s)' : 'all clear', k.length ? 'warn' : 'ok')}</h3>${k.map(x => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--rim)"><span><b>${NB[x]}</b> ${L[x]}</span>${btn('Open', `ADM.go('finance','${x}')`)}</div>`).join('') || '<div class="empty">Nothing needs you right now</div>'}</div>`;
}
function ledTable() {
  const q = LQ.toLowerCase(), rows = ((CUR && CUR.rows) || []).filter(r => !q || (r.kind + r.from + r.to + r.memo + r.ref + r.amt).toLowerCase().includes(q));
  return `<div class="card">${T(rows, [['#', r => r.seq], ['When', r => fmt(r.ts)], ['Kind', r => chip(r.kind)], ['From → To', r => esc(r.from) + ' → ' + esc(r.to)], ['Amount', r => KES(r.amt)], ['Memo', r => esc(r.memo) + (r.ref ? '<br><span class="sub">' + esc(r.ref) + '</span>' : '')], ['', r => btn('Receipt', `FIN.lrc(${r.seq})`)]])}</div>`;
}
const acTx = () => ((AC.d && AC.d.tables && AC.d.tables.Transactions) || []).map(nx).sort((a, b) => b.t - a.t).filter(x => { const q = AC.q.toLowerCase(); return !q || (x.ref + x.what + x.m + x.amt + x.st).toLowerCase().includes(q); });
function acExtra() {
  const X = (AC.d && AC.d.tables) || {}, C = X.VoltCards || [], V = X.VoltTx || [], R = X.VoltRewards || [], RF = X.Refunds || [];
  if (!(C.length || V.length || R.length || RF.length)) return '';
  const rw = R.filter(x => x.Status === 'PAID').reduce((a, x) => a + (+x.Amount || 0), 0), n = x => +x || 0;
  return `<div class="card"><h3>Volt cards</h3>${T(C, [['Card', x => esc(x.Label || 'Card') + ' ••' + esc(x.Last4)], ['Status', x => chip(x.Status, stc(x.Status)) + (x.LockWhy ? ' <span class="sub">' + esc(x.LockWhy) + '</span>' : '')], ['Limits', x => KES(n(x.TxnLimit)) + ' / ' + KES(n(x.DayLimit)) + ' day'], ['Expires', x => esc(x.Exp)]])}</div>
<div class="card"><h3>Card payments</h3>${T(V.slice(-40).reverse(), [['When', x => fmt(+x.At)], ['Merchant', x => esc(x.Merchant) + '<br><span class="sub">Till ' + esc(x.Till) + ' · ••' + esc(x.Last4) + ' · ' + esc(x.Channel) + '</span>'], ['Amount', x => KES(n(x.Amount))], ['Status', x => chip(x.Status, stc(x.Status)) + (x.Reason ? '<br><span class="sub">' + esc(x.Reason) + '</span>' : '')]])}</div>
<div class="card"><h3>Cashback earned <span class="chip ok">${KES(rw)}</span></h3>${T(R.slice(-20).reverse(), [['When', x => fmt(+x.At)], ['Merchant', x => esc(x.Merchant)], ['Spent', x => KES(n(x.Spent))], ['Cashback', x => KES(n(x.Amount))], ['Status', x => chip(x.Status, stc(x.Status))]], 'No cashback yet')}</div>
<div class="card"><h3>Refund requests</h3>${T(RF.slice(-20).reverse(), [['When', x => fmt(+x.CreatedAt)], ['From → To', x => esc(x.RequesterName) + ' → ' + esc(x.PayeeName)], ['Amount', x => KES(n(x.Paid))], ['Reason', x => esc(x.Reason)], ['Status', x => chip(x.Status, stc(x.Status))]], 'None')}</div>`;
}
function acTable() {
  if (!AC.code) return '<div class="card empty">Pick an account to see its statement, search receipts and print PDFs.</div>';
  const L = acTx(), ok = L.filter(x => x.st === 'COMPLETED'), i = ok.filter(x => x.in).reduce((a, x) => a + x.amt, 0), o = ok.filter(x => !x.in).reduce((a, x) => a + x.amt, 0);
  return `<div class="grid g4">${stat('Money in', KES(i))}${stat('Money out', KES(o))}${stat('Net', sgn(i - o))}${stat('Transactions', L.length)}</div><div class="card">${T(L.slice(0, 300), [['When', x => fmt(x.t)], ['Details', x => esc(x.what) + '<br><span class="sub">' + esc(x.ref) + '</span>'], ['Method', x => esc(x.m)], ['Amount', x => `<b style="color:var(--${x.in ? 'ok' : 'bad'})">${x.in ? '+' : '-'}${KES(x.amt)}</b>`], ['Status', x => chip(x.st, stc(x.st))], ['', x => btn('Receipt', `FIN.rcpt('${esc(x.ref)}')`)]])}</div>` + acExtra();
}
const docHead = (t, sub) => `<div style="display:flex;justify-content:space-between;border-bottom:3px solid #0b2447;padding-bottom:10px"><div><div style="font:700 22px Georgia;letter-spacing:.12em;color:#0b2447">ASAX FINANCE</div><div style="font-size:11px;color:#666">ASAX TECH LLC · finance.asax.co.ke</div></div><div style="text-align:right"><b>${esc(t)}</b><br><span style="font-size:11px;color:#666">${esc(sub)}</span></div></div>`;
const docNo = () => 'AF-' + Date.now().toString(36).toUpperCase();

/* ───────── handlers ───────── */
const FIN = window.FIN = {
  draw: draw,
  look: async c => { try { const l = await f('lookup', { code: c.trim().toLowerCase() }); $('#fr').innerHTML = l.roles.map(r => `<option ${r === pickRole(l.roles) ? 'selected' : ''}>${esc(r)}</option>`).join(''); } catch (e) {} },
  login: async () => { const c = $('#fc').value.trim().toLowerCase(), pin = $('#fpn').value; try { await geoP; let role = $('#fr').value; if (!role) role = pickRole((await f('lookup', { code: c })).roles); const r = await f('login', { code: c, role: role, pin: pin, via: 'admin' }); S = { token: r.token, user: r.user }; sessionStorage.setItem('asax_fin', JSON.stringify(S)); localStorage.setItem('asax_fin_code', c); if (r.sec && r.sec.lock) unlock(r.sec.lock); draw(); warmAll(); toast('Connected as ' + r.user.name); } catch (e) { toast(e.message); } },
  unlock: async () => { try { await f('secUnlock', { key: $('#mk').value }); U.closeModal(); toast('Device unlocked'); draw(); } catch (e) { toast(e.message); } },
  out: async () => { try { await f('logout'); } catch (e) {} S = null; NB = null; sessionStorage.removeItem('asax_fin'); sessionStorage.removeItem('asax_fin_c'); Object.keys(CACHE).forEach(k => delete CACHE[k]); draw(); },
  verify: async () => { try { const v = await f('econVerify'); toast(v.ok ? 'Ledger intact · ' + v.blocks + ' blocks' : 'CHAIN BROKEN at block ' + v.brokenAt); } catch (e) { toast(e.message); } },
  evAdd: () => { const a = ask('Event title', 'Impact % per day (-3 to 3)', 'Days (1-30)'); if (a) act('econEventAdd', { title: a[0], impact: a[1], days: a[2] }, 'Event added'); },
  evEnd: id => act('econEventEnd', { id: id }, 'Event ended'),
  addUser: () => { const a = ask('Staff code (3-30 chars)', 'Full name', 'Roles (comma separated)', '4-digit PIN', 'Starting Kian balance (0)'); if (a) act('userAdd', { code: a[0], name: a[1], roles: a[2], pin: a[3], kianBalance: a[4] }, 'User added'); },
  edit: c => { const a = ask('New name (blank = keep)', 'Roles (blank = keep)', 'Status: active or disabled (blank = keep)', 'New PIN (blank = keep)'); if (!a) return; const d = { code: c }; if (a[0]) d.name = a[0]; if (a[1]) d.roles = a[1]; if (a[2]) d.status = a[2]; if (a[3]) d.pin = a[3]; act('userUpdate', d, 'User updated'); },
  kick: c => confirm('Sign ' + c + ' out of every device?') && act('engKick', { code: c }, 'Signed out'),
  openAcct: c => { AC = { code: c, q: '', d: null }; A.go('finance', 'acct'); },
  pick: async c => { AC = { code: c, q: AC.q, d: null }; if (c) draw(); },
  aq: v => { AC.q = v; $('#at').innerHTML = acTable(); },
  csv: () => U.dl('statement-' + AC.code + '.csv', ['ref,time,details,method,in,out,status'].concat(acTx().map(x => [x.ref, new Date(x.t).toISOString(), x.what, x.m, x.in ? x.amt : '', x.in ? '' : x.amt, x.st].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(','))).join('\n'), 'text/csv'),
  stmt: () => { const L = acTx().filter(x => x.st === 'COMPLETED').sort((a, b) => a.t - b.t), i = L.filter(x => x.in).reduce((a, x) => a + x.amt, 0), o = L.filter(x => !x.in).reduce((a, x) => a + x.amt, 0);
    U.print('Statement ' + AC.code, docHead('Statement of Account', AC.code.toUpperCase() + ' · ' + docNo() + ' · ' + new Date().toUTCString()) + `<p>Money in <b>${KES(i)}</b> · Money out <b>${KES(o)}</b> · Net <b>${sgn(i - o)}</b></p><table><tr><th>Date</th><th>Details</th><th>Reference</th><th>In</th><th>Out</th></tr>${L.map(x => `<tr><td>${fmt(x.t)}</td><td>${esc(x.what)}</td><td>${esc(x.ref)}</td><td>${x.in ? KES(x.amt) : ''}</td><td>${x.in ? '' : KES(x.amt)}</td></tr>`).join('')}</table>`); },
  rcpt: ref => { const x = acTx().find(y => y.ref === ref); if (x) FIN.printRc(x, AC.code); },
  printRc: (x, who) => U.print('Receipt ' + x.ref, docHead('Transaction Receipt', docNo()) + `<table style="margin-top:18px"><tr><td>Account</td><td><b>${esc(who)}</b></td></tr><tr><td>Reference</td><td>${esc(x.ref)}</td></tr><tr><td>Date</td><td>${fmt(x.t)}</td></tr><tr><td>Type</td><td>${x.in ? 'Money received' : 'Money sent'} · ${esc(x.m)}</td></tr><tr><td>Details</td><td>${esc(x.what)}</td></tr><tr><td>Amount</td><td><b style="font-size:18px">${KES(x.amt)}</b></td></tr><tr><td>Status</td><td>${esc(x.st)}${x.err ? ' · ' + esc(x.err) : ''}</td></tr></table>`),
  deep: async () => { const q = prompt('Reference, name or amount to find in ALL accounts:'); if (!q) return; try { const us = (await f('userList')).users, hit = []; for (const u of us) { toast('Searching ' + u.code + '…'); const d = await f('auditUser', { code: u.code }); ((d.tables || {}).Transactions || []).map(nx).forEach(x => { if ((x.ref + x.what + x.amt + x.m).toLowerCase().includes(q.toLowerCase())) hit.push([u.code, x]); }); }
      window._dh = hit; U.modal(`<div class="card"><div class="row" style="justify-content:space-between"><h3>${hit.length} match(es)</h3><button class="btn" onclick="U_close()">Close</button></div>${T(hit, [['Account', h => esc(h[0])], ['When', h => fmt(h[1].t)], ['Details', h => esc(h[1].what) + '<br><span class="sub">' + esc(h[1].ref) + '</span>'], ['Amount', h => KES(h[1].amt)], ['', h => btn('Receipt', `FIN.printRc(_dh[${hit.indexOf(h)}][1],_dh[${hit.indexOf(h)}][0])`)]])}</div>`); } catch (e) { toast(e.message); } },
  rfd: (id, y) => { const a = y ? ask('Note (optional)', 'Your ASAX PAY PIN') : ask('Reason for rejecting'); if (a) act('refundAdminDecide', { id: id, decision: y ? 'approve' : 'reject', note: a[0], pin: a[1] }, y ? 'Refund approved' : 'Refund rejected'); },
  expU: () => { const u = (CUR && CUR.users) || []; U.dl('finance-users.csv', ['code,name,roles,status,lastLogin'].concat(u.map(r => [r.code, r.name, r.roles.join(' '), r.status, r.lastLogin ? new Date(r.lastLogin).toISOString() : ''].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(','))).join('\n'), 'text/csv'); },
  expL: () => U.dl('ledger.csv', ['seq,time,kind,from,to,amount,memo,ref,hash'].concat(((CUR && CUR.rows) || []).map(r => [r.seq, new Date(r.ts).toISOString(), r.kind, r.from, r.to, r.amt, r.memo, r.ref, r.hash].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(','))).join('\n'), 'text/csv'),
  omni: () => { const a = ask('Gemini API key for ASAX OMNI (blank clears it)'); if (a) act('omniKeySet', { key: a[0] }, 'Key saved'); },
  lq: v => { LQ = v; $('#lt').innerHTML = ledTable(); },
  lrc: seq => { const r = CUR.rows.find(x => x.seq === seq); if (r) U.print('Ledger block ' + seq, docHead('Ledger Entry', docNo()) + `<table style="margin-top:18px"><tr><td>Block</td><td>#${r.seq}</td></tr><tr><td>Kind</td><td>${esc(r.kind)}</td></tr><tr><td>From → To</td><td>${esc(r.from)} → ${esc(r.to)}</td></tr><tr><td>Amount</td><td><b>${KES(r.amt)}</b></td></tr><tr><td>Memo</td><td>${esc(r.memo)}</td></tr><tr><td>Reference</td><td>${esc(r.ref)}</td></tr><tr><td>Time</td><td>${fmt(r.ts)}</td></tr><tr><td>Hash</td><td style="font:10px monospace;word-break:break-all">${esc(r.hash)}</td></tr></table>`); },
  lock: c => { const a = ask('Minutes to lock (0 = until an admin releases)', 'Reason'); if (a) act('secAdminLock', { code: c, minutes: a[0], reason: a[1] }, 'Locked'); },
  unl: c => act('secAdminUnlock', { code: c }, 'Unlocked'),
  rkey: c => confirm('Wipe ' + c + "'s master key and learned profile?") && act('secAdminResetKey', { code: c }, 'Key reset'),
  devDel: (c, id) => confirm('Remove this device from ' + c + '?') && act('secAdminDevDel', { code: c, id: id }, 'Device removed'),
  cast: () => { const a = ask('Message to every signed-in device'); if (a && a[0]) act('engCmdSend', { target: 'all', cmd: 'toast', args: { msg: a[0], type: 'info' } }, 'Sent'); },
  cmd: cid => { const a = ask('Command: ' + 'toast, message, reload, clearCache, restartEngine, logout, diag, ping'); if (!a) return; const d = { target: 'client:' + cid, cmd: a[0] }; if (/toast|message/.test(a[0])) { const m = prompt('Message'); if (!m) return; d.args = { msg: m }; } act('engCmdSend', d, 'Command sent'); },
  snap: () => act('profAdminSnapshot', { code: 'all' }, 'Snapshots saved'),
  dossier: async c => { try { const r = await f('profAdminGet', { code: c }), D = r.dossier, F = D.finance; U.modal(`<div class="card"><div class="row" style="justify-content:space-between"><div><span class="mono">${esc(D.id.code)}</span><h1 style="font-size:22px">${esc(D.id.name)}</h1><p class="sub">${esc(D.id.roles.join(', '))} · last seen ${ago(D.id.last)} · ${D.id.requests} requests · ${D.id.minutes} active min</p></div><button class="btn" onclick="U_close()">Close</button></div>
<h3 class="mt">Devices</h3>${T(D.devices, [['Device', d => `<b>${esc(d.dn)}</b><br><span class="sub">${esc(Object.keys(d.sp).map(k => k + ': ' + d.sp[k]).join(' · '))}</span>`], ['Usage', d => d.pct + '% · ' + d.min + ' min'], ['Last', d => ago(d.last)]])}
<h3 class="mt">Networks &amp; places</h3>${T(D.networks, [['IP', n => esc(n.ip)], ['Place', n => esc(n.rg + ' ' + n.cc)], ['Type', n => esc(n.nt)], ['Time', n => n.min + ' min'], ['Last', n => ago(n.last)]])}${T(D.places.slice(0, 6), [['Location', g => esc(g.rg + ' ' + g.cc) + ' <span class="sub">' + g.la + ',' + g.lo + '</span>'], ['Share', g => g.pct + '%'], ['Last', g => ago(g.last)]])}
<h3 class="mt">Activity by hour (EAT)</h3>${U.bars(D.rhythm.hr)}<h3 class="mt">Finance behaviour</h3>${kv({ 'Money in': KES(F.inflow), 'Money out': KES(F.outflow), Balance: KES(F.balance), 'Daily burn': KES(F.burn), Transactions: F.count + ' (' + F.failed + ' failed)', Trades: F.trades.closed + ' closed · ' + (F.trades.winRate == null ? '-' : F.trades.winRate + '% won') })}${F.habits.map(h => `<p class="sub mt">• ${esc(h.t)}</p>`).join('')}
<h3 class="mt">Modules used</h3>${D.systems.mods.map(m => chip(m.k + ' · ' + m.n)).join(' ')}<h3 class="mt">Security events</h3>${T(D.security, [['When', e => fmt(e.t)], ['Event', e => esc(e.k)], ['Detail', e => esc(e.d)]], 'None')}<div class="row mt">${btn('Open statement', `U_close();FIN.openAcct('${esc(c)}')`)}</div></div>`); } catch (e) { toast(e.message); } },
  sal: c => { const a = ask('Department', 'Job title', 'Basic salary', 'Allowance', 'KRA PIN'); if (a) act('paySet', { code: c, dept: a[0], title: a[1], basic: a[2], allowance: a[3], kra: a[4] }, 'Salary saved'); },
  runNew: () => { const a = ask('Month (YYYY-MM)'); if (a) act('runCreate', { period: a[0] }, 'Payroll run created'); },
  runPay: id => confirm('Release this payroll from the company fund?') && act('runPay', { id: id }, 'Payroll paid'),
  run: async id => { try { const r = await f('runGet', { id: id }); window._rl = r; U.modal(`<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(r.period)} · ${esc(r.status)}</h3><button class="btn" onclick="U_close()">Close</button></div>${T(r.lines, [['Staff', l => esc(l.n)], ['Gross', l => KES(l.g)], ['PAYE', l => KES(l.paye)], ['NSSF', l => KES(l.nssf)], ['SHIF', l => KES(l.shif)], ['Levy', l => KES(l.h)], ['Net', l => '<b>' + KES(l.net) + '</b>'], ['', l => btn('Payslip', `FIN.slip('${esc(l.c)}')`)]])}</div>`); } catch (e) { toast(e.message); } },
  slip: c => { const r = window._rl, l = r.lines.find(x => x.c === c); U.print('Payslip ' + l.n, docHead('Payslip · ' + r.period, docNo()) + `<p><b>${esc(l.n)}</b> · ${esc(l.d || '')} ${esc(l.t || '')}</p><table><tr><td>Basic</td><td>${KES(l.b)}</td></tr><tr><td>Allowance</td><td>${KES(l.a)}</td></tr><tr><td><b>Gross</b></td><td><b>${KES(l.g)}</b></td></tr><tr><td>PAYE</td><td>-${KES(l.paye)}</td></tr><tr><td>NSSF</td><td>-${KES(l.nssf)}</td></tr><tr><td>SHIF</td><td>-${KES(l.shif)}</td></tr><tr><td>Housing levy</td><td>-${KES(l.h)}</td></tr><tr><td><b>Net pay</b></td><td><b style="font-size:18px">${KES(l.net)}</b></td></tr></table>`); },
  appr: (id, yes) => { const n = yes ? '' : prompt('Reason for rejecting'); if (!yes && !n) return; act('apprAct', { id: id, decision: yes ? 'approve' : 'reject', note: n }, yes ? 'Approved' : 'Rejected'); },
  mdec: (id, d) => { const n = d === 'approve' || d === 'reinstate' ? '' : prompt('Reason / note'); if (n === null) return; act('merchantDecide', { id: id, decision: d, note: n }, 'Done'); },
  mer: async id => { try { const r = await f('merchantDetail', { id: id }); window._md = { id: id, r: r }; U.modal(`<div class="card"><div class="row" style="justify-content:space-between"><div><h3>${esc(r.owner.name)}</h3><p class="sub">${esc(r.owner.type)} · ${esc(r.owner.email)} · Pay ID ${esc(r.owner.payId)} · balance ${KES(r.owner.balance)}</p></div><button class="btn" onclick="U_close()">Close</button></div><div class="grid g4 mt">${stat('Sales', KES(r.stats.gross), r.stats.count + ' payments')}${stat('Today', KES(r.stats.today))}${stat('30 days', KES(r.stats.month))}${stat('Customers', r.stats.customers)}</div>
<h3 class="mt">Payments</h3>${T(r.payments.slice(0, 60), [['When', p => fmt(p.at)], ['Payer', p => esc(p.payer)], ['Ref', p => esc(p.ref)], ['Amount', p => KES(p.amt) + (p.refunded ? ' <span class="sub">(refunded ' + KES(p.refunded) + ')</span>' : '')], ['', p => btn('Refund', `FIN.refund('${esc(p.ref)}','${esc(p.payerCode)}')`, 'd')]])}</div>`); } catch (e) { toast(e.message); } },
  refund: async (ref, pc) => { const a = ask('Refund amount', 'Reason', 'Your login PIN'); if (!a) return; try { await f('merchantRefund', { id: window._md.id, ref: ref, payerCode: pc, amount: a[0], reason: a[1], pin: a[2], rid: 'RF' + Date.now().toString(36) }); toast('Refunded'); FIN.mer(window._md.id); } catch (e) { toast(e.message); } },
  master: on => { const fl = !on && confirm('Also close every open position now?'); act('poolMaster', { on: on, flatten: fl }, on ? 'Auto-trading ON' : 'Auto-trading OFF'); },
  desk: on => act('deskSet', { on: on }, on ? 'Desk started' : 'Desk stopped'),
  loan: (c, y) => act('poolLoanDecide', { code: c, approve: y }, y ? 'Loan approved' : 'Loan rejected'),
  prov: () => act('mailAdminProvision', {}, 'Mailboxes created'),
  box: () => { const a = ask('Staff code', 'Address (before @)', 'Display name (optional)'); if (a) act('mailAdminBox', { code: a[0], address: a[1], name: a[2] }, 'Mailbox saved'); },
  boxDel: l => confirm('Delete ' + l + '?') && act('mailAdminBoxDel', { address: l }, 'Deleted'),
  list: () => { const a = ask('List address (before @)', 'Name', 'Members: all, role:finance or staff codes', 'Who can send: all, members or admins'); if (a) act('mailAdminList', { address: a[0], name: a[1], members: a[2], who: a[3] }, 'List saved'); },
  listDel: l => confirm('Delete list ' + l + '?') && act('mailAdminListDel', { address: l }, 'Deleted'),
  pol: () => { const a = ask('Scope: GLOBAL, role:<role> or user:<code>', 'Setting key (e.g. sec.enforce)', 'Value', 'Lock it? yes / no'); if (a) act('engPolicySet', { scope: a[0], key: a[1], value: a[2], locked: /^y/i.test(a[3]) }, 'Policy saved'); },
  polDel: (s, k) => act('engPolicyDel', { scope: s, key: k }, 'Removed'),
  rel: () => { const a = ask('Version (e.g. 2.3.0)', 'Release notes', 'Force update? yes / no'); if (a) act('appRegister', { v: a[0], notes: a[1], force: /^y/i.test(a[2]) }, 'Release registered'); },
  force: (v, on) => act('appForce', { v: v, force: on }, 'Updated')
};
const CACHE = {}, HASH = {}, SK = '<div class="card"><div class="skel"></div><div class="skel" style="width:60%;margin-top:12px"></div><div class="skel" style="width:80%;margin-top:12px"></div></div>';
try { Object.assign(CACHE, JSON.parse(sessionStorage.getItem('asax_fin_c') || '{}')); } catch (e) {}
const hs = o => { const t = JSON.stringify(o); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h; };
const persist = () => { try { sessionStorage.setItem('asax_fin_c', JSON.stringify(CACHE)); } catch (e) {} };
const busyUI = () => $('#xm') || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
function paint(k) { if (k !== TAB || !EL || !S || !CACHE[k]) return; CUR = CACHE[k]; EL.innerHTML = '<div class="pg">' + TABS[k].view(CACHE[k]) + '</div>'; }
async function fetchTab(k, bg) { BG += bg ? 1 : 0; try { const d = await TABS[k].load(), h = hs(d), ch = HASH[k] !== h; HASH[k] = h; CACHE[k] = d; if (ch) persist(); A.stamp(); return ch; } finally { BG -= bg ? 1 : 0; } }
function attn() {
  const c = CACHE, n = {}; if (c.pay) n.pay = c.pay.ap.need; if (c.mer) n.mer = c.mer.stats.PENDING; if (c.pool) n.pool = c.pool.pending.length; if (c.sec) n.sec = c.sec.users.filter(u => u.locks.length).length; if (c.ref) n.ref = c.ref.review.length; if (c.over && !c.over.c.ok) n.over = 1;
  if (NB) { const up = Object.keys(n).filter(k => n[k] > (NB[k] || 0)); if (up.length) toast('Needs attention: ' + up.map(k => TABS[k].l).join(', ')); }
  NB = n; A.nav && A.nav();
}
async function draw() {
  const el = EL; if (!el) return; if (!S) { el.innerHTML = loginHtml(); return; }
  const k = TAB, t = TABS[k], my = ++SEQ, warm = !t.nc && CACHE[k];
  if (warm) paint(k); else el.innerHTML = SK;
  try { const ch = await fetchTab(k, !!warm); if (my !== SEQ) return; if (!warm || (ch && !busyUI())) paint(k); attn(); }
  catch (e) { if (my !== SEQ || e.code === 'AUTH') return; if (!warm) el.innerHTML = `<div class="card gate"><h3>Could not load</h3><p class="sub">${esc(e.message)}</p><button class="btn p mt" onclick="FIN.draw()">Retry</button></div>`; }
}
/* background engine: preload every tab, then keep them fresh so tabs open instantly */
async function warmAll() {
  if (WQ || !S) return; WQ = true;
  try { for (const k of Object.keys(TABS)) { if (!S) break; if (TABS[k].nc) continue; try { const ch = await fetchTab(k, true); if (ch && k === TAB && !busyUI()) paint(k); } catch (e) { if (e.code === 'AUTH' || e.code === 'LOCKDOWN') break; } } }
  finally { WQ = false; attn(); }
}
setInterval(async () => {
  if (!S || document.hidden || WQ) return; WT++;
  if (WT % 8 === 0) return warmAll();
  if (!TABS[TAB].nc && !$('#xm')) { try { const ch = await fetchTab(TAB, true); if (ch && !busyUI()) paint(TAB); attn(); } catch (e) {} }
}, 15000);
const SRCH = t => { if (!t) return []; const us = (CACHE.users && CACHE.users.users) || []; return us.filter(u => (u.code + u.name).toLowerCase().includes(t)).flatMap(u => [{ l: 'Finance · ' + u.name + ' · dossier', f: () => FIN.dossier(u.code) }, { l: 'Finance · ' + u.name + ' · statement', f: () => FIN.openAcct(u.code) }]); };
A.register({ id: 'finance', label: 'Finance', ico: '◈', get tabs() { return Object.keys(TABS).map(k => ({ id: k, label: TABS[k].l, ico: TABS[k].i, n: (NB && NB[k]) || 0 })); }, init: () => { if (S) warmAll(); }, search: SRCH, show: (t, el) => { EL = el; TAB = t; draw(); }, refresh: draw });
})();
