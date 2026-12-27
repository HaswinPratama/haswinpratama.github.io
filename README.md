# Personal website

Edit the page text in `site.mjs`, the design in `static/style.css`, and blog posts in `posts/*.md`.

- `npm install` once, then `npm run preview` and open http://127.0.0.1:4173
- `npm run build` writes the finished site to `docs/`. Do not edit `docs/` by hand.
- Posts with `draft: true` are not built, but the Markdown file is still visible if the repository is public.
- The Blog menu item appears once there is at least one post that is not a draft.

Hosting: GitHub Pages, branch `main`, folder `/docs`.

Search engines: `npm run build` also writes `sitemap.xml` and `robots.txt`. Keep `static/google*.html`, which proves site ownership to Google Search Console.
