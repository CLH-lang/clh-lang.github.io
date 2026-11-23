(() => {
  const nav = document.querySelector('.lh-island');
  if (!nav) return;

  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((link) => document.querySelector(link.hash));
  const pill = nav.querySelector('.lh-island-pill');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let frame = 0;

  function update() {
    frame = 0;
    const next = Math.max(0, sections.findLastIndex((section) =>
      section.getBoundingClientRect().top <= innerHeight * .34
    ));
    const link = links[next];
    nav.style.setProperty('--island-x', link.offsetLeft + 'px');
    nav.style.setProperty('--island-width', link.offsetWidth + 'px');
    if (active === next) return;
    links[active]?.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'location');
    if (active >= 0 && !reduced.matches) {
      pill.getAnimations().filter((animation) => animation.id === 'island-stretch').forEach((animation) => animation.cancel());
      pill.animate([{ scale: '1' }, { scale: '1.22 .88', offset: .42 }, { scale: '1' }],
        { id: 'island-stretch', duration: 400, easing: 'ease-out' });
    }
    active = next;
    nav.classList.add('is-ready');
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(nav);
  update();
})();
