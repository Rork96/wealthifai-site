// Shared helpers for the live demos. Rendering uses textContent only, never innerHTML with user input.
export const $ = (root, sel) => root.querySelector(sel);
export const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const sleep = (ms) => new Promise((r) => setTimeout(r, reduced() ? 0 : ms));
export async function runSteps(list, steps) {
  list.replaceChildren();
  const items = steps.map(([k, v]) => {
    const li = el('li', 'step');
    li.append(el('span', 'k', k), el('span', 'v', v), el('span', 'st', '…'));
    list.append(li);
    return li;
  });
  for (const li of items) {
    li.classList.add('is-run');
    await sleep(360);
    li.classList.remove('is-run');
    li.classList.add('is-ok');
    li.querySelector('.st').textContent = 'OK';
  }
}
