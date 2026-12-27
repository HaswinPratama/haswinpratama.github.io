// Small line drawings used on the research pages. Each returns an SVG with a 200 x 150 viewBox.
const n = v => v.toFixed(1);
const PTS = (() => {
  const p = [];
  for (let i = 0; i < 17; i++) { const a = Math.PI * i / 16; p.push(['jaw', -34 * Math.cos(a), 2 + 42 * Math.sin(a), 0]); }
  for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12; p.push(['brow', -34 * Math.cos(a), 2 - 46 * Math.sin(a), 0]); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) p.push(['eye', s * (8 + i * 5), -14 - 4 * Math.sin(Math.PI * i / 4), 10]);
    for (let i = 0; i < 6; i++) { const a = Math.PI * i / 3; p.push(['eye', s * 17 + 6 * Math.cos(a), -4 + 3 * Math.sin(a), 8]); }
  }
  for (let i = 0; i < 4; i++) p.push(['nose', 0, -4 + i * 6, 12 + i * 4]);
  for (const x of [-7, 0, 7]) p.push(['nose', x, 17, 14]);
  for (let i = 0; i < 10; i++) { const a = Math.PI * i / 5; p.push(['mouth', 13 * Math.cos(a), 28 + 4.5 * Math.sin(a), 12]); }
  return p;
})();
function face(cx, cy, s = 1, { yaw = 0, cls = 'ink', hot = [], shift = [0, 0] } = {}) {
  return PTS.map(([part, x, y, z]) => {
    const h = hot.includes(part), [dx, dy] = h ? shift : [0, 0];
    return `<circle class="${h ? 'hot' : cls}" cx="${n(cx + s * (x * Math.cos(yaw) + z * Math.sin(yaw) + dx))}" cy="${n(cy + s * (y + dy))}" r="${n(Math.max(1.1, 1.7 * s))}"/>`;
  }).join('');
}
// Drawings of an attack are red (class fake); every other highlight is green.
const fake = body => svg(body).replace('<svg', '<svg class="fake"');
const svg = body => `<svg viewBox="0 0 200 150" aria-hidden="true">${body}</svg>`;
const frame = (x, y, w, h, cls = 'line') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const lines = (x, w, y0, y1, gap, cls = 'faint') => { let o = ''; for (let y = y0; y <= y1; y += gap) o += `<path class="${cls}" d="M${x} ${y}h${w}"/>`; return o; };

