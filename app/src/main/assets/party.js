/* Two celebrations: fireworks for packing, the stamp for to-do lists. All drawn as lines on one canvas; the tails fade the way the noodling in My Food Hub does. */
const PARTIES = { fire: 'Suitcase and Fireworks', stamp: 'Passport Stamp' };
let partyRun = 0;
function party(text, kind = 'fire') {
  const p = $('#party'), run = ++partyRun;
  p.innerHTML = `<canvas aria-hidden="true"></canvas><h3 role="status">${text}</h3>`; p.hidden = false;
  const c = p.querySelector('canvas'), w = p.clientWidth, h = p.clientHeight, r = devicePixelRatio || 1, g = c.getContext('2d');
  c.width = w * r; c.height = h * r; g.scale(r, r); g.lineCap = 'round'; g.lineJoin = 'round';
  const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
  const ink = v('--ink'), acc = v('--acc'), add = v('--add'), cols = [acc, add, '#a3b6d0', '#c3b1d4', '#d9a08b'];
  const cx = w / 2, cy = h * .42, ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2, clip = x => Math.max(0, Math.min(1, x));
  const stroke = (col, width, pts, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = width; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.globalAlpha = 1; };
  /* a path whose older end thins out to nothing */
  const tail = (f, from, to, col, width, n = 40) => { for (let i = 0; i < n; i++) { const a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n; stroke(col, width, [f(a), f((a + b) / 2), f(b)], Math.min(1, ((i + 1) / n * 1.4) ** 1.6)); } };
  const rect = (x, y, rw, rh, rad, col, width = 5, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = width; g.beginPath(); g.roundRect(x, y, rw, rh, rad); g.stroke(); g.globalAlpha = 1; };
  /* the logo, in a 100 x 100 box. lid: 0 = open, 1 = shut */
  const suitcase = (x, y, s, lid = 1, alpha = 1) => {
    if (s <= 0 || alpha <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); g.translate(-50, -59);
    rect(14, 32, 72, 54, 12, ink, 5.5, alpha);
    if (lid < 1) { stroke(add, 4, [[24, 50], [44, 46], [62, 50], [76, 46]], alpha * (1 - lid)); stroke(acc, 4, [[24, 64], [42, 60], [60, 64], [76, 60]], alpha * (1 - lid)); }
    const k = -0.85 + 1.85 * lid; if (lid < 1) { g.save(); g.translate(0, 32); g.scale(1, k || .01); rect(14, 0, 72, 54, 12, ink, 4.5 / Math.max(.35, Math.abs(k)), alpha); g.restore(); }
    const d = clip((lid - .85) / .15) * alpha;
    if (d > 0) { g.globalAlpha = d; g.strokeStyle = acc; g.lineWidth = 5.5; g.stroke(new Path2D('M36 32V20a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v12M34 32v54M66 32v54')); g.globalAlpha = 1; }
    g.restore();
  };
  const bursts = Array.from({ length: 11 }, (_, i) => ({ at: i * .34 + (i % 3) * .08, x: w * [.2, .82, .5, .08, .9, .3, .72, .12, .88, .5, .62][i], y: h * [.2, .14, .42, .6, .46, .82, .72, .36, .86, .1, .56][i], r: [170, 130, 250, 190, 150, 210, 110, 140, 180, 120, 230][i], n: 15 + i % 6, col: cols[i % 5], turn: i }));
  const DRAW = {
    fire(t) {
      t *= 1.35;
      const lid = ease(clip((t - .35) / .7)), gone = clip((t - 1.7) / .8);
      for (const b of bursts) { const a = (t - 1.15 - b.at) / 1.25; if (a <= 0 || a >= 1) continue;
        for (let i = 0; i < b.n; i++) { const th = b.turn + i * 2 * Math.PI / b.n, f = u => { const d = b.r * (1 - (1 - u) ** 2.4); return [b.x + Math.cos(th) * d, b.y + Math.sin(th) * d + 55 * u * u]; };
          g.save(); g.globalAlpha = 1; tail(f, Math.max(0, a - .42), a, b.col, 4 * (1 - a * .6), 16); g.restore(); } }
      suitcase(cx, cy, 2 * (1 - .75 * ease(gone)) * (t < 1.05 || t > 1.35 ? 1 : 1 + .08 * Math.sin((t - 1.05) / .3 * Math.PI)), lid, 1 - gone);
      return 6 / 1.35;
    },
    stamp(t) {
      const drop = clip((t - .2) / .45), s = 1 + 1.6 * (1 - drop * drop * drop), y = cy;
      for (let k = 0; k < 4; k++) { const a = (t - .65 - k * .28) / 1.5; if (a > 0 && a < 1) { g.globalAlpha = (1 - a) * .8; g.strokeStyle = cols[k]; g.lineWidth = 3 * (1 - a) + .5; g.beginPath(); g.arc(cx, y, 105 + 110 * (1 - (1 - a) ** 2), 0, 7); g.stroke(); g.globalAlpha = 1; } }
      g.save(); g.translate(cx, y); g.rotate(-.16); g.scale(s, s); const al = clip((t - .2) / .3);
      g.strokeStyle = acc; g.globalAlpha = al; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke(); g.lineWidth = 2; g.setLineDash([3, 9]); g.beginPath(); g.arc(0, 0, 88, 0, 7); g.stroke(); g.setLineDash([]);
      g.globalAlpha = al; g.fillStyle = acc; g.textAlign = 'center'; g.font = '800 17px system-ui'; g.fillText('READY TO GO', 0, 62); g.globalAlpha = 1; g.restore();
      g.save(); g.translate(cx, y); g.rotate(-.16); suitcase(0, -10, s * .95, 1, al); g.restore();
      return 5;
    }
  };
  const t0 = performance.now(), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const frame = now => { if (run !== partyRun || p.hidden) return; const t = still ? 2.6 : (now - t0) / 1000; g.clearRect(0, 0, w, h); const end = DRAW[kind](t); if (still) return void setTimeout(() => run === partyRun && (p.hidden = true), 2500); if (t < end) requestAnimationFrame(frame); else p.hidden = true; };
  frame(t0);
}
