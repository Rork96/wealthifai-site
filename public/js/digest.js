import { $, el, runSteps } from './ui.js';

// Weekly digest: turns a week of raw events (CSV) into the numbers an owner reads on Monday.
const SAMPLE = `date,type,source,reply_min,amount,status
2026-12-14,lead,website,6,,
2026-12-14,lead,facebook,95,,
2026-12-15,call,phone,,,missed
2026-12-15,lead,website,12,,
2026-12-15,quote,,,1850,sent
2026-12-16,lead,google,4,,
2026-12-16,quote,,,640,won
2026-12-17,review,google,,5,
2026-12-17,lead,website,180,,
2026-12-18,quote,,,2400,sent
2026-12-18,call,phone,,,answered
2026-12-19,review,google,,3,
2026-12-19,quote,,,920,won
2026-12-20,lead,facebook,22,,`;

const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

export function parse(csv) {
  const [head, ...lines] = csv.trim().split(/\r?\n/);
  const keys = head.split(',').map((k) => k.trim());
  return lines.filter(Boolean).map((l) => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v.trim()])));
}

export function digest(rows) {
  const leads = rows.filter((r) => r.type === 'lead');
  const bySource = {};
  leads.forEach((r) => { bySource[r.source || 'other'] = (bySource[r.source || 'other'] || 0) + 1; });
  const replies = leads.map((r) => Number(r.reply_min)).filter((n) => !Number.isNaN(n) && n > 0);
  const slow = replies.filter((n) => n > 60).length;
  const calls = rows.filter((r) => r.type === 'call');
  const missed = calls.filter((r) => r.status === 'missed').length;
  const quotes = rows.filter((r) => r.type === 'quote');
  const won = quotes.filter((r) => r.status === 'won');
  const open = quotes.filter((r) => r.status === 'sent');
  const reviews = rows.filter((r) => r.type === 'review').map((r) => Number(r.amount)).filter(Boolean);
  const avg = reviews.length ? reviews.reduce((a, b) => a + b, 0) / reviews.length : null;
  const flags = [];
  if (slow) flags.push(`${slow} lead${slow > 1 ? 's' : ''} waited more than an hour for a reply`);
  if (missed) flags.push(`${missed} missed call${missed > 1 ? 's' : ''}: check the text-back went out`);
  if (open.length) flags.push(`${open.length} open quote${open.length > 1 ? 's' : ''} worth ${money(open.reduce((a, r) => a + Number(r.amount || 0), 0))}: follow up`);
  if (reviews.some((s) => s <= 3)) flags.push('A review of 3 stars or less needs a reply');
  return {
    leads: leads.length, bySource, medianReply: median(replies),
    calls: calls.length, missed,
    quotesSent: quotes.length, quotesWon: won.length, wonValue: won.reduce((a, r) => a + Number(r.amount || 0), 0),
    reviews: reviews.length, avgRating: avg && Math.round(avg * 10) / 10, flags,
  };
}

for (const root of document.querySelectorAll('[data-demo="digest"]')) {
  const input = $(root, 'textarea');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  input.value = SAMPLE;
  let busy = false;
  const run = async () => {
    if (busy) return;
    busy = true;
    out.replaceChildren();
    let d;
    try { d = digest(parse(input.value)); } catch { out.append(el('p', 'route', 'Could not read that CSV. Keep the header row.')); busy = false; return; }
    await runSteps(steps, [['collect', 'leads, calls, quotes, reviews'], ['count', 'per source and per status'], ['check', 'slow replies, missed calls, open quotes'], ['send', 'Monday 8:00 to email or Telegram']]);
    const wrap = el('div', 'table-wrap');
    const t = el('table', 'row');
    [
      ['New leads', `${d.leads} (${Object.entries(d.bySource).map(([k, v]) => k + ' ' + v).join(', ')})`],
      ['Median first reply', d.medianReply == null ? 'n/a' : d.medianReply + ' min'],
      ['Calls', `${d.calls}, missed ${d.missed}`],
      ['Quotes', `${d.quotesSent} total, ${d.quotesWon} won (${money(d.wonValue)})`],
      ['Reviews', d.reviews ? `${d.reviews}, average ${d.avgRating}★` : 'none'],
    ].forEach(([k, v]) => { const tr = el('tr'); tr.append(el('th', null, k), el('td', null, v)); t.append(tr); });
    wrap.append(t);
    out.append(el('p', 'mini', 'Monday digest'), wrap, el('p', 'mini', 'Needs attention'));
    const ul = el('ul', 'reasons');
    (d.flags.length ? d.flags : ['Nothing urgent this week']).forEach((f) => ul.append(el('li', null, f)));
    out.append(ul);
    busy = false;
  };
  $(root, '[data-run]').addEventListener('click', run);
  $(root, '[data-reset]').addEventListener('click', () => { input.value = SAMPLE; run(); });
}
