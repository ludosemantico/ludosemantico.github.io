const lightbox = document.querySelector('#lightbox');
const carousel = document.querySelector('.home-carousel');
if (carousel) {
  const slides = [...carousel.querySelectorAll('.carousel-slide')];
  const toggle = carousel.querySelector('[data-action="toggle"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let timer;

  function schedule() {
    window.clearTimeout(timer);
    if (playing && !hovered && !focused && !document.hidden) timer = window.setTimeout(() => show(current + 1), 5000);
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.tabIndex = active ? 0 : -1;
    });
    schedule();
  }

  function updateToggle() {
    toggle.textContent = playing ? 'Ⅱ' : '▶';
    toggle.setAttribute('aria-label', playing ? carousel.dataset.pauseLabel : carousel.dataset.playLabel);
    schedule();
  }

  carousel.querySelector('[data-action="previous"]').addEventListener('click', () => show(current - 1));
  carousel.querySelector('[data-action="next"]').addEventListener('click', () => show(current + 1));
  toggle.addEventListener('click', () => { playing = !playing; updateToggle(); });
  carousel.addEventListener('pointerenter', () => { hovered = true; schedule(); });
  carousel.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', () => { focused = true; schedule(); });
  carousel.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) { focused = false; schedule(); } });
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  reducedMotion.addEventListener('change', (event) => { if (event.matches) { playing = false; updateToggle(); } });
  document.addEventListener('visibilitychange', schedule);
  carousel.classList.add('is-ready');
  updateToggle();
}
const videos = document.querySelectorAll('video');
videos.forEach((video) => {
  video.addEventListener('play', () => {
    videos.forEach((other) => { if (other !== video) other.pause(); });
  });
});
if (lightbox && typeof lightbox.showModal === 'function') {
  const image = lightbox.querySelector('img');
  const caption = lightbox.querySelector('.dialog-caption');
  document.querySelectorAll('a[data-lightbox]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      image.src = link.href;
      image.alt = link.querySelector('img')?.alt || '';
      caption.textContent = link.dataset.lightbox || '';
      lightbox.showModal();
    });
  });
  lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => { if (!lightbox.open) image.removeAttribute('src'); });
}
