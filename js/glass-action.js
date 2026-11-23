(() => {
  const controls = document.querySelectorAll('.glass-action');
  if (!controls.length || !CSS.supports('backdrop-filter', 'url(#portfolio-glass-action)')) return;

  const map = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 48">
    <defs>
      <linearGradient id="horizontal"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
      <linearGradient id="vertical" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
    </defs>
    <rect width="160" height="48" rx="24" fill="url(#horizontal)"/>
    <rect width="160" height="48" rx="24" fill="url(#vertical)" style="mix-blend-mode:screen"/>
    <rect x="5" y="4" width="150" height="40" rx="20" fill="#808080" filter="url(#soft)"/>
  </svg>`;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.innerHTML = `<filter id="portfolio-glass-action" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
    <feImage href="data:image/svg+xml,${encodeURIComponent(map).replaceAll("'", '%27')}" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="12" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;
  document.body.prepend(svg);
  controls.forEach(control => control.classList.add('glass-action--refractive'));
})();
