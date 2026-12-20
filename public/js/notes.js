import { $, el, runSteps } from './ui.js';

// Call notes to follow-up: pulls decisions, action items with owners and dates, and open questions
// out of a call transcript, then drafts the recap email. Rules stand in for the LLM step.
const SAMPLE = `Paul: Thanks for joining, Maria. So the main issue is leads from the website sit in the inbox?
Maria: Yes, sometimes for a day. We have two people at the front desk and they are busy with patients.
Paul: Got it. We agreed to start with the website form and Facebook messages, Google reviews later.
Maria: That works. I will send you a list of our services and prices by Friday.
Paul: Great. I will build the first version on sample data and show it to you next Tuesday.
Maria: Can it send the hot ones to my phone?
Paul: Yes, through Telegram. Do you already use Telegram on your work phone?
Maria: Not sure, I need to check with Dmitri.
Paul: No problem. Dmitri will confirm which phone and app we should use.
Maria: And what about the budget? We decided to keep the first phase under $2,000.`;

const DAY = /\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week|end of (the )?week|by \w+day|next \w+day)\b/i;
const ACTION = /\b(i will|i'll|we will|we'll|will send|will build|will confirm|will check|need to|going to)\b/i;
const DECISION = /\b(we agreed|agreed to|we decided|decided to|let's go with|we will start)\b/i;

export function extract(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const people = new Set();
  const actions = [], decisions = [], questions = [];
  for (const line of lines) {
    const m = line.match(/^([A-Z][\w-]+):\s*(.*)$/);
    const speaker = m ? m[1] : 'Someone';
    const body = m ? m[2] : line;
    if (m) people.add(speaker);
    for (const sRaw of body.split(/(?<=[.!?])\s+/)) {
      const s = sRaw.trim();
      if (!s) continue;
      if (DECISION.test(s)) decisions.push(s.replace(/^(so|and|ok|okay),?\s*/i, ''));
      else if (ACTION.test(s)) {
        let owner = speaker;
        const named = s.match(/^([A-Z][a-z]+) will\b/);
        if (named) owner = named[1];
        const due = (s.match(DAY) || [])[0] || 'no date';
        actions.push({ owner, task: s.replace(/^(not sure|ok|okay|sure|yes),?\s*/i, ''), due });
      } else if (s.endsWith('?') && !/^(got it|great|thanks)/i.test(s)) questions.push(`${speaker}: ${s}`);
    }
  }
  return { people: [...people], decisions, actions, questions };
}

export function recap(x, client = 'Maria') {
  const lines = [`Hi ${client},`, '', 'Thanks for the call today. Here is what we agreed:', ''];
  x.decisions.forEach((d) => lines.push('• ' + d));
  lines.push('', 'Next steps:');
  x.actions.forEach((a) => {
    let t = a.task.replace(/^(I will|I'll|I need to)\s*/i, (m) => (/need/i.test(m) ? 'needs to ' : '')).replace(/^[A-Z][a-z]+ will\s*/, '').replace(/\bsend you\b/, 'send Paul');
    if (a.due !== 'no date' && !t.toLowerCase().includes(a.due.toLowerCase())) t = t.replace(/\.$/, '') + ` (${a.due}).`;
    lines.push(`• ${a.owner}: ${t}`);
  });
  lines.push('', 'Let me know if I missed anything.', 'Paul');
  return lines.join('\n');
}

for (const root of document.querySelectorAll('[data-demo="notes"]')) {
  const input = $(root, 'textarea');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  input.value = SAMPLE;
  let busy = false;
  const run = async () => {
    if (busy || !input.value.trim()) return;
    busy = true;
    out.replaceChildren();
    await runSteps(steps, [['transcript', 'from the call recorder'], ['decisions', 'what was agreed'], ['actions', 'who does what, by when'], ['recap', 'email draft and CRM note']]);
    const x = extract(input.value);
    const wrap = el('div', 'table-wrap');
    const t = el('table', 'row');
    const head = el('tr'); ['Owner', 'Action', 'Due'].forEach((h) => head.append(el('th', null, h))); t.append(head);
    x.actions.forEach((a) => { const tr = el('tr'); [a.owner, a.task, a.due].forEach((v, i) => { const td = el('td', null, v); if (i === 1) { td.style.whiteSpace = 'normal'; td.style.minWidth = '240px'; } tr.append(td); }); t.append(tr); });
    wrap.append(t);
    out.append(el('p', 'mini', 'Action items'), wrap);
    if (x.questions.length) { const ul = el('ul', 'reasons'); x.questions.forEach((q) => ul.append(el('li', null, q))); out.append(el('p', 'mini', 'Questions raised'), ul); }
    out.append(el('p', 'mini', 'Recap email draft'), el('pre', 'json', recap(x)));
    const r = el('p', 'route'); r.append(el('b', null, 'Next action: '), document.createTextNode('Recap goes to Paul to check and send. Action items are added to the CRM with their due dates.'));
    out.append(r);
    busy = false;
  };
  $(root, '[data-run]').addEventListener('click', run);
  $(root, '[data-reset]').addEventListener('click', () => { input.value = SAMPLE; run(); });
}
