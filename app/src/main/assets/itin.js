/* Itinerary, Resources, sharing and the press-and-hold menu. */
Object.assign(I, {
  plate: '<path fill="currentColor" stroke="none" transform="translate(-3.100 .550) scale(.74 .95)" d="M4.600 2.800H5.700V7.600H6.900V2.800H8.100V7.600H9.300V2.800H10.400V8.200C10.400 9.700 9.600 10.900 8.600 11.300V20.200A1.100 1.100 0 0 1 6.400 20.200V11.300C5.400 10.900 4.600 9.700 4.600 8.200Z"/><circle cx="12" cy="12" r="6.200"/><path fill="currentColor" stroke="none" transform="translate(8.720 .550) scale(.74 .95)" d="M14.400 20.200V3.600C14.400 3 15 2.700 15.500 3.100C18.100 5 19.400 8.600 19.300 13H16.600V20.200A1.100 1.100 0 0 1 14.400 20.200Z"/>',
  cook: '<path d="M3 11h18c0 5.500-4 9-9 9s-9-3.500-9-9z"/><path d="M13 11l4.500-6"/><ellipse cx="18.600" cy="3.800" rx="2.100" ry="1.400" transform="rotate(-52 18.600 3.800)"/>',
  car: '<path d="M4 17v-6l2.500-6h11l2.500 6v6zM4 11h16M7 14h1M16 14h1M6.500 17v2.500M17.500 17v2.500"/>',
  walk: '<circle cx="13.500" cy="4.500" r="2"/><path d="M12.500 8.500l-1.500 6 3.500 3 .5 4.500M11 14.500l-2.500 7M12.500 8.500L8.500 10.500v3M12.500 8.500l2.500 3.500 3 1"/>',
  art: '<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2s0-2.500 1.500-2.500h2.500c2 0 3.500-1.500 3.500-4C21 7 17 3 12 3z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.500" r="1"/><circle cx="16" cy="10" r="1"/>',
  hike: '<path transform="translate(0 -1.700)" d="M2 20l7-13 4 7 2.500-4L22 20zM7 11l2 1.500L11 11"/>',
  sight: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.500-3h5L16 7"/><circle cx="12" cy="13.500" r="3.500"/>',
  shop: '<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  beach: '<path d="M3 21h18"/><g transform="rotate(-20 14.500 21)"><path d="M6.500 10a8 8 0 0 1 16 0zM14.500 10v11M14.500 2c-3 2-4 5-4 8M14.500 2c3 2 4 5 4 8"/></g>',
  star: '<path d="M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6-5.400-3-5.400 3 1.100-6-4.500-4.200 6.100-.8z"/>',
  share: '<circle cx="18" cy="5" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="18" cy="19" r="2.500"/><path d="M8.200 10.800l7.600-4.500M8.200 13.200l7.600 4.500"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>', gone: '<circle cx="12" cy="12" r="8.500"/><path d="M8 12h8"/>', open: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>', past: '<path d="M4 7h16v13H4zM3 4h18v3H3zM10 11h4"/>'
});
const ICONS = [['plate', 'Food'], ['cook', 'Cooking'], ['walk', 'Walking'], ['hike', 'Nature'], ['sight', 'Sightseeing'], ['art', 'Art'], ['ticket', 'Tickets'], ['shop', 'Shopping'], ['beach', 'Beach'], ['plane', 'Flight'], ['car', 'Drive'], ['bed', 'Stay'], ['star', 'Other']];
S.trips.forEach(t => { t.plan = t.plan || []; t.plan.forEach(e => { if (e.icon === 'food') e.icon = 'plate'; }); });
const nDays = t => Math.max(0, Math.round((at(t.back) - at(t.leave)) / DAY));
const dayLabel = (t, d) => { const n = Math.round((at(d) - at(t.leave)) / DAY) + 1; return (n >= 1 && n <= nDays(t) + 1 ? `Day ${n} · ` : '') + nice(d); };
const web = u => u && !/^https?:\/\//i.test(u) ? 'https://' + u : u;
const linkA = (u, l) => `<a class="lk" href="${esc(u)}" data-link target="_blank" rel="noopener">${l}</a>`;

