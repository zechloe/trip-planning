/* Reminders. Built from each trip's dates, flights and lists, so they follow any change made there. */
ART.newt = '<g><circle cx="50" cy="52" r="34"/><path style="stroke:var(--acc)" d="M50 37v30M35 52h30"/></g>';
ART.reminders = '<circle cx="50" cy="52" r="34"/><path class="t" d="M50 33v19l13 9"/>';
const p2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const hm = d => p2(d.getHours()) + ':' + p2(d.getMinutes());
const dtm = (day, time) => new Date(day + 'T' + (time || '09:00'));
const mins = (d, n) => new Date(+d + n * 6e4);
const plus = (day, n) => { const d = at(day); d.setDate(d.getDate() + n); return ymd(d); };
const clock = t => { const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + ':' + p2(m) + (h < 12 ? ' a.m.' : ' p.m.'); };
/* a little off the round number, always earlier: minutes end in 3 or 8 */
const awk = d => { let x = new Date(d); while (x.getMinutes() % 5 !== 3) x = mins(x, -1); return x; };
const lastDayMoment = start => { const m = mins(start, -1440), day = ymd(m), h = m.getHours(); if (h < 8 || (h === 8 && m.getMinutes() < 3)) return dtm(day, '08:03'); if (h >= 21) return dtm(plus(day, 1), '08:03'); const a = awk(m); return a < dtm(day, '08:03') ? dtm(day, '08:03') : a; };
const flightsOf = t => t.book.filter(b => b.kind === 'Flight').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
function nextRep(from, time, every, until) { let day = from; const now = new Date(); while (dtm(day, time) < now) day = plus(day, every); return until && day > until ? '' : day; }
const STYLE = { pop: 'Pop-Up', full: 'Full Screen' };
function autoRems(t) {
  const out = [], F = flightsOf(t), first = F.find(f => f.date === t.leave) || F[0], start = first ? dtm(first.date, first.time) : dtm(t.leave, t.leaveT);
  const ro = t.ro || (t.ro = {}), now = new Date(), packed = t.pack.length && t.pack.every(i => i.st);
  const add = (key, base) => { const o = ro[key] || {}; const r = { key, trip: t.id, on: true, style: 'pop', note: '', repeat: 'once', snooze: '5', sound: 'default', auto: 1, ...base };
    for (const k in o) if (o[k] !== undefined) r[k] = o[k];
    if (r.gone) return;
    if (r.need) return out.push(r);
    if (r.repeat !== 'once') { const d = nextRep(o.date || r.date, r.time, r.repeat === 'daily' ? 1 : 7, r.until); if (!d) return; r.next = d; }
    else { if (dtm(r.date, r.time) < now) return; r.next = r.date; }
    out.push(r); };
  const last = lastDayMoment(start), d0 = ymd(start);
  if (!packed) {
    add('pack', { name: 'Pack for Trip', date: plus(d0, -14), until: plus(d0, -8), time: '10:03', repeat: 'daily' });
    add('week', { name: 'Last Week to Pack!', date: plus(d0, -7), until: plus(ymd(last), -1), time: '10:03', repeat: 'daily' });
    add('last', { name: 'Last Day to Pack!', date: ymd(last), time: hm(last) });
  }
  add('todo', { name: 'Check Trip To-Do Lists', date: plus(d0, -30), until: plus(d0, -1), time: '18:33', repeat: 'weekly' });
  for (const f of F) {
    const flight = dtm(f.date, f.time); if (flight < now) continue;
    const need = f.travel == null || f.ready == null, arrive = mins(flight, -180);
    const leave = need ? null : awk(mins(arrive, -f.travel - 10)), wake = need ? null : awk(mins(leave, -f.ready));
    const base = { flight: f.id, fname: f.n, note: f.note || '', need };
    add('wake:' + f.id, { ...base, name: 'Wake Up and Get Ready', style: 'full', date: need ? f.date : ymd(wake), time: need ? '' : hm(wake), info: need ? '' : `Leave at ${clock(hm(leave))} · Flight ${clock(f.time)}` });
    add('leave:' + f.id, { ...base, name: 'Time to Leave', date: need ? f.date : ymd(leave), time: need ? '' : hm(leave), info: need ? '' : `Travel time ${f.travel} min · Flight ${clock(f.time)}` });
  }
  for (const e of t.plan) {
    if (!e.rem || dtm(e.date, e.time) < now) continue;
    const arrive = dtm(e.date, e.arrive || e.time), has = v => v !== '' && v != null, leave = has(e.travel) ? awk(mins(arrive, -e.travel - 10)) : null;
    const base = { plan: e.id, what: e.n, note: e.note };
    if (leave) add('pleave:' + e.id, { ...base, name: 'Time to Leave', date: ymd(leave), time: hm(leave), info: `${e.n} · Travel time ${e.travel} min` });
    else add('pat:' + e.id, { ...base, name: e.n, date: e.date, time: e.arrive || e.time });
    if (e.wake && has(e.ready)) { const w = awk(mins(leave || arrive, -e.ready)); add('pwake:' + e.id, { ...base, name: 'Wake Up and Get Ready', style: 'full', date: ymd(w), time: hm(w), info: e.n }); }
  }
  return out;
}
function myRems(tid) {
  return (S.rems || []).filter(r => r.trip === tid).map(r => { const d = r.repeat === 'once' ? r.date : nextRep(r.date, r.time, r.repeat === 'daily' ? 1 : 7); return { ...r, key: r.id, next: d, past: dtm(d, r.time) < new Date() }; });
}
const remsFor = tid => [...(tid ? autoRems(T(tid)) : []), ...myRems(tid)].sort((a, b) => (a.need ? a.date : a.next + a.time).localeCompare(b.need ? b.date : b.next + b.time));
const remSub = r => r.need ? `<span style="color:var(--acc)">Add your times · ${esc(r.fname)}</span>` : `${nice(r.next)} · ${clock(r.time)}${r.repeat === 'daily' ? ' · Daily' : r.repeat === 'weekly' ? ' · Weekly' : ''}${r.style === 'full' ? ' · Full Screen' : ''}${r.what && r.what !== r.name ? ' · ' + esc(r.what) : ''}`;
const remRow = r => `<div class="row remrow${r.on && !r.past ? '' : ' off'}"><button class="g" data-a="rOpen" data-v="${r.trip}|${r.key}" data-menu="rem:${r.trip}|${r.key}"><span class="t">${esc(r.name)}</span><br><span class="sub">${remSub(r)}</span></button><button data-a="rTog" data-v="${r.trip}|${r.key}" role="switch" aria-checked="${r.on}" aria-label="${esc(r.name)} on or off" style="padding:10px 0"><span class="sw ${r.on ? 'on' : ''}"></span></button></div>`;
V.reminders = c => {
  const trips = c.id ? [T(c.id)] : upcoming();
  let h = trips.map(t => { const L = remsFor(t.id), fly = t.tags.includes('Flying') && !flightsOf(t).length;
    return (c.id ? '' : `<h2>${esc(t.name)}</h2>`) + (L.length ? card(L.map(remRow).join('')) : '<p class="empty">Nothing coming up.</p>') + (fly ? `<button class="btn o s" data-a="trip" data-v="${t.id}">Add a Flight for Airport Alarms</button>` : ''); }).join('');
  if (!c.id) { const o = remsFor(''); if (o.length) h += `<h2>Other</h2>${card(o.map(remRow).join(''))}`; }
  return { title: 'Reminders', right: `<button class="newtop" data-a="rNew" data-v="${c.id || ''}">+ New Reminder</button>`, html: h || '<p class="empty">No reminders yet.</p>' };
};

