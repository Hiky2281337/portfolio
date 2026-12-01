# Ledgerly — source

Landing page for a fictional bookkeeping app for Ukrainian freelancers (FOP, 3rd group) who invoice EU clients.

- React 18 + Vite 5. The build writes the static site one folder up (`../index.html`, `../assets`, `../media`), which GitHub Pages serves.
- The hero holds a working mini-app (`src/components/Demo.jsx`). It's one `useReducer` store saved to `localStorage`. You can write a reverse-charge invoice, simulate the SEPA payment, which splits 95/5 into the balance and the tax pot, and download a declaration draft as XML.
- Tab switches use the View Transitions API.
- Ledger rows and section headings use CSS scroll-driven animations (`animation-timeline: view()` / `scroll()`). No animation library is used.
- Fonts are self-hosted through Fontsource: Instrument Serif and Manrope.
- Photographs are from Mixkit.

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # rebuilds ../assets
```
