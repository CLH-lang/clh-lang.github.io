(() => {
const opening = document.querySelector('#linhui-opening');
const stage = document.querySelector('.lh-stage');
const cover = document.querySelector('.lh-cover');
const wordmark = document.querySelector('.lh-wordmark');
const video = opening.querySelector('video');
const playButton = opening.querySelector('.lh-play');
video.muted = true;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let introComplete = false;
let coverInView = true;
let playRequest = null;

const shouldPlay = () => introComplete && coverInView && !document.hidden && !reducedMotion.matches;

function playVideo() {
  if (playRequest || !video.paused) return;
  let interrupted = false;
  playRequest = video.play().catch(error => {
    interrupted = error.name === 'AbortError';
    if (!interrupted && shouldPlay()) playButton.hidden = false;
  }).finally(() => {
    playRequest = null;
    if (interrupted && shouldPlay()) updateVideo();
  });
}

function updateVideo() {
  if (shouldPlay()) playVideo();
  else video.pause();
}

function finishIntro() {
  stage.classList.remove('lh-is-preparing', 'lh-is-introducing');
  introComplete = true;
  updateVideo();
}

playButton.addEventListener('click', playVideo);

async function startIntro() {
  if (reducedMotion.matches) {
    finishIntro();
    return;
  }
  stage.classList.add('lh-is-preparing');
  await Promise.allSettled(
    [...stage.querySelectorAll('img')].map((image) => image.decode()),
  );
  if (introComplete) return;
  stage.classList.remove('lh-is-preparing');
  if (reducedMotion.matches) {
    finishIntro();
    return;
  }
  stage.classList.add('lh-is-introducing');
}

wordmark.addEventListener('animationend', finishIntro);
video.addEventListener('playing', () => {
  cover.classList.add('playing');
  playButton.hidden = true;
});
video.addEventListener('error', () => cover.classList.remove('playing'));
document.addEventListener('visibilitychange', updateVideo);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    cover.classList.remove('playing');
    finishIntro();
  } else {
    updateVideo();
  }
});

if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    coverInView = entry.isIntersecting;
    document.body.classList.toggle('lh-opening-in-view', coverInView);
    updateVideo();
  }, { threshold: .05 }).observe(stage);
}

startIntro().catch(finishIntro);
setTimeout(() => { if (!introComplete) finishIntro(); }, 6000);

let scrollFrame = 0;
let previousProgress;
const syncScroll = () => {
  scrollFrame = 0;
  const progress = reducedMotion.matches ? 0 : Math.max(0, Math.min(1, -opening.getBoundingClientRect().top / stage.clientHeight));
  if (progress === previousProgress) return;
  previousProgress = progress;
  stage.style.setProperty('--exit', progress);
};
const scheduleScroll = () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(syncScroll);
};
addEventListener('scroll', scheduleScroll, { passive: true });
addEventListener('resize', scheduleScroll);
reducedMotion.addEventListener('change', scheduleScroll);
syncScroll();
})();
