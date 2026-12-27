// The dots that make up a face: [part, x, y, depth]. Used by the build (diagrams.mjs) and the browser (animate.js).
export const PTS = (() => {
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
