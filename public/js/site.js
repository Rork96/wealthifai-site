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
