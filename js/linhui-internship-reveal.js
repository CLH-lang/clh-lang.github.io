(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('zh-CN', { granularity: 'word' })
    : null;

  const entries = [...document.querySelectorAll('[data-scroll-reveal]')].map((element) => {
    let pieces = [element];
    if (element.dataset.scrollReveal === 'words' && element.childNodes.length === 1) {
      const text = element.textContent;
      const words = segmenter ? [...segmenter.segment(text)].map(({ segment }) => segment) : text.split(/(\s+)/);
      element.setAttribute('aria-label', text);
      pieces = [];
      element.replaceChildren(...words.map((word) => {
        if (!word.trim()) return document.createTextNode(word);
        const piece = document.createElement('span');
        piece.textContent = word;
        piece.setAttribute('aria-hidden', 'true');
        pieces.push(piece);
        return piece;
      }));
    }
    return { element, pieces, last: -1 };
  });
  let frame = 0;
  const timeline = [...document.querySelectorAll('[data-timeline-entry]')];

  function render() {
    frame = 0;
    const viewport = innerHeight;
    const scroll = scrollY;
    const finalScroll = Math.max(0, document.documentElement.scrollHeight - viewport);
    const measurements = entries.map(({ element }) => {
      const bounds = element.getBoundingClientRect();
      return { top: bounds.top + scroll, height: element.offsetHeight };
    });
    const railProgress = timeline.map((entry) => {
      const { top, height } = entry.getBoundingClientRect();
      return motion.matches ? 1 : clamp((viewport * .68 - top) / Math.max(1, height));
    });

    entries.forEach(({ element, pieces }, index) => {
      const { top, height } = measurements[index];
      const rawStart = top - viewport;
      const start = Math.max(0, Math.min(finalScroll, rawStart + Math.min(height, viewport) * .2));
      const end = Math.max(start, Math.min(finalScroll, rawStart + height));
      const progress = motion.matches || scroll >= end ? 1 : clamp((scroll - start) / Math.max(1, end - start));
      const entry = entries[index];
      if (progress === entry.last) return;
      entry.last = progress;

      const span = .5;
      const stagger = .05;
      const time = progress * (span + Math.max(0, pieces.length - 1) * stagger);
      pieces.forEach((piece, i) => {
        const t = clamp((time - i * stagger) / span);
        piece.style.opacity = t === 1 ? '' : String(.1 + .9 * t);
        piece.style.filter = t === 1 ? '' : `blur(${4 * (1 - t)}px)`;
      });
      if (element.dataset.scrollReveal === 'words') {
        const rotation = motion.matches || scroll >= end ? 0 : 3 * (1 - clamp((scroll - rawStart) / Math.max(1, end - rawStart)));
        element.style.rotate = rotation ? `${rotation}deg` : '';
      }
    });
    timeline.forEach((entry, index) => {
      const progress = railProgress[index];
      entry.style.setProperty('--rail-fill', `${progress * 100}%`);
      entry.classList.toggle('is-reached', progress > 0);
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  motion.addEventListener('change', schedule);
  render();
})();
