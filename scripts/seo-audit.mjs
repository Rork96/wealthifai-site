// SEO check over the built site (run after `astro build`): title length, meta description length,
// canonical, sitemap coverage, one h1, og:image. Prints only problems. Usage: node scripts/seo-audit.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const SITE = 'https://wealthifai.xyz';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') ? [p] : []; });
const sitemap = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f)).map((f) => readFileSync(join(DIST, f), 'utf8')).join('');
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
let problems = 0;
for (const file of walk(DIST)) {
  const html = readFileSync(file, 'utf8');
  if (/name="robots" content="noindex/.test(html)) continue;
  const path = '/' + file.slice(DIST.length + 1).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '');
  const title = decode(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '');
  const desc = decode(html.match(/<meta name="description" content="(.*?)"/)?.[1] ?? '');
  const canon = html.match(/<link rel="canonical" href="(.*?)"/)?.[1];
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  const out = [];
  if (title.length > 60) out.push(`title ${title.length} chars (max 60)`);
  if (desc.length < 120 || desc.length > 160) out.push(`description ${desc.length} chars (aim 140-160)`);
  if (canon !== SITE + (path === '/' ? '' : path) && canon !== SITE + path) out.push(`canonical ${canon}`);
  if (!sitemap.includes(`<loc>${SITE}${path === '/' ? '' : path}</loc>`) && !sitemap.includes(`<loc>${SITE}${path}</loc>`)) out.push('not in sitemap');
  if (h1 !== 1) out.push(`${h1} h1`);
  if (!/property="og:image"/.test(html)) out.push('no og:image');
  if (out.length) { problems++; console.log(`${path}\n  ${out.join('\n  ')}\n  title: ${title}`); }
}
console.log(problems ? `\n${problems} page(s) with problems` : 'All indexable pages pass.');
