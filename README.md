# damba-doc

Documentation site for [damba-v2](https://www.npmjs.com/package/damba-v2),
built with [Vocs](https://vocs.dev) (React + Vite). Multilingual: English,
French, Spanish, Portuguese, Chinese.

## Local development

```bash
npm install
npm run dev
```

Site runs at `http://localhost:5173` by default.

## Build for production

```bash
npm run build
npm run preview
```

Output is in `docs/dist/`.

## Adding content

Pages are MDX files under `docs/pages/`. The default locale (English)
lives at the root of that folder; other locales mirror the structure under
`docs/pages/<locale>/`.

```
docs/pages/
├── index.mdx              ← English landing (/)
├── installation.mdx       ← /installation
├── concepts/services.mdx  ← /concepts/services
├── recipes/...
├── fr/                    ← French (/fr, /fr/installation, …)
├── es/                    ← Spanish
├── pt/                    ← Portuguese
└── zh/                    ← Chinese
```

To add a new doc:
1. Create the MDX file under the locale folder.
2. Register it in `vocs.config.ts` → `sidebar`.

## Deploy

Any static host works — Cloudflare Pages, Vercel, Netlify, GitHub Pages.
Build command is `npm run build`, output folder is `docs/dist/`.

## License

MIT
