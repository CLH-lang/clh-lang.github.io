(() => {
  const wall = document.querySelector('.interface-wall');
  if (!wall) return;

  const section = wall.closest('.interface-overview');
  const panels = [...wall.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.createElement('dialog');
  const close = document.createElement('button');
  const image = document.createElement('img');
  viewer.className = 'overview-viewer';
  viewer.setAttribute('aria-label', '查看项目界面');
  close.type = 'button';
  close.textContent = '关闭 ×';
  viewer.append(close, image);
  document.body.append(viewer);
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });

  let frame = 0;
  let drag;
  let dragged = false;

  const edgeHold = 48;
  const scrollRatio = .8;
  const horizontalRange = () => Math.max(0, wall.scrollWidth - wall.clientWidth);
  const pinned = () => section.classList.contains('is-pinned-overview');

  function sizeSection() {
    const distance = horizontalRange();
    const enabled = !reduced.matches && distance > 1;
    section.classList.toggle('is-pinned-overview', enabled);
    section.style.setProperty('--overview-travel', enabled ? (distance * scrollRatio + edgeHold * 2) + 'px' : '0px');
    schedule();
  }

  function moveTo(left) {
    const distance = horizontalRange();
    const position = Math.max(0, Math.min(distance, left));
    if (!pinned()) {
      wall.scrollLeft = position;
      return;
    }
    const top = window.scrollY + section.getBoundingClientRect().top;
    const target = top + edgeHold + position * scrollRatio;
    const lenis = window.ResumeSite?.lenis;
    if (lenis) lenis.scrollTo(target, { immediate: true });
    else window.scrollTo({ top: target, behavior: 'instant' });
    schedule();
  }

  function draw() {
    frame = 0;
    if (pinned()) {
      const travel = -section.getBoundingClientRect().top - edgeHold;
      const position = Math.max(0, Math.min(horizontalRange(), travel / scrollRatio));
      if (Math.abs(wall.scrollLeft - position) > .5) wall.scrollLeft = position;
    }
    const center = wall.scrollLeft + wall.clientWidth / 2;
    panels.forEach((panel) => {
      const distance = (panel.offsetLeft + panel.offsetWidth / 2 - center) / Math.max(1, panel.offsetWidth * 2);
      const bend = reduced.matches ? 0 : Math.max(-1, Math.min(1, distance));
      panel.style.setProperty('--bend', bend);
      panel.style.setProperty('--curve', Math.abs(bend));
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  panels.forEach((panel, index) => {
    const thumbnail = panel.querySelector('img');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', '放大查看' + thumbnail.alt);
    panel.append(button);
    button.append(thumbnail);
    button.addEventListener('click', (event) => {
      if (dragged && event.detail) return;
      image.src = thumbnail.src;
      image.alt = thumbnail.alt;
      viewer.showModal();
    });
    button.addEventListener('keydown', (event) => {
      const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
      if (!direction) return;
      event.preventDefault();
      const next = panels[Math.max(0, Math.min(panels.length - 1, index + direction))];
      moveTo(next.offsetLeft + (next.offsetWidth - wall.clientWidth) / 2);
      next.querySelector('button').focus({ preventScroll: true });
    });
  });

  wall.classList.add('is-flex-carousel');
  wall.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(sizeSection).observe(wall);
  reduced.addEventListener('change', sizeSection);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', sizeSection, { passive: true });
  sizeSection();
  schedule();

  wall.addEventListener('pointerdown', (event) => {
    dragged = false;
    if (event.pointerType === 'touch' || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, left: wall.scrollLeft };
  });
  wall.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (!dragged && Math.abs(delta) < 6) return;
    if (!dragged) wall.setPointerCapture(event.pointerId);
    dragged = true;
    wall.classList.add('is-moving');
    moveTo(drag.left - delta);
  });
  function endDrag() {
    drag = undefined;
    wall.classList.remove('is-moving');
  }
  wall.addEventListener('pointerup', endDrag);
  wall.addEventListener('pointercancel', endDrag);
  wall.addEventListener('lostpointercapture', endDrag);
  wall.addEventListener('pointerleave', () => { if (!dragged) endDrag(); });
  wall.addEventListener('dragstart', (event) => event.preventDefault());
})();
