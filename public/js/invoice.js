import { $, el, runSteps } from './ui.js';

// Sample invoices from fictional vendors.
const SAMPLES = {
  ok: 'Prairie Office Supply Ltd.\n120 Main St, Winnipeg MB\nINVOICE\nInvoice No: INV-2048\nInvoice Date: 2026-11-28\nDue Date: 2026-12-28\nBill To: Chen Plumbing\n\nPrinter paper, 10 boxes       $189.90\nToner cartridge x2            $214.00\nShipping                      $25.00\n\nSubtotal: $428.90\nGST 5%: $21.45\nTotal: $450.35 CAD',
  bad: 'Northern Fleet Repairs\nInvoice #: NF-0931\nDate: 2026-12-02\nDue: 2026-11-15\nBrake pads replacement     $640.00\nLabour 3h                  $285.00\nSubtotal $925.00\nTax $120.25\nTOTAL DUE $1,054.25',
};

const money = (s) => (s ? Number(s.replace(/[$,\s]/g, '')) : null);
const grab = (text, re) => { const m = text.match(re); return m ? m[1].trim() : null; };

export function extract(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const vendor = lines[0] || null;
  const number = grab(text, /invoice\s*(?:no\.?|number|#)\s*:?\s*([A-Z0-9-]+)/i);
  const date = grab(text, /(?:invoice\s*)?date\s*:?\s*(\d{4}-\d{2}-\d{2})/i);
  const due = grab(text, /due(?:\s*date)?\s*:?\s*(\d{4}-\d{2}-\d{2})/i);
  const subtotal = money(grab(text, /subtotal\s*:?\s*\$?\s*([\d,]+\.\d{2})/i));
  const tax = money(grab(text, /\b(?:gst|hst|pst|vat|tax)\b[^\n$]*?\$\s*([\d,]+\.\d{2})/i));
  const total = money(grab(text, /(?<![a-z])total(?:\s*due)?\s*:?\s*\$?\s*([\d,]+\.\d{2})/i));
  const currency = /\bCAD\b/.test(text) ? 'CAD' : /\bUSD\b/.test(text) ? 'USD' : 'unknown';
  return { vendor, number, date, due, subtotal, tax, total, currency };
}

export function validate(r) {
  const issues = [];
  ['vendor', 'number', 'date', 'total'].forEach((k) => { if (r[k] == null) issues.push('missing ' + k); });
  if (r.subtotal != null && r.tax != null && r.total != null && Math.abs(r.subtotal + r.tax - r.total) > 0.01) {
    issues.push('subtotal + tax = ' + (r.subtotal + r.tax).toFixed(2) + ', but total says ' + r.total.toFixed(2));
  }
  if (r.date && r.due && r.due < r.date) issues.push('due date is before the invoice date');
  if (r.currency === 'unknown') issues.push('currency not stated');
  return issues;
}

for (const root of document.querySelectorAll('[data-demo="invoice"]')) {
  const input = $(root, 'textarea');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  input.value = SAMPLES.ok;
  let busy = false;
  const run = async () => {
    const text = input.value.trim();
    if (!text || busy) return;
    busy = true;
    out.replaceChildren();
    await runSteps(steps, [['read', 'invoice text'], ['extract', '8 fields to schema'], ['validate', 'math and dates'], ['write', 'row or review list']]);
    const r = extract(text);
    const issues = validate(r);
    out.append(el('div', 'tier ' + (issues.length ? 'tier-warm' : 'tier-hot'), issues.length ? 'FLAGGED FOR REVIEW' : 'READY TO APPEND'));
    const table = el('table', 'row');
    const head = el('tr'), body = el('tr');
    Object.entries(r).forEach(([k, v]) => { head.append(el('th', null, k)); body.append(el('td', null, v == null ? '—' : typeof v === 'number' ? v.toFixed(2) : v)); });
    table.append(head, body);
    const wrap = el('div', 'table-wrap');
    wrap.append(table);
    out.append(wrap);
    if (issues.length) {
      const ul = el('ul', 'reasons');
      issues.forEach((x) => ul.append(el('li', null, x)));
      out.append(ul);
    }
    busy = false;
  };
  root.querySelectorAll('[data-sample]').forEach((b) => b.addEventListener('click', () => { input.value = SAMPLES[b.dataset.sample]; run(); }));
  $(root, '[data-run]').addEventListener('click', run);
}
