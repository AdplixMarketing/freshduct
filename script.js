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

/* The quote form returns here with ?submitted=true */
if (new URLSearchParams(window.location.search).get('submitted') === 'true') {
  const form = document.querySelector('#quote-form');
  const done = document.querySelector('.done');
  if (form && done) {
    form.hidden = true;
    done.hidden = false;
  }
}
