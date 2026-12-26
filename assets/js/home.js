/* Striplume home page: questions, sample strips, scroll motion and the contact form. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const finePointer = matchMedia('(hover: hover) and (min-width: 1024px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // FAQ: one answer open at a time
  const questions = $$('[data-faq]');
  const setOpen = (btn, open) => {
    btn.setAttribute('aria-expanded', open);
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    panel.style.gridTemplateRows = open ? '1fr' : '0fr';
    panel.style.visibility = open ? 'visible' : 'hidden';
  };
  questions.forEach(btn => btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    questions.forEach(q => setOpen(q, q === btn && open));
  }));

  // Works: photo preview follows the pointer
  const works = $('#works > section'), list = $('#work-list'), preview = $('#preview');
  let dock = () => showPreview(false); // where the preview rests when no row is hovered
  const showPreview = on => { preview.style.opacity = on ? 1 : 0; preview.style.scale = on ? 1.11 : 1; };
  $$('[data-preview]', list).forEach(row => row.addEventListener('pointerenter', () => {
    if (!finePointer.matches) return;
    preview.src = document.getElementById(row.dataset.preview).src;
    showPreview(true);
  }));
  list.addEventListener('pointermove', e => {
    const box = works.getBoundingClientRect();
    preview.style.left = e.clientX - box.left + 24 + 'px';
    preview.style.top = e.clientY - box.top - preview.offsetHeight / 2 + 'px';
  });
  list.addEventListener('pointerleave', () => dock());

  // Hero: photos drift slightly with the pointer
  const hero = $('#top > header'), shots = $$('[data-depth]');
  shots.forEach(s => s.style.transition = 'translate .6s ease-out');
  hero.addEventListener('pointermove', e => {
    if (!finePointer.matches || reduced.matches) return;
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    shots.forEach(s => s.style.translate = `${-x * s.dataset.depth}px ${-y * s.dataset.depth}px`);
  });
  hero.addEventListener('pointerleave', () => shots.forEach(s => s.style.translate = ''));

  // Scroll motion. Skipped entirely when the visitor asks their device for less motion.
  // data-pin: how long a section holds still, in screen heights (data-pin-phone below 1024px).
  if (!reduced.matches) {
    const wide = matchMedia('(min-width: 1024px)');
    const clamp = n => Math.max(0, Math.min(1, n)), ease = n => n * n * (3 - 2 * n);
    const rows = $$('[data-preview]', list), pile = $$('#pile > img:not([hidden])'), masthead = $('#masthead');

    // Name: one box per letter. The full word stays readable for screen readers.
    const name = $('h1'), word = name.textContent;
    name.setAttribute('aria-label', word);
    name.innerHTML = [...word].map((c, i) => `<span class="letter" aria-hidden="true"><span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span></span>`).join('');
    shots.forEach((s, i) => s.style.setProperty('--i', i * 5 % shots.length));

    // Intro: one span per word
    const words = [], texts = [], walk = document.createTreeWalker($('#about p'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) texts.push(walk.currentNode);
    texts.forEach(t => t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map(w => {
      if (!w.trim()) return w;
      const s = document.createElement('span'); s.textContent = w; words.push(s); return s;
    })));

    // Titles, rows and photos appear the first time they come into view
    const seen = new IntersectionObserver(items => items.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    $$('.title, #work-list > li, #faq .shot, #contact .shot').forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--i', i % 3); seen.observe(el); });

    const pins = $$('[data-pin]').map(box => ({ box, el: box.firstElementChild }));
    let step = -1, hovering = false;
    const show = i => {
      rows.forEach((r, n) => { r.style.opacity = i < 0 || n === i ? '' : .28; });
      if (i < 0) return showPreview(false);
      preview.src = document.getElementById(rows[i].dataset.preview).src;
      preview.style.left = '62%';
      preview.style.top = list.offsetTop + (list.offsetHeight - 36 * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 2 + 'px';
      showPreview(true);
      preview.animate([{ clipPath: 'inset(0 0 100% 0)', translate: '0 -2.4rem' }, { clipPath: 'inset(0)', translate: '0 0' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' });
    };
    dock = () => { hovering = false; show(step); };
    list.addEventListener('pointerenter', () => { if (finePointer.matches) { hovering = true; rows.forEach(r => { r.style.opacity = ''; }); } });

    const draw = () => {
      const [open, read, pick] = pins.map(p => p.hold ? clamp((p.top - p.box.getBoundingClientRect().top) / p.hold) : 0);

      const far = ease(open) * Math.hypot(innerWidth, innerHeight) * .62;
      shots.forEach(s => { s.style.transform = open ? `translate(${s.fly[0] * far}px, ${s.fly[1] * far}px) scale(${1 + open * .5})` : ''; s.style.opacity = open > .45 ? 1 - clamp((open - .45) / .35) : ''; });
      masthead.style.transform = open ? `translateY(${masthead.lift * ease(open)}px) scale(${1 + ease(open) * (wide.matches ? .55 : .06)})` : '';

      words.forEach((w, i) => { w.style.opacity = .16 + .84 * clamp((read * 1.12 * (words.length + 4) - i) / 4); });

      const now = pins[2].hold && pick > .02 ? Math.min(rows.length - 1, Math.floor(pick * rows.length)) : -1;
      if (now !== step) { step = now; if (!hovering) show(step); }

      const box = pile[0].parentElement.getBoundingClientRect(), k = 1 - ease(clamp((innerHeight - box.top) / (box.height * 1.1)));
      pile.forEach((s, i) => { s.style.translate = `${(1 - i) * 11 * k}rem ${k * 6}rem`; s.style.rotate = `${(1 - i) * 13 * k}deg`; });
    };
    const measure = () => {
      pins.forEach((p, i) => {
        const h = p.el.offsetHeight;
        p.hold = +(wide.matches ? p.box.dataset.pin : p.box.dataset.pinPhone) * innerHeight;
        p.top = i ? (innerHeight - h) / 2 : Math.min(0, innerHeight - h); // the hero starts at the top of the page, the rest hold in the middle
        p.box.style.height = p.hold ? h + p.hold + 'px' : '';
        p.el.style.position = p.hold ? 'sticky' : ''; p.el.style.top = p.hold ? p.top + 'px' : '';
      });
      const box = hero.getBoundingClientRect(), middle = innerHeight / 2 - pins[0].top, cx = box.width / 2, cy = wide.matches ? middle : box.height * .6;
      shots.forEach(s => {
        s.style.transform = '';
        const r = s.getBoundingClientRect(), x = r.left - box.left + r.width / 2 - cx, y = r.top - box.top + r.height / 2 - cy, d = Math.hypot(x, y) || 1;
        s.fly = [x / d, wide.matches ? y / d : Math.abs(y / d)]; // on phones the photos only fall away from the name
      });
      masthead.style.transform = '';
      const m = masthead.getBoundingClientRect();
      masthead.lift = middle - (m.top - box.top + m.height / 2);
      draw();
    };
    let queued = false, width = innerWidth, height = innerHeight;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } }, { passive: true });
    addEventListener('resize', () => { if (innerWidth !== width || Math.abs(innerHeight - height) > 120) { width = innerWidth; height = innerHeight; measure(); } }); // ignore the phone address bar sliding away
    document.fonts.ready.then(measure);
    addEventListener('load', measure); // pictures are separate files, so measure again once they are in
    measure();
  }

  // Contact form
  const form = $('#form'), status = $('#status'), send = $('button', form);
  const messages = { name: 'Please enter your name.', email: 'Please enter a valid email address.', phone: 'Please enter a valid phone number.' };
  form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); status.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fields = $$('input', form);
    fields.forEach(f => { f.value = f.value.trim(); f.setAttribute('aria-invalid', !f.validity.valid); });
    const bad = fields.find(f => !f.validity.valid);
    if (bad) { status.textContent = messages[bad.name]; bad.focus(); return; }
    if (!form.dataset.endpoint) { status.textContent = 'This form is not connected yet. Please get in touch on Instagram.'; return; }
    send.disabled = true; status.textContent = 'Sending…';
    try {
      const res = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset(); status.textContent = "Thank you! We'll be in touch soon.";
    } catch { status.textContent = 'Something went wrong. Please try again.'; }
    send.disabled = false;
  });
})();
