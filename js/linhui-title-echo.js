(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const palette = ['#715034', '#88603d', '#a47c4d', '#bb935f', '#caa778', '#dbc09a'];
  const titles = document.querySelectorAll('main h1, main h2, footer h2');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || reducedMotion.matches) continue;
      entry.target.dispatchEvent(new Event('title-echo-enter'));
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.3 });

  for (const title of titles) {
    if (title.classList.contains('lh-visually-hidden')) continue;

    const front = document.createElement('b');
    front.className = 'lh-title-echo__front';
    front.append(...title.childNodes);
    const copies = palette.map((color, index) => {
      const copy = front.cloneNode(true);
      copy.className = 'lh-title-echo__copy';
      copy.setAttribute('aria-hidden', 'true');
      copy.style.setProperty('--lh-echo-color', color);
      copy.style.setProperty('--lh-echo-blur', `${index * 0.25}px`);
      copy.style.setProperty('--lh-echo-lag', `${220 + index * 55}ms`);
      return copy;
    });
    title.classList.add('lh-title-echo');
    title.append(...copies.slice().reverse(), front);

    title.addEventListener('title-echo-enter', () => {
      copies.forEach((copy, index) => {
        copy.animate([
          { transform: `translateX(${12 * (index + 1)}px)`, opacity: 0.72 ** (index + 1) },
          { transform: 'translateX(0)', opacity: 0 }
        ], { duration: 520 + index * 62, easing: 'cubic-bezier(.2,.7,.25,1)' });
      });
    });
    observer.observe(title);

    let fadeTimer;
    const settle = () => {
      front.style.translate = '';
      for (const copy of copies) {
        copy.style.translate = '';
        copy.style.opacity = '';
      }
    };
    title.addEventListener('pointerleave', () => {
      clearTimeout(fadeTimer);
      settle();
    });
    title.addEventListener('pointermove', event => {
      if (!hover.matches || reducedMotion.matches) return;
      const bounds = title.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      front.style.translate = `${x * 20}px ${y * 12}px`;
      copies.forEach((copy, index) => {
        copy.style.translate = `${x * (12 - index * 8)}px ${y * (8 - index * 5)}px`;
        copy.style.opacity = String(0.72 ** (index + 1));
      });
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(settle, 180);
    });

    const bursts = [];
    title.addEventListener('click', event => {
      if (reducedMotion.matches) return;
      const bounds = title.getBoundingClientRect();
      const origin = `${event.clientX - bounds.left}px ${event.clientY - bounds.top}px`;
      if (bursts.length >= 4) bursts.shift().forEach(copy => copy.remove());
      const burst = copies.filter((_, index) => index % 2 === 0).map((source, index) => {
        const copy = source.cloneNode(true);
        copy.style.transformOrigin = origin;
        copy.style.translate = '';
        copy.style.opacity = '0';
        title.insertBefore(copy, front);
        const animation = copy.animate([
          { transform: 'scale(1)', opacity: 0 },
          { transform: 'scale(1.04)', opacity: 0.5, offset: 0.14 },
          { transform: 'scale(1.28)', opacity: 0 }
        ], { duration: 1100, delay: index * 80, easing: 'ease-out' });
        animation.onfinish = () => copy.remove();
        return copy;
      });
      bursts.push(burst);
    });
  }
})();
