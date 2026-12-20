import type { APIRoute } from 'astro';
import { ImageResponse } from '@vercel/og';

// Build-time Open Graph image (1200x630), rendered with the font bundled in @vercel/og.
const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async () => {
  const tree = h('div', {
    width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start',
    padding: '80px', backgroundColor: '#1b1c3f',
    backgroundImage: 'radial-gradient(circle at 85% 0%, rgba(48,59,255,0.55), transparent 55%)',
  }, [
    h('div', { display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 700, color: '#ffffff' }, [
      h('span', { width: '36px', height: '36px', backgroundColor: '#303bff', border: '7px solid #e0fd90', marginRight: '16px' }, ''), h('span', { textTransform: 'uppercase', letterSpacing: '-2px' }, 'Paul Rork'),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', marginTop: '150px' }, [
      h('div', { display: 'flex', fontSize: 76, fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }, 'AUTOMATIONS THAT DO THE'),
      h('div', { display: 'flex', fontSize: 76, fontWeight: 800, color: '#ffffff', lineHeight: 1.1 }, [
        h('span', { backgroundColor: '#e0fd90', color: '#1d1d1d', padding: '0 12px' }, 'BORING WORK.'),
      ]),
    ]),
    h('div', { display: 'flex', fontSize: 30, color: '#cfd9fc', marginTop: '40px' }, 'AI automation for small service businesses, Winnipeg, Canada'),
  ]);
  const img = new ImageResponse(tree as any, { width: 1200, height: 630 });
  return new Response(await img.arrayBuffer(), { headers: { 'Content-Type': 'image/png' } });
};
