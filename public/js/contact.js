// Contact form: posts to /api/contact, which forwards the message to Paul on Telegram.
// Served as a file (not inline) so it passes the site's CSP script-src 'self'.
const form = document.querySelector('[data-contact]');
if (form) {
  const opened = Date.now();
  const M = form.dataset.lang === 'uk'
    ? { missing: 'Додайте ім’я, контакт і кілька слів про задачу.', sending: 'Надсилаю…', sent: 'Надіслано. Павло відповість особисто, зазвичай протягом дня.', fail: 'Зараз не вдалося надіслати. Напишіть, будь ласка, у Telegram.' }
    : { missing: 'Please add your name, a way to reach you and a few words about the task.', sending: 'Sending…', sent: 'Sent. Paul will reply personally, usually within a day.', fail: 'Could not send right now. Please write on Telegram.' };
  const uk = form.dataset.lang === 'uk';
  const status = form.querySelector('[data-contact-status]');
  const send = form.querySelector('[data-contact-send]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name?.trim() || !data.contact?.trim() || (data.message || '').trim().length < 10) {
      status.textContent = M.missing;
      return;
    }
    send.disabled = true;
    status.textContent = M.sending;
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, lang: form.dataset.lang || 'en', elapsed: Date.now() - opened }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        form.reset();
        status.textContent = M.sent;
      } else {
        status.textContent = (!uk && j.error) || M.fail;
      }
    } catch {
      status.textContent = M.fail;
    } finally {
      send.disabled = false;
    }
  });
}
