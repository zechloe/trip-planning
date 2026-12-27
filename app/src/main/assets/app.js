/* Trip Planning */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9), DAY = 864e5;
const iso = n => { const d = new Date(Date.now() + n * DAY); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const at = s => new Date(s + 'T12:00');
const nice = s => s ? at(s).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }) : 'No date';
const daysTo = s => Math.round((at(s) - at(iso(0))) / DAY);
const money = n => '$' + (Math.round(n * 100) / 100).toLocaleString('en-CA', { minimumFractionDigits: Math.round(n * 100) % 100 ? 2 : 0, maximumFractionDigits: 2 });

const I = {
  back: '<path d="M15 3.5L6.5 12l8.5 8.5"/>', chev: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>', na: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>', bin: '<path d="M5 7h14M9.5 7V4h5v3M6.5 7l1 13h9l1-13"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', file: '<path d="M6 2h8l5 5v15H6zM14 2v5h5"/>', lock: '<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  plane: '<path d="M21 15l-8-5V4.5a1 1 0 0 0-2 0V10l-8 5v2l8-2.5V19l-2 1.5V22l3-1 3 1v-1.5L13 19v-4.5l8 2.5z"/>', bed: '<path d="M3 18V6M3 13h18v5M21 13V11a3 3 0 0 0-3-3h-6v5"/><circle cx="7.5" cy="10" r="1.8"/>', food: '<path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-2 1-3 4-3 8h3"/>', ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v10"/>', gift: '<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7S9 2.5 7.5 4.5 12 7 12 7s3-4.5 4.5-2.5S12 7 12 7"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="9" r="1.4"/>', car: '<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16M6 16v3M18 16v3"/>'
};
const ico = (k, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;

/* ---------- Home drawings and logos ---------- */
const ART = {
  trips: '<path d="M50 90S22 60 22 40a28 28 0 0 1 56 0c0 20-28 50-28 50z"/><circle class="t" cx="50" cy="40" r="10"/>',
  pack: '<rect x="14" y="30" width="72" height="54" rx="10"/><path d="M36 30V20a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v10"/><path class="t" d="M34 30v54M66 30v54"/>',
  todo: '<rect x="20" y="16" width="60" height="72" rx="9"/><path d="M38 16v-4h24v4"/><path class="t" d="M31 38l5 5 8-9M31 62l5 5 8-9"/><path d="M54 40h15M54 64h15"/>',
  budget: '<rect x="10" y="27" width="80" height="48" rx="8"/><path class="t" d="M58 43c-2-3-5-4-8-4-5 0-8 2.500-8 6s3 5 8 6 8 2.500 8 6-3 6-8 6c-3 0-6-1-8-4M50 34v5M50 63v5"/>',
  docs: '<path d="M10 26a6 6 0 0 1 6-6h22l8 9h38a6 6 0 0 1 6 6v43a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z"/><rect class="t" x="40" y="52" width="22" height="18" rx="3"/><path class="t" d="M44 52v-5a7 7 0 0 1 14 0v5"/>',
  links: '<path d="M42 58a15 15 0 0 0 22 0l13-13a15.5 15.5 0 0 0-22-22l-5 5"/><path class="t" d="M58 42a15 15 0 0 0-22 0L23 55a15.5 15.5 0 0 0 22 22l5-5"/>'
};
const art = k => `<svg class="art" width="64" height="64" viewBox="0 0 100 100" aria-hidden="true">${ART[k]}</svg>`;
const LOGO = { 'Suitcase A': c => `<rect x="14" y="32" width="72" height="54" rx="12" stroke="var(--ink)"/><path stroke="${c}" d="M36 32V20a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v12M34 32v54M66 32v54"/>` };
const logo = px => `<svg width="${px}" height="${px}" viewBox="0 0 100 100" fill="none" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" aria-label="Logo">${LOGO['Suitcase A']('var(--acc)')}</svg>`;

/* ---------- Appearance: My Food Hub's colours ---------- */
const BGS = { coal: ['#131315', 'Charcoal'], berry: ['#0f131a', 'Blueberry Black'], plum: ['#161117', 'Fig Black'], black: ['#0d0d0d', 'Near Black'] };
const CARDS = { coal: ['#202024', 'Slate'], berry: ['#1a212d', 'Blueberry'], plum: ['#271e29', 'Fig'], gray: ['#262626', 'Gray'] };
const MAINS = { butter: ['#e2cb8f', 'Butter'], cream: ['#eadfcb', 'Cream'], stone: ['#c9c6c1', 'Stone'] };
const ADDS = { stone: ['#c9c6c1', 'Stone'], blue: ['#a3b6d0', 'Powder Blue'], lilac: ['#c3b1d4', 'Lilac'], cream: ['#eadfcb', 'Cream'] };
const PALS = { 'Butter and Slate': ['coal', 'coal', 'butter', 'stone'], 'Blueberry and Cream': ['berry', 'berry', 'cream', 'blue'], 'Fig and Honey': ['plum', 'plum', 'butter', 'lilac'], 'Plain and Quiet': ['black', 'gray', 'stone', 'cream'] };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
function look() {
  const l = S.look, bg = BGS[l.bg][0], card = CARDS[l.card][0], acc = MAINS[l.acc][0], add = ADDS[l.add][0], w = '#ffffff', dark = mix(bg, '#000000', .2);
  const P = { bg, card, acc, add, on: dark, onadd: dark, well: mix(card, w, .06), soft: mix(card, w, .13), line: mix(card, w, .14), edge: mix(card, w, .33), gray: mix(card, w, .24), ink: mix(w, acc, .12), sub: mix(mix(w, acc, .3), card, .34), mut: mix(mix(w, acc, .3), card, .34), tan: mix(add, w, .12), dtag: mix(acc, card, .58), mtag: mix(card, w, .17) };
  for (const k in P) document.documentElement.style.setProperty('--' + k, P[k]);
  App.setColors(P.bg, P.card, P.acc, P.on, P.ink);
}
const palNow = () => { const l = S.look; return Object.entries(PALS).find(([, p]) => p.join() === [l.bg, l.card, l.acc, l.add].join())?.[0] || 'My Own Mix'; };

/* ---------- Data ---------- */
const TAGS = ['Flying', 'City', 'Beach', 'Camping', 'Airbnb'];
const LEN = { overnight: 'Overnight', weekend: 'Weekend', week: '1 Week' };
const EVERY = { d1: 1, d2: 2, d3: 3, d7: 7, pj: 7 };
const daysOf = t => t.len === 'overnight' ? 1 : t.len === 'weekend' ? 2 : 7 * t.weeks;
const qtyFor = (it, days) => it.rule === 'jk' ? (days >= 21 ? 2 : 1) : EVERY[it.rule] ? Math.ceil(days / EVERY[it.rule]) : it.q;
const key = s => fold(s);
const label = it => (it.q ? it.q + 'x ' : '') + it.n;
const parse = s => { const m = String(s).trim().match(/^(\d+)\s*x\s+(.+)$/i); return m ? { q: +m[1], n: m[2] } : { q: 0, n: String(s).trim() }; };
const own = it => ({ id: uid(), n: it.n, q: it.q, rule: it.rule, not: it.not, sub: it.sub, st: '' });
const CLIMATES = [['Hot', 'Hot'], ['Warm', 'Warm'], ['Cold', 'Cold']];
const fits = (it, t) => !(it.not === 'h' && t.climate === 'Cold') && !(it.not === 'c' && t.climate === 'Hot') && !(it.rule === 'long' && daysOf(t) < 14);
const rank = n => /jacket|coat|raincoat|poncho|hoodie|sweater/i.test(n) ? 0 : /\btops?\b|shirt/i.test(n) ? 1 : /pants|shorts|jeans|skirt/i.test(n) ? 2 : /dress|outfit/i.test(n) ? 3 : /swim|bathing/i.test(n) ? 3.5 : /shoe|slipper|sandal|flip flop|boot/i.test(n) ? 4 : /pajama/i.test(n) ? 7 : /underwear|sock|bra|panties/i.test(n) ? 6 : 5;
const catRank = c => c === 'Other' ? 999 : CATS.includes(c) ? CATS.indexOf(c) : CATS.indexOf('Documents') - .5;

function build(t) {
  const days = daysOf(t), m = new Map();
  for (const src of [t.len, ...t.tags, ...(t.climate === 'Cold' ? ['Cold'] : [])]) for (const it of S.tpl[src]) {
    if (!fits(it, t)) continue;
    const c = own(it); c.from = src; c.q = qtyFor(it, days); c.k = key(it.n);
    if (it.rule === 'pj') c.n = (t.climate === 'Cold' ? 'Warm' : 'Light') + ' Pajamas';
    if (it.rule === 'jk' && t.climate === 'Cold') c.n = 'Winter jacket';
    const k = it.rule === 'pj' ? 'pajamas' : it.rule === 'jk' ? 'jacket' : c.k, had = m.get(k);
    if (had) had.q = Math.max(had.q, c.q); else { c.k = k; m.set(k, c); }
  }
  return [...m.values()];
}
/* when the length or tags change: keep what's checked, added items, and removals */
function rebuild(t) {
  const old = new Map(t.pack.map(i => [i.k, i])), mine = t.pack.filter(i => i.mine);
  t.pack = build(t).filter(i => !t.gone.includes(i.k)).map(i => { const o = old.get(i.k); return o ? (o.edited ? { ...o, q: o.rule ? qtyFor(o, daysOf(t)) : o.q } : { ...i, id: o.id, st: o.st }) : i; });
  t.pack.push(...mine.filter(i => !t.pack.some(x => x.k === i.k)));
}
const todoFor = t => TODOS.filter(([id]) => id !== 'air' || t.tags.includes('Flying')).map(([id]) => ({ id, items: S.todo[id].filter(x => !x.fly || t.tags.includes('Flying')).map(x => ({ id: uid(), n: x.n, fly: x.fly, st: '' })) }));
/* adding or removing Flying only touches the flying items; other changes to the trip's lists stay */
function syncTodo(t) {
  const old = new Map(t.todo.map(l => [l.id, l.items])), air = t.tags.includes('Flying');
  t.todo = todoFor(t).map(l => { const had = old.get(l.id); if (!had) return l; const keep = had.filter(i => air || !i.fly); return { id: l.id, items: [...keep, ...l.items.filter(i => i.fly && !had.some(h => key(h.n) === key(i.n)))] }; });
}
const newBudget = () => ({ cats: BUDGET.map(([n, i, items]) => ({ id: uid(), n, i, spent: [], items: items.split(' | ').map(x => ({ id: uid(), n: x, amt: 0, q: null })) })) });
function makeTrip(o) { const t = { id: uid(), name: 'My Trip', leave: iso(14), back: iso(16), leaveT: '09:00', backT: '17:00', len: 'weekend', weeks: 1, tags: [], climate: 'Warm', gone: [], book: [], plan: [], past: 0, ...o }; t.pack = build(t); t.todo = todoFor(t); t.budget = newBudget(); return t; }

function fresh() {
  const tpl = {}; for (const k in SEED) tpl[k] = SEED[k].map(it => ({ ...own(it), box: '' }));
  const todo = {}; for (const [id, , s] of TODOS) todo[id] = s.split(' | ').map(n => ({ id: uid(), n: n.replace('*', ''), fly: n.endsWith('*') }));
  return { v: 8, rems: [], tpl, todo, trips: [], look: { bg: 'coal', card: 'coal', acc: 'butter', add: 'stone' }, docs: [], folders: [{ id: 'f2', n: 'ID & Passport' }], links: LINKS.map(([n, u]) => ({ id: uid(), n, u })), trash: [], bk: 0, folder: '', monthly: true };
}
/* search: capitals and symbols don't matter, close spellings count when nothing matches exactly */
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function dist(a, b) { let d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const c = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] !== b[j - 1])); p = c; } } return d[b.length]; }
const hitX = (t, q) => { t = fold(t); q = fold(q); return !q || t.replace(/ /g, '').includes(q.replace(/ /g, '')) || q.split(' ').every(w => t.includes(w)); };
const hitF = (t, q) => { const T = fold(t).split(' '); return fold(q).split(' ').every(w => T.some(x => x.includes(w) || (w.length > 3 && (dist(w, x) <= (w.length > 6 ? 2 : 1) || dist(w, x.slice(0, w.length)) <= 1)))); };
const find = (L, text, q) => { if (!fold(q)) return L; const a = L.filter(x => hitX(text(x), q)); return a.length ? a : L.filter(x => hitF(text(x), q)); };

