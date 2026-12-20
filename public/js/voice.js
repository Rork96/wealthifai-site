import { $, el } from './ui.js';
import { createReceptionist } from './receptionist.js';

// Browser voice demo of the phone receptionist. Speech in and out use the browser's own
// Web Speech API; the dialog is rule-based (receptionist.js) and stands in for the LLM.
// Rendering uses textContent only.

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;
const RECOG_LANG = { en: 'en-CA', uk: 'uk-UA' };

function pickVoice(lang) {
  if (!synth) return null;
  const vs = synth.getVoices();
  const want = lang === 'uk' ? 'uk' : 'en';
  return vs.find((v) => v.lang.toLowerCase().startsWith(want) && /female|natural|google|samantha|lesya|polina/i.test(v.name))
    || vs.find((v) => v.lang.toLowerCase().startsWith(want)) || null;
}

for (const root of document.querySelectorAll('[data-demo="voice"]')) {
  const log = $(root, '[data-transcript]');
  const steps = $(root, '[data-steps]');
  const out = $(root, '[data-out]');
  const startBtn = $(root, '[data-start]');
  const micBtn = $(root, '[data-mic]');
  const form = $(root, 'form');
  const input = $(root, 'input');
  const status = $(root, '[data-status]');
  const langBtns = root.querySelectorAll('[data-lang]');

  let lang = 'en';
  let agent = null;
  let live = false;
  let rec = null;
  let listening = false;

  const setStatus = (t) => { status.textContent = t; };
  const line = (who, text) => {
    const li = el('li', 'vline vline-' + who);
    li.append(el('span', 'who', who === 'agent' ? 'AI' : 'You'), el('span', 'txt', text));
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };

  const showEvent = (e) => {
    const li = el('li', 'step is-ok');
    let k, v;
    if (e.type === 'tool') { k = 'tool'; v = e.name + '(' + JSON.stringify(e.args) + ')'; }
    else if (e.type === 'notify') { k = e.channel; v = e.text; }
    else { k = 'intent'; v = e.name + (e.value ? ': ' + e.value : ''); }
    li.append(el('span', 'k', k), el('span', 'v', v), el('span', 'st', 'OK'));
    steps.append(li);
  };

  const showBooking = (b) => {
    out.replaceChildren(el('div', 'tier tier-hot', 'BOOKED · ' + b.id), el('p', 'mini', 'Payload sent to the booking webhook (n8n → calendar)'));
    const pre = el('pre', 'payload', JSON.stringify(b, null, 2));
    out.append(pre);
  };

  const say = (text) => new Promise((resolve) => {
    const v = pickVoice(lang);
    if (!synth || !v) { resolve(); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 1.03;
    // Some browsers never fire onend (no audio device, background tab), so never wait forever.
    let done = false;
    const finish = () => { if (!done) { done = true; clearTimeout(t); resolve(); } };
    const t = setTimeout(finish, Math.min(20000, 1500 + text.length * 75));
    u.onend = u.onerror = finish;
    synth.speak(u);
  });

  const listen = () => {
    if (!SR || !live || listening) return;
    rec = new SR();
    rec.lang = RECOG_LANG[lang];
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let interim = null;
    let final = '';
    rec.onresult = (ev) => {
      let txt = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        txt += ev.results[i][0].transcript;
        if (ev.results[i].isFinal) final = txt;
      }
      if (!interim) interim = line('caller', txt);
      else interim.querySelector('.txt').textContent = txt;
    };
    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setStatus(lang === 'uk' ? 'Мікрофон недоступний. Пишіть у полі нижче.' : 'Microphone blocked. Type in the box below instead.');
        micBtn.hidden = true;
      }
    };
    rec.onend = () => {
      listening = false;
      micBtn.setAttribute('aria-pressed', 'false');
      const text = (final || interim?.querySelector('.txt').textContent || '').trim();
      if (text) handle(text, interim);
      else if (live) setStatus(lang === 'uk' ? 'Натисніть мікрофон, щоб говорити' : 'Tap the mic to speak');
    };
    try {
      rec.start();
      listening = true;
      micBtn.setAttribute('aria-pressed', 'true');
      setStatus(lang === 'uk' ? 'Слухаю…' : 'Listening…');
    } catch { listening = false; }
  };

  const endCall = (msg) => {
    live = false;
    if (rec && listening) rec.abort();
    startBtn.textContent = lang === 'uk' ? 'Подзвонити ще раз' : 'Call again';
    micBtn.hidden = true;
    form.hidden = true;
    setStatus(msg || (lang === 'uk' ? 'Дзвінок завершено' : 'Call ended'));
  };

  async function handle(text, existing) {
    if (!live) return;
    if (!existing) line('caller', text);
    const r = agent.reply(text);
    if (r.events) r.events.forEach(showEvent);
    if (r.booking) showBooking(r.booking);
    if (agent.state.lang !== lang) setLang(agent.state.lang, false);
    line('agent', r.say);
    setStatus(lang === 'uk' ? 'AI говорить…' : 'AI speaking…');
    await say(r.say);
    if (r.done) { endCall(); return; }
    if (SR && !micBtn.hidden) listen();
    else setStatus(lang === 'uk' ? 'Ваша відповідь?' : 'Your reply?');
  }

  function setLang(l, restart = true) {
    lang = l;
    langBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    input.placeholder = l === 'uk' ? 'Або напишіть відповідь…' : 'Or type your reply…';
    const hasVoice = !!pickVoice(l);
    $(root, '[data-novoice]').hidden = hasVoice || !synth;
    if (restart && live) startCall();
  }

  async function startCall() {
    if (rec && listening) rec.abort();
    synth?.cancel();
    agent = createReceptionist({ lang });
    log.replaceChildren();
    steps.replaceChildren();
    out.replaceChildren();
    live = true;
    startBtn.textContent = lang === 'uk' ? 'Почати знову' : 'Restart call';
    form.hidden = false;
    micBtn.hidden = !SR;
    const g = agent.greet();
    line('agent', g.say);
    setStatus(lang === 'uk' ? 'AI говорить…' : 'AI speaking…');
    await say(g.say);
    if (SR) listen(); else setStatus(lang === 'uk' ? 'Ваша відповідь?' : 'Your reply?');
  }

  startBtn.addEventListener('click', startCall);
  micBtn.addEventListener('click', () => { if (listening) rec.stop(); else { synth?.cancel(); listen(); } });
  langBtns.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => {
    const text = (lang === 'uk' && b.dataset.sayUk) || b.dataset.say;
    if (!live) { startCall().then(() => { if (rec && listening) rec.abort(); handle(text); }); return; }
    if (rec && listening) rec.abort();
    synth?.cancel();
    handle(text);
  }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value.trim();
    if (!t) return;
    input.value = '';
    if (rec && listening) rec.abort();
    synth?.cancel();
    handle(t);
  });
  if (synth) synth.onvoiceschanged = () => setLang(lang, false);
  if (!SR) $(root, '[data-nosr]').hidden = false;
  setLang('en', false);
}
