import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PROJECTS, SERVICE_PAGES, LINKS } from '../data/site';

export const GET: APIRoute = async ({ site }) => {
  const base = site!.toString().replace(/\/$/, '');
  const notes = (await getCollection('notes')).sort((a, b) => +b.data.date - +a.data.date);
  const body = `# Paul Rork · AI automation

> Paul Rork builds AI automations for small service businesses (1 to 10 people) in the US and Canada. Based in Winnipeg, Canada. Works in English, Ukrainian, Polish and Russian. Contact: Telegram ${LINKS.telegramHandle}, Upwork, GitHub Rork96.

## Services
${SERVICE_PAGES.map((s) => `- [${s.title}](${base}/services/${s.slug}): ${s.intro}`).join('\n')}

## Work
${PROJECTS.map((p) => `- [${p.title}](${base}/work/${p.slug}): ${p.summary} Status: ${p.status}.`).join('\n')}

## Pages
- [Home (English)](${base}/): services, four live demos, savings calculator, contact form.
- [Українська версія](${base}/uk): the same offer in Ukrainian.

## Notes
${notes.map((n) => `- [${n.data.title}](${base}/notes/${n.id}): ${n.data.description}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
