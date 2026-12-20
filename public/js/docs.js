import { $, el, runSteps } from './ui.js';

// Sample knowledge base for a fictional clinic. Not a real business.
const KB = [
  ['Opening hours', 'We are open Monday to Friday from 8:00 to 18:00 and Saturday from 9:00 to 14:00. We are closed on Sundays and statutory holidays.'],
  ['Booking an appointment', 'You can book online through our booking page, by phone, or by sending a message to our Telegram bot. New patients should arrive 10 minutes early to fill in a short form.'],
  ['Cancellation policy', 'Please cancel or reschedule at least 24 hours before your appointment. Late cancellations and missed appointments are charged a $50 fee.'],
  ['Cleaning price', 'A regular cleaning and check-up costs $180 for adults and $120 for children under 14. X-rays, if needed, are $60.'],
  ['Teeth whitening', 'In-office whitening takes about 90 minutes and costs $450. A take-home whitening kit with custom trays costs $280.'],
  ['Insurance', 'We bill most insurance plans directly. Bring your insurance card to your first visit. Any amount your plan does not cover is paid at the end of the visit.'],
  ['Payment methods', 'We accept debit, Visa, Mastercard and e-transfer. Payment plans are available for treatments over $1,000.'],
  ['Emergencies', 'For a dental emergency during opening hours, call us and we will see you the same day when possible. Outside opening hours, go to the nearest hospital emergency department.'],
  ['Parking and access', 'Free parking is available behind the building. The clinic is on the ground floor and is wheelchair accessible.'],
  ['Children', 'We see children from age 3. The first visit for a child under 3 is a free short check-up.'],
];

const STOP = new Set('a an the is are am do does did i you we our your my me to of for in on at and or can how what when where which who much many it be with if there this that please there any have has get'.split(' '));
const tok = (s) => s.toLowerCase().replace(/[^a-z0-9$ ]+/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => w.replace(/(ing|es|s)$/, ''));

const docs = KB.map(([title, text]) => ({ title, text, terms: tok(title + ' ' + title + ' ' + text) }));
const N = docs.length;
const avgdl = docs.reduce((a, d) => a + d.terms.length, 0) / N;
const df = new Map();
docs.forEach((d) => new Set(d.terms).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));

export function search(q, k = 3) {
  const qt = tok(q);
  const k1 = 1.4, b = 0.75;
  return docs.map((d) => {
    let s = 0;
    for (const t of qt) {
      const f = d.terms.filter((x) => x === t).length;
      if (!f) continue;
      const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.terms.length / avgdl));
    }
    return { ...d, score: s };
  }).sort((a, c) => c.score - a.score).slice(0, k);
}

const THRESHOLD = 2.5;

for (const root of document.querySelectorAll('[data-demo="docs"]')) {
  const input = $(root, 'input');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  let busy = false;
  const run = async () => {
    const q = input.value.trim();
    if (!q || busy) return;
    busy = true;
    out.replaceChildren();
    await runSteps(steps, [['index', KB.length + ' passages'], ['retrieve', 'BM25 ranking'], ['check', 'confidence threshold'], ['answer', 'from sources only']]);
    const hits = search(q);
    const top = hits[0];
    if (!top || top.score < THRESHOLD) {
      out.append(el('div', 'tier tier-warm', 'HANDOFF'), el('p', 'answer', 'I could not find this in the clinic’s documents, so I passed your question to the front desk. They reply within working hours.'));
    } else {
      out.append(el('div', 'tier tier-hot', 'ANSWERED · from ' + top.title), el('p', 'answer', top.text));
    }
    const matched = hits.filter((h) => h.score > 0);
    if (!matched.length) {
      out.append(el('p', 'mini', 'No passage matched any word of the question.'));
      busy = false;
      return;
    }
    const src = el('ul', 'sources');
    matched.forEach((h) => {
      const li = el('li');
      li.append(el('span', null, h.title), el('span', 'score', h.score.toFixed(2)));
      src.append(li);
    });
    out.append(el('p', 'mini', 'Retrieved passages and scores'), src);
    busy = false;
  };
  root.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.q; run(); }));
  $(root, 'form').addEventListener('submit', (e) => { e.preventDefault(); run(); });
}
