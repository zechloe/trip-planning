/* The link between the screens and the phone. */
function loadState() {
  try {
    const main = JSON.parse(App.load('state')), locked = JSON.parse(App.load('locked') || '[]');
    if (main?.v !== 8) return null;
    for (const d of locked) main.docs.push(d);
    return main;
  } catch { return null; }
}
/* locked files are stored apart, where the phone's own cloud backup never looks */
let syncTimer;
function storeState(S) {
  App.save(JSON.stringify({ ...S, docs: S.docs.filter(d => !d.lock) }), JSON.stringify(S.docs.filter(d => d.lock)));
  clearTimeout(syncTimer); syncTimer = setTimeout(syncAlarms, 300);
}
/* every alert still to come, as local clock times, so they follow the phone's time zone */
function syncAlarms() {
  const now = new Date(), list = [], off = [];
  const one = r => {
    if (!r.on || r.need) return off.push(r.trip + '|' + r.key);
    const step = r.repeat === 'daily' ? 1 : r.repeat === 'weekly' ? 7 : 0, t = r.trip && T(r.trip);
    let day = step ? r.next : r.date;
    for (let i = 0; day && i < (step ? 30 : 1); i++) {
      if (r.until && day > r.until) break;
      if (dtm(day, r.time) > now) list.push({ id: `${r.trip}|${r.key}|${day}`, key: `${r.trip}|${r.key}`, trip: r.trip || '', at: `${day}T${r.time}`, name: r.name, text: r.info || (r.what && r.what !== r.name ? r.what : t ? t.name : ''), note: r.note || '', full: r.style === 'full', silent: r.sound === 'silent', snooze: +r.snooze || 5 });
      if (step) day = plus(day, step);
    }
  };
  for (const t of upcoming()) { autoRems(t).forEach(one); myRems(t.id).forEach(one); }
  myRems('').forEach(one);
  for (const x of S.trash) { if (x.k === 'rem') off.push((x.x.trip || '') + '|' + x.x.id); if (x.k === 'arem') off.push(x.trip + '|' + x.key); }
  list.sort((a, b) => a.at.localeCompare(b.at));
  App.setAlarms(JSON.stringify({ list: list.slice(0, 150), off, trips: upcoming().map(t => t.id) }));
}
