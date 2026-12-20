import type { APIRoute, GetStaticPaths } from 'astro';
import { ogPng } from '../../lib/og';
import { PROJECTS, CATEGORIES } from '../../data/site';

export const getStaticPaths: GetStaticPaths = () => PROJECTS.map((p) => ({ params: { slug: p.slug }, props: { p } }));

// Split a title into at most two lines of about 18 characters, the last one highlighted.
const split = (t: string): [string[], string] => {
  const words = t.split(' ');
  if (t.length <= 18) return [[], t];
  let i = words.length - 1;
  while (i > 0 && words.slice(i).join(' ').length < 12) i--;
  return [[words.slice(0, i).join(' ')], words.slice(i).join(' ')];
};

export const GET: APIRoute = ({ props }) => {
  const p = props.p as (typeof PROJECTS)[number];
  const [lines, mark] = split(p.title);
  return ogPng({ kicker: CATEGORIES[p.cat], lines, mark, foot: p.status });
};
