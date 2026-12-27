// A 3D face drawn as white dots, whose size follows the light, over a faint green mesh. A red scan band passes over it.
// It turns towards the mouse, and can be dragged.
const canvas = document.querySelector('#face');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const g = (d, w) => Math.exp(-((d / w) ** 2));
const clamp = (v, m) => Math.max(-m, Math.min(m, v));

function depth(x, y) {
  const jaw = 1 - 0.2 * Math.min(1, Math.max(0, (y - 0.1) / 1.2)) ** 1.5; // narrower towards the chin
  const r = 1 - (x / jaw) ** 2 - (y / 1.36) ** 2;
  if (r <= 0) return null;
  const ax = Math.abs(x);
  let z = 0.95 * Math.pow(r, 0.42);
  const t = Math.min(Math.max((y + 0.36) / 0.6, 0), 1);              // bridge to tip of nose
  if (y > -0.4 && y < 0.36) z += (0.05 + 0.24 * t * t) * g(x, 0.13 + 0.06 * t) * (y > 0.2 ? g(y - 0.2, 0.09) : 1) * Math.min(1, (y + 0.4) / 0.15);
  z += 0.07 * g(ax - 0.15, 0.06) * g(y - 0.23, 0.06);                // nostrils
  z -= 0.2 * g(ax - 0.37, 0.19) * g(y + 0.24, 0.11);                 // eye sockets
  z += 0.09 * g(ax - 0.37, 0.12) * g(y + 0.23, 0.055);               // eyelids
  z += 0.09 * g(ax - 0.36, 0.26) * g(y + 0.45, 0.08);                // brows
  z += 0.06 * g(ax - 0.52, 0.2) * g(y - 0.12, 0.2);                  // cheekbones
  z += 0.11 * g(x, 0.27) * (g(y - 0.55, 0.05) + g(y - 0.69, 0.06));  // lips
  z -= 0.07 * g(x, 0.3) * g(y - 0.62, 0.025);
  z += 0.1 * g(x, 0.24) * g(y - 1.02, 0.14);                         // chin
  return z;
}

const half = y => (1 - 0.2 * Math.min(1, Math.max(0, (y - 0.1) / 1.2)) ** 1.5) * Math.sqrt(Math.max(0, 1 - (y / 1.36) ** 2));
const at = (x, y) => [x, y, (depth(x, y) ?? 0) - 0.45];

const points = [];
const step = 0.042, e = 0.012;
for (let y = -1.34; y < 1.34; y += step) {
  for (let x = -0.98; x < 0.98; x += step) {
    const z = depth(x, y), zx = depth(x + e, y), zy = depth(x, y + e);
    if (z === null || zx === null || zy === null) continue;
    const nx = -(zx - z) / e, ny = -(zy - z) / e, l = Math.hypot(nx, ny, 1);
    points.push([x, y, z - 0.45, nx / l, ny / l, 1 / l]);
  }
}

// Mesh: rows of vertices, closer together at the rim, joined into triangles.
const ROWS = 24, COLS = 16, verts = [], tris = [];
for (let j = 0; j <= ROWS; j++) {
  const t = 2 * j / ROWS - 1, y = 1.3599 * (0.75 * t + 0.25 * Math.sin(t * Math.PI / 2));
  for (let i = 0; i <= COLS; i++) {
    const u = i ? Math.min(1, (i + (j % 2 ? 0.5 : 0)) / COLS * 2 - 1) : -1;
    verts.push(at(half(y) * 0.995 * Math.sin(u * 1.35) / Math.sin(1.35), y));
  }
}
const id = (i, j) => j * (COLS + 1) + i;
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1);
  tris.push(...(j % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]));
}
let size = 0, yaw = -0.35, pitch = 0, pointer = null, drag = null, visible = true, frame = 0;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * d; canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, w * d / 2, h * d / 2);
  size = Math.min(w / 2.25, h / 2.95);
}

function draw(time) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  ctx.clearRect(-w / 2, -h / 2, w, h);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

  const v = verts.map(([x, y, z]) => [(x * cy + z * sy) * size, (y * cp - (z * cy - x * sy) * sp) * size]);
  const mesh = new Path2D();
  for (const [a, b, c] of tris) {
    const A = v[a], B = v[b], D = v[c];
    if ((B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]) <= 0) continue; // facing away
    mesh.moveTo(A[0], A[1]); mesh.lineTo(B[0], B[1]); mesh.lineTo(D[0], D[1]); mesh.closePath();
  }
  ctx.strokeStyle = 'rgba(69, 240, 148, .3)'; ctx.lineWidth = 0.7; ctx.lineJoin = 'round'; ctx.stroke(mesh);

  const scan = still.matches ? 0.1 : -1.9 + (time / 5200 % 1) * 3.8;
  const plain = new Path2D(), hot = new Path2D();
  for (const [x, y, z, nx, ny, nz] of points) {
    const mz = nz * cy - nx * sy;
    const nzv = mz * cp + ny * sp;
    if (nzv < 0.04) continue;
    const nxv = nx * cy + nz * sy, nyv = ny * cp - mz * sp;
    const light = Math.max(0, -0.5 * nxv - 0.3 * nyv + 0.78 * nzv);
    const zz = z * cy - x * sy, px = (x * cy + z * sy) * size, py = (y * cp - zz * sp) * size;
    const near = g(y - scan, 0.13);
    const r = size * step * (0.07 + 0.42 * light * light + 0.1 * near);
    const path = near > 0.6 ? hot : plain;
    path.moveTo(px + r, py); path.arc(px, py, r, 0, 7);
  }
  ctx.fillStyle = '#dfe8ec'; ctx.fill(plain);
  ctx.fillStyle = '#ff5a4c'; ctx.fill(hot);
}

// Positive yaw turns the face to the right; positive pitch turns it up.
function tick(time) {
  frame = 0;
  if (!drag) {
    const ty = pointer ? pointer[0] * 0.6 : Math.sin(time / 2600) * 0.5;
    const tp = pointer ? -pointer[1] * 0.4 : Math.sin(time / 4100) * 0.08;
    yaw += (ty - yaw) * 0.05; pitch += (tp - pitch) * 0.05;
  }
  draw(time);
  start();
}
function start() { if (!frame && visible && !still.matches) frame = requestAnimationFrame(tick); }

resize(); draw(0); start();
new ResizeObserver(() => { resize(); draw(performance.now()); }).observe(canvas);
new IntersectionObserver(([en]) => { visible = en.isIntersecting; start(); }).observe(canvas);
still.addEventListener('change', () => { draw(0); start(); });

canvas.addEventListener('pointerdown', ev => {
  drag = { x: ev.clientX, y: ev.clientY, yaw, pitch };
  canvas.setPointerCapture(ev.pointerId);
});
canvas.addEventListener('pointermove', ev => {
  if (!drag) return;
  yaw = clamp(drag.yaw + (ev.clientX - drag.x) / size, 1);
  pitch = clamp(drag.pitch - (ev.clientY - drag.y) / size, 0.7);
  if (still.matches) draw(0);
});
for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { drag = null; });
addEventListener('pointermove', ev => {
  if (ev.pointerType !== 'mouse') return;
  const b = canvas.getBoundingClientRect();
  pointer = [clamp((ev.clientX - b.left - b.width / 2) / innerWidth * 1.6, 1), clamp((ev.clientY - b.top - b.height / 2) / innerHeight * 1.6, 1)];
});
document.documentElement.addEventListener('pointerleave', () => { pointer = null; });
