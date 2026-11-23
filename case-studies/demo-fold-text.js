(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  function unfold(target) {
    if (motion.matches) return;

    const original = target.textContent;
    const heading = target.closest('h2');
    heading.setAttribute('aria-label', heading.textContent);
    const letters = [];
    const content = document.createElement('span');
    content.setAttribute('aria-hidden', 'true');

    for (const part of original.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        content.append(part);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'demo-fold-word';
      for (const character of part) {
        const letter = document.createElement('span');
        letter.className = 'demo-fold-letter';
        letter.textContent = character;
        word.append(letter);
        letters.push(letter);
      }
      content.append(word);
    }
    target.replaceChildren(content);

    const animations = letters.map((letter, index) => letter.animate([
      { transform: 'rotateX(-92deg)', opacity: 0, filter: 'brightness(.55)' },
      { transform: 'rotateX(-18deg)', opacity: .8, filter: 'brightness(.9)', offset: .38 },
      { transform: 'rotateX(0deg)', opacity: 1, filter: 'brightness(1)' }
    ], { duration: 650, delay: index * 45, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' }));

    const stop = () => animations.forEach(animation => animation.finish());
    motion.addEventListener('change', stop, { once: true });
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      motion.removeEventListener('change', stop);
      target.textContent = original;
    });
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      unfold(entry.target);
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -12% 0px' });

  document.querySelectorAll('[data-demo-fold]').forEach(target => observer.observe(target));
})();
