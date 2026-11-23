const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const demo = document.querySelector('[data-demo-play]');
if (demo && 'IntersectionObserver' in window) {
  let attempted = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      if (attempted) demo.pause();
      return;
    }
    if (attempted || reduceMotion.matches) return;
    attempted = true;
    demo.play().catch(() => {});
  }, { threshold: .5 });
  observer.observe(demo);
}

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
  document.documentElement.classList.add('reveal-ready');
}

const viewer = document.querySelector('#viewer');
const viewerImage = viewer.querySelector('img');
const originalLink = viewer.querySelector('.original');
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => {
  if (event.target === viewer) viewer.close();
});
document.querySelectorAll('.figure').forEach((figure) => {
  figure.addEventListener('click', () => {
    const image = figure.querySelector('img');
    viewerImage.src = image.src;
    viewerImage.alt = image.alt;
    originalLink.href = image.src;
    viewer.showModal();
  });
});

const chapters = [...document.querySelectorAll('.chapters a')];
if (chapters.length) {
  const headings = chapters.map((link) => document.querySelector(link.hash));
  const updateChapter = () => {
    const active = headings.findLastIndex((section) => section.getBoundingClientRect().top <= 150);
    chapters.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', updateChapter, { passive: true });
  updateChapter();
}

const canvas = document.querySelector('#particles');
const context = canvas?.getContext('2d');
if (context) {
  const colors = ['#e4c9ff', '#9670fc', '#6098ff', '#f4b6d7', '#d6eeff'];
  const particles = Array.from({ length: 940 }, (_, index) => ({
    angle: index * 2.39996,
    band: Math.random(),
    drift: Math.random() - 0.5,
    size: 0.8 + Math.random() * 3,
    color: colors[index % colors.length],
  }));
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let started = performance.now();
  const draw = (now) => {
    const { width, height } = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    const mobile = width < 680;
    const radius = Math.min(width * (mobile ? .42 : .24), height * .38);
    const time = reduceMotion.matches ? 2 : (now - started) / 1000;
    const scatter = Math.max(0, 1 - time / 1.75) ** 2;
    for (const particle of particles) {
      const angle = particle.angle + time * .16;
      const distance = radius * (.48 + particle.band * .53 + scatter * 1.8);
      const ripple = Math.sin(angle * 3 + time * .8) * radius * .11;
      const x = width * (mobile ? .53 : .76) + Math.cos(angle) * (distance + ripple) + pointerX * 21;
      const y = height * (mobile ? .28 : .49) + Math.sin(angle) * distance * .72 + particle.drift * radius * .33 + pointerY * 21;
      context.globalAlpha = .26 + particle.band * .58;
      context.fillStyle = particle.color;
      context.fillRect(x, y, particle.size, particle.size * .74);
    }
    if (!reduceMotion.matches && !document.hidden && canvas.getBoundingClientRect().bottom > 0) {
      frame = requestAnimationFrame(draw);
    } else frame = 0;
  };
  const resume = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  canvas.parentElement.addEventListener('pointermove', (event) => {
    if (reduceMotion.matches || event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - .5;
    pointerY = (event.clientY - bounds.top) / bounds.height - .5;
  });
  addEventListener('resize', resume);
  addEventListener('scroll', resume, { passive: true });
  document.addEventListener('visibilitychange', resume);
  reduceMotion.addEventListener('change', () => {
    started = performance.now();
    pointerX = 0;
    pointerY = 0;
    resume();
  });
  resume();
}
