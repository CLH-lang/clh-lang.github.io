(() => {
  const stack = document.querySelector('.experience-photos');
  if (!stack) return;

  const cards = [...stack.querySelectorAll('.experience-photo')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let drag;
  let moved = false;

  function arrange() {
    cards.forEach((card, index) => {
      card.style.setProperty('--slot', index);
      card.tabIndex = index === 0 ? 0 : -1;
    });
  }

  function advance(card, x = -stack.clientWidth * .32, y = -stack.clientWidth * .13) {
    if (card !== cards[0]) return;
    cards.push(cards.shift());
    arrange();
    if (!reduced.matches) {
      card.animate([
        { translate: x + 'px ' + y + 'px', rotate: '-8deg' },
        { translate: '0 0', rotate: '0deg' }
      ], { duration: 540, easing: 'cubic-bezier(.18,.78,.26,1)' });
    }
    if (document.activeElement === card) cards[0].focus({ preventScroll: true });
  }

  stack.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target !== cards[0]) return;
    moved = false;
    drag = { id: event.pointerId, card: cards[0], startX: event.clientX, startY: event.clientY, x: 0, y: 0 };
    drag.card.setPointerCapture(event.pointerId);
  });
  stack.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    drag.x = event.clientX - drag.startX;
    drag.y = event.clientY - drag.startY;
    moved ||= Math.hypot(drag.x, drag.y) > 8;
    if (moved && !reduced.matches) {
      drag.card.classList.add('is-dragging');
      drag.card.style.translate = drag.x + 'px ' + drag.y + 'px';
    }
  });

  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    const { card, x, y } = drag;
    drag = undefined;
    card.classList.remove('is-dragging');
    card.style.removeProperty('translate');
    if (event.type === 'pointerup' && Math.hypot(x, y) > Math.min(100, stack.clientWidth * .18)) {
      advance(card, x, y);
    } else if (moved && !reduced.matches) {
      card.animate([{ translate: x + 'px ' + y + 'px' }, { translate: '0 0' }],
        { duration: 320, easing: 'cubic-bezier(.2,.75,.3,1)' });
    }
  }

  stack.addEventListener('pointerup', finish);
  stack.addEventListener('pointercancel', finish);
  stack.addEventListener('lostpointercapture', finish);
  stack.addEventListener('click', (event) => {
    if (event.detail === 0 || !moved) advance(event.target.closest('.experience-photo'));
    moved = false;
  });
  arrange();

  let visible = false;
  let timer;
  function schedule() {
    clearInterval(timer);
    if (!visible || reduced.matches || document.hidden || stack.matches(':hover, :focus-within')) return;
    timer = setInterval(() => {
      if (!drag) advance(cards[0]);
    }, 4000);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(stack);
  for (const event of ['pointerenter', 'pointerleave', 'focusin', 'focusout']) {
    stack.addEventListener(event, () => requestAnimationFrame(schedule));
  }
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
})();
