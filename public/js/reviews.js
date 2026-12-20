import { $, el, runSteps } from './ui.js';

// Review reply assistant: reads a customer review, finds rating, sentiment and topics,
// drafts a reply in the owner's voice, and decides who has to approve it. Nothing is posted.
const SAMPLES = {
  good: { stars: 5, text: 'Booked a cleaning on Saturday and they took me right on time. Dr. Lee and the hygienist were super friendly and explained everything. Fair price too. Will be back!' },
  mixed: { stars: 3, text: 'The work itself was good, but I waited 40 minutes past my appointment and nobody told me why. Front desk could communicate better.' },
  bad: { stars: 1, text: 'Rude staff at the desk, they charged me twice for the same visit and nobody called me back about the refund. Never again.' },
};

const TOPICS = [
  ['wait time', /wait(ed|ing)?|late|on time|delay|minutes past/i],
  ['staff', /staff|friendly|rude|desk|reception|hygienist|dr\.|doctor|team|technician/i],
  ['price', /price|cost|charge|expensive|cheap|fair|bill|refund/i],
  ['quality', /work|result|job|quality|clean(ing)?|fixed|explained/i],
  ['booking', /book(ed|ing)?|appointment|schedule|call(ed)? (me )?back/i],
];
const URGENT = /refund|charged (me )?twice|never again|rude|lawyer|report|sick|injur|unsafe/i;
const NEG = /rude|wait(ed)?|late|twice|never|bad|worst|nobody|no one|could .* better|disappoint/gi;
const POS = /great|friendly|good|fair|super|explained|love|best|thank|recommend|back!/gi;

export function analyse(stars, text) {
  const neg = (text.match(NEG) || []).length;
  const pos = (text.match(POS) || []).length;
  let tone;
  if (stars <= 2) tone = 'negative';
  else if (stars === 3) tone = neg > pos + 2 ? 'negative' : 'mixed';
  else tone = neg > pos ? 'mixed' : 'positive';
  const topics = TOPICS.filter(([, r]) => r.test(text)).map(([t]) => t);
  const urgent = URGENT.test(text);
  return { stars, tone, topics, urgent };
}

const LINES = {
  'wait time': { positive: 'We are glad we could see you on time.', mixed: 'You should not have had to wait without an update, and we are changing how the desk keeps people informed.', negative: 'You should not have had to wait without an update, and we are changing how the desk keeps people informed.' },
  staff: { positive: 'We will pass your kind words on to the team.', mixed: 'We will talk with the front desk about keeping patients in the loop.', negative: 'This is not how we want anyone to be treated at our front desk.' },
  price: { positive: 'Happy to hear the price felt fair.', mixed: 'If anything on the bill was unclear, we are happy to go through it with you.', negative: 'Billing mistakes are on us, and we want to sort it out with you directly.' },
  quality: { positive: 'Thank you for trusting us with your visit.', mixed: 'We are glad the work itself was done well.', negative: 'We are glad the work itself was done well.' },
  booking: { positive: 'See you at your next appointment.', mixed: null, negative: 'You should have heard back from us, and we are sorry you did not.' },
};

export function draft(a, business = 'Northside Dental') {
  const lines = [];
  if (a.tone === 'positive') lines.push('Thank you for the ' + a.stars + '-star review!');
  else if (a.tone === 'mixed') lines.push('Thank you for the honest review.');
  else lines.push('Thank you for telling us about your visit, and we are sorry it fell short.');
  const picked = a.topics.map((t) => LINES[t][a.tone]).filter(Boolean).slice(0, 3);
  lines.push(...picked);
  if (a.tone !== 'positive') lines.push('Please call us at the front desk or reply here, and the clinic manager will contact you personally.');
  lines.push('— The ' + business + ' team');
  return lines.join(' ');
}

export function route(a) {
  if (a.urgent) return 'Owner alert in Telegram now. Draft held for the owner to edit and approve.';
  if (a.tone !== 'positive') return 'Draft sent to the owner for approval before posting.';
  return 'Draft ready. The owner posts it with one tap.';
}

for (const root of document.querySelectorAll('[data-demo="reviews"]')) {
  const input = $(root, 'textarea');
  const starsSel = $(root, 'select');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  input.value = SAMPLES.mixed.text; starsSel.value = '3';
  let busy = false;
  const run = async () => {
    const text = input.value.trim();
    if (!text || busy) return;
    busy = true;
    out.replaceChildren();
    await runSteps(steps, [['read', 'rating and review text'], ['tone', 'positive, mixed or negative'], ['topics', 'wait, staff, price, quality'], ['draft', 'reply in the owner’s voice'], ['approve', 'who has to say yes']]);
    const a = analyse(Number(starsSel.value), text);
    const tier = a.tone === 'positive' ? 'hot' : a.tone === 'mixed' ? 'warm' : 'spam';
    out.append(el('div', 'tier tier-' + tier, a.tone.toUpperCase() + ' · ' + a.stars + '★' + (a.urgent ? ' · URGENT' : '')));
    const r = el('p', 'route'); r.append(el('b', null, 'Next action: '), document.createTextNode(route(a)));
    out.append(r, el('p', 'mini', 'Drafted reply'), el('p', 'answer', draft(a)));
    out.append(el('pre', 'json', JSON.stringify({ stars: a.stars, tone: a.tone, topics: a.topics, urgent: a.urgent, posted: false }, null, 2)));
    busy = false;
  };
  root.querySelectorAll('[data-sample]').forEach((b) => b.addEventListener('click', () => { const s = SAMPLES[b.dataset.sample]; input.value = s.text; starsSel.value = String(s.stars); run(); }));
  $(root, '[data-run]').addEventListener('click', run);
}
