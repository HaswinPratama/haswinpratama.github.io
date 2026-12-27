// Brings the diagrams on the research and project pages to life. Each drawing acts out what its caption says.
// A drawing is a function of u, which runs from 0 to 1; at 1 it is back to the still picture from diagrams.mjs.
import { PTS } from './points.js';

const { sin, cos, PI, min, max, abs, round, floor } = Math;
const clamp = v => min(1, max(0, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const span = (u, a, b) => ease((u - a) / (b - a));           // 0 before a, 1 after b
const bump = (u, a, b) => u <= a || u >= b ? 0 : sin(PI * (u - a) / (b - a)); // up and down again
const wave = (u, n = 1) => sin(2 * PI * n * u);
const mix = (a, b, v) => a + (b - a) * v;
const noise = i => { const v = sin(i * 127.1) * 43758.5453; return (v - floor(v)) * 2 - 1; };
const set = (el, o) => { for (const a in o) el.setAttribute(a, o[a]); };
const at = (x, y) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
// Draw a line up to v of its length.
const draw = (el, v) => {
  if (v >= 1) { el.removeAttribute('stroke-dasharray'); el.removeAttribute('opacity'); return; }
  const len = el._len ??= el.getTotalLength();
  set(el, { 'stroke-dasharray': `${(len * v).toFixed(2)} ${(len + 9).toFixed(2)}`, opacity: v <= 0 ? 0 : 1 });
};
const blink = (u, ...when) => when.reduce((m, w) => max(m, bump(u, w - .025, w + .025)), 0);

// Moves the dots of one face. only: parts affected by dx, dy. scanY: dots near this height light up.
function pose(f, { yaw = f.yaw, shut = 0, smile = 0, only, dx = 0, dy = 0, off = 0, scanY = -99, grow = 0 } = {}) {
  const c = cos(yaw), s = sin(yaw);
  PTS.forEach(([part, x, y, z], i) => {
    if (part === 'eye' && y > -10) y = -4 + (y + 4) * (1 - shut);
    if (part === 'mouth') { y -= abs(x) * .16 * smile; x *= 1 + .08 * smile; }
    const el = f.dots[i], hot = f.hot[i];
    let px = x * c + z * s, py = y;
    if (hot) { px += f.shift[0]; py += f.shift[1]; }
    if (only ? only.includes(part) : false) { px += dx + off * noise(i + 1); py += dy + off * noise(i + 99); }
    const X = f.cx + f.s * px, Y = f.cy + f.s * py, near = clamp(1 - abs(Y - scanY) / 9);
    set(el, { cx: X.toFixed(1), cy: Y.toFixed(1), r: (f.r * (1 + .7 * near + grow)).toFixed(2) });
    el.classList.toggle('seen', near > .25);
  });
}
const INNER = ['eye', 'nose', 'mouth'];
// A scan line travelling from y0 to y1 and fading out. Returns its height for lighting up dots.
function sweep(line, u, a, b, y0, y1) {
  const y = mix(y0, y1, clamp((u - a) / (b - a))), on = u > a && u < b;
  set(line, { transform: at(0, y - 140), opacity: on ? min(1, 8 * min(u - a, b - u) / (b - a)).toFixed(2) : 0 });
  return on ? y : -99;
}
const pulse = (ring, v, r0, r1) => set(ring, { r: mix(r0, r1, ease(v)).toFixed(1), opacity: v <= 0 || v >= 1 ? 0 : (1 - v).toFixed(2) });
const go = (dot, v, x0, y0, x1, y1) => set(dot, { cx: mix(x0, x1, v).toFixed(1), cy: mix(y0, y1, v).toFixed(1), opacity: v <= 0 || v >= 1 ? 0 : 1 });
const lit = (el, on) => el.classList.toggle('lit', on);
const tilt = (deg, sx, dx = 0, dy = 0) => `translate(${(100 + dx).toFixed(2)} ${(75 + dy).toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${sx.toFixed(3)} 1) translate(-100 -75)`;
const filmHead = (u, g) => { const x = mix(16, 184, clamp(u / .92)); go(g.head[0], clamp(u / .92), 16, 128, 184, 128); return min(2, floor((x - 4) / 64)); };
const EDGES = [[0, 1, 1], [1, 1, 2], [2, 2, 0], [0, 0, 0], [1, 0, 1], [2, 1, 0]];

const play = {
  // Turns, blinks and smiles a little: a live face changes shape.
  live: (u, g, [f]) => pose(f, { yaw: .5 * wave(u), shut: blink(u, .16, .5, .84), smile: bump(u, .55, .95) }),
  // Tilts as one stiff sheet; the face on it never moves.
  photo: (u, g) => set(g.sheet[0], { transform: tilt(5 * wave(u), 1 - .22 * abs(wave(u))) }),
  // Moves, but in steps and behind rolling screen lines, while the player bar fills.
  replay: (u, g, [f]) => { const v = round(u * 26) / 26; pose(f, { yaw: .42 * wave(v), shut: blink(v, .5) }); set(g.roll[0], { transform: at(0, (u * 30) % 1 * 6 * (u < 1)) }); draw(g.bar[0], u); },
  // Comes off to show someone else underneath.
  mask: (u, g, [f]) => { const v = span(u, .15, .4) - span(u, .72, .95);
    set(g.mask[0], { transform: `translate(${58 * v} ${-6 * v}) rotate(${16 * v} 100 75)`, opacity: 1 - .55 * v }); set(g.under[0], { opacity: v.toFixed(2) }); set(g.eyes[0], { opacity: (1 - v).toFixed(2) });
    pose(f, { yaw: .3 * v * wave(u, 2), shut: blink(u, .56) }); },
  // The magnifier visits three places; each time the close-up shows a printed pattern.
  detail: (u, g, [f]) => { const P = [[78, 76], [42, 34], [40, 88], [78, 76]], q = min(2.999, u * 3), i = floor(q), v = span(q - i, 0, .45), x = mix(P[i][0], P[i + 1][0], v), y = mix(P[i][1], P[i + 1][1], v);
    set(g.lens[0], { x, y }); set(g.rays[0], { d: `M${x + 16} ${y}L124 38M${x + 16} ${y + 16}L124 101` });
    g.grain.forEach((d, n) => { const a = floor(n / 6), b = n % 6, base = (a + b) % 2 ? 3 : 1.7; set(d, { r: u >= 1 ? base : (base * span(q - i, .3 + (a + b) * .03, .5 + (a + b) * .03) + .01).toFixed(2) }); }); },
  // One smooth turn of the head, read frame by frame.
  motion: (u, g, fs) => { const n = filmHead(u, g); g.frame.forEach((r, i) => set(r, { class: (u < 1 ? i === n : i === 1) ? 'hotline' : 'line' })); fs.forEach((f, i) => pose(f, { yaw: f.yaw + .3 * wave(u), shut: blink(u, .2 + i * .25) })); },
  camera: (u, g) => { set(g.iris[0], { r: (14 - 8 * bump(u, .3, .6)).toFixed(1) }); pulse(g.ring[0], (u - .45) / .45, 14, 58); set(g.lamp[0], { r: 3 + 2 * abs(wave(u, 1.5)) * (u < 1), class: u > .1 && u < .9 ? 'ink seen' : 'ink' }); },
  // The fake is brought up to the camera.
  spoofed: (u, g) => { const v = span(u, 0, .4); set(g.sheet[0], { transform: tilt(14 * (1 - v) + 3 * wave(u, 2) * span(u, .3, .4) * (1 - span(u, .85, 1)), 1, 0, 130 * (1 - v)) }); },
  // Frame by frame, the middle of each face breaks up and is replaced.
  video: (u, g, fs) => fs.forEach((f, i) => { const a = .08 + i * .25, v = span(u, a, a + .32); f.dots.forEach((d, n) => f.hot[n] && d.setAttribute('class', u > a + .08 ? 'hot' : 'ink')); pose(f, { only: INNER, off: 15 * bump(u, a, a + .32) * (1 - v * .5) }); }),
  verdict: (u, g, [f]) => { const y = sweep(g.scan[0], u, .05, .68, 12, 140); pose(f, { scanY: y, yaw: .16 * wave(u), grow: .3 * bump(u, .7, .95) }); const s = 1 + .07 * bump(u, .68, .95); set(g.corners[0], { transform: `translate(100 76) scale(${s.toFixed(3)}) translate(-100 -76)` }); },
  // A different set of features slides in and is fitted into the face.
  blend: (u, g, [f]) => { const v = span(u, .05, .5); pose(f, { only: INNER, dx: 62 * (1 - v), dy: -14 * (1 - v) }); set(g.seam[0], { 'stroke-dashoffset': (-60 * u).toFixed(1), opacity: v.toFixed(2) }); },
  // The mouth will not stay in one place.
  jitter: (u, g, fs) => { const n = filmHead(u, g), q = floor(u * 34); g.frame.forEach((r, i) => set(r, { class: u < 1 && i === n ? 'hotline' : 'line' })); fs.forEach((f, i) => { const j = i && u < 1 ? 5 : 0; pose(f, { yaw: .2 * wave(u), only: ['mouth'], dx: j * noise(q + i * 7), dy: j * .7 * noise(q + 50 + i * 7) }); }); },
  // Lines join the same landmark on both faces.
  match: (u, g, [a, b]) => { pose(a, { yaw: a.yaw + .15 * wave(u) }); pose(b);
    [22, 36, 28, 41, 53, 57, 8].forEach((p, i) => { const A = a.dots[p], B = b.dots[p], v = span(u, .06 + i * .07, .22 + i * .07), x0 = +A.getAttribute('cx'), y0 = +A.getAttribute('cy');
      set(g.link[i], { d: `M${x0} ${y0}L${mix(x0, +B.getAttribute('cx'), v)} ${mix(y0, +B.getAttribute('cy'), v)}`, opacity: (.8 * (v > 0) * (1 - span(u, .7, .85))).toFixed(2) }); });
    set(g.equal[0], { opacity: span(u, .72, .88).toFixed(2) }); },
  pay: (u, g) => { draw(g.tick[0], span(u, .2, .5)); pulse(g.ring[0], (u - .45) / .45, 26, 66); },
  // Passes through the gate, then the next one arrives.
  through: (u, g) => { const v = span(u, .1, .55), back = span(u, .75, .97); set(g.sheet[0], { transform: at(u < .75 ? 98 * v : -90 * (1 - back), 0), opacity: u < .75 ? (1 - span(u, .6, .74)).toFixed(2) : back.toFixed(2) }); set(g.way[0], { opacity: (.35 + .65 * span(u, .8, 1)).toFixed(2) }); },
  // Walks up, is stopped, steps back, tries again.
  refused: (u, g, [f]) => { const hit = u % .5 * 2, v = u >= 1 ? 0 : hit < .42 ? ease(hit / .42) : 1 - span(hit, .42, .85); set(g.person[0], { transform: at(29 * v, 0) }); set(g.wall[0], { transform: at(3 * bump(hit, .38, .6) * (u < 1), 0), 'stroke-width': 4 + 5 * bump(hit, .36, .7) * (u < 1) }); set(g.way[0], { opacity: (1 - v).toFixed(2) }); pose(f, { shut: blink(u, .24, .74) }); },
  document: (u, g) => { const v = span(u, 0, .28); set(g.page[0], { transform: at(0, 40 * (1 - v)), opacity: v.toFixed(2) }); g.ln.forEach((l, i) => draw(l, span(u, .22 + i * .08, .36 + i * .08))); },
  reading: (u, g) => { const y = sweep(g.scan[0], u, .03, .85, 16, 134); g.box.forEach(b => { const top = +b.getAttribute('y'); draw(b, u >= .85 ? 1 : y === -99 ? 0 : clamp((y - top) / 16)); }); },
  fields: (u, g) => { g.key.forEach((l, i) => draw(l, span(u, .04 + i * .2, .14 + i * .2))); g.val.forEach((l, i) => draw(l, span(u, .12 + i * .2, .3 + i * .2))); },
  handover: (u, g) => { g.packet.forEach((d, i) => { const v = (u - .05 - (i % 3) * .1 - (i > 2 ? .4 : 0)) / .32; go(d, clamp(v), 78, 75, 126, [32, 75, 118][i % 3]); }); g.app.forEach((r, i) => lit(r, [0, .4].some(o => u > .37 + i * .1 + o && u < .55 + i * .1 + o && u < 1))); },
  // Every word is read; none is understood, so none stays lit.
  words: (u, g) => { const y = sweep(g.scan[0], u, .03, .92, 8, 134); g.word.forEach(w => lit(w, y !== -99 && abs(y - +w.getAttribute('d').match(/ (\d+)h/)[1]) < 13)); },
  approved: (u, g, [f]) => { pose(f, { yaw: .3 * wave(u), shut: blink(u, .5) }); g.ln.forEach((l, i) => draw(l, span(u, .05 + i * .18, .25 + i * .18))); draw(g.tick[0], span(u, .5, .78)); },
  // Signals pass through the network one layer at a time.
  network: (u, g) => { const q = u * 3.4, l = min(2, floor(q)), Y = [[45, 75, 105], [30, 60, 90, 120], [30, 60, 90, 120], [60, 90]];
    g.signal.forEach((d, i) => { const a = Y[l][i % Y[l].length], b = Y[l + 1][(i * 3 + 1) % Y[l + 1].length]; go(d, q < 3 ? ease(q - l) : 1, 40 + l * 40, a, 80 + l * 40, b); });
    g.node.forEach(n => { const v = bump(q, +n.dataset.l - .25, +n.dataset.l + .4); set(n, { r: (5 + 2.5 * v).toFixed(1), class: v > .1 ? 'hot' : 'ink' }); }); },
  // Some connections grow stronger and stay that way.
  tuned: (u, g) => { g.strong.forEach((l, i) => { const v = span(u, .08 + +l.dataset.l * .24 + (i % 2) * .05, .32 + +l.dataset.l * .24 + (i % 2) * .05); draw(l, v); });
    g.edge.forEach((e, i) => set(e, { 'stroke-width': u < .9 ? (1 + .9 * (noise(i + floor(u * 12) * 31) > .4)) : 1 }));
    g.node.forEach(n => { n._hot ??= n.classList.contains('hot'); const a = +n.dataset.l * .25; if (n._hot) set(n, { class: u > a ? 'hot' : 'ink', r: (5 + 2.5 * bump(u, a, a + .25)).toFixed(1) }); }); },
  phone: (u, g, [f]) => { const y = sweep(g.scan[0], u, .05, .6, 24, 108); pose(f, { yaw: .3 * wave(u), scanY: y, shut: blink(u, .75) }); const s = 1 - .1 * bump(u, .68, .84); set(g.button[0], { transform: `translate(100 124) scale(${s.toFixed(3)}) translate(-100 -124)`, 'stroke-width': (1.75 + 2 * bump(u, .68, .95)).toFixed(2) }); },
  // Accuracy drops, is noticed, and recovers.
  watch: (u, g) => { draw(g.before[0], clamp(u / .4)); set(g.dip[0], { opacity: u > .4 ? 1 : 0 }); pulse(g.ring[0], (u - .4) / .22, 5, 24); draw(g.after[0], clamp((u - .58) / .3)); },
  chat: (u, g) => { const a = span(u, 0, .1), r = span(u, .34, .42); set(g.ask[0], { opacity: a.toFixed(2) }); g.askln.forEach((l, i) => draw(l, span(u, .06 + i * .1, .2 + i * .1))); set(g.reply[0], { opacity: r.toFixed(2) });
    g.typing.forEach((d, i) => set(d, { cx: 114 + i * 12, cy: (104 - 4 * max(0, sin(u * 45 - i))).toFixed(1), opacity: u > .38 && u < .6 ? 1 : 0 })); g.replyln.forEach((l, i) => draw(l, span(u, .6 + i * .14, .78 + i * .14))); },
  // Jobs move up one place each time the server finishes one.
  queue: (u, g) => { const q = min(3.999, u * 4), n = floor(q), v = span(q - n, .55, 1);
    g.job.forEach((j, i) => { const place = i + n + v, slot = place % 4, out = place % 4 > 3 ? place % 4 - 3 : 0; set(j, u >= 1 ? { transform: at(0, 0), opacity: 1 } : { transform: at((out ? 3 + out * 1.2 : slot) * 32 - i * 32, 0), opacity: (out ? 1 - clamp(out * 1.3) : n && v === 0 && slot === 0 ? clamp((q - n) / .4) : 1).toFixed(2) }); j.querySelectorAll('*').forEach(e => set(e, { class: (u >= 1 ? i === 3 : floor(place) % 4 === 3) ? 'hotline' : 'line' })); });
    set(g.server[0], { class: q - n < .5 && u < 1 && n > 0 ? 'hotline' : 'line' }); },
  // All four are sent, and worked on, at once.
  together: (u, g) => { g.packet.forEach((d, i) => { const y = 21 + (i % 4) * 35, v = clamp((u - (i > 3 ? .5 : .02)) / .22); go(d, v, 66, y, 124, y); }); g.work.forEach(l => { const v = u < .5 ? span(u, .24, .46) : span(u, .72, .94); draw(l, v > .999 ? .999 : v); if (u >= 1 || v <= 0) set(l, { opacity: 0 }); }); },
};

const CYCLE = 6, MOVE = 5.2, STEP = 3, REST = 1.6; // seconds
const wide = matchMedia('(min-width: 64.01rem)'), calm = matchMedia('(prefers-reduced-motion: reduce)');

const figures = [...document.querySelectorAll('.figure')].map(root => {
  const cells = [...root.children].map(li => {
    const svg = li.querySelector('svg'), g = {};
    svg.querySelectorAll('[data-k]').forEach(e => (g[e.dataset.k] ??= []).push(e));
    const faces = [...svg.querySelectorAll('[data-face]')].map(e => { const [cx, cy, s, yaw, dx, dy] = e.dataset.face.split(',').map(Number), dots = [...e.children];
      return { cx, cy, s, yaw, shift: [dx, dy], dots, hot: dots.map(d => d.classList.contains('hot')), r: +dots[0].getAttribute('r') }; });
    return { li, svg, seen: false, show: u => play[svg.dataset.art](u, g, faces) };
  });
  return { root, cells, flow: root.classList.contains('flow'), t: 0, paused: false };
});

function reset(f) {
  f.t = 0; f.root.classList.remove('playing');
  f.cells.forEach(c => { c.show(1); c.li.classList.remove('on', 'done'); c.li.style.removeProperty('--p'); });
}
function tick(f, dt) {
  f.t += dt;
  if (f.flow && wide.matches) {
    const total = f.cells.length * STEP + REST, t = f.t % total, now = floor(t / STEP);
    f.root.classList.add('playing');
    f.cells.forEach((c, i) => {
      const u = clamp(t / STEP - i), state = i === now ? 1 : i < now ? 2 : 0;
      if (state === 1 || c.state !== state) c.show(state === 1 ? u : 1);
      c.state = state;
      c.li.classList.toggle('on', state === 1); c.li.classList.toggle('done', state === 2);
      c.li.style.setProperty('--p', state === 1 ? u.toFixed(3) : state ? 1 : 0);
    });
  } else f.cells.forEach(c => c.seen && c.show(clamp(f.t % CYCLE / MOVE)));
}

let last = 0, frame = 0;
const active = f => !f.paused && f.cells.some(c => c.seen);
function loop(now) {
  const dt = min(.05, (now - last) / 1000); last = now;
  const busy = figures.filter(active);
  busy.forEach(f => tick(f, dt));
  frame = busy.length ? requestAnimationFrame(loop) : 0;
}
const wake = () => { if (!frame && !calm.matches) { last = performance.now(); frame = requestAnimationFrame(loop); } };

const watcher = new IntersectionObserver(es => { for (const e of es) for (const f of figures) for (const c of f.cells) if (c.svg === e.target) c.seen = e.isIntersecting; wake(); }, { threshold: .35 });
for (const f of figures) {
  f.cells.forEach(c => watcher.observe(c.svg));
  const b = f.button = Object.assign(document.createElement('button'), { type: 'button', className: 'motion', textContent: 'Pause animation', hidden: calm.matches });
  b.onclick = () => { f.paused = !f.paused; b.textContent = f.paused ? 'Play animation' : 'Pause animation'; wake(); };
  f.root.after(b);
}
const still = () => { cancelAnimationFrame(frame); frame = 0; figures.forEach(reset); };
wide.addEventListener('change', () => { figures.forEach(reset); wake(); });
calm.addEventListener('change', () => { figures.forEach(f => f.button.hidden = calm.matches); calm.matches ? still() : wake(); });
addEventListener('beforeprint', still); addEventListener('afterprint', wake);
