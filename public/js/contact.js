// Contact form: posts to /api/contact, which forwards the message to Paul on Telegram.
// Served as a file (not inline) so it passes the site's CSP script-src 'self'.
const form = document.querySelector('[data-contact]');
if (form) {
  const opened = Date.now();
  const status = form.querySelector('[data-contact-status]');
  const send = form.querySelector('[data-contact-send]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name?.trim() || !data.contact?.trim() || (data.message || '').trim().length < 10) {
      status.textContent = 'Please add your name, a way to reach you and a few words about the task.';
      return;
    }
    send.disabled = true;
    status.textContent = 'Sending…';
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, elapsed: Date.now() - opened }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        form.reset();
        status.textContent = 'Sent. Paul will reply personally, usually within a day.';
      } else {
        status.textContent = j.error || 'Could not send right now. Please write on Telegram.';
      }
    } catch {
      status.textContent = 'Could not send right now. Please write on Telegram.';
    } finally {
      send.disabled = false;
    }
  });
}
