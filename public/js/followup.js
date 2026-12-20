import { $, el, runSteps } from './ui.js';

// Follow-up sequencer: missed-call text-back, quote follow-ups and review requests.
// Builds the message schedule, moves anything that lands in quiet hours to 8:00,
// and stops the moment the customer replies.
const SCENARIOS = {
  missed: {
    label: 'Missed call', start: [2, 18, 40], // Tue 6:40 PM
    steps: [
      [1, 'SMS', 'Sorry we missed your call! This is Chen Plumbing. What can we help with? Reply here or book at the link.'],
      [120, 'SMS', 'Just checking in: we can usually come out within 24 hours. Want us to call you back?'],
      [24 * 60, 'Task', 'Call back the customer (no reply to two texts).'],
    ],
  },
  quote: {
    label: 'Quote sent', start: [1, 15, 0], // Mon 3:00 PM
    steps: [
      [2 * 24 * 60, 'Email', 'Hi Anna, any questions about the quote for the bathroom fix? Happy to walk you through it.'],
      [5 * 24 * 60, 'SMS', 'Hi Anna, the quote from Chen Plumbing is still open. Want to pick a date?'],
      [10 * 24 * 60, 'Email', 'Last note from us on this quote. If plans changed, no problem. Just reply “later” and we will check in next month.'],
    ],
  },
  review: {
    label: 'Job finished', start: [4, 20, 30], // Thu 8:30 PM
    steps: [
      [30, 'SMS', 'Thanks for choosing Chen Plumbing today! If we did a good job, a quick Google review would mean a lot: [link]'],
      [3 * 24 * 60, 'SMS', 'One last reminder about the review, only if you have a minute. Thank you!'],
    ],
  },
};
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const QUIET_FROM = 21, QUIET_TO = 8;

const fmt = (m) => {
  const d = Math.floor(m / 1440) % 7, h = Math.floor((m % 1440) / 60), mi = m % 60;
  const ap = h >= 12 ? 'PM' : 'AM', hh = h % 12 || 12;
  return `${DAYS[d]} ${hh}:${String(mi).padStart(2, '0')} ${ap}`;
};
const quiet = (m) => { const h = Math.floor((m % 1440) / 60); return h >= QUIET_FROM || h < QUIET_TO; };
const after = (m) => (m < 60 ? `${m} min later` : m < 1440 ? `${m / 60} h later` : `${Math.round(m / 1440)} days later`);
const nextMorning = (m) => { let x = m - (m % 1440) + QUIET_TO * 60; if (x <= m) x += 1440; return x; };

export function plan(key, replyAfter) {
  const s = SCENARIOS[key];
  const t0 = s.start[0] * 1440 + s.start[1] * 60 + s.start[2];
  const rows = [];
  let stopped = false;
  s.steps.forEach(([offset, ch, text], i) => {
    let at = t0 + offset;
    const rel = after(offset);
    let note = '';
    if (ch !== 'Task' && quiet(at)) { at = nextMorning(at); note = 'moved out of quiet hours'; }
    if (stopped) { rows.push({ when: `${fmt(at)} (${rel})`, ch, text, status: 'cancelled: customer replied' }); return; }
    rows.push({ when: `${fmt(at)} (${rel})`, ch, text, status: note ? 'scheduled, ' + note : 'scheduled' });
    if (replyAfter === i + 1) stopped = true;
  });
  return { trigger: `${s.label} · ${fmt(t0)}`, rows };
}

for (const root of document.querySelectorAll('[data-demo="followup"]')) {
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  const reply = $(root, 'select');
  let key = 'missed';
  let busy = false, again = false;
  const run = async () => {
    if (busy) { again = true; return; }
    busy = true;
    out.replaceChildren();
    await runSteps(steps, [['trigger', 'event from phone, CRM or job app'], ['schedule', 'sequence for this event'], ['quiet', 'no texts 9 PM to 8 AM'], ['listen', 'stop on any reply']]);
    const p = plan(key, Number(reply.value));
    out.append(el('p', 'route', 'Trigger: ' + p.trigger));
    const wrap = el('div', 'table-wrap');
    const table = el('table', 'row');
    const head = el('tr');
    ['When', 'Channel', 'Message', 'Status'].forEach((h) => head.append(el('th', null, h)));
    table.append(head);
    for (const r of p.rows) {
      const tr = el('tr');
      [r.when, r.ch, r.text, r.status].forEach((v, i) => { const td = el('td', null, v); if (i === 2) td.style.whiteSpace = 'normal'; if (i === 2) td.style.minWidth = '260px'; tr.append(td); });
      table.append(tr);
    }
    wrap.append(table);
    out.append(wrap);
    busy = false;
    if (again) { again = false; run(); }
  };
  root.querySelectorAll('[data-scn]').forEach((b) => b.addEventListener('click', () => {
    key = b.dataset.scn;
    root.querySelectorAll('[data-scn]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    run();
  }));
  reply.addEventListener('change', run);
  $(root, '[data-run]').addEventListener('click', run);
}