export const art = {
  live: () => svg(face(100, 76, 1.3)),
  photo: () => fake(`<g transform="rotate(-5 100 75)"><path class="hotline" d="M52 10H134L150 26V140H52Z"/><path class="hotline" d="M134 10V26H150"/>${face(101, 78, 1)}</g>`),
  replay: () => fake(`<rect class="hotline" x="56" y="6" width="88" height="138" rx="10"/><path class="hotline" d="M90 14h20"/>${lines(60, 80, 26, 132, 6)}${face(100, 78, .95)}`),
  mask: () => fake(`<path class="hotline" d="M52 40Q100 10 148 40Q152 100 100 140Q48 100 52 40Z"/><ellipse class="hotline" cx="79" cy="68" rx="13" ry="7"/><ellipse class="hotline" cx="121" cy="68" rx="13" ry="7"/><path class="hotline" d="M88 108Q100 114 112 108M100 74L95 92H105M52 56L26 48M148 56L174 48"/><circle class="ink" cx="79" cy="68" r="3"/><circle class="ink" cx="121" cy="68" r="3"/>`),
  detail: () => { let d = ''; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) d += `<circle class="hot" cx="${133 + i * 9}" cy="${47 + j * 9}" r="${(i + j) % 2 ? 3 : 1.7}"/>`;
    return fake(`${face(66, 76, 1.15)}<rect class="hotline" x="78" y="76" width="16" height="16"/><path class="hotline thin" d="M94 76L124 38M94 92L124 101"/><rect class="hotline" x="124" y="38" width="63" height="63"/>${d}`); },
  motion: () => svg([-.55, 0, .55].map((y, i) => frame(6 + i * 64, 38, 60, 74, i === 1 ? 'hotline' : 'line') + face(36 + i * 64, 74, .62, { yaw: y })).join('') + '<path class="hotline thin" d="M16 128H184M177 123L184 128L177 133"/>'),
  camera: () => svg('<rect class="line" x="42" y="42" width="116" height="78" rx="8"/><path class="line" d="M76 42L84 28H116L124 42"/><circle class="line" cx="100" cy="81" r="26"/><circle class="line" cx="100" cy="81" r="14"/><circle class="ink" cx="143" cy="56" r="3"/>'),
  spoofed: () => fake(`<rect class="hotline" x="58" y="8" width="84" height="134"/>${face(100, 76, 1)}`),
  video: () => fake([0, 1, 2].map(i => frame(6 + i * 64, 38, 60, 74, 'hotline') + face(36 + i * 64, 74, .62, { hot: ['mouth', 'nose', 'eye'] })).join('')),
  verdict: () => svg(`${face(100, 76, 1.15)}<path class="hotline" d="M44 36V14H66M134 14H156V36M156 116V138H134M66 138H44V116"/>`),
  blend: () => fake(`${face(100, 76, 1.3, { hot: ['eye', 'nose', 'mouth'] })}<ellipse class="hotline dash" cx="100" cy="84" rx="35" ry="42"/>`),
  jitter: () => fake([[0, 0], [5, -3], [-5, 4]].map((sh, i) => frame(6 + i * 64, 38, 60, 74) + face(36 + i * 64, 74, .62, { hot: i ? ['mouth'] : [], shift: sh })).join('') + '<path class="line" d="M16 128H184M177 123L184 128L177 133"/>'),
  match: () => svg(`${frame(10, 28, 78, 94)}${frame(112, 28, 78, 94)}${face(49, 74, .82, { yaw: .25 })}${face(151, 74, .82)}<path class="hotline" d="M92 70h16M92 80h16"/>`),
  pay: () => svg('<rect class="line" x="34" y="36" width="132" height="82" rx="8"/><path class="line" d="M34 58H166"/><path class="hotline heavy" d="M82 88L95 101L120 74"/>'),
  through: () => fake(`<path class="line" d="M118 12V50M118 100V138"/><g transform="rotate(-5 60 75)"><rect class="hotline" x="26" y="34" width="64" height="82"/>${face(58, 75, .7)}</g><path class="hotline" d="M100 75H176M167 68L176 75L167 82"/>`),
  refused: () => fake(`<path class="hotline heavy" d="M130 12V138"/>${face(62, 76, 1)}<path class="line" d="M106 76H122M115 69L122 76L115 83"/>`),
  // Projects
  document: () => svg(`<path class="line" d="M58 10H122L142 30V140H58Z"/><path class="line" d="M122 10V30H142"/><rect class="line" x="70" y="42" width="24" height="28"/>${lines(104, 26, 46, 68, 10, 'line')}${lines(70, 60, 86, 126, 10, 'line')}`),
  reading: () => svg([[40, 24, 52], [100, 24, 60], [40, 52, 86], [134, 52, 26], [40, 80, 34], [82, 80, 78], [40, 108, 64]].map(([x, y, w]) => `<rect class="hotline" x="${x}" y="${y}" width="${w}" height="18"/><path class="line" d="M${x + 7} ${y + 9}h${w - 14}"/>`).join('')),
  fields: () => svg(`<rect class="line" x="26" y="20" width="148" height="110"/><path class="line" d="M78 20V130M26 47.5H174M26 75H174M26 102.5H174"/>${[34, 61, 89, 116].map((y, i) => `<path class="hotline heavy" d="M38 ${y}h28"/><path class="line" d="M90 ${y}h${[62, 40, 70, 52][i]}"/>`).join('')}`),
  handover: () => svg(`<rect class="hotline" x="14" y="48" width="58" height="54"/><path class="hotline" d="M24 62h38M24 75h38M24 88h24"/>${[14, 57, 100].map(y => `<path class="line" d="M78 75L126 ${y + 18}"/><rect class="line" x="130" y="${y}" width="54" height="36" rx="4"/><path class="line" d="M130 ${y + 10}h54"/>`).join('')}`),
  words: () => svg([[30, 26, 34], [78, 20, 48], [138, 34, 32], [44, 54, 58], [118, 62, 44], [26, 86, 40], [82, 92, 30], [128, 98, 46], [52, 120, 52]].map(([x, y, w]) => `<path class="line heavy" d="M${x} ${y}h${w}"/>`).join('')),
  approved: () => svg(`<rect class="line" x="26" y="28" width="148" height="94" rx="8"/>${face(68, 75, .72)}<path class="line" d="M112 54h46M112 70h32"/><path class="hotline heavy" d="M116 96L126 106L146 84"/>`),
  network: () => { const L = [[40, [45, 75, 105]], [80, [30, 60, 90, 120]], [120, [30, 60, 90, 120]], [160, [60, 90]]]; let o = '';
    for (let i = 0; i < 3; i++) for (const a of L[i][1]) for (const b of L[i + 1][1]) o += `<path class="faint" d="M${L[i][0]} ${a}L${L[i + 1][0]} ${b}"/>`;
    return svg(o + L.map(([x, ys]) => ys.map(y => `<circle class="ink" cx="${x}" cy="${y}" r="5"/>`).join('')).join('')); },
  tuned: () => { const L = [[40, [45, 75, 105]], [80, [30, 60, 90, 120]], [120, [30, 60, 90, 120]], [160, [60, 90]]]; let o = '';
    for (let i = 0; i < 3; i++) for (const a of L[i][1]) for (const b of L[i + 1][1]) o += `<path class="faint" d="M${L[i][0]} ${a}L${L[i + 1][0]} ${b}"/>`;
    return svg(o + '<path class="hotline" d="M40 75L80 60L120 90L160 60M40 45L80 60M80 60L120 60L160 60"/>' + L.map(([x, ys]) => ys.map(y => `<circle class="${[[40, 75], [40, 45], [80, 60], [120, 90], [120, 60], [160, 60]].some(p => p[0] === x && p[1] === y) ? 'hot' : 'ink'}" cx="${x}" cy="${y}" r="5"/>`).join('')).join('')); },
  phone: () => svg(`<rect class="line" x="60" y="6" width="80" height="138" rx="10"/><path class="line" d="M92 14h16"/>${face(100, 70, .72)}<rect class="hotline" x="76" y="116" width="48" height="16" rx="3"/>`),
  watch: () => svg('<path class="line" d="M24 16V130H180"/><path class="faint" d="M24 44H180M24 72H180M24 100H180"/><path class="line" d="M30 56L52 50L72 58L94 52L112 88"/><path class="hotline" d="M112 88L132 62L152 48L174 44"/><circle class="hot" cx="112" cy="88" r="5"/>'),
  chat: () => svg('<path class="line" d="M20 18H122V58H46L32 72V58H20Z"/><path class="line" d="M34 32h70M34 44h44"/><path class="hotline" d="M180 82H72V126H152L166 140V126H180Z"/><path class="hotline" d="M86 97h78M86 111h52"/>'),
  queue: () => svg([0, 1, 2, 3].map(i => `<rect class="${i === 3 ? 'hotline' : 'line'}" x="${10 + i * 32}" y="60" width="24" height="30"/><path class="${i === 3 ? 'hotline' : 'line'}" d="M${15 + i * 32} 70h14M${15 + i * 32} 80h8"/>`).join('') + '<path class="line" d="M136 75H150M145 70L150 75L145 80"/><rect class="line" x="156" y="50" width="34" height="50"/><path class="line" d="M156 66h34M156 83h34"/>'),
  together: () => svg([0, 1, 2, 3].map(i => `<rect class="hotline" x="20" y="${8 + i * 35}" width="40" height="26"/><path class="hotline" d="M28 ${17 + i * 35}h24M28 ${25 + i * 35}h14M66 ${21 + i * 35}H118M112 ${16 + i * 35}L118 ${21 + i * 35}L112 ${26 + i * 35}"/>`).join('') + '<rect class="line" x="126" y="8" width="52" height="131"/><path class="line" d="M126 41h52M126 74h52M126 107h52"/>'),
};
