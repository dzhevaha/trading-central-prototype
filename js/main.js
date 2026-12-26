(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 1023px)');
  const hero = $('#hero');

  /* Links have no real destination in the prototype */
  document.addEventListener('click', (e) => {
    if (e.target.closest('a[href="#"]')) e.preventDefault();
  });

  /* Illustrations keep their Figma coordinates and scale to the space they get */
  const fit = new ResizeObserver((items) => items.forEach(({ target, contentRect }) => {
    const stage = $('[data-stage]', target);
    const k = contentRect.width / stage.dataset.stage;
    stage.style.setProperty('--k', k);
    if (!target.matches('.hero-art')) {
      target.style.height = getComputedStyle(stage).transform === 'none' ? '' : stage.offsetHeight * k + 'px';
    }
  }));
  $$('[data-stage]').forEach((s) => fit.observe(s.parentElement));

  /* Hero: play the unfolding */
  const play = () => {
    hero.classList.remove('play');
    void hero.offsetWidth;
    hero.classList.add('play');
  };
  const ready = Promise.all($$('.hero-stack img').filter((i) => i.offsetParent).map((i) => i.decode().catch(() => {})));
  Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]).then(play);

  /* Hero version switch (prototype only) */
  const demo = $('.demo');
  if (params.has('clean')) demo.remove();
  const mark = () => $$('button', demo).forEach((b) => b.setAttribute('aria-pressed', b.dataset.set === root.dataset.hero));
  mark();
  demo.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    root.dataset.hero = b.dataset.set;
    if (b.dataset.set === 'light') params.set('hero', 'light'); else params.delete('hero');
    try { history.replaceState(null, '', location.pathname + (params.size ? '?' + params : '')); } catch (_) { /* opened from disk */ }
    mark();
    scrollTo({ top: 0 });
    play();
  });

  /* Hero layers follow the pointer a little */
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    const depth = [[$('.layer-phone'), 3], [$('.layer-1'), 3], [$('.layer-2'), 8], [$('.layer-3'), 14]];
    hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth - .5;
      const y = e.clientY / hero.offsetHeight - .5;
      depth.forEach(([el, d]) => { el.style.translate = `${(-x * d).toFixed(1)}px ${(-y * d).toFixed(1)}px`; });
    });
    hero.addEventListener('pointerleave', () => depth.forEach(([el]) => { el.style.translate = ''; }));
  }

  /* Sections appear once, on first contact */
  const seen = new IntersectionObserver((items) => items.forEach(({ target, isIntersecting, boundingClientRect: r }) => {
    if (!isIntersecting && r.bottom > 0) return;
    target.classList.add('is-in');
    seen.unobserve(target);
    if (target.matches('.card')) setTimeout(() => target.classList.add('is-done'), 1700);
  }), { rootMargin: '0px 0px -14% 0px' });
  $$('[data-in]').forEach((el) => seen.observe(el));
  /* The very bottom of the page can never reach the trigger line */
  addEventListener('scroll', () => {
    if (innerHeight + scrollY >= root.scrollHeight - 4) $$('[data-in]:not(.is-in)').forEach((el) => el.classList.add('is-in'));
  }, { passive: true });

  /* Header */
  const header = $('#header');
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('is-stuck', y > hero.offsetHeight - header.offsetHeight);
    if (Math.abs(y - last) > 6) {
      header.classList.toggle('is-hidden', y > last && y > 160);
      last = y;
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = $('.burger');
  const menu = (open) => {
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.addEventListener('click', () => menu(!root.classList.contains('menu-open')));
  $('#nav').addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });
  mobile.addEventListener('change', () => menu(false));

  /* Carousels share the arrows logic */
  const behavior = () => (calm.matches ? 'auto' : 'smooth');
  const carousel = (view, prev, next, move) => {
    const sync = () => {
      const max = view.scrollWidth - view.clientWidth;
      prev.disabled = view.scrollLeft < 2;
      next.disabled = view.scrollLeft > max - 2;
    };
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    view.addEventListener('scroll', sync, { passive: true });
    new ResizeObserver(sync).observe(view);
    sync();
    return sync;
  };

  /* Tabs */
  const view = $('.tabs-view');
  const tabs = $$('.tab', view);
  const centre = (tab, b) => view.scrollTo({ left: tab.offsetLeft + tab.offsetWidth / 2 - view.clientWidth / 2, behavior: b || behavior() });
  const nearest = () => {
    const mid = view.scrollLeft + view.clientWidth / 2;
    return tabs.reduce((best, t, i) => (Math.abs(t.offsetLeft + t.offsetWidth / 2 - mid) < Math.abs(tabs[best].offsetLeft + tabs[best].offsetWidth / 2 - mid) ? i : best), 0);
  };
  const [tPrev, tNext] = $$('.arrow', $('#tabs'));
  carousel(view, tPrev, tNext, (dir) => {
    if (mobile.matches) centre(tabs[Math.max(0, Math.min(tabs.length - 1, nearest() + dir))]);
    else view.scrollBy({ left: dir * view.clientWidth * .5, behavior: behavior() });
  });
  const fade = () => {
    if (mobile.matches) { view.style.removeProperty('--l'); view.style.removeProperty('--r'); return; }
    view.style.setProperty('--l', tPrev.disabled ? '0%' : '8%');
    view.style.setProperty('--r', tNext.disabled ? '0%' : '8%');
  };
  view.addEventListener('scroll', fade, { passive: true });
  view.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    tabs.forEach((t) => t.removeAttribute('aria-current'));
    tab.setAttribute('aria-current', 'page');
    centre(tab);
  });
  const place = () => { if (mobile.matches) centre($('.tab[aria-current]'), 'instant'); else view.scrollLeft = 0; fade(); };
  mobile.addEventListener('change', place);
  document.fonts.ready.then(place);

  /* Cards */
  const cards = $('#cards');
  const [cPrev, cNext] = $$('.range-arrows .arrow');
  carousel(cards, cPrev, cNext, (dir) => cards.scrollBy({ left: dir * ($('.card').offsetWidth + 12), behavior: behavior() }));

  /* FAQ */
  $$('.faq-item').forEach((item) => $('button', item).addEventListener('click', () => {
    const open = !item.classList.contains('is-open');
    $$('.faq-item.is-open').forEach((o) => { o.classList.remove('is-open'); $('button', o).setAttribute('aria-expanded', 'false'); });
    item.classList.toggle('is-open', open);
    $('button', item).setAttribute('aria-expanded', open);
  }));
})();
