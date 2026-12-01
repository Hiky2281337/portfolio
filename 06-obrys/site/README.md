# OBRYS architects — source

A fictional architecture studio site, built with [Eleventy 3](https://www.11ty.dev/) and Nunjucks.

```
npm install
npm run build   # writes the static site into ../ (06-obrys/)
```

- `src/_data/projects.js` — the four projects; each one becomes a page under `/work/<slug>/`.
- `src/_data/site.json` — studio details and the older, unlinked work in the index.
- `src/assets/` — one stylesheet, one script (no framework), self-hosted fonts, WebP stills.

Pages swap with cross-document View Transitions; the project photo is shared between the
home page card and the project hero. Press **G** to see the 12-column grid.
