(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const projects = /\/(?:shike|aigc|dragon-boat)\.html$/;
  if (location.protocol !== 'file:' && CSS.supports('view-transition-name', 'project')) return;
  if (location.protocol === 'file:' && projects.test(location.pathname)) {
    document.documentElement.classList.add('local-project-entry');
  }

  const wipe = document.createElement('div');
  wipe.className = 'project-wipe';
  wipe.hidden = true;
  wipe.setAttribute('aria-hidden', 'true');
  document.body.append(wipe);
  let leaving = false;

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || motion.matches ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.target || link.hasAttribute('download')) return;
    const destination = new URL(link.href);
    if (!projects.test(destination.pathname) || destination.origin !== location.origin ||
        destination.pathname === location.pathname) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    wipe.hidden = false;
    wipe.classList.add('is-leaving');
    setTimeout(() => location.assign(destination.href), 380);
  });

  addEventListener('pageshow', () => {
    leaving = false;
    wipe.hidden = true;
    wipe.classList.remove('is-leaving');
  });
})();
