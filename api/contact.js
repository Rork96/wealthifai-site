// Vercel Function: the contact form on the site sends a short request to Paul on Telegram.
// Uses the same TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID env vars as api/book-call.js.
// Spam guards: same-site Origin, hidden honeypot field, minimum fill time, length limits,
// and a small per-IP rate limit (best effort: it lives in one warm function instance).
const ORIGINS = new Set(['https://wealthifai.xyz', 'https://www.wealthifai.xyz', 'https://wealthifai.vercel.app']);
const LIMITS = { name: 100, contact: 200, message: 2000 };
const hits = new Map();

function clean(v, max) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : '';
}

function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  if (!ORIGINS.has(req.headers.origin)) return res.status(403).json({ ok: false, error: 'forbidden' });

  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ ok: false, error: 'bad request' }); } }

  // Bots fill the hidden field or submit instantly: answer ok and drop it.
  if (clean(body.company, 100) || Number(body.elapsed) < 3000) return res.status(200).json({ ok: true });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ ok: false, error: 'Too many messages. Please write on Telegram instead.' });

  const name = clean(body.name, LIMITS.name);
  const contact = clean(body.contact, LIMITS.contact);
  const message = clean(body.message, LIMITS.message);
  if (!name || !contact || message.length < 10) {
    return res.status(400).json({ ok: false, error: 'Please add your name, a way to reach you and a few words about the task.' });
  }

  const page = body.lang === 'uk' ? ' (UA page)' : '';
  const text = [`New message from the website form${page}`, `Name: ${name}`, `Contact: ${contact}`, '', message].join('\n');
  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'Could not send right now. Please write on Telegram.' });
  return res.status(200).json({ ok: true });
}