/* ---------- Itinerary ---------- */
V.plan = c => {
  const t = T(c.id);
  const all = [...t.plan.map(e => ({ d: e.date, tm: e.time, e })), ...t.book.map(b => ({ d: b.date, tm: b.time, b }))].sort((a, b) => (a.d + a.tm).localeCompare(b.d + b.tm));
  const row = x => {
    if (x.b) return `<div class="ent"><button class="row" data-a="book" data-v="${x.b.id}" data-menu="book:${t.id}|${x.b.id}"><span class="eico">${ico(x.b.kind === 'Flight' ? 'plane' : 'ticket')}</span><span class="g"><span class="sub">${clock(x.tm)} · Booking</span><br><span class="t">${esc(x.b.n)}</span></span></button></div>`;
    const e = x.e, f = e.file && theDoc(e.file), ls = [e.map && linkA(e.map, 'Map'), e.web && linkA(e.web, 'Website'), f && `<button class="lk" data-a="doc" data-v="${f.id}">${esc(f.n)}</button>`].filter(Boolean);
    return `<div class="ent"><button class="row" data-a="enOpen" data-v="${t.id}|${e.id}" data-menu="plan:${t.id}|${e.id}"><span class="eico">${ico(e.icon)}</span><span class="g"><span class="sub">${clock(e.time)}${e.rem ? ' · Reminder On' : ''}</span><br><span class="t">${esc(e.n)}</span>${e.note ? `<br><span class="sub">${esc(e.note)}</span>` : ''}</span></button>${ls.length ? `<div class="els">${ls.join('')}</div>` : ''}</div>`;
  };
  const G = {}; for (const x of all) (G[x.d] = G[x.d] || []).push(x);
  return { title: 'Itinerary', right: `<button class="ib" data-a="shPlan" aria-label="Share Itinerary">${ico('share')}</button><button class="newtop" data-a="enNew">+ New Entry</button>`,
    html: `<div class="sub" style="margin:2px 4px">${esc(t.name)}</div>` + (all.length ? Object.entries(G).map(([d, l]) => `<h2>${dayLabel(t, d)}</h2>${card(l.map(row).join(''))}`).join('') : '<p class="empty">Nothing planned yet.</p>') };
};
let EN = null;
const has = v => v !== '' && v != null;
function enCalc() {
  const e = EN; if (!e.rem) return '';
  const arrive = dtm(e.date, e.arrive || e.time), leave = has(e.travel) ? awk(mins(arrive, -e.travel - 10)) : null, wake = e.wake && has(e.ready) ? awk(mins(leave || arrive, -e.ready)) : null;
  return [wake && `Wake up ${clock(hm(wake))}`, leave && `leave ${clock(hm(leave))}`, `arrive ${clock(hm(arrive))}`].filter(Boolean).join(' → ').replace(/^./, c => c.toUpperCase());
}
const enGrab = () => { if ($('#eday')) EN.date = $('#eday').dataset.val; if ($('#efile')) EN.file = $('#efile').dataset.val; };
V.entry = () => {
  const t = T(EN.trip), days = [...Array(nDays(t) + 1)].map((_, i) => plus(t.leave, i)); if (!days.includes(EN.date)) days.push(EN.date);
  const docs = S.docs.filter(d => d.t === t.id);
  const inp = (lab, k, extra = '') => field(lab, 'e' + k, EN[k], `data-en="${k}" ${extra}`);
  return { title: EN.id ? 'Entry' : 'New Entry', html: `<div class="card" style="margin-top:2px">${inp('Name', 'n', 'placeholder="Name"')}
  <div class="lab">Icon</div><div class="logos eics">${ICONS.map(([k, l]) => `<button class="${k === EN.icon ? 'on' : ''}" data-a="enIcon" data-v="${k}" aria-label="${l}">${ico(k, 26)}<small>${l}</small></button>`).join('')}</div>
  ${combo('eday', 'Day', EN.date, days.map(d => [d, dayLabel(t, d)]))}${inp('Time', 'time', 'type="time"')}</div>
  <div class="card"><div class="lab" style="margin-top:0">Notes</div><textarea data-en="note" aria-label="Notes" placeholder="Address, what to bring">${esc(EN.note)}</textarea>
  ${combo('efile', 'File', EN.file, [['', 'None'], ...docs.map(d => [d.id, d.n]), ['new', 'Attach From Phone']])}${inp('Map Link', 'map', 'placeholder="Google Maps or other map link"')}${inp('Website', 'web', 'placeholder="https://"')}</div>
  <div class="card list">${swRow('Reminder', EN.rem, 'enRem')}${EN.rem ? `<div class="two"><div class="g">${inp('Arrive By', 'arrive', 'type="time"')}</div><div class="g">${inp('Travel Time (min)', 'travel', 'type="number" inputmode="numeric" min="0"')}</div></div>${swRow('Wake Up and Get Ready', EN.wake, 'enWake')}${EN.wake ? inp('Getting Ready (min)', 'ready', 'type="number" inputmode="numeric" min="0"') : ''}<p class="sub" id="ecalc" style="margin:10px 2px">${enCalc()}</p>` : ''}</div>
  ${EN.id ? `<button class="btn x" data-a="enDel" data-v="${EN.trip}|${EN.id}">${ico('bin', 20)}Delete</button>` : ''}`, foot: '<button class="btn big" data-a="enSave">Save</button>' };
};
const enBlank = t => ({ id: '', trip: t.id, date: t.leave, time: '10:00', icon: 'star', n: '', map: '', web: '', note: '', file: '', rem: false, arrive: '', travel: '', wake: false, ready: '' });
Object.assign(A, {
  openPlan: id => go('plan', { id }),
  enNew: () => { EN = enBlank(T(cur().id)); go('entry'); },
  enOpen: v => { const [t, id] = v.split('|'); EN = { ...T(t).plan.find(e => e.id === id), trip: t }; shut(); go('entry'); },
  enIcon: v => { enGrab(); EN.icon = v; draw(1); }, enRem: () => { enGrab(); EN.rem = !EN.rem; if (EN.rem && !EN.arrive) EN.arrive = EN.time; draw(1); }, enWake: () => { enGrab(); EN.wake = !EN.wake; draw(1); },
  enSave: () => {
    enGrab(); const t = T(EN.trip), { trip, ...e } = EN;
    if (e.file === 'new') e.file = '';
    const was = t.plan.find(x => x.id === e.id); if (was && !was.rem && e.rem) for (const k of ['pat:', 'pleave:', 'pwake:']) if (t.ro?.[k + e.id]) delete t.ro[k + e.id].gone;
    e.time = e.time || '10:00'; e.n = e.n.trim() || ICONS.find(i => i[0] === e.icon)[1]; e.map = web(e.map.trim()); e.web = web(e.web.trim());
    const i = t.plan.findIndex(x => x.id === e.id); if (i < 0) t.plan.push({ ...e, id: uid() }); else { t.plan[i] = e; for (const k of ['pat:', 'pleave:', 'pwake:']) if (t.ro?.[k + e.id]) delete t.ro[k + e.id].time, delete t.ro[k + e.id].date; }
    nav.pop(); draw(); toast('Saved');
  },
  enDel: v => { const [tid, id] = v.split('|'), L = T(tid).plan, i = L.findIndex(e => e.id === id); trash('Itinerary Entry', L[i].n, { k: 'plan', trip: tid, x: L[i] }); L.splice(i, 1); shut(); if (cur().s === 'entry') nav.pop(); draw(); toast('Moved to Trash'); }
});

