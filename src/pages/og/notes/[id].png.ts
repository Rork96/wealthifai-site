import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { ogPng } from '../../../lib/og';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('notes')).map((n) => ({ params: { id: n.id }, props: { n } }));

// Wrap a title into lines of about 22 characters; the last line gets the highlight.
const wrap = (t: string) => {
  const out: string[] = [];
  let line = '';
  for (const w of t.split(' ')) {
    if ((line + ' ' + w).trim().length > 22 && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  out.push(line);
  return out.slice(0, 4);
};

export const GET: APIRoute = ({ props }) => {
  const n = (props as any).n;
  const lines = wrap(n.data.ogTitle ?? n.data.title);
  const mark = lines.pop();
  return ogPng({ kicker: 'Note', lines, mark, foot: `wealthifai.xyz/notes · ${n.data.date.toISOString().slice(0, 10)}` });
};
