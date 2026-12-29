import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import { art } from './diagrams.mjs';
import { site, topics, publications, dissertation, projects, cv, code } from './site.mjs';

const root = import.meta.dirname;
const OUT = process.env.OUT_DIR ?? path.join(root, 'docs');
const POSTS = process.env.POSTS_DIR ?? path.join(root, 'posts');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function readPost(file) {
  const raw = fs.readFileSync(path.join(POSTS, file), 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing the --- header block`);
  const meta = Object.fromEntries(m[1].split('\n').filter(Boolean).map(l => {
    const i = l.indexOf(':');
    if (i < 0) throw new Error(`${file}: bad header line "${l}"`);
    return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
  }));
  if (!meta.title) throw new Error(`${file}: missing title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? '') || isNaN(Date.parse(meta.date))) throw new Error(`${file}: date must be YYYY-MM-DD`);
  return { ...meta, slug: file.replace(/\.md$/, ''), body: m[2] };
}
const posts = fs.readdirSync(POSTS).filter(f => f.endsWith('.md')).map(readPost)
  .filter(p => p.draft !== 'true').sort((a, b) => b.date.localeCompare(a.date));
const niceDate = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const urls = []; // pages listed in the sitemap
function page({ url, title, description, main, head = '', type = 'website' }) {
  if (!url.endsWith('.html')) urls.push(url);
  const nav = [['/projects/', 'Projects'], ['/research/', 'Research'], ['/publications/', 'Publications'], ['/cv/', 'CV'], ...(posts.length ? [['/blog/', 'Blog']] : [])];
  const full = title ? `${title} | ${site.shortName}` : `${site.shortName} (${site.name}) | AI Engineer and PhD candidate`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${type}">
<meta property="og:url" content="${site.url}${url}">
<meta property="og:site_name" content="${esc(site.shortName)}">
<meta property="og:image" content="${site.url}/preview.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(site.name)}, ${esc(site.role)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${site.url}${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#0c1216">
<link rel="preload" href="/host-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
${head}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><a class="home" href="/"${url === '/' ? ' aria-current="page"' : ''}><img src="/logo.svg" alt="Haswin Pratama, home" width="72" height="72"></a>
<nav aria-label="Main">${nav.map(([h, t]) => `<a href="${h}"${url.startsWith(h) ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></header>
<main id="main">
${main}
</main>
<footer><span>${esc(site.name)}</span><a class="mail" href="mailto:${site.email}">${site.email}</a>${links()}</footer>
</body>
</html>
`;
  const file = url.endsWith('.html') ? path.join(OUT, url) : path.join(OUT, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const links = () => `<ul class="links">${site.links.map(([t, h]) => `<li><a rel="me" href="${esc(h)}">${esc(t)}</a></li>`).join('')}</ul>`;
// In a multi-line detail, the first line is shown as a subtitle.
const detail = text => { const [first, ...rest] = esc(text).split('\n'); return rest.length ? `<span class="subtitle">${first}</span>${rest.join('<br>')}` : first; };
const rows = rs => `<dl class="topics">${rs.map(([when, what, where]) => `<div><dt>${esc(when)}</dt><dd>${what ? `<strong>${esc(what)}</strong><br>` : ''}${detail(where)}</dd></div>`).join('')}</dl>`;
const pub = (p, full) => { const h = full ? 'h2' : 'h3'; return `<article class="item pub">
<${h}><a href="https://doi.org/${p.doi}">${esc(p.title)}</a></${h}>
<div><p>${p.authors.map(a => a === site.name ? `<strong>${esc(a)}</strong>` : esc(a)).join(', ')}</p>
<p class="meta">${esc(p.venue)}, ${esc(p.detail)}</p>
${full ? `<p class="meta">DOI: <a href="https://doi.org/${p.doi}">${p.doi}</a></p>
<details><summary>BibTeX citation</summary><pre tabindex="0"><code>${esc(p.bibtex)}</code></pre><button type="button" class="copy" hidden>Copy citation</button></details>` : ''}</div>
</article>`; };
// A row that opens an explainer page (research topics and projects).
const row = (base, t, h = 'h2') => `<article class="item topic"><${h}><a href="/${base}/${t.slug}/">${esc(t.title)}</a></${h}><div><p>${esc(t.summary)}</p>${t.tech ? `<p class="meta">${esc(t.tech)}</p>` : ''}<p class="go" aria-hidden="true">See how it works</p></div></article>`;
const postList = ps => `<ul class="posts">${ps.map(p => `<li><a href="/blog/${p.slug}/">${esc(p.title)}</a><time datetime="${p.date}">${niceDate(p.date)}</time>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}</li>`).join('')}</ul>`;

fs.rmSync(OUT, { recursive: true, force: true }); // generated folder only
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(root, 'static'), OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// Tells search engines who this site is about, and that the linked profiles are the same person.
const person = {
  '@context': 'https://schema.org', '@type': 'ProfilePage', url: `${site.url}/`,
  mainEntity: {
    '@type': 'Person', image: `${site.url}/haswin-pratama.png`, name: site.shortName, alternateName: site.name, url: `${site.url}/`, jobTitle: 'AI Engineer', description: site.role,
    worksFor: { '@type': 'Organization', name: 'Bank Rakyat Indonesia' },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Telkom University' },
    knowsAbout: topics.map(t => t.title), sameAs: site.links.map(([, h]) => h),
  },
};
page({ url: '/', description: `${site.shortName} is an ${site.role}, researching face anti-spoofing, deepfake detection and secure face payment.`, head: `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>\n`, main: `
<section class="hero"><div><h1>${esc(site.name)}</h1><p class="role">${esc(site.role)}</p><p class="lead">${esc(site.intro)}</p><p class="actions"><a class="button" href="mailto:${site.email}">Email me</a><a class="button quiet" href="${site.cvFile}" download>Download CV</a></p>${links()}</div>
<canvas id="face" role="img" aria-label="A three-dimensional face made of white dots over a fine green mesh, turning slowly while a red scan band passes over it"></canvas></section>
<section class="block"><h2>Recent projects</h2>${projects.slice(0, 3).map(p => row('projects', p, 'h3')).join('')}<p class="more"><a href="/projects/">All projects</a></p></section>
<section class="block"><h2>Published work</h2>${publications.map(p => pub(p, false)).join('')}<p class="more"><a href="/publications/">Citation details</a></p></section>
${posts.length ? `<section class="block"><h2>Recent posts</h2>${postList(posts.slice(0, 3))}</section>` : ''}
<script src="/face.js" type="module"></script>` });

page({ url: '/research/', title: 'Research', description: 'Doctoral research by Haswin Pratama on face anti-spoofing, deepfake detection and secure face payment, explained in plain language.', main: `
<h1>Research</h1><p class="lead">My doctoral research is about making face recognition safe enough to pay with.</p>
<div class="thesis"><p>Dissertation in progress at Telkom University</p><cite>${esc(dissertation)}</cite></div>
${topics.map(t => row('research', t)).join('')}
<section class="block"><h2>Research code</h2>${code.map(c => `<article class="item topic"><h3><a href="${c.url}">${esc(c.title)}</a></h3><div><p>${esc(c.summary)}</p><p class="meta">${esc(c.tech)}</p><p class="go" aria-hidden="true">See it on GitHub</p></div></article>`).join('')}</section>
<p class="more">For an overview of the field, start with <a href="/publications/">my published literature review</a>.</p>
<p class="more">I also founded <a href="https://totems-lab.github.io/">Totems Lab</a>, an open research community for telling real from fake.</p>` });

const figure = f => { const tag = f.flow ? 'ol' : 'ul'; return `<${tag} class="figure${f.flow ? ' flow' : ''} n${f.cells.length}">${f.cells.map(([pic, title, text, label]) => {
  if (!art[pic]) throw new Error(`Unknown drawing "${pic}"`);
  return `<li>${art[pic]().replace('<svg', `<svg data-art="${pic}"`)}<h3>${esc(title)}</h3><p>${esc(text)}</p>${label ? `<p class="tag${/^Reject|happens? here/.test(label) ? ' bad' : ''}">${esc(label)}</p>` : ''}</li>`;
}).join('')}</${tag}>`; };
for (const [base, label, list, noun] of [['research', 'Research', topics, 'topic'], ['projects', 'Projects', projects, 'project']]) list.forEach((t, i) => {
  const next = list[(i + 1) % list.length];
  page({ url: `/${base}/${t.slug}/`, title: t.title, description: t.summary, main: `
<p class="crumb"><a href="/${base}/">${label}</a></p><h1>${esc(t.title)}</h1><p class="lead">${esc(t.lead)}</p>
${t.sections.map(s => `<section class="block explain"><h2>${esc(s.heading)}</h2><p>${esc(s.text)}</p>${s.link ? `<p><a href="${s.link[0]}">${esc(s.link[1])}</a></p>` : ''}${s.figure ? figure(s.figure) : ''}</section>`).join('')}
<p class="next">Next ${noun}<a href="/${base}/${next.slug}/">${esc(next.title)}</a></p>
<script src="/animate.js" type="module"></script>` });
});

page({ url: '/projects/', title: 'Projects', description: 'Banking AI projects by Haswin Pratama: document OCR for mortgages, face anti-spoofing and face matching for e-KYC, and language models for a virtual assistant.', main: `
<h1>Projects</h1><p class="lead">Production AI systems I have worked on at Bank Rakyat Indonesia, one of Indonesia’s largest banks.</p>
${projects.map(p => row('projects', p)).join('')}` });

page({ url: '/cv/', title: 'CV', description: 'Curriculum vitae of M. Haswin Anugrah Pratama, AI Engineer at Bank Rakyat Indonesia and PhD candidate at Telkom University: experience, education, teaching and skills.', main: `
<div class="cvhead"><div><h1>Curriculum vitae</h1><p class="lead">${esc(site.role)}, based in Jakarta, Indonesia.</p>
<p class="actions"><a class="button" href="${site.cvFile}" download>Download CV (PDF)</a><a class="button quiet" href="mailto:${site.email}">Email me</a></p></div>
<div class="portrait"><img src="/haswin-pratama.png" alt="Portrait of Haswin Pratama drawn in white dots, with a red scan line across it" width="960" height="1200"></div></div>
${cv.map(([h, rs]) => `<section class="block"><h2>${esc(h)}</h2>${rows(rs)}</section>`).join('')}
<p class="more">See also <a href="/publications/">publications</a> and <a href="/projects/">project descriptions</a>.</p>` });

page({ url: '/publications/', title: 'Publications', description: 'Papers by M. Haswin Anugrah Pratama on secure face recognition payment and image-based virtual try-on, with DOI links and BibTeX citations.', main: `
<h1>Publications</h1>${publications.map(p => pub(p, true)).join('')}
<script src="/copy.js" defer></script>` });

if (posts.length) {
  page({ url: '/blog/', title: 'Blog', description: `Posts by ${site.name}.`, main: `<h1>Blog</h1>${postList(posts)}` });
  // {{figure topic 2}} on its own line in a post shows the second diagram of that research topic or project.
  const withFigures = p => { let any = false; const html = marked.parse(p.body).replace(/<p>\{\{figure (\S+) (\d)\}\}<\/p>/g, (_, slug, i) => {
    const f = [...topics, ...projects].find(t => t.slug === slug)?.sections.filter(x => x.figure)[i - 1]?.figure;
    if (!f) throw new Error(`${p.slug}: no figure "${slug} ${i}"`);
    any = true; return figure(f); }); return html + (any ? '<script src="/animate.js" type="module"></script>' : ''); };
  const article = p => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.summary, datePublished: p.date, url: `${site.url}/blog/${p.slug}/`, image: `${site.url}/preview.png`, author: { '@type': 'Person', name: site.shortName, url: `${site.url}/` } }).replace(/</g, '\\u003c')}</script>\n`;
  // Beside a post on wide screens, below it on small ones: the newest other posts, then two research topics, those the post mentions first.
  const readNext = p => {
    const others = posts.filter(o => o !== p).slice(0, 2), mentioned = t => p.body.includes(`/research/${t.slug}/`) || p.body.includes(`{{figure ${t.slug} `), about = [...topics].sort((a, b) => mentioned(b) - mentioned(a)).slice(0, 2);
    const card = (href, title, text, pic = '') => `<li>${pic}<h3><a href="${href}">${esc(title)}</a></h3><p>${esc(text)}</p></li>`;
    const cover = o => { if (!o.cover) return ''; if (!art[o.cover]) throw new Error(`${o.slug}: unknown cover "${o.cover}"`); return art[o.cover](); };
    return `<aside class="readnext" aria-label="More to read">${others.length ? `<h2>Read next</h2><ul>${others.map((o, i) => card(`/blog/${o.slug}/`, o.title, o.summary ?? '', i ? '' : cover(o))).join('')}</ul>` : ''}<h2>From my research</h2><ul>${about.map(t => card(`/research/${t.slug}/`, t.title, t.summary)).join('')}</ul></aside>`;
  };
  for (const p of posts) page({ url: `/blog/${p.slug}/`, title: p.title, description: p.summary ?? p.title, type: 'article', head: article(p),
    main: `<div class="reading"><article class="prose"><h1>${esc(p.title).replace(/\w+-\w+/g, '<span class="keep">$&</span>')}</h1><p class="meta"><time datetime="${p.date}">${niceDate(p.date)}</time></p>${withFigures(p)}</article>${readNext(p)}</div>` });
}
page({ url: '/404.html', title: 'Page not found', description: 'Page not found.', main: '<h1>Page not found</h1><p>This address does not match any page here. <a href="/">Go to the home page</a>.</p>' });
console.log(`Built ${posts.length} post(s) into ${OUT}`);

fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