let S = loadState() || fresh();
const save = () => storeState(S);
const T = id => S.trips.find(t => t.id === id);
const upcoming = () => S.trips.filter(t => !t.past).sort((a, b) => a.leave.localeCompare(b.leave));

/* ---------- Shell ---------- */
let nav = [{ s: 'home' }], Q = {}, A = {}, asks = [];
const V = {}, cur = () => nav[nav.length - 1];
const go = (s, o = {}) => { cur().y = $('#view').scrollTop; nav.push({ s, ...o }); draw(); };
const back = () => { if (nav.length > 1) nav.pop(); draw(); };
function draw(keep) {
  const c = cur(), v = V[c.s](c), y = keep ? $('#view').scrollTop : c.y || 0;
  $('#top').innerHTML = v.top ?? `<button class="ib" data-a="back" aria-label="Back">${ico('back', 26)}</button><h1>${esc(v.title)}</h1>${v.right || ''}`;
  $('#view').innerHTML = v.html; $('#foot').innerHTML = v.foot || ''; $('#view').scrollTop = y; c.y = 0; save();
}
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2400); };
const sheet = h => { $('#sheet').classList.remove('kb'); $('#sheet').innerHTML = h; $('#sheet').scrollTop = 0; $('#sheet').hidden = $('#shade').hidden = false; };
const shut = () => { $('#sheet').hidden = $('#shade').hidden = true; };
const two = (a, al, b = 'shut', bl = 'Cancel') => `<div class="two"><button class="btn c" data-a="${b}">${bl}</button><button class="btn" data-a="${a}">${al}</button></div>`;
const field = (lab, id, val = '', extra = '') => `<div class="lab">${lab}</div><input class="line" id="${id}" value="${esc(val)}" aria-label="${lab}" autocomplete="off" ${extra}>`;
const val = id => $('#' + id)?.value.trim() || '';
const goRow = (t, sub, a, v = '', icon = '', m = '') => `<button class="row" data-a="${a}" data-v="${esc(v)}"${m ? ` data-menu="${m}"` : ''}>${icon}<span class="g"><span class="t">${esc(t)}</span>${sub ? `<br><span class="sub">${sub}</span>` : ''}</span>${ico('chev', 18)}</button>`;
const card = h => `<div class="card list" style="margin-top:6px">${h}</div>`;
const chips = (list, on, a) => `<div class="chips">${list.map(x => `<button class="chip ${on(x) ? 'on' : ''}" data-a="${a}" data-v="${esc(x)}" aria-pressed="${on(x)}">${esc(x)}</button>`).join('')}</div>`;
const seg = (a, now, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${v === now ? 'on' : ''}" data-a="${a}" data-v="${v}">${l}</button>`).join('')}</div>`;
const searchBox = (k, ph = 'Search') => `<div class="search" style="margin-top:2px">${ico('search', 22)}<input type="search" data-q="${k}" placeholder="${ph}" aria-label="${ph}" value="${esc(Q[k] || '')}" autocomplete="off"></div>`;
const swRow = (t, on, a) => `<button class="row" data-a="${a}" role="switch" aria-checked="${!!on}"><span class="g">${t}</span><span class="sw ${on ? 'on' : ''}"></span></button>`;
const count = it => ({ all: it.length, done: it.filter(i => i.st).length });
const prog = it => { const c = count(it); return `<div class="prog"><div class="bar"><i style="width:${c.all ? c.done / c.all * 100 : 0}%"></i></div><span>${c.done} of ${c.all}</span></div>`; };
const when = t => { const n = daysTo(t.leave); return t.past ? 'Past Trip' : n > 1 ? `In ${n} Days` : n === 1 ? 'Tomorrow' : n === 0 ? 'Today' : daysTo(t.back) >= 0 ? 'On Now' : 'Finished'; };
const lenName = t => t.len === 'week' && t.weeks > 1 ? t.weeks + ' Weeks' : LEN[t.len];
/* Select Trip: type a few letters and matching trips show; nothing to scroll */
const tripFind = a => `<input class="line" data-ts="${a}" placeholder="Type a trip name" aria-label="Type a trip name" autocomplete="off"><div class="found"></div>`;
const tripPick = (now, a, from) => `<div class="lab">Select Trip</div><button class="sel" data-dd="tp" aria-expanded="false"><span class="g">${now ? esc(T(now).name) : 'Find or start a trip'}</span>${ico('down', 18)}</button><div class="dd" data-for="tp" hidden>${tripFind(a)}<button class="newt" data-a="newTrip" data-v="${from}">+ New Trip</button></div>`;
function tripResults(box) {
  const a = box.dataset.ts, L = fold(box.value) ? find(S.trips, t => t.name, box.value).slice(0, 5) : [];
  box.nextElementSibling.innerHTML = L.map(t => `<button data-a="${a}" data-v="${a === 'addFor' ? 't:' : ''}${t.id}">${esc(t.name)} <small>${t.past ? 'Past Trip' : nice(t.leave)}</small></button>`).join('') || (fold(box.value) ? '<p class="empty">No trip by that name.</p>' : '');
}

/* ---------- Home ---------- */
V.home = () => {
  const n = upcoming()[0];
  return {
    top: `<span style="width:44px;display:flex;justify-content:center">${logo(36)}</span><h1>Trip Planning</h1><button class="ib" data-a="go" data-v="settings" aria-label="Settings">${ico('gear', 26)}</button>`,
    html: searchBox('home', 'Search Everything') + `<div id="res">${homeRes(n)}</div>`
  };
};
function homeRes(n) {
  const q = Q.home;
  if (!fold(q)) return (n ? `<button class="count" data-a="trip" data-v="${n.id}" data-menu="trip:${n.id}">${daysTo(n.leave) > 0 ? `<b class="n">${daysTo(n.leave)}</b>` : ico('plane', 36)}<span class="g"><b>${esc(n.name)}</b><br><span class="sub">${daysTo(n.leave) > 1 ? 'days to go' : when(n)} · ${nice(n.leave)}</span></span>${ico('chev', 18)}</button>` : '')
    + `<div class="hub">${[['New Trip', 'newt'], ['My Trips', 'trips'], ['To-Do', 'todo'], ['Packing', 'pack'], ['Documents', 'docs'], ['Resources', 'links'], ['Budget', 'budget'], ['Reminders', 'reminders']].map(([l, k]) => `<button ${k === 'newt' ? 'data-a="newTrip" data-v=""' : `data-a="go" data-v="${k}"`}>${art(k)}<span>${l}</span></button>`).join('')}</div>`;
  const R = [];
  for (const t of S.trips) { R.push({ g: 'Trips', t: t.name, s: nice(t.leave), x: t.name + ' ' + t.tags.join(' ') + ' ' + t.book.map(b => b.n + ' ' + b.ref).join(' '), a: 'trip', v: t.id });
    for (const i of t.pack) R.push({ g: 'Packing', t: label(i), s: t.name, x: i.n + ' ' + i.sub, a: 'openPack', v: t.id });
    for (const l of t.todo) for (const i of l.items) R.push({ g: 'To-Do', t: i.n, s: t.name, x: i.n, a: 'openTodo', v: t.id });
    for (const c of t.budget.cats) for (const i of [...c.items, ...c.spent]) if (i.amt) R.push({ g: 'Budget', t: i.n, s: t.name, x: i.n + ' ' + c.n, a: 'openBud', v: t.id }); }
  for (const k in S.tpl) for (const i of S.tpl[k]) R.push({ g: 'Templates', t: i.n, s: tplName(k), x: i.n + ' ' + i.sub, a: 'openTpl', v: k });
  for (const [id, name] of TODOS) for (const i of S.todo[id]) R.push({ g: 'To-Do Templates', t: i.n, s: name, x: i.n, a: 'openTodoTpl', v: id });
  for (const d of S.docs) R.push({ g: 'Documents', t: d.n, s: place(d), x: d.n, a: d.t ? 'openTripDocs' : 'openFolder', v: d.t || d.f });
  for (const l of S.links) R.push({ g: 'Resources', t: l.n, s: '', x: l.n, a: 'go', v: 'links' });
  for (const t of [...upcoming().map(t => t.id), '']) for (const r of remsFor(t)) R.push({ g: 'Reminders', t: r.name, s: t ? T(t).name : '', x: r.name + ' ' + r.note, a: 'openRemHit', v: t + '|' + r.key });
  for (const t of S.trips) for (const e of t.plan) R.push({ g: 'Itinerary', t: e.n, s: t.name + ' · ' + nice(e.date), x: e.n + ' ' + e.note, a: 'enOpen', v: t.id + '|' + e.id });
  const F = find(R, r => r.x, q), G = {}; for (const r of F) (G[r.g] = G[r.g] || []).push(r);
  return Object.entries(G).map(([g, l]) => `<h2>${g}</h2>${card(l.slice(0, 8).map(r => goRow(r.t, esc(r.s), r.a, r.v)).join(''))}${l.length > 8 ? `<p class="empty">${l.length - 8} more</p>` : ''}`).join('') || '<p class="empty">Nothing matches.</p>';
}
const tplName = k => ({ overnight: 'Overnight', weekend: 'Weekend', week: '1 Week', moving: 'Moving Out', Cold: 'Cold Climate' }[k] || k);

/* ---------- Trips ---------- */
V.trips = () => {
  const up = upcoming(), past = S.trips.filter(t => t.past);
  const row = t => goRow(t.name, `${nice(t.leave)} · ${when(t)}`, 'trip', t.id, '', 'trip:' + t.id);
  return { title: 'My Trips', html: (up.length ? card(up.map(row).join('')) : '<p class="empty">No trips yet.</p>') + (past.length ? `<h2>Past Trips</h2>${card(past.map(row).join(''))}` : ''), right: '<button class="newtop" data-a="newTrip">+ New Trip</button>' };
};
let N = null;
V.edit = () => ({ title: N.id ? 'Edit Trip' : 'New Trip', html: `<div class="card" style="margin-top:2px">${field('Trip Name', 'nm', N.name, 'data-n="name" placeholder="Name"')}
<div class="two"><div class="g">${field('Leave', 'lv', N.leave, 'type="date" data-n="leave"')}</div><div class="g">${field('Time', 'lt', N.leaveT, 'type="time" data-n="leaveT"')}</div></div>
<div class="two"><div class="g">${field('Return', 'rt', N.back, 'type="date" data-n="back"')}</div><div class="g">${field('Time', 'bt', N.backT, 'type="time" data-n="backT"')}</div></div></div>
<h2>Length</h2>${seg('nLen', N.len !== 'week' ? N.len : N.weeks === 1 ? 'week' : N.weeks === 2 ? 'two' : '', [['overnight', 'Overnight'], ['weekend', 'Weekend'], ['week', '1 Week'], ['two', '2 Weeks']])}${N.len === 'week' ? `<div class="card" style="display:flex;align-items:center;justify-content:space-between"><b>Weeks</b><div class="step"><button data-a="nWk" data-v="-1" aria-label="Fewer weeks">${ico('minus', 20)}</button><b>${N.weeks}</b><button data-a="nWk" data-v="1" aria-label="More weeks">${ico('plus', 20)}</button></div></div>` : ''}
<h2>Climate</h2>${seg('nCl', N.climate, CLIMATES)}<h2>Tags</h2>${chips(TAGS, x => N.tags.includes(x), 'nTag')}`, foot: '<button class="btn fit" style="margin-block:0" data-a="nSave">Save</button>' });
function fromDates() { if (!N.leave || !N.back || N.back < N.leave) return; const n = daysTo(N.back) - daysTo(N.leave); N.len = n <= 1 ? 'overnight' : n <= 3 ? 'weekend' : 'week'; N.weeks = N.len === 'week' ? Math.max(1, Math.round(n / 7)) : 1; }
/* a new leave date carries the itinerary with it, so Day 2 stays Day 2. Bookings keep their typed dates. */
function moveDays(t, n) {
  for (const e of [...t.plan, ...S.trash.filter(x => x.k === 'plan' && x.trip === t.id).map(x => x.x)]) e.date = plus(e.date, n);
  /* dates changed by hand on the app's own reminders follow the new trip dates again */
  for (const [k, o] of Object.entries(t.ro || {})) if (/^(pack|week|last|todo|pat:|pleave:|pwake:)/.test(k)) { delete o.date; if (k !== 'pack' && k !== 'week' && k !== 'todo') delete o.time; }
}
Object.assign(A, {
  newTrip: from => { N = { name: '', leave: iso(14), back: iso(16), leaveT: '09:00', backT: '17:00', len: 'weekend', weeks: 1, tags: [], climate: 'Warm', from: from || '' }; go('edit'); },
  editTrip: id => { const t = T(id); N = { ...t, tags: [...t.tags] }; go('edit'); },
  nLen: v => { N.len = v === 'two' ? 'week' : v; N.weeks = v === 'two' ? 2 : 1; draw(1); }, nWk: v => { N.weeks = Math.max(1, Math.min(8, N.weeks + +v)); draw(1); },
  nTag: v => { N.tags = N.tags.includes(v) ? N.tags.filter(x => x !== v) : [...N.tags, v]; draw(1); },
  nCl: v => { N.climate = v; draw(1); },
  nSave: () => {
    if (!N.leave || !N.back) return toast('Add the leave and return dates');
    if (N.back < N.leave) return toast('Return is before you leave');
    N.leaveT = N.leaveT || '09:00'; N.backT = N.backT || '17:00';
    const name = N.name.trim() || 'My Trip', { from, ...o } = N;
    if (N.id) { const t = T(N.id), flew = t.tags.includes('Flying'), shift = Math.round((at(N.leave) - at(t.leave)) / DAY); Object.assign(t, o, { name, pack: t.pack, todo: t.todo, book: t.book, budget: t.budget, gone: t.gone }); rebuild(t); if (flew !== t.tags.includes('Flying')) syncTodo(t); nav.pop(); if (shift) { moveDays(t, shift); draw(); return toast(t.book.length ? 'Saved. Check your booking dates' : 'Saved'); } }
    else {
      const t = makeTrip({ ...o, name }); S.trips.push(t); toast('Saved');
      const to = { pack: 'pack1', todo: 'todoTrip', budget: 'budget', docs: 'tripDocs' }[from];
      if (!to) { nav = [{ s: 'home' }, { s: 'trip1', id: t.id }]; return draw(); }
      nav.pop(); if (cur().s === to) cur().id = t.id; else nav.push({ s: to, id: t.id });
      draw(); if (from === 'docs') A.addDoc(); return;
    }
    draw(); toast('Saved');
  },
  trip: id => go('trip1', { id })
});
V.trip1 = c => {
  const t = T(c.id), td = t.todo.flatMap(l => l.items), spent = bSpent(t.budget);
  return { title: t.name, right: `<button class="ib" data-a="tripMenu" aria-label="Menu" style="font-size:24px;justify-content:center">⋮</button>`,
    html: `<button class="count" data-a="editTrip" data-v="${t.id}">${ico('plane', 34)}<span class="g"><b>${when(t)}</b><br><span class="sub">${nice(t.leave)} to ${nice(t.back)}<br>${[lenName(t), t.climate, ...t.tags].join(' · ')}</span></span>${ico('chev', 18)}</button>`
    + card(goRow('Itinerary', `${t.plan.length} entr${t.plan.length === 1 ? 'y' : 'ies'}`, 'openPlan', t.id) + goRow('Packing', `${count(t.pack).done} of ${t.pack.length}`, 'openPack', t.id) + goRow('To-Do', `${count(td).done} of ${td.length}`, 'openTodo', t.id) + goRow('Budget', `${money(spent)} spent of ${money(bPlan(t.budget))}`, 'openBud', t.id) + goRow('Documents', files(S.docs.filter(d => d.t === t.id).length), 'openTripDocs', t.id) + goRow('Reminders', `${autoRems(t).filter(r => r.on).length + myRems(t.id).filter(r => r.on && !r.past).length} on`, 'openRems', t.id))
    + `<h2>Flights and Bookings</h2>` + (t.book.length ? card(t.book.map(b => goRow(b.n, `${nice(b.date)}, ${clock(b.time)}${b.ref ? ' · ' + esc(b.ref) : ''}`, 'book', b.id, '', `book:${t.id}|${b.id}`)).join('')) : '') + `<button class="btn o" data-a="book" data-v="">Add a Booking</button>` };
};
Object.assign(A, {
  openRems: id => go('reminders', { id }),
  tripMenu: () => openMenu('trip:' + cur().id, $('#top [data-a="tripMenu"]')),
  mEdit: () => { shut(); A.editTrip(cur().id); }, mPast: () => { const t = T(cur().id); t.past = t.past ? 0 : 1; shut(); draw(); toast(t.past ? 'Moved to Past Trips' : 'Moved back'); },
  book: id => { const t = T(cur().id), b = t.book.find(x => x.id === id) || { kind: 'Flight', n: '', date: t.leave, time: '09:00', ref: '' };
    sheet(`<h3>${id ? 'Booking' : 'Add a Booking'}</h3><div class="lab">Flight?</div>${seg('bKind', b.kind === 'Flight' ? 'Flight' : 'Other', [['Flight', 'Yes'], ['Other', 'No']])}${field('Name', 'bn', b.n, 'placeholder="Flight, hotel or tickets"')}<div class="two"><div class="g">${field('Date', 'bd', b.date, 'type="date"')}</div><div class="g">${field('Time', 'bt2', b.time, 'type="time"')}</div></div>${field('Confirmation Number', 'br', b.ref, 'placeholder="Optional"')}${two('bSave', 'Save')}${id ? `<button class="btn x" data-a="bDel" data-v="${id}">${ico('bin', 20)}Delete</button>` : ''}`); $('#sheet').dataset.id = id; $('#sheet').dataset.kind = b.kind || 'Other'; },
  bSave: () => { const t = T(cur().id), id = $('#sheet').dataset.id, kind = $('#sheet').dataset.kind, o = { kind, n: val('bn') || (kind === 'Flight' ? 'Flight' : 'Booking'), date: val('bd') || t.leave, time: val('bt2') || '09:00', ref: val('br') };
    let b = id && t.book.find(x => x.id === id), asks = kind === 'Flight' && (!b || b.kind !== 'Flight');
    if (b) { if (b.date !== o.date || b.time !== o.time) for (const k of ['wake:', 'leave:']) if (t.ro?.[k + id]) delete t.ro[k + id].time, delete t.ro[k + id].date; Object.assign(b, o); } else t.book.push(b = { id: uid(), ...o });
    shut(); draw(1); if (asks) askFlight(b); },
  bDel: id => { const t = T(cur().id), i = t.book.findIndex(x => x.id === id); trash('Booking', t.book[i].n, { k: 'book', trip: t.id, x: t.book[i] }); t.book.splice(i, 1); shut(); draw(1); }
});

/* ---------- Checklists (packing, moving, templates, to-do) ---------- */
function ctx() {
  const c = cur();
  if (c.s === 'pack1') return { list: T(c.id).pack, trip: T(c.id), checks: 1, grp: 1, qty: 1, done: 'Packing Complete!' };
  if (c.s === 'tpl1') return { list: S.tpl[c.id], tpl: c.id, days: c.two ? 14 : 0, checks: c.id === 'moving' ? 1 : 0, grp: 1, qty: 1, moving: c.id === 'moving', done: 'Moving Out Complete!' };
  if (c.s === 'todo1') return { list: T(c.id).todo.find(l => l.id === c.list).items, trip: T(c.id), checks: 1, done: 'Checklist Complete', kind: 'stamp' };
  return { list: S.todo[c.id], todoTpl: c.id, checks: 0 };
}
const tplDays = id => id === 'overnight' ? 1 : id === 'weekend' ? 2 : 7;
const shownQ = (x, i) => !x.qty ? 0 : x.tpl && !x.moving && i.rule && i.rule !== 'long' ? qtyFor(i, x.days || tplDays(x.tpl)) : i.q;
function rows(x, q) {
  const L = find(x.list, i => i.n + ' ' + (i.sub || ''), q);
  const row = i => `<div class="it ${x.checks ? i.st || '' : ''}">${x.checks ? `<button class="box" data-a="chk" data-v="${i.id}" aria-label="Check ${esc(i.n)}" aria-pressed="${i.st === 'done'}"><i>${i.st === 'done' ? ico('check', 18) : ''}</i></button>` : '<span style="width:12px"></span>'}<button class="nm" data-menu="item:${i.id}" aria-label="${esc(i.n)}. Press and hold for options"><span class="t1">${esc(x.qty ? label({ ...i, q: shownQ(x, i) }) : i.n)}</span>${x.moving && i.box ? ` <span class="tag">Box ${esc(i.box)}</span>` : ''}${i.st === 'na' && x.checks ? '<span class="tag w">Not Needed</span>' : ''}</button>${x.checks ? `<button class="na-b" data-a="na" data-v="${i.id}" aria-label="${i.st === 'na' ? 'Delete' : 'Not needed'}: ${esc(i.n)}">${ico(i.st === 'na' ? 'bin' : 'na', 19)}</button>` : ''}</div>`;
  if (!L.length) return '<p class="empty">Nothing matches.</p>';
  if (!x.grp) return `<div class="card items" style="margin-top:8px">${L.map(row).join('')}</div>`;
  const G = {}; for (const i of L) (G[i.sub] = G[i.sub] || []).push(i);
  return Object.entries(G).sort((a, b) => catRank(a[0]) - catRank(b[0])).map(([g, l]) => `<h2>${esc(g)}</h2><div class="card items" style="margin-top:4px">${(g === 'Clothing' ? [...l].sort((a, b) => rank(a.n) - rank(b.n)) : l).map(row).join('')}</div>`).join('');
}
function listView(title, extra = '', foot = '') {
  const x = ctx(), k = cur().s + cur().id + (cur().list || '');
  return { title, right: foot ? '' : '<button class="newtop" data-a="item" data-v="">+ New Item</button>', html: searchBox(k) + extra + (x.checks ? prog(x.list) : '') + `<div id="res">${rows(x, Q[k])}</div>`, foot };
}
V.pack1 = c => listView('Packing', tripPick(c.id, 'swPack', 'pack'));
V.tpl1 = c => listView(c.two ? '2 Weeks' : tplName(c.id), '', c.id === 'moving' ? '' : `<div class="two"><button class="btn o fit" data-a="useTpl" data-v="${c.two ? 'two' : c.id}">Use for a Trip</button><button class="btn fit add" data-a="item" data-v="">Add Item</button></div>`);
V.todo1 = c => { const name = TODOS.find(t => t[0] === c.list)[1]; return listView(name, `<div class="sub" style="margin:10px 4px 2px">${esc(T(c.id).name)}</div>`); };
V.todoTpl = c => listView(TODOS.find(t => t[0] === c.id)[1]);
function after(x, was) {
  const c = count(x.list); draw(1);
  if (x.checks && c.all && c.done === c.all && was < c.all) party(x.done, x.kind);
}
const mark = (id, st) => { const x = ctx(), was = count(x.list).done, i = x.list.find(i => i.id === id); i.st = i.st === st ? '' : st; after(x, was); };
Object.assign(A, {
  chk: id => ctx().list.find(i => i.id === id).st === 'na' ? mark(id, 'na') : mark(id, 'done'), na: id => ctx().list.find(i => i.id === id).st === 'na' ? A.iDel(id) : mark(id, 'na'),
  swPack: id => { cur().id = id; draw(); }, openPack: id => go('pack1', { id }),
  item: id => {
    const x = ctx(), i = x.list.find(i => i.id === id) || { n: '', q: 0, rule: '', sub: x.list[0]?.sub || 'Other', box: '' };
    const q = shownQ(x, i) || '';
    const subs = [...new Set([...x.list.map(z => z.sub), i.sub, ...(x.moving ? [] : ['Clothing', 'Toiletries']), 'Other'])].filter(Boolean).sort((a, b) => catRank(a) - catRank(b));
    sheet(`<h3>${id ? 'Edit Item' : 'Add Item'}</h3>${field('Item', 'in', i.n)}
    ${x.qty && !x.moving ? field('Quantity', 'iq', q, 'inputmode="numeric" placeholder="Optional"') : ''}
    ${x.grp ? combo('is', x.moving ? 'Room or New Room' : 'Category or New Category', i.sub, subs.map(s => [s, s]), x.moving ? 'Type a new room' : 'Type a new category') : ''}
    ${x.moving ? field('Box Number', 'ib', i.box, 'inputmode="numeric" placeholder="Optional"') : ''}
    ${x.trip && x.qty && !id ? `<label class="row"><span class="g">Add to Template Too</span><input type="checkbox" id="it2" style="width:24px;height:24px;accent-color:var(--acc)"></label>` : ''}
    ${two('iSave', 'Save')}${id ? `<button class="btn x" data-a="iDel" data-v="${id}">${ico('bin', 20)}Delete</button>` : ''}`);
    Object.assign($('#sheet').dataset, { id: id || '', q });
  },
  iSave: () => {
    const x = ctx(), ds = $('#sheet').dataset; let n = val('in'); if (!n) return toast('Type a name first');
    let q = 0; if (x.qty && !x.moving) { const typed = parse(n); q = Math.max(0, parseInt(val('iq'), 10) || 0); if (typed.q) { n = typed.n; q = q || typed.q; } }
    const sub = x.grp ? $('#is').dataset.val : 'Other', box = val('ib');
    let i = x.list.find(z => z.id === ds.id); const was = count(x.list).done, isNew = !i;
    if (isNew) { i = { id: uid(), st: '', mine: true, k: key(n), rule: '', q: 0 }; x.list.push(i); }
    const newQ = x.qty && !x.moving && String(q || '') !== String(ds.q), changed = isNew || n !== i.n || newQ || sub !== i.sub;
    /* a typed quantity wins over the trip-length rules */
    if (isNew || newQ) { i.q = q; i.rule = i.rule === 'long' ? 'long' : ''; }
    Object.assign(i, { n, sub, box });
    if (x.trip && changed) i.edited = true;
    if ($('#it2')?.checked) S.tpl[x.trip.len].push({ id: uid(), n, q, rule: '', not: '', sub, box: '', st: '' });
    shut(); after(x, was);
  },
  iDel: id => { const x = ctx(), was = count(x.list).done, n = x.list.findIndex(z => z.id === id), i = x.list[n]; x.list.splice(n, 1); if (x.trip && x.qty && i.k) x.trip.gone.push(i.k);
    const c = cur(); trash('Item', label(i), { k: 'item', s: c.s, id: c.id, list: c.list, x: i }); shut(); after(x, was); toast('Moved to Trash'); },
  useTpl: k => { A.newTrip(); if (k === 'two') { N.len = 'week'; N.weeks = 2; } else if (LEN[k]) N.len = k; else if (k === 'Cold') N.climate = 'Cold'; else N.tags = [k]; if (k === 'Beach') N.climate = 'Hot'; draw(); },
  openTpl: k => go('tpl1', { id: k }), openTwo: () => go('tpl1', { id: 'week', two: 1 }), openTodoTpl: k => go('todoTpl', { id: k }),
  openTodo: id => go('todoTrip', { id }), oneTodo: list => go('todo1', { id: cur().id, list }), swTodo: id => { cur().id = id; draw(); }
});
V.pack = () => {
  const tile = (k, n = tplName(k)) => `<button data-a="openTpl" data-v="${k}">${n}<small>${S.tpl[k].length} items</small></button>`;
  const up = upcoming();
  return { title: 'Packing', html: tripPick(null, 'openPack', 'pack') + (up.length ? `<h2>My Trips</h2>${card(up.map(t => goRow(t.name, `${count(t.pack).done} of ${t.pack.length}`, 'openPack', t.id)).join(''))}` : '')
    + `<h2>Length</h2><div class="tiles">${['overnight', 'weekend', 'week'].map(k => tile(k)).join('')}<button data-a="openTwo">2 Weeks<small>${S.tpl.week.length} items</small></button></div><h2>Tags</h2><div class="tiles">${TAGS.map(k => tile(k)).join('')}</div><h2>Climate</h2><div class="tiles">${tile('Cold')}</div><h2>Moving</h2><div class="tiles">${tile('moving')}</div>` };
};
let TD = null;
V.todo = () => {
  const up = upcoming();
  return { title: 'To-Do', html: tripPick(null, 'openTodo', 'todo') + (up.length ? `<h2>My Trips</h2>${card(up.map(t => { const a = t.todo.flatMap(l => l.items); return goRow(t.name, `${count(a).done} of ${a.length}`, 'openTodo', t.id); }).join(''))}` : '')
    + `<h2>Templates</h2>${card(TODOS.map(([id, n]) => goRow(n, `${S.todo[id].length} items`, 'openTodoTpl', id)).join(''))}` };
};
V.todoTrip = c => { const t = T(c.id); return { title: 'To-Do', html: tripPick(c.id, 'swTodo', 'todo') + card(t.todo.map(l => goRow(TODOS.find(z => z[0] === l.id)[1], `${count(l.items).done} of ${l.items.length}`, 'oneTodo', l.id)).join('')) }; };

/* ---------- Budget ---------- */
const lineSum = i => i.amt * (i.q ?? 1), sum = l => l.reduce((a, i) => a + lineSum(i), 0);
const planOf = c => sum(c.items), paidOf = c => sum(c.spent), bPlan = b => b.cats.reduce((a, c) => a + planOf(c), 0), bSpent = b => b.cats.reduce((a, c) => a + paidOf(c), 0);
const COLS = ['#e2cb8f', '#a3b6d0', '#c3b1d4', '#d9a08b', '#adb891', '#8fc4c0', '#e3a9bd', '#c9c6c1'];
/* Plan until the leave date, Spending from that day; either can be opened any time */
const startView = t => t.past || daysTo(t.leave) <= 0 ? 'spend' : 'plan';
const views = v => `<div style="margin-top:10px">${seg('bView', v, [['plan', 'Plan'], ['spend', 'Spending']])}</div>`;
function pie(b, v) {
  const f1 = v === 'plan' ? planOf : paidOf, all = v === 'plan' ? bPlan(b) : bSpent(b); let a = 0; const R = 70, C = 2 * Math.PI * R;
  const arcs = b.cats.map((c, n) => { const f = all ? f1(c) / all : 0, h = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${COLS[n % 8]}" stroke-width="40" stroke-dasharray="${f * C} ${C}" stroke-dashoffset="${-a * C}" transform="rotate(-90 100 100)"/>`; a += f; return f ? h : ''; }).join('');
  return `<svg class="pie" viewBox="0 0 200 200" role="img" aria-label="${v === 'plan' ? 'Planned budget' : 'Spending'} by category"><circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--line)" stroke-width="40"/>${arcs}<text x="100" y="98" text-anchor="middle" fill="var(--white)" font-size="${money(all).length > 7 ? 17 : 22}" font-weight="800">${money(all)}</text><text x="100" y="118" text-anchor="middle" fill="var(--sub)" font-size="12">${v === 'plan' ? 'planned' : 'spent'}</text></svg>`;
}
const RED = '#f0a090';
const tots = b => { const d = bPlan(b) - bSpent(b); return `<div class="tot"><div>Budget<b>${money(bPlan(b))}</b></div><div>Spent<b>${money(bSpent(b))}</b></div><div>${d < 0 ? 'Over' : 'Left'}<b style="${d < 0 ? 'color:' + RED : ''}">${money(Math.abs(d))}</b></div></div>`; };
const bar = (paid, plan, col) => `<span class="pbar"><i style="width:${plan ? Math.min(100, paid / plan * 100) : paid ? 100 : 0}%;background:${paid > plan ? RED : col}"></i></span>`;
V.budget = c => {
  const id = c.id && T(c.id) ? c.id : upcoming()[0]?.id;
  if (!id) return { title: 'Budget', html: tripPick(null, 'swBud', 'budget') };
  c.id = id; const t = T(id), b = t.budget, v = c.view || (c.view = startView(t));
  const row = (k, n) => `<button class="row" data-a="cat" data-v="${k.id}" data-menu="cat:${id}|${k.id}"><span class="badge" style="background:${COLS[n % 8]}">${ico(k.i)}</span><span class="g t">${esc(k.n)}${v === 'spend' ? bar(paidOf(k), planOf(k), COLS[n % 8]) : ''}</span>${v === 'plan' ? `<b>${money(planOf(k))}</b>` : `<span class="amt"><b style="${paidOf(k) > planOf(k) ? 'color:' + RED : ''}">${money(paidOf(k))}</b><br><span class="sub">of ${money(planOf(k))}</span></span>`}${ico('chev', 18)}</button>`;
  return { title: 'Budget', html: tripPick(id, 'swBud', 'budget') + views(v) + pie(b, v) + tots(b) + card(b.cats.map(row).join('')), foot: '<button class="btn big add" data-a="catNew">Add Category</button>' };
};
V.cat = c => {
  const b = T(c.id).budget, n = b.cats.findIndex(k => k.id === c.cat), k = b.cats[n], v = c.view, L = v === 'plan' ? k.items : k.spent, d = planOf(k) - paidOf(k);
  return { title: k.n, right: `<button class="al" data-a="catEdit">Edit</button>`, html: views(v) + `<div style="display:flex;justify-content:center;margin:10px 0 4px"><span class="badge" style="background:${COLS[n % 8]};width:76px;height:76px">${ico(k.i, 40)}</span></div><p style="text-align:center;margin:4px;font:800 30px var(--sys)">${money(sum(L))}</p><p class="sub" style="text-align:center;margin:0 0 8px">${v === 'plan' ? 'planned' : `spent of ${money(planOf(k))} · <b style="color:${d < 0 ? RED : 'var(--white)'}">${money(Math.abs(d))} ${d < 0 ? 'Over' : 'Left'}</b>`}</p>` + (L.length ? card(L.map(i => `<button class="row" data-a="line" data-v="${i.id}" data-menu="line:${i.id}"><span class="g"><span class="t">${esc(i.n)}</span>${i.q != null ? `<br><span class="sub">${i.q}x ${money(i.amt)}</span>` : ''}</span><b>${money(lineSum(i))}</b>${ico('chev', 18)}</button>`).join('')) : ''), foot: `<button class="btn big add" data-a="line" data-v="">${v === 'plan' ? 'Add to Budget' : 'Add Expense'}</button>` };
};
const theCat = () => T(cur().id).budget.cats.find(k => k.id === cur().cat);
const lines = () => theCat()[cur().view === 'plan' ? 'items' : 'spent'];
function lineSheet(id, o) {
  const plan = cur().view === 'plan', names = plan || id ? [] : theCat().items.filter(i => i.amt).map(i => i.n);
  sheet(`<h3>${plan ? (id ? 'Edit Budget Line' : 'Add to Budget') : (id ? 'Edit Expense' : 'Add Expense')}</h3>${field('Name', 'ln', o.n)}${names.length ? `<div class="chips" style="margin-top:8px">${names.map(n => `<button class="chip" data-a="lName" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}${field(o.q != null ? 'Cost Each' : 'Amount', 'la', o.amt || '', 'inputmode="decimal" placeholder="0"')}${o.q != null ? field('Quantity', 'lq', o.q, 'inputmode="decimal"') : ''}<button class="btn x" data-a="lqT" data-v="${id}">${o.q != null ? 'Remove Quantity' : 'Add Quantity'}</button>${two('lSave', 'Save')}${id ? `<button class="btn x" data-a="lDel" data-v="${id}">${ico('bin', 20)}Delete</button>` : ''}`);
  Object.assign($('#sheet').dataset, { id, q: o.q != null ? 1 : '' });
}
Object.assign(A, {
  swBud: id => { cur().id = id; cur().view = null; draw(); }, openBud: id => go('budget', { id }), cat: k => go('cat', { id: cur().id, cat: k, view: cur().view }),
  bView: v => { cur().view = v; const p = nav[nav.length - 2]; if (cur().s === 'cat' && p?.s === 'budget') p.view = v; draw(1); },
  lName: n => { $('#ln').value = n; },
  line: id => lineSheet(id, lines().find(i => i.id === id) || { n: '', amt: 0, q: null }),
  lqT: id => lineSheet(id, { n: val('ln'), amt: val('la'), q: $('#sheet').dataset.q ? null : 1 }),
  lSave: () => { const L = lines(), id = $('#sheet').dataset.id; let i = L.find(z => z.id === id); if (!i) L.push(i = { id: uid() }); Object.assign(i, { n: val('ln') || 'Expense', amt: Math.max(0, parseFloat(val('la')) || 0), q: $('#lq') && val('lq') !== '' ? Math.max(0, parseFloat(val('lq')) || 0) : null }); shut(); draw(1); },
  lDel: id => { const L = lines(), n = L.findIndex(z => z.id === id), c = cur(); trash(c.view === 'plan' ? 'Budget Line' : 'Expense', L[n].n, { k: 'line', id: c.id, cat: c.cat, arr: c.view === 'plan' ? 'items' : 'spent', x: L[n] }); L.splice(n, 1); shut(); draw(1); },
  catNew: () => catSheet('', '', 'tag'), catEdit: () => { const k = theCat(); catSheet(k.id, k.n, k.i); },
  cIcon: i => catSheet($('#sheet').dataset.id, val('cn'), i),
  cSave: () => { const b = T(cur().id).budget, { id, i } = $('#sheet').dataset, n = val('cn') || 'Category'; if (id) Object.assign(b.cats.find(k => k.id === id), { n, i }); else b.cats.push({ id: uid(), n, i, items: [], spent: [] }); shut(); draw(1); }
});
function catSheet(id, n, icon) {
  sheet(`<h3>${id ? 'Edit Category' : 'Add Category'}</h3>${field('Name', 'cn', n)}<div class="lab">Icon</div><div class="logos">${['plane', 'car', 'bed', 'food', 'ticket', 'gift', 'tag', 'file'].map(i => `<button class="${i === icon ? 'on' : ''}" data-a="cIcon" data-v="${i}" aria-label="${i}">${ico(i, 30)}</button>`).join('')}</div>${two('cSave', 'Save')}`);
  Object.assign($('#sheet').dataset, { id, i: icon });
}

/* ---------- Documents ---------- */
const files = n => `${n} file${n === 1 ? '' : 's'}`;
const place = d => d.t ? T(d.t)?.name || '' : S.folders.find(f => f.id === d.f)?.n || '';
const docRow = d => `<div class="it"><button class="row" data-a="doc" data-v="${d.id}" data-menu="doc:${d.id}" style="border:0"><span class="${d.lock ? 'lockbox' : ''}">${ico(d.lock ? 'lock' : 'file', 28)}</span><span class="g"><span class="t">${esc(d.n)}</span><br><span class="sub">${d.lock ? 'Locked' : d.kind}${fold(Q.docs) ? ' · ' + esc(place(d)) : ''}</span></span></button><button class="na-b" data-a="docMenu" data-v="${d.id}" aria-label="Options for ${esc(d.n)}" style="font-size:22px">⋮</button></div>`;
V.docs = () => ({ title: 'Documents', html: searchBox('docs') + `<div id="res">${docsRes()}</div>`, foot: '<div class="two"><button class="btn o fit" data-a="newFolder">New Folder</button><button class="btn fit add" data-a="addDoc">Add File</button></div>' });
function docsRes() {
  if (fold(Q.docs)) { const L = find(S.docs, d => d.n + ' ' + place(d), Q.docs); return L.length ? `<div class="card items">${L.map(docRow).join('')}</div>` : '<p class="empty">Nothing matches.</p>'; }
  const n = k => S.docs.filter(k).length, trips = [...upcoming(), ...S.trips.filter(t => t.past && n(d => d.t === t.id))];
  return (trips.length ? `<h2>My Trips</h2>${card(trips.map(t => goRow(t.name, files(n(d => d.t === t.id)), 'openTripDocs', t.id, ico('plane', 30), 'trip:' + t.id)).join(''))}` : '')
    + (S.folders.length ? `<h2>Not for One Trip</h2>${card(S.folders.map(f => goRow(f.n, files(n(d => d.f === f.id)), 'openFolder', f.id, ico('folder', 30), 'folder:' + f.id)).join(''))}` : '') ;
}
const docPage = (title, L, right = '') => ({ title, right: right + '<button class="newtop" data-a="addDoc">+ New File</button>', html: L.length ? `<div class="card items" style="margin-top:4px">${L.map(docRow).join('')}</div>` : '<p class="empty">No files yet.</p>' });
V.folder = c => docPage(S.folders.find(f => f.id === c.id).n, S.docs.filter(d => d.f === c.id), '<button class="al" data-a="renFolder">Rename</button>');
V.tripDocs = c => docPage(T(c.id).name, S.docs.filter(d => d.t === c.id));
const theDoc = id => S.docs.find(d => d.id === id);
const paper = (d, choose) => { if (!App.openUri(d.uri, d.mime || '*/*', !!choose)) toast('Can’t find that file. Attach it again.'); };
let authFor = null;
const finger = (next, id) => { authFor = [next, id]; App.auth(); };
window.onAuth = ok => { const a = authFor; authFor = null; if (ok && a) A[a[0]](a[1]); };
let addTo = null, pickFor = 'doc';
const fileKinds = () => { shut(); pickFor = 'doc'; App.pickFile(); };
window.onPicked = (uri, name, mime) => {
  const d = { id: uid(), ...addTo, n: name, uri, mime, kind: mime === 'application/pdf' ? 'PDF' : mime.startsWith('image/') ? 'Picture' : 'File', lock: false };
  if (pickFor === 'entry') { d.t = EN.trip; d.f = ''; S.docs.push(d); EN.file = d.id; return draw(1); }
  S.docs.push(d); draw(1); toast('Attached to ' + place(d));
};
Object.assign(A, {
  openFolder: id => go('folder', { id }), openTripDocs: id => go('tripDocs', { id }),
  doc: id => { const d = theDoc(id); d.lock ? finger('unlocked', id) : paper(d); }, unlocked: id => paper(theDoc(id)), openWith: id => paper(theDoc(id), true),
  docMenu: id => openMenu('doc:' + id, $(`[data-a="docMenu"][data-v="${id}"]`)),
  lockT: id => { const d = theDoc(id); if (d.lock) return finger('unlockDoc', id); d.lock = true; shut(); draw(1); toast('Locked'); }, unlockDoc: id => { theDoc(id).lock = false; shut(); draw(1); toast('Unlocked'); },
  docEdit: id => { const d = theDoc(id); sheet(`<h3>Rename or Move</h3>${field('Name', 'dn', d.n)}${combo('df', 'Trip or Folder', d.t ? 't:' + d.t : 'f:' + d.f, [...S.trips.map(t => ['t:' + t.id, t.name]), ...S.folders.map(f => ['f:' + f.id, f.n])])}${two('docSave', 'Save')}`); $('#sheet').dataset.id = id; },
  docSave: () => { const [k, v] = $('#df').dataset.val.split(':'); Object.assign(theDoc($('#sheet').dataset.id), { n: val('dn') || 'File', t: k === 't' ? v : '', f: k === 'f' ? v : '' }); shut(); draw(1); },
  docDel: id => { const n = S.docs.findIndex(d => d.id === id); trash('Removed File', S.docs[n].n, { k: 'doc', x: S.docs[n] }); S.docs.splice(n, 1); shut(); draw(1); toast('Removed. The file is still on your phone.'); },
  addDoc: () => {
    const c = cur(); if (c.s === 'folder') { addTo = { t: '', f: c.id }; return fileKinds(); } if (c.s === 'tripDocs') { addTo = { t: c.id, f: '' }; return fileKinds(); }
    sheet(`<h3>Which Trip?</h3><div class="dd">${tripFind('addFor')}<button class="newt" data-a="newForDoc">+ New Trip</button></div>${S.folders.length ? `<div class="lab">Not for One Trip</div>${card(S.folders.map(f => goRow(f.n, '', 'addFor', 'f:' + f.id)).join(''))}` : ''}<button class="btn c" data-a="shut">Cancel</button>`);
  },
  addFor: v => { const [k, id] = v.split(':'); addTo = { t: k === 't' ? id : '', f: k === 'f' ? id : '' }; fileKinds(); },
  newForDoc: () => { shut(); A.newTrip('docs'); },
  newFolder: () => sheet(`<h3>New Folder</h3>${field('Name', 'fn')}${two('folderSave', 'Save')}`),
  folderSave: () => { S.folders.push({ id: uid(), n: val('fn') || 'New Folder' }); shut(); draw(1); },
  renFolder: () => sheet(`<h3>Rename Folder</h3>${field('Name', 'fn', S.folders.find(f => f.id === cur().id).n)}${two('renSave', 'Save')}`),
  renSave: () => { S.folders.find(f => f.id === cur().id).n = val('fn') || 'Folder'; shut(); draw(1); }
});

/* ---------- Links ---------- */
Object.assign(A, {
  linkEdit: id => { const l = S.links.find(l => l.id === id) || { n: '', u: '' }; sheet(`<h3>${id ? 'Edit Link' : 'Add Link'}</h3>${field('Name', 'kn', l.n, 'placeholder="My airline’s carry-on page"')}${field('Web Address', 'ku', l.u, 'placeholder="https://"')}${two('linkSave', 'Save')}${id ? `<button class="btn x" data-a="linkDel" data-v="${id}">${ico('bin', 20)}Delete</button>` : ''}`); $('#sheet').dataset.id = id; },
  linkSave: () => { const id = $('#sheet').dataset.id; let u = val('ku'); if (!u) return toast('Add the web address'); if (!/^https?:\/\//i.test(u)) u = 'https://' + u; const l = S.links.find(l => l.id === id); const o = { n: val('kn') || u, u }; if (l) Object.assign(l, o); else S.links.push({ id: uid(), ...o }); shut(); draw(1); },
  linkDel: id => { const n = S.links.findIndex(l => l.id === id); trash('Link', S.links[n].n, { k: 'link', x: S.links[n] }); S.links.splice(n, 1); shut(); draw(1); }
});

/* ---------- Settings, Appearance, Backup, Trash ---------- */
const trash = (type, n, data) => S.trash.unshift({ id: uid(), type, n, at: Date.now(), loc: locOf(data), ...data });
/* where it was, saved at the time so it still reads right if the trip goes too */
function locOf(d) {
  const trip = id => T(id)?.name || 'Deleted Trip';
  if (d.k === 'trip') return 'My Trips';
  if (d.k === 'folder') return 'Documents';
  if (d.k === 'link') return 'Every Trip';
  if (d.k === 'doc') return d.x.t ? trip(d.x.t) : S.folders.find(f => f.id === d.x.f)?.n || 'Documents';
  if (d.k === 'rem') return d.x.trip ? trip(d.x.trip) : 'No Trip';
  if (d.k === 'line') return trip(d.id);
  if (d.k === 'item') return d.s === 'tpl1' ? tplName(d.id) + ' Template' : d.s === 'todoTpl' ? 'To-Do Templates' : trip(d.id);
  return trip(d.trip);
}
const PLURAL = { Trip: 'Trips', 'Itinerary Entry': 'Itinerary Entries', Booking: 'Bookings', Reminder: 'Reminders', Item: 'List Items', Expense: 'Expenses', 'Budget Line': 'Budget Lines', 'Budget Category': 'Budget Categories', Link: 'Links', Folder: 'Folders', 'Removed File': 'Removed Files' };
function trashHtml() {
  if (!S.trash.length) return '<p class="empty">The Trash is empty.</p>';
  const row = x => `<div class="row"><span class="g"><span class="t">${esc(x.n)}</span></span><button class="btn o s" data-a="restore" data-v="${x.id}">Restore</button></div>`;
  return Object.entries(PLURAL).map(([type, head]) => { const L = S.trash.filter(x => x.type === type); if (!L.length) return '';
    const G = {}; for (const x of L) (G[x.loc || 'Other'] = G[x.loc || 'Other'] || []).push(x);
    return `<h2>${head}</h2>` + Object.entries(G).map(([loc, l]) => `<div class="loc">${esc(loc)}</div>${card(l.map(row).join(''))}`).join(''); }).join('');
}
const ago = t => !t ? 'Never' : Date.now() - t < DAY ? 'Today' : Math.floor((Date.now() - t) / DAY) + ' days ago';
const HELP = [
  ['Selecting Several', ['Press and hold one item. Its menu opens and it gets a check mark.', 'Tap other items to add them, then share or delete them at the top.', 'Tap the X or an empty spot to stop.']],
  ['My Trips', ['Everything for one trip in one place.', 'Tap the countdown card to open your next trip.', 'Press and hold a trip to share, edit or delete it.']],
  ['Itinerary', ['Inside each trip. Bookings show on their day by themselves.', 'Change your trip dates and the entries move with them.', 'Add an arrive-by time and travel time for a Time to Leave alert.', 'Turn on Wake Up and Get Ready for an alarm before that.']],
  ['Packing', ['Lists build from length, tags and climate.', 'Press and hold a name to edit, share or delete it.', 'Tap the circle-slash for Not Needed, then the bin to delete.']],
  ['To-Do', ['One set of lists per trip.', 'Tick items off here.']],
  ['Budget', ['Plan: what you mean to spend.', 'Spending: what you paid. Red means over.']],
  ['Reminders', ['Made for you from trip dates, flights, itinerary and lists.', 'Flights: arrive 3 hours early, plus 10 minutes to get out the door.', 'Switch off any you don’t want. Add your own any time.', 'Keep a normal alarm as backup for your first flight.']],
  ['Documents', ['The app links to files on your phone. It never copies them.', 'Remove takes a file off the list. The file stays on your phone.', 'Moved or deleted the file? Attach it again.', 'Lock only guards it inside this app.']],
  ['Resources', ['Travel pages for every trip, plus each trip’s own links.', 'These need internet.']]
];
V.help = () => ({ title: 'Help', html: HELP.map(([h, l]) => `<h2>${h}</h2><div class="card help">${l.map(x => `<p>${x}</p>`).join('')}</div>`).join('') });
V.settings = () => ({ title: 'Settings', html: `<h2 style="margin-top:4px">App</h2>${card(goRow('Appearance', palNow(), 'go', 'look') + goRow('Phone Permissions', '', 'go', 'perms'))}<div class="card list own">${goRow('Trash', `${S.trash.length} item${S.trash.length === 1 ? '' : 's'}`, 'go', 'trash')}</div>
<h2>Help</h2>${card(goRow('How It Works', '', 'go', 'help'))}<h2>Backup</h2>${card(goRow('Backup and Restore', 'Last backup: ' + ago(S.bk), 'go', 'backup'))}<div class="ver">Trip Planning 1.0.0</div>` });
V.look = () => {
  const l = S.look, now = palNow(), row = (t, k, O) => `<div class="card"><h3>${t}</h3><div class="pk"><button class="ib" data-a="lkBy" data-v="${k}|-1" aria-label="Previous ${t} colour">${ico('back', 20)}</button><div class="sq" style="background:${O[l[k]][0]}"></div><button class="ib" data-a="lkBy" data-v="${k}|1" aria-label="Next ${t} colour">${ico('chev', 20)}</button></div><div class="sub">${O[l[k]][1]}</div></div>`;
  return { title: 'Appearance', html: `<h2 style="margin-top:4px">Palettes${now === 'My Own Mix' ? '<span class="sub" style="font-weight:400">My Own Mix</span>' : ''}</h2><div class="pals">${Object.entries(PALS).map(([n, p]) => `<button class="${n === now ? 'on' : ''}" style="background:${BGS[p[0]][0]}" data-a="lkPal" data-v="${n}" aria-pressed="${n === now}"><span style="background:${CARDS[p[1]][0]}">${n}</span><i style="background:${MAINS[p[2]][0]}"></i><i style="background:${ADDS[p[3]][0]}"></i></button>`).join('')}</div><div class="ap">${row('Background', 'bg', BGS)}${row('Cards', 'card', CARDS)}${row('Main Buttons', 'acc', MAINS)}${row('Accent Buttons', 'add', ADDS)}</div>` };
};
V.backup = () => ({ title: 'Backup and Restore', html: card(goRow('Local Backup Folder', S.folder || 'Not chosen yet', 'bkFolder', '', ico('folder', 28))) + card(`<div class="row"><span class="g sub">Last backup</span><b>${ago(S.bk)}</b></div>` + swRow('Monthly Backup', S.monthly, 'bkMon') + '<div class="row"><span class="g sub">Monthly copies kept</span><b>3</b></div>') + '<p class="note">Attached files aren’t copied into backups. Locked ones aren’t listed.</p>', foot: '<div class="two"><button class="btn o fit" data-a="bkRestore">Restore</button><button class="btn fit" data-a="bkNow">Back Up</button></div>' });
V.trash = () => ({ title: 'Trash', html: trashHtml() });
Object.assign(A, {
  lkPal: v => { const p = PALS[v]; S.look = { bg: p[0], card: p[1], acc: p[2], add: p[3] }; look(); draw(1); },
  lkBy: v => { const [k, n] = v.split('|'), K = Object.keys({ bg: BGS, card: CARDS, acc: MAINS, add: ADDS }[k]); S.look[k] = K[(K.indexOf(S.look[k]) + +n + K.length) % K.length]; look(); draw(1); },
  bkFolder: () => App.pickFolder(),
  bkNow: () => { if (!S.folder) return App.pickFolder(); backUp(false); },
  bkMon: () => { S.monthly = !S.monthly; draw(1); },
  bkRestore: () => sheet(`<h3>Restore a Backup?</h3><p>A backup replaces what’s in the app now. Files on your phone aren’t touched.</p>${two('bkDo', 'Choose a File')}`),
  bkDo: () => { shut(); App.pickBackup(); },
  restore: id => {
    const n = S.trash.findIndex(x => x.id === id), x = S.trash[n]; let L;
    if (x.k === 'trip') { S.trips.push(x.x); S.docs.push(...x.docs); S.rems.push(...x.rems); S.trash.splice(n, 1); draw(1); return toast('Restored'); }
    if (x.k === 'arem' || x.k === 'tlink') {
      const t = T(x.trip), e = x.k === 'tlink' && t?.plan.find(z => z.id === x.eid); if (!t || (x.k === 'tlink' && !e)) return toast('Where it came from is gone');
      if (e) e[x.f] = x.x; else delete t.ro[x.key].gone; S.trash.splice(n, 1); draw(1); return toast('Restored'); }
    if (x.k === 'folder') { S.folders.push(x.x); S.docs.push(...x.docs); S.trash.splice(n, 1); draw(1); return toast('Restored'); }
    if (x.k === 'doc') L = (x.x.t ? T(x.x.t) : S.folders.some(f => f.id === x.x.f)) ? S.docs : null;
    else if (x.k === 'plan') L = T(x.trip)?.plan;
    else if (x.k === 'cat') L = T(x.trip)?.budget.cats;
    else if (x.k === 'link') L = S.links;
    else if (x.k === 'rem') L = !x.x.trip || T(x.x.trip) ? S.rems : null;
    else if (x.k === 'book') L = T(x.trip)?.book;
    else if (x.k === 'line') L = T(x.id)?.budget.cats.find(c => c.id === x.cat)?.[x.arr];
    else if (x.s === 'pack1') { const t = T(x.id); L = t?.pack; if (t) t.gone = t.gone.filter(k => k !== x.x.k); }
    else L = x.s === 'tpl1' ? S.tpl[x.id] : x.s === 'todoTpl' ? S.todo[x.id] : T(x.id)?.todo.find(l => l.id === x.list)?.items;
    if (!L) return toast('Where it came from is gone');
    L.push(x.x); S.trash.splice(n, 1); draw(1); toast('Restored');
  }
});
/* backups hold the app's own lists and links to files, never the files. Locked ones are left out. */
function backUp(monthly) {
  const out = { ...S, docs: S.docs.filter(d => !d.lock), trash: S.trash.map(x => x.k === 'doc' && x.x.lock ? null : x.docs ? { ...x, docs: x.docs.filter(d => !d.lock) } : x).filter(Boolean), folder: '', bk: 0 };
  const err = App.writeBackup(JSON.stringify({ app: 'trip-planning', state: out }), monthly);
  if (err) return toast(err);
  S.bk = Date.now(); save(); if (!monthly) { draw(1); toast('Backed up'); }
}
window.onFolder = name => { S.folder = name; draw(1); };
window.onBackup = text => {
  let b; try { b = JSON.parse(text); } catch { }
  const n = b?.state;
  if (b?.app !== 'trip-planning' || n?.v !== 8 || !Array.isArray(n.trips) || !n.tpl) return toast('That isn’t a Trip Planning backup');
  const locked = S.docs.filter(d => d.lock);
  S = { ...n, folder: S.folder, bk: S.bk, monthly: S.monthly };
  for (const d of locked) if (!S.docs.some(x => x.id === d.id) && (d.t ? T(d.t) : S.folders.some(f => f.id === d.f))) S.docs.push(d);
  look(); Q = {}; nav = [{ s: 'home' }]; draw(); toast('Restored');
};
Object.assign(A, {
  go: s => { shut(); go(s); }, back, shut
});

/* a list that opens right under its field */
function combo(id, lab, value, opts, typed) {
  const now = opts.find(o => o[0] === value)?.[1] || value;
  return `<div class="lab">${lab}</div><button class="sel" id="${id}" data-val="${esc(value)}" data-dd="${id}" aria-expanded="false"><span class="g">${esc(now)}</span>${ico('down', 18)}</button><div class="dd" data-for="${id}" hidden>${typed ? `<input class="line" data-new="${id}" placeholder="${typed}" aria-label="${typed}" autocomplete="off">` : ''}<div class="ddl">${opts.map(([v, l]) => `<button data-pick="${id}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`;
}
const setCombo = (id, v, l) => { const b = $('#' + id); b.dataset.val = v; b.querySelector('.g').textContent = l; };

document.addEventListener('click', e => {
  const h = e.target.closest('[data-menu^="item:"]'); if (h && e.detail === 0) return A.item(h.dataset.menu.slice(5));
  const dd = e.target.closest('[data-dd]'); if (dd) { setTimeout(() => $(`.dd[data-for="${dd.dataset.dd}"]:not([hidden]) [data-ts]`)?.focus()); const l = $(`.dd[data-for="${dd.dataset.dd}"]`); l.hidden = !l.hidden; dd.setAttribute('aria-expanded', !l.hidden); if (!l.hidden) l.scrollIntoView({ block: 'nearest' }); return; }
  const pk = e.target.closest('[data-pick]'); if (pk) { setCombo(pk.dataset.pick, pk.dataset.v, pk.textContent); pk.closest('.dd').hidden = true; return; }
  if (e.target.id === 'shade') return shut(); if (e.target.closest('#party')) return void ($('#party').hidden = true); const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v); });
document.addEventListener('input', e => {
  const q = e.target.dataset?.q; if (q != null) { Q[q] = e.target.value; $('#res').innerHTML = q === 'home' ? homeRes(upcoming()[0]) : q === 'docs' ? docsRes() : rows(ctx(), Q[q]); }
  if (e.target.dataset?.ts) return tripResults(e.target);
  const nw = e.target.dataset?.new; if (nw && e.target.value.trim()) setCombo(nw, e.target.value.trim(), e.target.value.trim());
  const n = e.target.dataset?.n; if (n && N) N[n] = e.target.value;
});
document.addEventListener('change', e => { const n = e.target.dataset?.n; if (N && (n === 'leave' || n === 'back') && e.target.value) { fromDates(); draw(1); } });
look(); draw();

/* Half menus stay as short as they can. A short one lifts only while typing in it; a tall one never does.
   Tapping its buttons keeps the keyboard up, so nothing moves under the finger. */
const typing = el => el.matches?.('textarea, input:not([type=date]):not([type=time])');
$('#sheet').addEventListener('focusin', e => { const s = $('#sheet'); if (typing(e.target) && !s.classList.contains('kb') && s.offsetHeight < $('#app').clientHeight * .7) s.classList.add('kb'); });
$('#sheet').addEventListener('focusout', () => setTimeout(() => { if (!$('#sheet').contains(document.activeElement) || !typing(document.activeElement)) $('#sheet').classList.remove('kb'); }, 150));
$('#sheet').addEventListener('mousedown', e => { if (e.target.closest('button') && typing(document.activeElement)) e.preventDefault(); });
