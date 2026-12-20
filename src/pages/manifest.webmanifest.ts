import type { APIRoute } from 'astro';

export const GET: APIRoute = () =>
  new Response(JSON.stringify({
    name: 'Paul Rork · AI automation',
    short_name: 'Paul Rork',
    start_url: '/',
    display: 'browser',
    background_color: '#1b1c3f',
    theme_color: '#1b1c3f',
    icons: [
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  }), { headers: { 'Content-Type': 'application/manifest+json' } });
