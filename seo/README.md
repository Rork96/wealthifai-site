# SEO workflow

- `map.csv`: topic map. One search intent per row and one page per intent. `status` is `live` or `planned`.
- Research uses web search and the top pages for each query. Query volume needs Google Search Console data or Keyword Planner; until then priority follows purchase intent.
- Rules for writing and checks are in `/CLAUDE.md`. Run `node scripts/seo-audit.mjs` after `npx astro build`.
