// Vercel Function: receives the voice agent's book_call tool call and sends it to Paul on Telegram.
// Env vars (set in Vercel > Project > Settings > Environment Variables, never in code):
//   TOOL_SECRET         same random string as the X-Tool-Secret header in the ElevenLabs tool
//   TELEGRAM_BOT_TOKEN  token of a bot Paul owns
//   TELEGRAM_CHAT_ID    Paul's chat id with that bot
import { timingSafeEqual } from 'node:crypto';

const FIELDS = ['name', 'contact', 'business', 'process', 'tools', 'preferred_time', 'language'];
const MAX = 500;

function sameSecret(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);
}

export function buildMessage(body) {
  const clean = {};
  for (const f of FIELDS) {
    const v = body?.[f];
    if (typeof v === 'string' && v.trim()) clean[f] = v.trim().slice(0, MAX);
  }
  const lines = [
    'New intro call request (voice assistant)',
    `Name: ${clean.name || '-'}`,
    `Contact: ${clean.contact || '-'}`,
    `Business: ${clean.business || '-'}`,
    `Wants automated: ${clean.process || '-'}`,
    `Tools: ${clean.tools || '-'}`,
    `Preferred time: ${clean.preferred_time || '-'}`,
    `Language: ${clean.language || '-'}`,
  ];
  return { clean, text: lines.join('\n') };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'POST only' });
  if (!sameSecret(req.headers['x-tool-secret'], process.env.TOOL_SECRET)) return res.status(401).json({ ok: false, error: 'unauthorized' });

  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body || '{}'); } catch { return res.status(400).json({ ok: false, error: 'bad JSON' }); } }
  const { clean, text } = buildMessage(body);
  if (!clean.name || !clean.contact || !clean.process) {
    return res.status(400).json({ ok: false, error: 'name, contact and process are required' });
  }

  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: 'could not notify Paul, ask the visitor to write on Telegram @R_O_R_K' });
  return res.status(200).json({ ok: true, message: 'Request sent to Paul. He will reply personally to confirm a time.' });
}
