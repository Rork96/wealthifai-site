// Showcase exhibits: lead rail, self-reading invoice, week poster. Text set with textContent only.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function onView(el, fn, once = true) {
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      fn(e.isIntersecting);
      if (e.isIntersecting && once) io.disconnect();
    }
  }, { threshold: 0.35 });
  io.observe(el);
}

/* ---------- 01: leads on a rail ---------- */
function rail(root) {
  const railEl = root.querySelector('[data-rail]');
  const stageEl = root.querySelector('.exh-stage');
  const slips = [...root.querySelectorAll('[data-slip]')];
  const trays = [...root.querySelectorAll('[data-tray-box]')];
  const st = slips.map((el, i) => ({ el, a: 0, v: 0, ph: i * 1.3, busy: false }));
  let running = false;
  let last = performance.now();
  let px = null;

  function tick(t) {
    const dt = Math.min(2, (t - last) / 16.7);
    last = t;
    for (const s of st) {
      const idle = Math.sin(t / 1400 + s.ph) * 0.6;
      s.v += (-(s.a - idle) * 0.045 - s.v * 0.075) * dt;
      s.a += s.v * dt;
      s.el.style.setProperty('--a', s.a.toFixed(2) + 'deg');
    }
    if (running) requestAnimationFrame(tick);
  }

  if (!reduce) {
    onView(root, (vis) => {
      if (vis && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); wave(); }
      if (!vis) running = false;
    }, false);
    railEl.addEventListener('pointermove', (e) => {
      if (px !== null) {
        const dx = Math.max(-40, Math.min(40, e.clientX - px));
        for (const s of st) {
          const r = s.el.getBoundingClientRect();
          if (e.clientX > r.left - 6 && e.clientX < r.right + 6) s.v += dx * 0.09;
        }
      }
      px = e.clientX;
    });
    railEl.addEventListener('pointerleave', () => { px = null; });
  }

  function wave() { st.forEach((s, i) => setTimeout(() => { s.v += 3.2; }, i * 110)); }

  function drop(s) {
    const tIdx = Number(s.el.dataset.tray);
    const tray = trays[tIdx];
    const rr = railEl.getBoundingClientRect();
    const sr = stageEl.getBoundingClientRect();
    const left = rr.left - sr.left + s.el.offsetLeft - railEl.scrollLeft;
    const top = rr.top - sr.top + s.el.offsetTop;
    const w = s.el.offsetWidth;
    const h = s.el.offsetHeight;
    const clone = s.el.cloneNode(true);
    clone.removeAttribute('data-slip');
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    clone.classList.add('fall');
    Object.assign(clone.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px', rotate: '0deg' });
    stageEl.append(clone);
    s.el.classList.add('gone');
    const tr = tray.getBoundingClientRect();
    const dx = tr.left - sr.left + tr.width / 2 - (left + w / 2);
    const dy = tr.top - sr.top + tr.height / 2 - (top + h / 2);
    const spin = (Math.random() - 0.5) * 50;
    const anim = clone.animate([
      { transform: `translate(0,0) rotate(${s.a}deg)` },
      { transform: `translate(${dx * 0.15}px, -26px) rotate(${s.a + spin * 0.3}deg)`, offset: 0.22, easing: 'cubic-bezier(.55,0,.95,.5)' },
      { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg) scale(.32)`, opacity: 0.2 },
    ], { duration: reduce ? 1 : 820, fill: 'forwards' });
    anim.onfinish = () => {
      clone.remove();
      const c = tray.querySelector('[data-tray-count]');
      c.textContent = String(Number(c.textContent) + 1);
      tray.classList.add('bump');
      setTimeout(() => tray.classList.remove('bump'), 260);
    };
  }

  for (const s of st) {
    s.el.addEventListener('click', () => {
      if (s.busy) return;
      s.busy = true;
      s.el.classList.add('flip');
      s.v += 5;
      setTimeout(() => drop(s), reduce ? 600 : 1150);
    });
  }

  root.querySelector('[data-rail-reset]').addEventListener('click', () => {
    for (const s of st) { s.el.classList.remove('flip', 'gone'); s.busy = false; s.a = 0; s.v = 0; }
    for (const t of trays) t.querySelector('[data-tray-count]').textContent = '0';
    if (!reduce) setTimeout(wave, 50);
  });
}

/* ---------- 02: invoice that reads itself ---------- */
function invoice(root) {
  const stage = root.querySelector('[data-inv-stage]');
  const papers = [...root.querySelectorAll('[data-paper]')];
  const row = root.querySelector('[data-row]');
  const cells = [...row.querySelectorAll('[data-cell]')];
  const readBtn = root.querySelector('[data-inv-read]');
  const nextBtn = root.querySelector('[data-inv-next]');
  const idxEl = root.querySelector('[data-inv-idx]');
  let k = 0;
  let busy = false;
  const cur = () => papers[k];

  if (!reduce) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cur().style.setProperty('--ry', (x * 18).toFixed(2) + 'deg');
      cur().style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', () => { cur().style.removeProperty('--ry'); cur().style.removeProperty('--rx'); });
  }

  function type(cell, text) {
    cell.classList.add('on');
    if (reduce) { cell.textContent = text; return; }
    let i = 0;
    const id = setInterval(() => { i++; cell.textContent = text.slice(0, i); if (i >= text.length) clearInterval(id); }, 28);
  }

  function lift(fld, cell) {
    fld.classList.add('hit');
    const text = fld.textContent.replace(/^#/, '').replace(/^\$/, '');
    if (reduce) { type(cell, text); return; }
    const s0 = stage.getBoundingClientRect();
    const a = fld.getBoundingClientRect();
    const b = cell.getBoundingClientRect();
    const chip = document.createElement('span');
    chip.className = 'chipfly';
    chip.textContent = text;
    Object.assign(chip.style, { left: a.left - s0.left + 'px', top: a.top - s0.top + 'px' });
    stage.append(chip);
    const an = chip.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${(b.left - a.left) * 0.5}px, ${(b.top - a.top) * 0.5 - 60}px) scale(1.15)`, offset: 0.5 },
      { transform: `translate(${b.left - a.left + 6}px, ${b.top - a.top + 6}px) scale(.95)`, opacity: 0.4 },
    ], { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' });
    an.onfinish = () => { chip.remove(); type(cell, text); };
  }

  function read() {
    if (busy) return;
    busy = true;
    readBtn.disabled = nextBtn.disabled = true;
    clear();
    const p = cur();
    p.classList.add('reading');
    const plan = [[1, 250], [0, 480], [2, 720], [3, 1450]];
    for (const [f, t] of plan) setTimeout(() => lift(p.querySelector(`[data-f="${f}"]`), cells[f]), reduce ? 0 : t);
    setTimeout(() => {
      p.classList.add('stamped');
      if (p.dataset.ok === '0') row.classList.add('bad');
      busy = false;
      readBtn.disabled = nextBtn.disabled = false;
    }, reduce ? 50 : 2500);
  }

  function clear() {
    for (const p of papers) p.classList.remove('reading', 'stamped');
    for (const f of root.querySelectorAll('.fld')) f.classList.remove('hit');
    for (const c of cells) { c.textContent = ''; c.classList.remove('on'); }
    row.classList.remove('bad');
  }

  readBtn.addEventListener('click', read);
  nextBtn.addEventListener('click', () => {
    if (busy) return;
    clear();
    cur().hidden = true;
    k = (k + 1) % papers.length;
    cur().hidden = false;
    idxEl.textContent = `0${k + 1} / 0${papers.length}`;
    read();
  });
  let auto = false;
  readBtn.addEventListener('click', () => { auto = true; }, { capture: true });
  onView(root, (vis) => { if (vis && !auto) { auto = true; setTimeout(read, 500); } });
}

/* ---------- 03: week poster ---------- */
function poster(root) {
  const stage = root.querySelector('[data-poster]');
  const week = JSON.parse(stage.dataset.week);
  const tot = JSON.parse(stage.dataset.tot);
  const subs = JSON.parse(stage.dataset.subs);
  const tabs = [...root.querySelectorAll('[data-ptab]')];
  const odo = root.querySelector('[data-odo]');
  const sub = root.querySelector('[data-psub]');
  const cols = [...root.querySelectorAll('[data-pips]')];
  let shown = 0;
  let timers = [];
  let started = false;

  function count(to) {
    const from = shown;
    shown = to;
    if (reduce) { odo.textContent = String(to); return; }
    const t0 = performance.now();
    const dur = 900;
    const step = (t) => {
      const p = Math.max(0, Math.min(1, (t - t0) / dur));
      const e = 1 - Math.pow(1 - p, 4);
      odo.textContent = String(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function show(i) {
    started = true;
    timers.forEach(clearTimeout);
    timers = [];
    stage.dataset.tab = String(i);
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    sub.textContent = subs[i];
    count(tot[i]);
    let n = 0;
    cols.forEach((c, d) => {
      c.textContent = '';
      for (let p = 0; p < week[i][d]; p++) {
        const pip = document.createElement('span');
        pip.className = 'pip';
        c.append(pip);
        timers.push(setTimeout(() => pip.classList.add('on'), reduce ? 0 : 120 + n++ * 55));
      }
    });
  }

  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(i));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[j].focus();
      show(j);
    });
  });
  odo.textContent = '0';
  onView(root, (vis) => { if (vis && !started) show(0); });
}

const map = { rail, invoice, poster };
for (const el of document.querySelectorAll('[data-exh]')) map[el.dataset.exh]?.(el);
