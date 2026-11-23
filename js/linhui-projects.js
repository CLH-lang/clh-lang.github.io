(() => {
  const section = document.querySelector('.lh-selected-projects');
  if (!section) return;

  const folders = [...section.querySelectorAll('.lh-project-folder')];
  const stage = section.querySelector('.lh-project-stage');
  const count = section.querySelector('.lh-project-count');
  let current = 0;
  let touchX;

  function select(index) {
    current = (index + folders.length) % folders.length;
    folders.forEach((folder, i) => {
      const offset = (i - current + folders.length) % folders.length;
      folder.dataset.position = offset === 2 ? -1 : offset;
    });
    count.textContent = '0' + (current + 1) + ' / 0' + folders.length;
  }

  section.querySelectorAll('[data-project-step]').forEach((button) => {
    button.addEventListener('click', () => select(current + Number(button.dataset.projectStep)));
  });
  folders.forEach((folder, index) => {
    folder.addEventListener('click', (event) => {
      if (event.target.closest('a') || index === current) return;
      select(index);
    });
  });
  section.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') touchX = event.clientX;
  });
  stage.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || touchX === undefined) return;
    const distance = event.clientX - touchX;
    touchX = undefined;
    if (Math.abs(distance) > 45) select(current + (distance < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { touchX = undefined; });
})();
