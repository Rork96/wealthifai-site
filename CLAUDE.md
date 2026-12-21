# wealthifai.xyz: working rules

Astro 7 static site with Tailwind 4, deployed on Vercel from `main`. Brand on the site is "Paul Rork".

## Hard rules
- No invented clients, testimonials, numbers, studies or reviews. If a fact is unknown, leave it out or ask.
- No secrets in the repo. Keys live in Vercel environment variables only.
- CSP is `script-src 'self'`: no inline scripts. Page JS lives in `public/js/*.js`, loaded with `<script is:inline type="module" src="/js/x.js">`.
- Demo scripts render with `textContent` only.
- English is the main language; `/uk` pages mirror it in Ukrainian.

## Writing a note (src/content/notes/*.md)
The topic map is `seo/map.csv`: one row per search intent, one page per intent. Take the next `planned` row.

1. Research first: search the main query, open the strongest 3 to 5 pages, write down what they all cover, what none cover, and what is outdated. Cover the baseline and add what is missing.
2. The first paragraph answers the query directly, before any introduction.
3. Sections follow the reader's questions. End with 3 to 5 FAQ entries in the `faq` frontmatter (they render on the page and as FAQPage schema).
4. Use concrete steps, examples and the site's own demos. Facts about laws, prices or platforms come from an official source checked the same day, with a link.
5. Title under 60 characters with the query in it. Description 140 to 160 characters. Add `ogTitle` when the title is long.
6. Link to the matching service (`service:`) and cases (`cases:`) in frontmatter, plus 1 to 2 neighbouring notes in the text.
7. Plain words, short sentences, no hype, no emoji.

## Weekly draft (scheduled run)
- Take the next `planned` row of `seo/map.csv` whose notes do not say it needs the owner's yes.
- Write the draft to `seo/drafts/<slug>.md` in the same frontmatter format as a note. Files there are not built into the site.
- Set the row to `draft`, commit to `main`, and report the title and the main query. Nothing moves to `src/content/notes/` until the owner says yes.

## Before publishing
- `npx astro build && node scripts/seo-audit.mjs` must print "All indexable pages pass."
- Check the note page, its share image `/og/notes/<id>.png`, RSS and `sitemap-0.xml`.
- Update the row in `seo/map.csv` to `live` with the URL.

## After publishing (needs Google Search Console, which the owner verifies)
- Request indexing for the new URL in URL Inspection.
- After 4 to 6 weeks: queries at positions 8 to 20 get more content and links; pages with impressions and CTR under 1% get a new title and description; queries with impressions but no page become new rows in the map.
