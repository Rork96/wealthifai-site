import { $, el, runSteps } from './ui.js';

const SAMPLES = {
  hot: 'Hi! I run a small plumbing company in Winnipeg (6 people). We get leads from our website form and Facebook and reply way too late. Can you automate it so new leads go to a sheet and my phone? Budget is around $1,500 and we would like to start next week.\nMark Chen, mark@chenplumbing.example, 204-555-0142',
  warm: 'Hey, we are a 3-person cleaning company. Thinking about automating invoices and booking reminders in the next couple of months. What would that cost?\nAnna, anna@sparkclean.example',
  spam: 'Dear website owner, we can rank your website #1 on Google in 7 days!!! Cheap guest posts and backlinks, visit http://best-seo-deal.example and http://link-farm.example now. Limited offer!',
};

const SPAM = [/https?:\/\//i, /\bseo\b/i, /backlinks?/i, /guest posts?/i, /rank your (web)?site/i, /crypto|bitcoin/i, /limited offer/i, /dear (website|site) owner/i];
const NEED = [/automat/i, /\bleads?\b/i, /invoice/i, /\bbot\b/i, /booking|appointment/i, /sheet|crm|notion/i, /telegram|whatsapp/i];

export function analyse(text) {
  const email = (text.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [])[0] || null;
  const phone = (text.match(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/) || [])[0] || null;
  const bm = text.match(/(?:\$|usd\s?|cad\s?)([\d,]+(?:\.\d+)?)\s?(k)?/i);
  const budget = bm ? Number(bm[1].replace(/,/g, '')) * (bm[2] ? 1000 : 1) : null;
  const t = text.toLowerCase();
  let timeline = 'unclear';
  if (/asap|urgent|today|tomorrow|this week|next week/.test(t)) timeline = 'within 2 weeks';
  else if (/this month|next month|couple of months|in \d+ weeks?/.test(t)) timeline = 'within 2 months';
  const links = (text.match(/https?:\/\//gi) || []).length;
  const spamHits = SPAM.filter((r) => r.test(text)).length + Math.max(0, links - 1);
  const fields = { email, phone, budget, timeline };
  if (spamHits >= 2) {
    return { fields, score: 0, tier: 'spam', reasons: [spamHits + ' spam signals: links, SEO pitch, mass-mail wording'], route: 'Archived. Nobody is notified.' };
  }
  const needs = NEED.filter((r) => r.test(text)).length;
  const reasons = [];
  let score = 0;
  if (budget) { score += budget >= 1000 ? 30 : 15; reasons.push('budget stated: $' + budget.toLocaleString('en-US')); }
  if (timeline === 'within 2 weeks') { score += 25; reasons.push('wants to start within 2 weeks'); }
  else if (timeline === 'within 2 months') { score += 15; reasons.push('timeline within 2 months'); }
  else reasons.push('no clear timeline');
  if (email) { score += 10; reasons.push('email provided'); }
  if (phone) { score += 10; reasons.push('phone provided'); }
  if (needs) { score += Math.min(25, needs * 8); reasons.push(needs + ' matching service keywords'); }
  score = Math.min(100, score);
  const tier = score >= 70 ? 'hot' : score >= 35 ? 'warm' : 'cold';
  const route = tier === 'hot'
    ? 'Telegram alert to the owner now, reply draft ready, row added to Sheets'
    : tier === 'warm' ? 'Row added to Sheets, follow-up email in 2 days' : 'Row added to Sheets, no alert';
  return { fields, score, tier, reasons, route };
}

for (const root of document.querySelectorAll('[data-demo="lead"]')) {
  const input = $(root, 'textarea');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  input.value = SAMPLES.hot;
  let busy = false;
  const run = async () => {
    const text = input.value.trim();
    if (!text || busy) return;
    busy = true;
    out.replaceChildren();
    await runSteps(steps, [['parse', 'contact, budget, timeline'], ['score', 'fit and urgency rules'], ['spam', 'links and pitch patterns'], ['route', 'pick the next action']]);
    const r = analyse(text);
    const badge = el('div', 'tier tier-' + r.tier, r.tier === 'spam' ? 'SPAM' : r.tier.toUpperCase() + ' · ' + r.score + '/100');
    const route = el('p', 'route');
    route.append(el('b', null, 'Next action: '), document.createTextNode(r.route));
    const ul = el('ul', 'reasons');
    r.reasons.forEach((x) => ul.append(el('li', null, x)));
    out.append(badge, route, ul, el('pre', 'json', JSON.stringify(r.fields, null, 2)));
    busy = false;
  };
  root.querySelectorAll('[data-sample]').forEach((b) => b.addEventListener('click', () => { input.value = SAMPLES[b.dataset.sample]; run(); }));
  $(root, '[data-run]').addEventListener('click', run);
}
