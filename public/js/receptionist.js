// Rule-based phone receptionist for a fictional clinic (Northside Dental, not a real business).
// It stands in for the LLM so the demo runs with zero API keys. The production agent
// (ElevenLabs Agents) uses the same tools: check_availability, book_appointment, transfer_to_human.
// No DOM here: the engine is plain logic so it can be tested in Node.

const HOURS = { 0: null, 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [9, 14] };
const SERVICES = {
  cleaning: { en: 'cleaning and check-up', uk: 'чистку й огляд', min: 60, price: '$180' },
  whitening: { en: 'teeth whitening', uk: 'відбілювання', min: 90, price: '$450' },
  checkup: { en: 'check-up', uk: 'огляд', min: 30, price: '$90' },
  emergency: { en: 'emergency visit', uk: 'термінове приймання', min: 30, price: 'from $120' },
};
const DAYS_EN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const DAYS_UK = ['неділ', 'понеділ', 'вівтор', 'серед', 'четвер', "п'ятниц", 'субот'];
const DAY_NAMES = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  uk: ['неділю', 'понеділок', 'вівторок', 'середу', 'четвер', "п'ятницю", 'суботу'],
};

const T = {
  greet: {
    en: 'Hi, you have reached Northside Dental, this is the virtual receptionist. I can book an appointment or answer questions about prices and hours. How can I help?',
    uk: 'Добрий день, Northside Dental, віртуальний адміністратор. Можу записати на прийом або відповісти про ціни й години роботи. Чим допомогти?',
  },
  askService: { en: 'Sure. What is the visit for: a cleaning, a check-up, whitening, or something urgent?', uk: 'Звісно. На що записати: чистка, огляд, відбілювання чи щось термінове?' },
  askWhen: { en: 'What day and time suit you?', uk: 'Який день і час вам зручні?' },
  askName: { en: 'Great. What name should I put the booking under?', uk: 'Чудово. На яке імʼя записати?' },
  askPhone: { en: 'And the best phone number to reach you?', uk: 'І номер телефону для звʼязку?' },
  badPhone: { en: 'Sorry, I did not catch a full number. Could you say it again, digit by digit?', uk: 'Вибачте, не розчула номер повністю. Повторіть, будь ласка, по цифрі.' },
  hours: { en: 'We are open Monday to Friday 8 to 6, and Saturday 9 to 2. Closed Sundays.', uk: 'Працюємо з понеділка по пʼятницю з 8 до 18, у суботу з 9 до 14. У неділю вихідний.' },
  cancel: { en: 'I can pass a cancellation or reschedule to the front desk. Please cancel at least 24 hours ahead, otherwise there is a 50 dollar fee. What name is the booking under?', uk: 'Передам скасування чи перенесення адміністратору. Скасовувати треба мінімум за 24 години, інакше штраф 50 доларів. На яке імʼя запис?' },
  cancelled: { en: 'Done, I have sent that to the front desk and they will confirm by text. Anything else?', uk: 'Готово, передала адміністратору, вони підтвердять повідомленням. Ще щось?' },
  human: { en: 'No problem, I am transferring you to the front desk now. In the demo the call ends here.', uk: 'Без проблем, зʼєдную з адміністратором. У демо дзвінок тут завершується.' },
  emergency: { en: 'I am sorry you are in pain. We keep same-day emergency slots.', uk: 'Співчуваю, що болить. У нас є термінові вікна того ж дня.' },
  booked: { en: 'You are booked. You will get a text confirmation shortly. Anything else I can help with?', uk: 'Записала. Підтвердження прийде повідомленням. Ще чимось допомогти?' },
  bye: { en: 'Thanks for calling Northside Dental. Have a good day!', uk: 'Дякую за дзвінок у Northside Dental. Гарного дня!' },
  fallback: { en: 'Sorry, I can help with bookings, prices, hours and cancellations. Which one do you need?', uk: 'Вибачте, я допомагаю із записом, цінами, годинами роботи та скасуванням. Що саме потрібно?' },
  noSlot: { en: 'I have nothing free then. ', uk: 'На цей час вільного немає. ' },
  closed: { en: 'We are closed that day. ', uk: 'Цього дня ми не працюємо. ' },
  notUnderstoodPick: { en: 'Which one works, the first or the second?', uk: 'Який варіант підходить, перший чи другий?' },
  changeWhen: { en: 'No problem, let us pick another time.', uk: 'Добре, оберімо інший час.' },
};

