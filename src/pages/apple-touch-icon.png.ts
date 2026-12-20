import type { APIRoute } from 'astro';
import { ImageResponse } from '@vercel/og';

// 180x180 home-screen icon for iPhone, same mark as favicon.svg.
const box = (style: Record<string, unknown>, children?: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export const GET: APIRoute = async () => {
  const tree = box({ width: '180px', height: '180px', backgroundColor: '#303BFF', alignItems: 'center', justifyContent: 'center' },
    box({ width: '80px', height: '80px', border: '22px solid #E0FD90', alignItems: 'center', justifyContent: 'center' },
      box({ width: '34px', height: '34px', backgroundColor: '#E0FD90' })));
  const img = new ImageResponse(tree as any, { width: 180, height: 180 });
  return new Response(await img.arrayBuffer(), { headers: { 'Content-Type': 'image/png' } });
};
