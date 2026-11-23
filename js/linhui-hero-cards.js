(() => {
const cards = document.querySelectorAll('.lh-hero-card');
function bringForward(card) {
  for (const item of card.parentElement.children) item.classList.toggle('is-front', item === card);
}

for (const card of cards) {
  let offsetX = 0;
  let offsetY = 0;
  let drag;
  const limit = (value) => Math.max(-56, Math.min(56, value));
  card.addEventListener('click', () => bringForward(card));
  card.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    bringForward(card);
    drag = { id: event.pointerId, x: event.clientX - offsetX, y: event.clientY - offsetY };
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    offsetX = limit(event.clientX - drag.x);
    offsetY = limit(event.clientY - drag.y);
    card.style.setProperty('--drag-x', `${offsetX}px`);
    card.style.setProperty('--drag-y', `${offsetY}px`);
  });
  card.addEventListener('lostpointercapture', () => { drag = undefined; });
}

})();

(() => {
  const link = document.querySelector('.lh-resume-link');
  const dialog = document.querySelector('.lh-resume-dialog');
  if (!link || !dialog?.showModal) return;
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.querySelector('img').src = link.href;
    dialog.showModal();
  });
})();
