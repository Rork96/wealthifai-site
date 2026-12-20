import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = async ({ site }) => {
  const notes = (await getCollection('notes')).sort((a, b) => +b.data.date - +a.data.date);
  const base = site!.toString().replace(/\/$/, '');
  const items = notes.map((n) => `<item><title>${esc(n.data.title)}</title><link>${base}/notes/${n.id}</link><guid>${base}/notes/${n.id}</guid><pubDate>${n.data.date.toUTCString()}</pubDate><description>${esc(n.data.description)}</description></item>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Paul Rork notes</title><link>${base}</link><description>Notes on AI automation</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
