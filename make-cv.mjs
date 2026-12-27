// Makes static/Haswin-Pratama-CV.pdf from the same data as the website. No phone number or street address.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { site, cv, projects, publications } from './site.mjs';
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const link = u => `<a href="${u}">${esc(u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`;
const sec = (h, body) => `<section><h2>${esc(h)}</h2>${body}</section>`;
const entry = ([when, what, where]) => `<div class="e"><p class="t"><strong>${esc(what)}</strong><span>${esc(when)}</span></p>${where.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
const get = name => cv.find(([h]) => h === name)[1];
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(site.name)}, CV</title><style>
@page { size: A4; margin: 15mm 17mm; } body { font: 10pt/1.42 Helvetica, Arial, sans-serif; color: #111; margin: 0; } a { color: inherit; text-decoration: none; }
h1 { font-size: 20pt; letter-spacing: -.02em; margin: 0 0 2pt; } h2 { font-size: 12pt; margin: 12pt 0 5pt; padding-bottom: 2pt; border-bottom: .75pt solid #999; break-after: avoid; } p { margin: 0; } .c { color: #444; margin-top: 3pt; }
.e { margin-bottom: 6pt; break-inside: avoid; } .t { display: flex; justify-content: space-between; gap: 12pt; } .t span { white-space: nowrap; color: #444; }</style>
<h1>${esc(site.name)}</h1><p>${esc(site.role)}</p><p class="c">Jakarta, Indonesia | <a href="mailto:${site.email}">${site.email}</a> | ${link(site.url)} | ${link(site.links[0][1])}</p>
${sec('Profile', `<p>${esc(site.intro)}</p>`)}
${sec('Experience', get('Experience').map(entry).join(''))}
${sec('Projects at Bank Rakyat Indonesia', projects.map(p => `<div class="e"><p><strong>${esc(p.title)}</strong></p><p>${esc(p.summary)}</p><p>Tools: ${esc(p.tech)}</p></div>`).join(''))}
${sec('Education', get('Education').map(entry).join(''))}
${sec('Publications', publications.map(p => `<div class="e"><p><strong>${esc(p.title)}</strong></p><p>${esc(p.authors.join(', '))}</p><p>${esc(p.venue)}, ${esc(p.detail)}. ${link('https://doi.org/' + p.doi)}</p></div>`).join(''))}
${sec('Teaching and mentoring', get('Teaching and mentoring').map(entry).join(''))}
${sec('Skills', get('Skills').map(([k, , v]) => `<p><strong>${esc(k)}:</strong> ${esc(v)}</p>`).join(''))}
</html>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-')), out = path.join(import.meta.dirname, 'static', path.basename(site.cvFile));
fs.writeFileSync(path.join(dir, 'cv.html'), html);
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${path.join(dir, 'p')}`, `--print-to-pdf=${out}`, 'file://' + path.join(dir, 'cv.html')], { stdio: 'ignore', timeout: 40000 });
fs.rmSync(dir, { recursive: true, force: true }); // the temporary folder made above
console.log('Wrote', out);