const has = (s, words) => words.some((w) => s.includes(w));
const words = (s) => s.split(/[^\p{L}']+/u).filter(Boolean);
const hasWord = (s, list) => { const w = words(s); return list.some((x) => w.includes(x)); };
const yes = (s) => /\b(yes|yeah|yep|sure|correct|ok|okay|sounds good|perfect|that works)\b/.test(s) || hasWord(s, ['так', 'да', 'добре', 'підходить', 'згоден', 'згодна', 'ок', 'звісно', 'правильно', 'давайте', 'чудово']);
const no = (s) => /\b(no|nope|not really|wrong)\b/.test(s) || hasWord(s, ['ні', 'нет', 'інший', 'інше']) || s.includes('не підходить');

export function detectLang(text) { return /[а-яіїєґ]/i.test(text) ? 'uk' : 'en'; }

function parseService(s) {
  if (has(s, ['whiten', 'відбіл'])) return 'whitening';
  if (has(s, ['clean', 'чистк', 'гігієн'])) return 'cleaning';
  if (has(s, ['pain', 'hurt', 'urgent', 'emergenc', 'broke', 'болить', 'біль', 'терміново', 'зламав', 'зламала', 'набряк'])) return 'emergency';
  if (has(s, ['check', 'exam', 'look at', 'огляд', 'консультац', 'перевір'])) return 'checkup';
  return null;
}

function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

export function parseDay(s, now) {
  const base = startOfDay(now);
  if (has(s, ['today', 'сьогодні'])) return base;
  if (has(s, ['day after tomorrow', 'післязавтра'])) return new Date(base.getTime() + 2 * 864e5);
  if (has(s, ['tomorrow', 'завтра'])) return new Date(base.getTime() + 864e5);
  for (let i = 0; i < 7; i++) {
    if (s.includes(DAYS_EN[i]) || s.includes(DAYS_UK[i])) {
      let diff = (i - base.getDay() + 7) % 7;
      if (diff === 0) diff = 7;
      return new Date(base.getTime() + diff * 864e5);
    }
  }
  return null;
}

// Returns { hour } for an exact time or { period } for morning/afternoon/evening.
export function parseTime(s) {
  let m = s.match(/(\d{1,2})[:.](\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/);
  let h = null, min = 0;
  if (m) { h = +m[1]; min = +m[2]; }
  else {
    m = s.match(/\b(\d{1,2})\s*(am|pm|a\.m\.|p\.m\.|o'?clock|годин)/) || s.match(/(?:^|\s)(?:at|о|об|на)\s+(\d{1,2})(?!\d)/);
    if (m) h = +m[1];
  }
  if (h != null) {
    const ap = (m[3] || m[2] || '').replace(/\./g, '');
    if (ap === 'pm' && h < 12) h += 12;
    if (ap === 'am' && h === 12) h = 0;
    if (!ap && h >= 1 && h <= 6) h += 12; // "at 3" on a clinic line means 3 pm
    if (has(s, ['вечора', 'дня', 'після обіду']) && h < 12) h += 12;
    if (h >= 0 && h < 24 && min < 60) return { hour: h, min };
  }
  if (has(s, ['morning', 'early', 'зранку', 'ранку', 'вранці', 'зрання'])) return { period: 'morning' };
  if (has(s, ['afternoon', 'lunch', 'midday', 'після обіду', 'вдень', 'обід'])) return { period: 'afternoon' };
  if (has(s, ['evening', 'late', 'after work', 'ввечері', 'вечір', 'пізніше'])) return { period: 'evening' };
  return null;
}

// Deterministic "already booked" slots so the demo calendar looks real.
function busy(date, h, m) {
  const k = date.getDate() * 31 + date.getMonth() * 7 + h * 3 + m / 30;
  return k % 3 === 0;
}

export function findSlots(day, pref, now, n = 2) {
  const out = [];
  let d = startOfDay(day || now);
  for (let tries = 0; tries < 10 && out.length < n; tries++, d = new Date(d.getTime() + 864e5)) {
    const hrs = HOURS[d.getDay()];
    if (!hrs) continue;
    for (let h = hrs[0]; h < hrs[1]; h++) {
      for (const m of [0, 30]) {
        const at = new Date(d); at.setHours(h, m, 0, 0);
        if (at <= now) continue;
        if (busy(d, h, m)) continue;
        if (pref?.period === 'morning' && h >= 12) continue;
        if (pref?.period === 'afternoon' && (h < 12 || h >= 17)) continue;
        if (pref?.period === 'evening' && h < 15) continue;
        if (pref?.hour != null && Math.abs(h * 60 + m - (pref.hour * 60 + (pref.min || 0))) > 90) continue;
        out.push(at);
        if (pref?.hour == null && out.length >= n) break;
      }
      if (pref?.hour == null && out.length >= n) break;
    }
    if (out.length && pref?.hour != null) break; // exact-time request: same day only
  }
  if (pref?.hour != null) {
    const want = pref.hour * 60 + (pref.min || 0);
    const dist = (x) => Math.abs(x.getHours() * 60 + x.getMinutes() - want);
    out.sort((a, b) => dist(a) - dist(b) || a - b);
    out.splice(n);
  } else out.sort((a, b) => a - b);
  return out;
}

export function fmtSlot(d, lang) {
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  const t = lang === 'uk' ? `${h}:${m}` : `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  return (lang === 'uk' ? 'у ' : '') + DAY_NAMES[lang][d.getDay()] + (lang === 'uk' ? ' о ' : ' at ') + t;
}

function parsePhone(s) {
  const words = { zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, нуль: 0, один: 1, одна: 1, два: 2, дві: 2, три: 3, чотири: 4, "п'ять": 5, шість: 6, сім: 7, вісім: 8, "дев'ять": 9 };
  // Drop times first, so "8 AM, 204-555-0100" does not become 8204...
  s = s.replace(/\b\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?|o'?clock|год(?:ині)?)(?=\W|$)/gi, ' ').replace(/\b\d{1,2}:\d{2}\b/g, ' ');
  const digits = s.replace(/[a-zа-яіїєґ']+/gi, (w) => (w.toLowerCase() in words ? String(words[w.toLowerCase()]) : ' ')).replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 ? digits : null;
}

function parseName(raw, s, awaiting) {
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const m = raw.match(/(?:^|[\s,.])(?:my name is|this is|i am|i'm|name's|мене звати|моє імʼя|моє ім'я|це)\s+([\p{L}'-]+(?:\s+[\p{L}'-]+)?)/iu);
  if (m) {
    const parts = m[1].split(/\s+/).filter((x, i) => i === 0 || /^\p{Lu}/u.test(x));
    if (awaiting || /^\p{Lu}/u.test(parts[0])) return parts.map(cap).join(' ');
  }
  if (awaiting) {
    const w = raw.replace(/[^\p{L}' -]/gu, '').trim().split(/\s+/).filter((x) => !/^(it|is|its|the|name|my|імʼя|ім'я|це|звати|мене|моє)$/i.test(x));
    if (w.length && w.length <= 3) return w.map((x) => x[0].toUpperCase() + x.slice(1)).join(' ');
  }
  return null;
}

function priceLine(lang) {
  return lang === 'uk'
    ? 'Чистка й огляд 180 доларів, огляд 90, відбілювання 450, рентген 60. Записати вас?'
    : 'A cleaning and check-up is 180 dollars, a check-up 90, whitening 450, and X-rays 60. Would you like to book?';
}

export function createReceptionist(opts = {}) {
  const now = () => (opts.now ? opts.now() : new Date());
  const st = { lang: opts.lang || 'en', stage: 'idle', service: null, day: null, pref: null, slots: [], slot: null, name: null, phone: null, after: null };

  const ask = () => ({ service: T.askService, when: T.askWhen, name: T.askName, phone: T.askPhone }[st.stage]?.[st.lang] || '');

  function offer(events) {
    const slots = findSlots(st.day, st.pref, now());
    events.push({ type: 'tool', name: 'check_availability', args: { service: st.service, day: st.day ? st.day.toISOString().slice(0, 10) : 'next open', preference: st.pref || 'any' }, result: slots.map((d) => d.toISOString()) });
    st.slots = slots;
    let pre = '';
    if (st.day && !HOURS[st.day.getDay()]) pre = T.closed[st.lang];
    else if (st.day && slots.length && startOfDay(slots[0]).getTime() !== st.day.getTime()) pre = T.noSlot[st.lang];
    if (!slots.length) return pre + T.askWhen[st.lang];
    st.stage = 'pick';
    if (slots.length === 1) return pre + (st.lang === 'uk' ? `Є вільне вікно ${fmtSlot(slots[0], 'uk')}. Підходить?` : `I have ${fmtSlot(slots[0], 'en')}. Does that work?`);
    return pre + (st.lang === 'uk'
      ? `Можу запропонувати ${fmtSlot(slots[0], 'uk')} або ${fmtSlot(slots[1], 'uk')}. Що зручніше?`
      : `I can do ${fmtSlot(slots[0], 'en')} or ${fmtSlot(slots[1], 'en')}. Which works better?`);
  }

  function advance(events) {
    if (!st.service) { st.stage = 'service'; return ask(); }
    if (!st.slot) return offer(events);
    if (!st.name) { st.stage = 'name'; return ask(); }
    if (!st.phone) { st.stage = 'phone'; return ask(); }
    st.stage = 'confirm';
    const sv = SERVICES[st.service][st.lang];
    return st.lang === 'uk'
      ? `Перевірю: ${sv} ${fmtSlot(st.slot, 'uk')}, на імʼя ${st.name}, телефон ${st.phone.split('').join(' ')}. Все правильно?`
      : `Let me confirm: ${sv} ${fmtSlot(st.slot, 'en')}, for ${st.name}, phone ${st.phone.split('').join(' ')}. Is that right?`;
  }

  function greet() { return { say: T.greet[st.lang], events: [], done: false }; }

  function reply(raw) {
    const text = String(raw || '').trim();
    const events = [];
    if (!text) return { say: T.fallback[st.lang], events, done: false };
    if (/[а-яіїєґ]/i.test(text)) st.lang = 'uk';
    else if (/[a-z]{2,}/i.test(text) && !opts.lockLang) st.lang = 'en';
    const s = text.toLowerCase().replace(/[’ʼ]/g, "'");
    const L = st.lang;
    const done = (say, ev = events) => ({ say, events: ev, done: true });

    // Interrupts that work at any stage.
    if (has(s, ['human', 'real person', 'operator', 'receptionist please', 'front desk', 'людин', 'оператор', 'адміністратор', 'живу']) ) {
      events.push({ type: 'intent', name: 'transfer' }, { type: 'tool', name: 'transfer_to_human', args: { reason: 'caller asked' }, result: 'transferred' });
      return done(T.human[L]);
    }
    if (st.stage !== 'confirm' && st.stage !== 'pick' && (/\b(bye|goodbye|that's all|nothing else|no thanks)\b/.test(s) || has(s, ['до побачення', 'бувайте', 'це все', 'більше нічого', 'ні, дякую']))) {
      events.push({ type: 'intent', name: 'end_call' });
      return done(T.bye[L]);
    }
    if (has(s, ['hour', 'open', 'close', 'години', 'працюєте', 'відкриті', 'графік', 'коли ви'])) {
      events.push({ type: 'intent', name: 'faq:hours' });
      return { say: T.hours[L] + ' ' + (st.stage === 'idle' || st.stage === 'done' ? '' : ask()), events, done: false };
    }
    if (has(s, ['price', 'cost', 'how much', 'ціна', 'скільки коштує', 'вартість', 'скільки буде', 'прайс'])) {
      events.push({ type: 'intent', name: 'faq:prices' });
      if (st.stage === 'idle' || st.stage === 'done') { st.stage = 'offerBook'; st.askedAbout = parseService(s); return { say: priceLine(L), events, done: false }; }
      return { say: priceLine(L).replace(/ (Would you like to book|Записати вас)\?$/, '') + ' ' + ask(), events, done: false };
    }
    if (st.stage !== 'cancel' && has(s, ['cancel', 'reschedul', 'move my', 'скасу', 'перенест', 'відмін'])) {
      events.push({ type: 'intent', name: 'cancel_or_reschedule' });
      st.stage = 'cancel';
      return { say: T.cancel[L], events, done: false };
    }

    if (st.stage === 'offerBook') {
      st.stage = 'idle';
      if (no(s) && !parseService(s)) { st.stage = 'done'; return { say: L === 'uk' ? 'Добре. Ще щось?' : 'Okay. Anything else?', events, done: false }; }
      if (yes(s) && !parseService(s)) { st.service = st.service || st.askedAbout; events.push({ type: 'intent', name: 'book', value: st.service || undefined }); return { say: advance(events), events, done: false }; }
    }

    switch (st.stage) {
      case 'cancel': {
        const name = parseName(text, s, true) || text;
        events.push({ type: 'tool', name: 'notify_front_desk', args: { kind: 'cancel_or_reschedule', name }, result: 'queued' }, { type: 'notify', channel: 'telegram', text: `Cancel/reschedule request: ${name}` });
        st.stage = 'done';
        return { say: T.cancelled[L], events, done: false };
      }
      case 'pick': {
        let pick = null;
        if (has(s, ['first', 'earlier', 'перш', 'раніш', 'перший'])) pick = st.slots[0];
        else if (has(s, ['second', 'later', 'other one', 'друг', 'пізніш', 'другий'])) pick = st.slots[1];
        else {
          const t = parseTime(s);
          const d = parseDay(s, now());
          if (!d && t?.hour != null) pick = st.slots.find((x) => x.getHours() === t.hour && x.getMinutes() === (t.min || 0)) || null;
          if (!pick && (d || t)) { if (d) st.day = d; st.pref = t || (d ? null : st.pref); return { say: offer(events), events, done: false }; }
          if (!pick && no(s)) { st.stage = 'when'; st.day = null; st.pref = null; return { say: T.changeWhen[L] + ' ' + T.askWhen[L], events, done: false }; }
          if (!pick && yes(s)) pick = st.slots[0];
        }
        if (!pick) return { say: T.notUnderstoodPick[L], events, done: false };
        st.slot = pick;
        events.push({ type: 'intent', name: 'slot_chosen', value: pick.toISOString() });
        break;
      }
      case 'name':
        st.name = yes(s) || no(s) ? null : parseName(text, s, true);
        if (!st.name) return { say: T.askName[L], events, done: false };
        break;
      case 'phone': {
        st.phone = parsePhone(s);
        if (!st.phone) {
          const n = parseName(text, s, false);
          if (n) { st.name = n; return { say: T.askPhone[L], events, done: false }; }
          return { say: T.badPhone[L], events, done: false };
        }
        break;
      }
      case 'confirm': {
        if (yes(s) && !no(s)) {
          const id = 'ND-' + (Math.floor(st.slot.getTime() / 6e4) % 9000 + 1000) + st.phone.slice(-2);
          const payload = { id, service: st.service, start: st.slot.toISOString(), minutes: SERVICES[st.service].min, name: st.name, phone: st.phone, source: 'phone-agent' };
          events.push({ type: 'tool', name: 'book_appointment', args: payload, result: 'confirmed ' + id },
            { type: 'notify', channel: 'sms', text: `Northside Dental: ${SERVICES[st.service].en} ${fmtSlot(st.slot, 'en')}. Reply C to cancel.` },
            { type: 'notify', channel: 'telegram', text: `New booking ${id}: ${st.name}, ${SERVICES[st.service].en}, ${fmtSlot(st.slot, 'en')}` });
          st.stage = 'done';
          return { say: T.booked[L], events, done: false, booking: payload };
        }
        if (no(s)) { st.slot = null; st.stage = 'when'; return { say: T.changeWhen[L] + ' ' + T.askWhen[L], events, done: false }; }
        return { say: advance(events), events, done: false };
      }
      default: break;
    }

    // Fill whatever the caller volunteered, in any order.
    const svc = parseService(s);
    const wantsBook = has(s, ['book', 'appointment', 'schedule', 'come in', 'see the', 'запис', 'прийом', 'прийти', 'візит']);
    if (svc && !st.service) {
      st.service = svc;
      events.push({ type: 'intent', name: 'book', value: svc });
      if (svc === 'emergency') { st.day = startOfDay(now()); }
    }
    const day = parseDay(s, now());
    const t = parseTime(s);
    if (day) st.day = day;
    if (t) st.pref = t;
    if (!st.name && st.stage !== 'name') { const n = parseName(text, s, false); if (n) st.name = n; }
    if (!st.phone) { const p = parsePhone(s); if (p && st.stage !== 'idle') st.phone = p; }

    if (st.stage === 'idle' || st.stage === 'done') {
      if (!svc && !wantsBook && !day && !t) return { say: T.fallback[L], events, done: false };
      if (st.stage === 'done') { st.service = svc; st.slot = null; }
      if (!svc && wantsBook) events.push({ type: 'intent', name: 'book' });
    }
    if ((day || t) && st.stage !== 'pick') st.slot = null;
    const lead = svc === 'emergency' && !st.slot ? T.emergency[L] + ' ' : '';
    return { say: lead + advance(events), events, done: false };
  }

  return { greet, reply, state: st };
}
