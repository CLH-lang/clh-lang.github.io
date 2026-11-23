(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-border-glow]').forEach((card) => {
    function follow(event) {
      if (event.pointerType === 'touch' || reduced.matches) return;
      const bounds = card.getBoundingClientRect();
      const halfWidth = bounds.width / 2;
      const halfHeight = bounds.height / 2;
      if (!halfWidth || !halfHeight) return;
      const dx = event.clientX - bounds.left - halfWidth;
      const dy = event.clientY - bounds.top - halfHeight;
      const edge = Math.min(1, Math.max(Math.abs(dx) / halfWidth, Math.abs(dy) / halfHeight));
      const angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      card.style.setProperty('--cursor-angle', `${angle}deg`);
      card.style.setProperty('--edge-glow', Math.max(0, (edge - .7) / .3).toFixed(3));
    }

    card.addEventListener('pointerenter', follow);
    card.addEventListener('pointermove', follow);
    card.addEventListener('pointerleave', () => card.style.removeProperty('--edge-glow'));
  });
})();