/* links are always blue and underlined */
const linked = s => esc(s).replace(/\b((https?:\/\/|www\.|maps\.app\.goo\.gl\/)[^\s,<]+)/g, (m) => `<a class="lk" href="${/^http/.test(m) ? m : 'https://' + m}" target="_blank" rel="noopener">${m}</a>`);
const NOTE_PH = 'Transportation mode, Google Maps link, address';
const noteBox = (v, editing) => `<div class="lab">Notes</div>${v && !editing ? `<div class="det" data-a="rNote" role="button" tabindex="0">${linked(v)}</div>` : `<textarea id="rn" data-d="note" aria-label="Notes" placeholder="${NOTE_PH}">${esc(v)}</textarea>`}`;
const sel = (k, now, opts) => `<select class="sel" data-d="${k}" aria-label="${k}">${opts.map(([v, l]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
let D = null;
const findRem = (tid, key) => remsFor(tid).find(r => r.key === key);
const flightB = () => D.flight && T(D.trip).book.find(b => b.id === D.flight);
function calc() { const f = flightB(); if (D.ready === '' || D.travel === '') return 'Fill both and the alarm times work themselves out.';
  const arrive = mins(dtm(f.date, f.time), -180), leave = awk(mins(arrive, -D.travel - 10)), wake = awk(mins(leave, -D.ready));
  return `Wake up ${clock(hm(wake))} → leave ${clock(hm(leave))} → arrive ${clock(hm(arrive))} → flight ${clock(f.time)}`; }
V.rem = () => {
  const f = flightB(), custom = !D.auto, rep = D.repeat;
  return { title: D.key ? 'Reminder' : 'New Reminder', html: `<div class="card" style="margin-top:2px">${field('Name', 'rname', D.name, 'data-d="name" placeholder="Name"')}
  ${f ? `<div class="two"><div class="g">${field('Getting Ready (min)', 'rready', D.ready, 'data-d="ready" type="number" inputmode="numeric" min="0"')}</div><div class="g">${field('Travel Time (min)', 'rtravel', D.travel, 'data-d="travel" type="number" inputmode="numeric" min="0"')}</div></div><p class="sub" id="calc" style="margin:10px 2px 0">${calc()}</p>` : ''}
  ${noteBox(D.note, D.editNote)}</div>
  <div class="card">${custom ? `<div class="lab" style="margin-top:0">Trip</div><div class="chips">${[['', 'No Trip'], ...upcoming().map(t => [t.id, t.name + (upcoming().filter(o => o.name === t.name).length > 1 ? ' · ' + nice(t.leave) : '')])].map(([v, l]) => `<button class="chip ${v === D.trip ? 'on' : ''}" data-a="rTrip" data-v="${v}" aria-pressed="${v === D.trip}">${esc(l)}</button>`).join('')}</div><div class="lab">Repeat</div>${seg('rRep', rep, [['once', 'Once'], ['daily', 'Daily'], ['weekly', 'Weekly']])}` : ''}
   ${D.need || (f && !D.timeSet) ? '' : `<div class="two">${f ? '' : `<div class="g">${field(rep === 'once' ? 'Date' : 'Starts', 'rdate', D.date, 'data-d="date" type="date"')}</div>`}<div class="g">${field('Time', 'rtime', D.time, 'data-d="time" type="time"')}</div></div>${custom ? '' : rep === 'once' ? '' : `<p class="sub" style="margin:8px 2px 0">Repeats ${rep === 'daily' ? 'daily' : 'weekly'}</p>`}`}
   ${f && !D.timeSet && !D.need ? `<button class="btn o s" data-a="rSetTime">Change the Time Myself</button>` : ''}
   <div class="lab">Alert</div>${seg('rStyle', D.style, [['pop', 'Pop-Up'], ['full', 'Full Screen']])}
   <div class="two"><div class="g"><div class="lab">Snooze</div>${sel('snooze', D.snooze, [['5', '5 Minutes'], ['10', '10 Minutes'], ['30', '30 Minutes'], ['60', '1 Hour'], ['1440', '1 Day']])}</div><div class="g"><div class="lab">Sound</div>${sel('sound', D.sound, [['default', 'Phone Default'], ['silent', 'Silent']])}</div></div></div>
  <button class="btn o" data-a="rPreview">Preview</button>${D.key ? `<button class="btn x" data-a="rDel">${ico('bin', 20)}Delete</button>` : ''}`, foot: '<button class="btn big" data-a="rSave">Save</button>' };
};
const openRem = (r) => { const f = r.flight && T(r.trip).book.find(b => b.id === r.flight); D = { ...r, was: r.time, ready: f ? f.ready ?? '' : '', travel: f ? f.travel ?? '' : '', date: r.repeat === 'once' ? r.date : r.next || r.date, timeSet: !!(r.auto && r.flight && T(r.trip).ro?.[r.key]?.time), wasDate: r.repeat === 'once' ? r.date : r.next }; go('rem'); };
Object.assign(A, {
  rOpen: v => { const [t, k] = v.split('|'), r = findRem(t, k); r.plan ? A.enOpen(t + '|' + r.plan) : openRem(r); },
  rNew: tid => { D = { key: '', trip: tid || '', name: '', date: iso(1), time: '10:03', repeat: 'once', style: 'pop', note: '', snooze: '5', sound: 'default', on: true }; go('rem'); },
  rTog: v => { const [t, k] = v.split('|'), r = findRem(t, k); if (r.auto) { const o = T(t).ro; o[k] = { ...o[k], on: !r.on }; } else S.rems.find(x => x.id === k).on = !r.on; draw(1); },
  rNote: () => { D.editNote = 1; draw(1); $('#rn').focus(); }, rRep: v => { D.repeat = v; draw(1); }, rStyle: v => { D.style = v; draw(1); }, rSetTime: () => { D.timeSet = 1; draw(1); },
  rTrip: id => { D.trip = id || ''; draw(1); },
  rSave: () => {
    const name = D.name.trim() || 'Reminder';
    if (D.auto) {
      const t = T(D.trip), o = { ...t.ro[D.key], name, style: D.style, snooze: D.snooze, sound: D.sound }, f = flightB();
      if (f) { const ready = D.ready === '' ? null : Math.max(0, +D.ready), travel = D.travel === '' ? null : Math.max(0, +D.travel), moved = ready !== (f.ready ?? null) || travel !== (f.travel ?? null);
        Object.assign(f, { ready, travel, note: D.note });
        if (moved) for (const k of ['wake:', 'leave:']) if (t.ro[k + f.id]) delete t.ro[k + f.id].time, delete t.ro[k + f.id].date;
        if (moved) delete o.time, delete o.date;
        if (D.timeSet && D.time && D.time !== D.was) o.time = D.time;
      } else { o.note = D.note; if (D.time && D.time !== D.was) o.time = D.time; if (D.date && D.date !== D.wasDate) o.date = D.date; }
      t.ro[D.key] = o;
    } else {
      if (D.repeat === 'once' && dtm(D.date || iso(1), D.time || '10:03') < new Date()) return toast('That time has already passed');
      const o = { id: D.key || uid(), trip: D.trip, name, date: D.date || iso(1), time: D.time || '10:03', repeat: D.repeat, style: D.style, note: D.note, snooze: D.snooze, sound: D.sound, on: D.on };
      const i = S.rems.findIndex(x => x.id === o.id); if (i < 0) S.rems.push(o); else S.rems[i] = o;
    }
    nav.pop(); draw(); toast('Saved');
  },
  rDel: () => { delRem(D); nav.pop(); draw(); toast('Moved to Trash'); },
  rPreview: () => {
    const e = document.createElement('div'), full = D.style === 'full', t = D.trip && T(D.trip), f = flightB();
    const info = f ? calc() : t ? t.name : '';
    e.id = 'alarm'; e.className = full ? 'full' : 'pop';
    const head = `<div class="sub">Trip Planning · ${D.time ? clock(D.time) : ''}</div>`;
    e.innerHTML = full ? `${head}<div class="clk">${D.time ? clock(D.time) : ''}</div>${art('reminders')}<h2>${esc(D.name || 'Name')}</h2><p>${esc(info)}</p>${D.note ? `<div class="det">${linked(D.note)}</div>` : ''}<div class="two"><button class="btn c" data-a="rClose">Snooze</button><button class="btn" data-a="rClose">Stop</button></div>`
      : `<div class="ban">${head}<b>${esc(D.name || 'Name')}</b><p>${esc(info)}</p>${D.note ? `<div class="det">${linked(D.note)}</div>` : ''}<div class="two"><button class="btn c s" data-a="rClose">Snooze</button><button class="btn s" data-a="rClose">Dismiss</button></div></div>`;
    $('#app').append(e);
  },
  rClose: () => $('#alarm')?.remove(),
  /* asked right after a flight is added */
  fSave: () => { const t = T(cur().id), f = t.book.find(b => b.id === $('#sheet').dataset.id); f.ready = val('fready') === '' ? null : +val('fready'); f.travel = val('ftravel') === '' ? null : +val('ftravel'); f.note = $('#fnote').value.trim(); shut(); draw(1); toast(f.ready != null && f.travel != null ? 'Airport alarms are set' : 'Add the times any time in Reminders'); },
  bKind: v => { $('#sheet').dataset.kind = v; $('#sheet').querySelectorAll('[data-a="bKind"]').forEach(b => { b.classList.toggle('on', b.dataset.v === v); b.setAttribute('aria-pressed', b.dataset.v === v); }); },
  openRemHit: v => A.rOpen(v),
  permAllow: k => App.askPerm(k)
});
const askFlight = f => { sheet(`<h3>Airport Alarm Times</h3><div class="two"><div class="g">${field('Getting Ready (min)', 'fready', '', 'type="number" inputmode="numeric" min="0"')}</div><div class="g">${field('Travel Time (min)', 'ftravel', '', 'type="number" inputmode="numeric" min="0"')}</div></div><div class="lab">Notes</div><textarea id="fnote" aria-label="Notes" placeholder="${NOTE_PH}"></textarea>${two('fSave', 'Save', 'shut', 'Later')}`); $('#sheet').dataset.id = f.id; };
const PERMS = [['note', 'Notifications', 'So reminders can appear'], ['alarm', 'Alarms and Reminders', 'Rings right on time'], ['full', 'Full-Screen Notifications', 'For the airport alarms'], ['batt', 'Battery Unrestricted', 'Keeps reminders on time']];
V.perms = () => ({ title: 'Phone Permissions', html: card(PERMS.map(([k, n, d], _, __, on = JSON.parse(App.perms())) => `<div class="row"><span class="g"><span class="t">${n}</span><br><span class="sub">${d}</span></span>${on[k] ? '<span class="sub">Allowed</span>' : `<button class="btn o s" data-a="permAllow" data-v="${k}">Allow</button>`}</div>`).join('')) });
document.addEventListener('input', e => { const k = e.target.dataset?.d; if (k && D) { D[k] = e.target.value; if (k === 'ready' || k === 'travel') $('#calc').textContent = calc(); } });
S.rems = S.rems || [];
draw();
