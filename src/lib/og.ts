import { ImageResponse } from '@vercel/og';

// Build-time Open Graph images (1200x630), rendered with the font bundled in @vercel/og (Latin only).
const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export async function ogPng(opts: { kicker?: string; lines: string[]; mark?: string; foot: string }) {
  const size = opts.lines.join(' ').length > 34 ? 64 : 76;
  const tree = h('div', {
    width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start',
    padding: '80px', backgroundColor: '#1b1c3f',
    backgroundImage: 'radial-gradient(circle at 85% 0%, rgba(48,59,255,0.55), transparent 55%)',
  }, [
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '1040px' }, [
      h('div', { display: 'flex', alignItems: 'center', fontSize: 40, fontWeight: 700, color: '#ffffff' }, [
        h('span', { width: '36px', height: '36px', backgroundColor: '#303bff', border: '7px solid #e0fd90', marginRight: '16px' }, ''),
        h('span', { textTransform: 'uppercase', letterSpacing: '-2px' }, 'Paul Rork'),
      ]),
      ...(opts.kicker ? [h('div', { display: 'flex', fontSize: 24, color: '#1d1d1d', backgroundColor: '#e0fd90', padding: '6px 14px', textTransform: 'uppercase' }, opts.kicker)] : []),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', marginTop: '120px', width: '1040px' }, [
      ...opts.lines.map((l) => h('div', { display: 'flex', fontSize: size, fontWeight: 800, color: '#ffffff', lineHeight: 1.1, textTransform: 'uppercase' }, l)),
      ...(opts.mark ? [h('div', { display: 'flex', fontSize: size, fontWeight: 800, lineHeight: 1.1 }, [h('span', { backgroundColor: '#e0fd90', color: '#1d1d1d', padding: '0 12px', textTransform: 'uppercase' }, opts.mark)])] : []),
    ]),
    h('div', { display: 'flex', position: 'absolute', left: '80px', bottom: '70px', fontSize: 28, color: '#cfd9fc' }, opts.foot),
  ]);
  const img = new ImageResponse(tree as any, { width: 1200, height: 630 });
  return new Response(await img.arrayBuffer(), { headers: { 'Content-Type': 'image/png' } });
}
