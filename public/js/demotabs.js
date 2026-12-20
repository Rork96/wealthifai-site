// Tabs for the live demos on the home page: one demo visible at a time, arrow keys move between tabs.
for (const root of document.querySelectorAll('[data-demo-tabs]')) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const show = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  // Open a demo from a link like /#demo-quote
  const want = location.hash.match(/^#demo-(\w+)$/);
  if (want) { const t = tabs.find((x) => x.id === 'dtab-' + want[1]); if (t) show(t); }
}
