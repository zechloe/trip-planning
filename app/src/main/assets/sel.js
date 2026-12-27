/* Selecting several. Press and hold checks the item and opens its menu as before; tapping another item adds it.
   With more than one, the only actions are Share and Delete (Remove for linked files). */
let SEL = null;
I.gone = I.gone || I.x;
/* what each kind of row turns into: one line of shared text, and how it is taken out */
function pick(key) {
  const type = key.slice(0, key.indexOf(':')), rest = key.slice(key.indexOf(':') + 1), [a, b, c] = rest.split('|');
  const drop = (kind, name, data, L, x) => { trash(kind, name, data); L.splice(L.indexOf(x), 1); };
  if (type === 'trip') { const t = T(a); return { text: `${t.name}: ${nice(t.leave)} to ${nice(t.back)}`, del: () => delTrip(a) }; }
  if (type === 'plan') { const L = T(a).plan, e = L.find(x => x.id === b); return { text: `${e.n}: ${nice(e.date)}, ${clock(e.time)}${e.map ? '\n  ' + e.map : ''}${e.web ? '\n  ' + e.web : ''}`, del: () => drop('Itinerary Entry', e.n, { k: 'plan', trip: a, x: e }, L, e) }; }
  if (type === 'book') { const L = T(a).book, x = L.find(z => z.id === b); return { text: `${x.n}: ${nice(x.date)}, ${clock(x.time)}${x.ref ? ', ' + x.ref : ''}`, del: () => drop('Booking', x.n, { k: 'book', trip: a, x }, L, x) }; }
  if (type === 'doc') { const d = theDoc(a); return { text: d.n, lock: d.lock, file: true, doc: d, del: () => drop('Removed File', d.n, { k: 'doc', x: d }, S.docs, d) }; }
  if (type === 'folder') { const f = S.folders.find(z => z.id === a); return { text: `${f.n}: ${files(S.docs.filter(d => d.f === a).length)}`, folder: true, del: () => { drop('Folder', f.n, { k: 'folder', x: f, docs: S.docs.filter(d => d.f === a) }, S.folders, f); S.docs = S.docs.filter(d => d.f !== a); } }; }
  if (type === 'link') { const l = S.links.find(z => z.id === a); return { text: `${l.n}: ${l.u}`, del: () => drop('Link', l.n, { k: 'link', x: l }, S.links, l) }; }
  if (type === 'tlink') { const e = T(a).plan.find(x => x.id === b); return { text: `${e.n}: ${e[c]}`, del: () => { trash('Link', `${e.n} · ${c === 'map' ? 'Map' : 'Website'}`, { k: 'tlink', trip: a, eid: b, f: c, x: e[c] }); e[c] = ''; } }; }
  if (type === 'rem') { const r = findRem(a, b); return { text: `${r.name}${a ? ' (' + T(a).name + ')' : ''}: ${r.need ? 'times not set yet' : nice(r.next) + ', ' + clock(r.time)}`, del: () => delRem(r) }; }
  if (type === 'line') { const L = lines(), x = L.find(z => z.id === a), v = cur(); return { text: `${x.n}: ${money(lineSum(x))}`, del: () => drop(v.view === 'plan' ? 'Budget Line' : 'Expense', x.n, { k: 'line', id: v.id, cat: v.cat, arr: v.view === 'plan' ? 'items' : 'spent', x }, L, x) }; }
  if (type === 'cat') { const L = T(a).budget.cats, k = L.find(z => z.id === b); return { text: `${k.n}: ${money(paidOf(k))} of ${money(planOf(k))}`, del: () => drop('Budget Category', k.n, { k: 'cat', trip: a, x: k }, L, k) }; }
  if (type === 'item') { const x = ctx(), i = x.list.find(z => z.id === a); return { text: label({ ...i, q: shownQ(x, i) }), del: () => { if (x.trip && x.qty && i.k) x.trip.gone.push(i.k); const v = cur(); drop('Item', label(i), { k: 'item', s: v.s, id: v.id, list: v.list, x: i }, x.list, i); } }; }
}
const rowOf = el => el.closest('.it, .ent, .remrow') || el;
const picks = () => [...$('#view').querySelectorAll('[data-menu]')].filter(el => !el.classList.contains('count'));
function paintSel() {
  if (SEL && (SEL.at !== cur() || !SEL.keys.size)) { SEL = null; closeMenu(); }
  $('#app').classList.toggle('selecting', !!SEL);
  if (!SEL) return;
  for (const el of picks()) { const on = SEL.keys.has(el.dataset.menu), r = rowOf(el); r.classList.add('pickable'); r.classList.toggle('picked', on); el.setAttribute('aria-pressed', on); }
  const linked = [...SEL.keys].every(k => k.startsWith('doc:')), word = linked ? 'Remove' : 'Delete';
  $('#top').innerHTML = `<button class="ib" data-sel="x" aria-label="Stop Selecting">${ico('x', 24)}</button><h1>${SEL.keys.size} Selected</h1><button class="ib round" data-sel="share" aria-label="Share">${ico('share', 22)}</button><button class="ib round" data-sel="del" aria-label="${word}">${ico(linked ? 'gone' : 'bin', 22)}</button>`;
}
const plainDraw = draw;
draw = keep => { plainDraw(keep); paintSel(); };
const endSel = () => { if (!SEL) return; SEL = null; closeMenu(); draw(1); };
const toggleSel = k => { closeMenu(); SEL.keys.has(k) ? SEL.keys.delete(k) : SEL.keys.add(k); SEL.keys.size ? draw(1) : endSel(); };
function shareSel() {
  const P = [...SEL.keys].map(pick), send = () => shareSheet(`${P.length} Selected`, P.map(p => '- ' + p.text).join('\n'), P.every(p => p.doc) && P.map(p => p.doc));
  closeMenu(); if (P.some(p => p.lock)) { A.selSend = send; finger('selSend', ''); } else send();
}
function delSel() {
  const P = [...SEL.keys].map(pick), folders = P.some(p => p.folder);
  const run = () => { const removed = P.every(p => p.file); shut(); SEL = null; closeMenu(); P.forEach(p => p.del()); draw(1); toast(removed ? `${P.length} removed. The files are still on your phone.` : `${P.length} moved to Trash`); };
  if (!folders) return run();
  A.selDel = run; sheet(`<h3>Delete ${P.length} Selected?</h3><p>Files in a deleted folder stay on your phone. They only come off this list.</p>${two('selDel', 'Delete')}`);
}
/* a press and hold: the first one selects and opens the menu, later ones just add or take away */
function held1(el) {
  const k = el.dataset.menu;
  if (el.classList.contains('count')) return openMenu(k, el);
  if (SEL) return toggleSel(k);
  SEL = { keys: new Set([k]), at: cur() }; draw(1);
  const now = picks().find(e => e.dataset.menu === k); openMenu(k, now); $('#popshade').classList.add('open');
}
document.addEventListener('click', e => {
  if (!SEL) return;
  const stop = () => { e.preventDefault(); e.stopPropagation(); };
  const s = e.target.closest('[data-sel]'); if (s) { stop(); return s.dataset.sel === 'x' ? endSel() : s.dataset.sel === 'share' ? shareSel() : delSel(); }
  if (e.target.closest('#sheet, #shade, #party, #alarm')) return;
  /* a menu choice acts on the one item, and ends selecting */
  if (e.target.closest('#pop')) { if (e.target.closest('[data-mi]')) { SEL = null; draw(1); } return; }
  stop();
  const r = e.target.closest('.pickable'), el = r && (r.matches('[data-menu]') ? r : r.querySelector('[data-menu]'));
  if (el) toggleSel(el.dataset.menu); else endSel();
}, true);
$('#view').addEventListener('scroll', () => { if (SEL) closeMenu(); });
draw();

/* ---------- The phone ---------- */
const FORMS = ['edit', 'entry', 'rem'];
window.handleBack = () => {
  if ($('#alarm')) $('#alarm').remove(); else if (!$('#party').hidden) $('#party').hidden = true; else if ($('#pop')) SEL ? endSel() : closeMenu(); else if (!$('#sheet').hidden) shut(); else if (SEL) endSel(); else if (nav.length > 1) back(); else return false;
  return true;
};
/* a new day, or a permission changed in the phone's settings */
window.onResume = () => { if ($('#sheet').hidden && !FORMS.includes(cur().s) && !SEL && !$('#pop')) draw(1); else save(); monthly(); };
const monthly = () => { if (S.monthly && S.folder && Date.now() - S.bk > 30 * DAY) backUp(true); };
look(); monthly();
