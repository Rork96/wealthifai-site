// Savings calculator: hours and money a workflow could give back, from the visitor's own numbers.
const box = document.querySelector('[data-calc]');
if (box) {
  const uk = box.dataset.lang === 'uk';
  const H = uk ? 'год' : 'h';
  const num = (n) => Math.round(n).toLocaleString(uk ? 'uk-UA' : 'en-US');
  const fmt = (v, unit) => (unit === '$' ? `$${v}` : unit === 'h' ? `${v} ${H}` : `${v}${unit}`);
  const get = (id) => Number(box.querySelector(`[name="${id}"]`).value);
  let last = null;
  const update = () => {
    box.querySelectorAll('input[type="range"]').forEach((i) => {
      box.querySelector(`[data-out="${i.name}"]`).textContent = fmt(i.value, i.dataset.unit);
    });
    const people = get('people'), hours = get('hours'), rate = get('rate'), share = get('share') / 100;
    const saved = people * hours * 52 * share;
    const money = saved * rate;
    box.querySelector('[data-res="hours"]').textContent = `${num(saved)} ${H}`;
    box.querySelector('[data-res="money"]').textContent = `$${num(money)}`;
    const wk = (saved / 40).toFixed(1);
    box.querySelector('[data-res="weeks"]').textContent = uk ? `Це приблизно ${wk.replace('.', ',')} повних робочих тижня.` : `About ${wk} full work weeks.`;
    last = { people, hours, rate, share: share * 100, saved, money };
  };
  box.addEventListener('input', update);
  update();
  box.querySelector('[data-calc-send]').addEventListener('click', () => {
    const msg = document.querySelector('[data-contact] textarea[name="message"]');
    if (msg && last && !msg.value.trim()) {
      msg.value = uk
        ? `${last.people} осіб витрачають по ${last.hours} год на тиждень на ручну роботу. При $${last.rate}/год і ${last.share}% автоматизації це приблизно ${num(last.saved)} год і $${num(last.money)} на рік. Задача: `
        : `${last.people} people spend ${last.hours} h/week each on manual work. At $${last.rate}/h and ${last.share}% automated, that is about ${num(last.saved)} h and $${num(last.money)} a year. The task: `;
    }
    setTimeout(() => msg?.focus({ preventScroll: true }), 400);
  });
}
