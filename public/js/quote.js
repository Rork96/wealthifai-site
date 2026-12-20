import { $, el, runSteps } from './ui.js';

// Instant quote builder for a fictional plumbing company: the job, options and a price list
// become an itemized estimate and a ready-to-send message. Prices are samples, not real rates.
const SERVICES = {
  drain: { name: 'Drain clearing', base: 180, parts: [] },
  faucet: { name: 'Faucet replacement', base: 140, parts: [['Faucet (mid-range)', 160]] },
  toilet: { name: 'Toilet repair', base: 160, parts: [['Fill valve and flapper kit', 45]] },
  heater: { name: 'Water heater install (40 gal)', base: 650, parts: [['Water heater, 40 gal', 900], ['Fittings and venting', 85]] },
};
const TAX = { gst: [0.05, 'GST 5%'], mb: [0.12, 'GST 5% + MB RST 7%'], none: [0, 'No tax'] };
const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function quote({ job, afterHours, outside, tax }) {
  const s = SERVICES[job];
  const lines = [[s.name + ' (labour)', s.base], ...s.parts];
  if (afterHours) lines.push(['After-hours call-out (+50% labour)', s.base * 0.5]);
  if (outside) lines.push(['Travel outside city limits', 60]);
  const subtotal = lines.reduce((a, [, v]) => a + v, 0);
  const [rate, label] = TAX[tax];
  const taxAmt = Math.round(subtotal * rate * 100) / 100;
  return { lines, subtotal, taxLabel: label, tax: taxAmt, total: Math.round((subtotal + taxAmt) * 100) / 100 };
}

for (const root of document.querySelectorAll('[data-demo="quote"]')) {
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  const form = $(root, 'form');
  let busy = false, again = false;
  const run = async () => {
    if (busy) { again = true; return; }
    busy = true;
    out.replaceChildren();
    const f = new FormData(form);
    const q = quote({ job: f.get('job'), afterHours: f.get('after') === 'on', outside: f.get('outside') === 'on', tax: f.get('tax') });
    await runSteps(steps, [['job', 'service and options'], ['price', 'your price list'], ['tax', 'the tax you pick'], ['draft', 'message to the customer']]);
    const wrap = el('div', 'table-wrap');
    const t = el('table', 'row');
    const add = (k, v, strong) => { const tr = el('tr'); const a = el(strong ? 'th' : 'td', null, k); const b = el('td', null, money(v)); b.style.textAlign = 'right'; tr.append(a, b); t.append(tr); };
    q.lines.forEach(([k, v]) => add(k, v));
    add('Subtotal', q.subtotal, true);
    add(q.taxLabel, q.tax, true);
    add('Total', q.total, true);
    wrap.append(t);
    const valid = new Date(Date.now() + 14 * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    out.append(el('p', 'mini', 'Estimate'), wrap, el('p', 'mini', 'Message to the customer'),
      el('p', 'answer', `Hi Anna, thanks for reaching out to Chen Plumbing. Your estimate for ${SERVICES[f.get('job')].name.toLowerCase()} is ${money(q.total)} including tax, valid until ${valid}. Reply YES to book, or ask me anything about it.`));
    const r = el('p', 'route'); r.append(el('b', null, 'Next action: '), document.createTextNode('Owner checks and sends with one tap. If there is no reply, the quote follow-up sequence starts.'));
    out.append(r);
    busy = false;
    if (again) { again = false; run(); }
  };
  form.addEventListener('change', run);
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
}