/* ---------- Resources ---------- */
const tripLinks = t => [...t.plan].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).flatMap(e => [['map', 'Map'], ['web', 'Website']].filter(([k]) => e[k]).map(([k, l]) => `<div class="it"><a class="row" style="border:0;color:inherit;text-decoration:none" href="${esc(e[k])}" data-link data-menu="tlink:${t.id}|${e.id}|${k}" target="_blank" rel="noopener">${ico(e.icon)}<span class="g t lk">${esc(e.n)} · ${l}</span></a></div>`));
V.tripRes = c => { const L = tripLinks(T(c.id)); return { title: T(c.id).name, html: L.length ? `<div class="card items" style="margin-top:4px">${L.join('')}</div><p class="note">Links need internet.</p>` : '<p class="empty">No links yet.</p>' }; };
V.links = () => {
  const gen = S.links.length ? `<div class="card items" style="margin-top:4px">${S.links.map(l => `<div class="it"><a class="row" style="border:0;color:inherit;text-decoration:none" href="${esc(l.u)}" data-link data-menu="link:${l.id}" target="_blank" rel="noopener">${ico('link')}<span class="g t lk">${esc(l.n)}</span></a><button class="na-b" data-a="linkMenu" data-v="${l.id}" aria-label="Options for ${esc(l.n)}" style="font-size:22px">⋮</button></div>`).join('')}</div>` : '<p class="empty">No links yet.</p>';
  const trips = [...S.trips].sort((x, y) => y.leave.localeCompare(x.leave)).map(t => {
    const L = tripLinks(t);
    return L.length ? `<h2>${esc(t.name)}</h2><div class="card items" style="margin-top:4px">${L.slice(0, 3).join('')}</div>${L.length > 3 ? `<button class="more" data-a="tripRes" data-v="${t.id}">See More</button>` : ''}` : '';
  }).join('');
  return { title: 'Resources', right: '<button class="al" data-a="resImport">Import</button><button class="newtop" data-a="linkEdit" data-v="">+ New Link</button>', html: '<h2 style="margin-top:4px">Every Trip</h2>' + gen + trips + '<p class="note">Links need internet.</p>' };
};
function addLinks(list) {
  let n = 0; for (const l of list) if (l && /^https?:\/\//i.test(l.url) && !S.links.some(x => x.u === l.url)) S.links.push({ id: uid(), n: String(l.name || l.url), u: l.url }), n++;
  shut(); draw(1); toast(n ? `${n} link${n === 1 ? '' : 's'} added` : 'No new links in that file');
}
Object.assign(A, {
  tripRes: id => go('tripRes', { id }),
  linkMenu: id => openMenu('link:' + id, $(`[data-a="linkMenu"][data-v="${id}"]`)),
  resImport: () => sheet(`<h3>Import Resources</h3><p class="sub">Pick your resources file.</p><label class="btn" style="display:flex;align-items:center;justify-content:center">Choose a File<input type="file" id="resFile" accept=".json,application/json" hidden></label><button class="btn c" data-a="shut">Cancel</button>`)
});
document.addEventListener('change', e => {
  if (e.target.id !== 'resFile' || !e.target.files[0]) return;
  e.target.files[0].text().then(s => { const j = JSON.parse(s); if (j.type !== 'resources' || !Array.isArray(j.links)) throw 0; addLinks(j.links); }).catch(() => toast('That isn’t a resources file'));
});

/* ---------- Sharing ---------- */
let shareText = '', shareDocs = null;
const shareSheet = (title, text, docs) => { shareText = text; shareDocs = docs || null; sheet(`<h3>Share ${esc(title)}</h3><div class="det shp">${linked(text)}</div>${two('doShare', 'Share')}`); };
const txt = {
  details: t => [t.name, `${nice(t.leave)} to ${nice(t.back)}`, ...t.book.map(b => `${b.n}: ${nice(b.date)}, ${clock(b.time)}${b.ref ? ', ' + b.ref : ''}`)].join('\n'),
  plan: t => [t.name + ': Itinerary', ...[...t.plan].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).map(e => `${nice(e.date)}, ${clock(e.time)}: ${e.n}${e.map ? '\n' + e.map : ''}${e.web ? '\n' + e.web : ''}`)].join('\n'),
  pack: t => [t.name + ': Packing List', ...t.pack.filter(i => i.st !== 'na').map(i => (i.st ? '✓ ' : '• ') + label(i))].join('\n'),
  budget: t => [t.name + ': Budget', ...t.budget.cats.map(c => `${c.n}: ${money(paidOf(c))} of ${money(planOf(c))}`), `Total: ${money(bSpent(t.budget))} of ${money(bPlan(t.budget))}`].join('\n')
};
const SH = [['details', 'Trip Details'], ['plan', 'Itinerary'], ['pack', 'Packing List'], ['budget', 'Budget']];
Object.assign(A, {
  shTrip: v => { const [id, k] = v.split('|'); shareSheet(SH.find(s => s[0] === k)[1], txt[k](T(id))); },
  shPlan: () => shareSheet('Itinerary', txt.plan(T(cur().id))),
  doShare: () => { shut(); if (!shareDocs) return App.shareText(shareText); if (!App.shareFiles(JSON.stringify(shareDocs.map(d => d.uri)))) toast('Can’t find that file. Attach it again.'); }
});

