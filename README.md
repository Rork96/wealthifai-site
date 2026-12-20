# Paul Rork · AI automation

Source of the site at [wealthifai.xyz](https://wealthifai.xyz) (preview: [wealthifai.vercel.app](https://wealthifai.vercel.app)).

Static site built with Astro and Tailwind CSS. No trackers, no client framework.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

## Where things live

| Path | What |
| --- | --- |
| `src/data/site.ts` | All copy: services, cases, process, FAQ, links |
| `src/pages/index.astro` | Home page |
| `src/pages/work/[slug].astro` | One page per case, generated from `PROJECTS` |
| `src/content/notes/` | Notes (Markdown), also in `/rss.xml` |
| `src/components/Demos.astro` | Markup of the three live demos |
| `public/js/` | Demo logic: `lead.js`, `docs.js`, `invoice.js` run in the browser in mock mode |
| `src/pages/og.png.ts` | Social preview image, rendered at build time |
| `src/pages/llms.txt.ts` | `llms.txt` for AI search |
| `vercel.json` | Security headers and CSP |

## Adding a case

Add an entry to `PROJECTS` in `src/data/site.ts`. The card, filter count and case page are generated from it.

## Rules for content

Only real numbers. If something was not measured, it does not go on the site.

The demo scripts sit in `public/js/` because the CSP allows only same-origin scripts (`script-src 'self'`), so no inline JavaScript.
