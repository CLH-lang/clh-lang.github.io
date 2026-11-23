(() => {
  const controls = document.querySelectorAll('[data-specular], .resume-dialog button, .viewer-toolbar a, .viewer-toolbar button, .overview-viewer button');
  for (const control of controls) {
    control.classList.add('has-specular');
    const update = (event) => {
      const rect = control.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      control.style.setProperty('--specular-angle', Math.atan2(x, -y) + 'rad');
    };
    control.addEventListener('pointermove', update, { passive: true });
    control.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      update(event);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      control.getAnimations().filter((animation) => animation.id === 'specular-press').forEach((animation) => animation.cancel());
      control.animate([
        { transform: 'scale(.975)', boxShadow: '0 0 22px #9ac9ff65' },
        { transform: 'none', boxShadow: '0 0 0 #9ac9ff00' }
      ], { duration: 360, easing: 'ease-out', id: 'specular-press' });
    });
  }
})();