/* ---------- Press-and-hold menu ----------
   Delete = it lives only in the app (goes to Trash). Remove = a file on the phone that the app only links to. */
const closeMenu = () => { $('#pop')?.remove(); $('#popshade')?.remove(); };
function menuFor(key) {
  const [type, rest] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)], [a, b, c] = rest.split('|');
  if (type === 'trip') { const t = T(a); return [t.name, [['share', 'Share', () => sheet(`<h3>Share What?</h3>${card(SH.map(([k, n]) => goRow(n, '', 'shTrip', a + '|' + k)).join(''))}<button class="btn c" data-a="shut">Cancel</button>`)], ['edit', 'Edit', () => A.editTrip(a)], ['past', t.past ? 'Move Back to Trips' : 'Move to Past Trips', () => { t.past = t.past ? 0 : 1; draw(1); toast(t.past ? 'Moved to Past Trips' : 'Moved back'); }], ['bin', 'Delete', () => delTrip(a)]]]; }
  if (type === 'plan') { const e = T(a).plan.find(x => x.id === b); return [e.n, [['share', 'Share', () => shareSheet(e.n, [e.n, `${nice(e.date)}, ${clock(e.time)}`, e.map, e.web, e.note].filter(Boolean).join('\n'))], ['edit', 'Edit', () => A.enOpen(a + '|' + b)], ['bin', 'Delete', () => A.enDel(a + '|' + b)]]]; }
  if (type === 'book') { const x = T(a).book.find(z => z.id === b); const here = () => { if (cur().s !== 'trip1' && cur().s !== 'plan') go('trip1', { id: a }); }; return [x.n, [['share', 'Share', () => shareSheet(x.n, [x.n, `${nice(x.date)}, ${clock(x.time)}`, x.ref].filter(Boolean).join('\n'))], ['edit', 'Edit', () => { here(); A.book(b); }], ['bin', 'Delete', () => { const L = T(a).book; trash('Booking', x.n, { k: 'book', trip: a, x }); L.splice(L.indexOf(x), 1); draw(1); toast('Moved to Trash'); }]]]; }
  if (type === 'doc') { const d = theDoc(a); const share = () => shareSheet('File', d.n, [d]); return [d.n, [['open', 'Open With', () => d.lock ? finger('openWith', a) : A.openWith(a)], ['share', 'Share', () => { if (!d.lock) return share(); finger('shLocked', a); }], ['lock', d.lock ? 'Unlock' : 'Lock', () => A.lockT(a)], ['edit', 'Rename or Move', () => A.docEdit(a)], ['gone', 'Remove', () => A.docDel(a)]]]; }
  if (type === 'folder') { const f = S.folders.find(z => z.id === a); return [f.n, [['edit', 'Rename', () => { if (cur().s !== 'folder') go('folder', { id: a }); A.renFolder(); }], ['bin', 'Delete', () => sheet(`<h3>Delete This Folder?</h3><p>Its files stay on your phone. They only come off this list.</p>${two('folderDel', 'Delete')}<span id="fdel" data-id="${a}"></span>`)]]]; }
  if (type === 'link') { const l = S.links.find(z => z.id === a); return [l.n, [['share', 'Share', () => shareSheet('Link', l.n + '\n' + l.u)], ['edit', 'Edit', () => A.linkEdit(a)], ['bin', 'Delete', () => { A.linkDel(a); toast('Moved to Trash'); }]]]; }
  if (type === 'tlink') { const e = T(a).plan.find(x => x.id === b); return [e.n, [['share', 'Share', () => shareSheet('Link', e.n + '\n' + e[c])], ['edit', 'Edit', () => A.enOpen(a + '|' + b)], ['bin', 'Delete', () => { trash('Link', `${e.n} · ${c === 'map' ? 'Map' : 'Website'}`, { k: 'tlink', trip: a, eid: b, f: c, x: e[c] }); e[c] = ''; draw(1); toast('Moved to Trash'); }]]]; }
  if (type === 'rem') { const r = findRem(a, b); return [r.name, [['share', 'Share', () => shareSheet('Reminder', [r.name, r.need ? '' : `${nice(r.next)}, ${clock(r.time)}`, r.what, r.note].filter(Boolean).join('\n'))], ['edit', 'Edit', () => A.rOpen(rest)], ['bin', 'Delete', () => { delRem(r); draw(1); toast('Moved to Trash'); }]]]; }
  if (type === 'item') { const x = ctx().list.find(z => z.id === a); return [x.n, [['share', 'Share', () => shareSheet('Item', '- ' + pick(key).text)], ['edit', 'Edit', () => A.item(a)], ['bin', 'Delete', () => A.iDel(a)]]]; }
  if (type === 'line') { const x = lines().find(z => z.id === a); return [x.n, [['edit', 'Edit', () => A.line(a)], ['bin', 'Delete', () => { A.lDel(a); toast('Moved to Trash'); }]]]; }
  if (type === 'cat') { const L = T(a).budget.cats, k = L.find(z => z.id === b); return [k.n, [['edit', 'Edit', () => catSheetFor(a, k)], ['bin', 'Delete', () => { trash('Budget Category', k.n, { k: 'cat', trip: a, x: k }); L.splice(L.indexOf(k), 1); draw(1); toast('Moved to Trash'); }]]]; }
}
/* a hand-made reminder goes to Trash; one the app made is switched out until restored */
function delRem(r) {
  if (r.auto) { const t = T(r.trip); t.ro[r.key] = { ...t.ro[r.key], gone: true }; return trash('Reminder', r.name, { k: 'arem', trip: r.trip, key: r.key }); }
  const i = S.rems.findIndex(x => x.id === r.key); trash('Reminder', S.rems[i].name, { k: 'rem', x: S.rems[i] }); S.rems.splice(i, 1);
}
/* editing a category needs to be on its own page first */
const catSheetFor = (tid, k) => { go('cat', { id: tid, cat: k.id, view: cur().view || 'plan' }); A.catEdit(); };
function delTrip(id) {
  const i = S.trips.findIndex(t => t.id === id), t = S.trips[i], docs = S.docs.filter(d => d.t === id), rems = S.rems.filter(r => r.trip === id);
  trash('Trip', t.name, { k: 'trip', x: t, docs, rems }); S.trips.splice(i, 1); S.docs = S.docs.filter(d => d.t !== id); S.rems = S.rems.filter(r => r.trip !== id);
  if (nav.some(c => c.id === id)) nav = [{ s: 'home' }, { s: 'trips' }];
  draw(); toast('Moved to Trash');
}
Object.assign(A, {
  shLocked: id => shareSheet('File', theDoc(id).n, [theDoc(id)]),
  folderDel: () => { const id = $('#fdel').dataset.id, i = S.folders.findIndex(f => f.id === id); trash('Folder', S.folders[i].n, { k: 'folder', x: S.folders[i], docs: S.docs.filter(d => d.f === id) }); S.folders.splice(i, 1); S.docs = S.docs.filter(d => d.f !== id); shut(); if (cur().s === 'folder') nav.pop(); draw(); toast('Moved to Trash'); }
});
function openMenu(key, el) {
  closeMenu(); const [title, items] = menuFor(key), app = $('#app'), R = app.getBoundingClientRect(), r = el.getBoundingClientRect();
  const sh = document.createElement('div'), p = document.createElement('div'); sh.id = 'popshade'; p.id = 'pop'; p.setAttribute('role', 'menu');
  p.innerHTML = `<div class="ph">${esc(title)}</div>` + items.map(([i, l], n) => `<button role="menuitem" data-mi="${n}">${ico(i, 22)}<span>${l}</span></button>`).join('');
  app.append(sh, p);
  let top = r.bottom - R.top - 8; if (top + p.offsetHeight > app.clientHeight - 56) top = Math.max(8, r.top - R.top - p.offsetHeight + 8); top = Math.max(8, Math.min(top, app.clientHeight - p.offsetHeight - 56)); p.style.top = top + 'px';
  sh.onclick = closeMenu;
  p.onclick = e => { const b = e.target.closest('[data-mi]'); if (!b) return; e.stopPropagation(); closeMenu(); items[+b.dataset.mi][2](); };
}
/* hold anywhere with a menu */
let mh = null, mheld = false;
const mdrop = () => { clearTimeout(mh?.t); mh = null; };
document.addEventListener('pointerdown', e => { mheld = false; mdrop(); const el = e.target.closest('[data-menu]'); if (el) mh = { x: e.clientX, y: e.clientY, t: setTimeout(() => { mh = null; mheld = true; held1(el); }, 400) }; });
document.addEventListener('pointermove', e => { if (mh && Math.hypot(e.clientX - mh.x, e.clientY - mh.y) > 10) mdrop(); });
document.addEventListener('pointerup', mdrop); document.addEventListener('pointercancel', mdrop);
window.addEventListener('click', e => { if (mheld) { mheld = false; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-menu]')) e.preventDefault(); });
document.addEventListener('input', e => { const k = e.target.dataset?.en; if (k && EN) { EN[k] = e.target.value; if ($('#ecalc')) { enGrab(); $('#ecalc').textContent = enCalc(); } } });
draw();
/* "Attach From Phone" opens the phone's own file picker straight away */
document.addEventListener('click', e => { if (e.target.closest('[data-pick="efile"][data-v="new"]')) setTimeout(() => { enGrab(); EN.file = ''; pickFor = 'entry'; draw(1); App.pickFile(); }); });
