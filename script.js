/* Mobile menu */
const menuBtn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  });
}

/* Before and after: drag to wipe the duct clean */
const wipe = document.querySelector('.wipe');
if (wipe) {
  const range = wipe.querySelector('input');
  const show = (v) => wipe.style.setProperty('--pos', v + '%');
  let touched = false;
  range.addEventListener('input', () => { touched = true; show(range.value); });

  /* One pass across the duct on arrival, then it rests at the middle. */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const from = 8, to = 50, ms = 1300;
    let start;
    const step = (now) => {
      if (touched) return;
      start = start ?? now;
      const t = Math.min((now - start) / ms, 1);
      const v = from + (to - from) * (1 - Math.pow(1 - t, 4));
      show(v);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

/* Quote form: send in the background so the visitor always sees what happened.
   Without JavaScript it still posts normally and returns with ?submitted=true */
const form = document.querySelector('#quote-form');
const done = document.querySelector('.done');
if (form && done) {
  const btn = form.querySelector('[type="submit"]');
  const msg = form.querySelector('.form-msg');
  const label = btn.textContent;
  const call = ' <a class="nowrap" href="tel:+18152771144">(815) 277-1144</a>';
  const thanks = () => {
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: 'center' });
  };
  if (new URLSearchParams(window.location.search).get('submitted') === 'true') thanks();

  let sending = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;
    sending = true;
    btn.setAttribute('aria-disabled', 'true');
    btn.textContent = 'Sending...';
    msg.className = 'form-msg';
    msg.textContent = '';

    /* The email often goes out before the form service answers. */
    const slow = setTimeout(() => {
      btn.textContent = 'Sent, waiting for confirmation';
      msg.innerHTML = 'Your request was sent, but the confirmation is slow to come back. You do not need to send it again. If you do not hear from us, call' + call + '.';
    }, 10000);

    try {
      const res = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const data = await res.json();
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || res.status);
      form.reset();
      thanks();
    } catch (err) {
      console.error('Quote form:', err);
      btn.textContent = label;
      btn.removeAttribute('aria-disabled');
      msg.className = 'form-msg bad';
      msg.innerHTML = 'We could not confirm that your request went through. Please call' + call + ' or try again.';
      sending = false;
    } finally {
      clearTimeout(slow);
    }
  });
}
