// Small site behaviours: close the mobile menu after a tap, filter the work grid, process tabs.
document.querySelectorAll('details.menu a').forEach((a) => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));

const filters = document.querySelectorAll('[data-filter]');
filters.forEach((btn) => btn.addEventListener('click', () => {
  const cat = btn.dataset.filter;
  filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  document.querySelectorAll('[data-cat]').forEach((card) => { card.hidden = cat !== 'all' && card.dataset.cat !== cat; });
}));

const tabs = document.querySelectorAll('[role="tab"]');
tabs.forEach((tab) => tab.addEventListener('click', () => {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}));

// Back to top: smooth scroll (instant with reduced motion), focus back at the start of the page,
// and a floating button that appears once the visitor has scrolled past the first screen.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const home = document.querySelector('header a');
document.querySelectorAll('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  home?.focus({ preventScroll: true });
}));
const float = document.querySelector('[data-to-top-float]');
if (float) {
  float.hidden = false;
  const toggle = () => {
    const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 140;
    float.classList.toggle('is-on', window.scrollY > window.innerHeight * 0.9 && !nearEnd);
  };
  addEventListener('scroll', toggle, { passive: true });
  addEventListener('resize', toggle);
  toggle();
}
