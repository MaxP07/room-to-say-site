document.querySelectorAll('[data-year]').forEach(element => {
  element.textContent = String(new Date().getFullYear());
});
document.getElementById('print-prompts')?.addEventListener('click', () => window.print());
document.querySelectorAll('[data-language-switch]').forEach(select => {
  select.addEventListener('change', () => {
    const target = select.selectedOptions[0]?.value;
    if (target?.startsWith('/') && !target.startsWith('//')) window.location.assign(target);
  });
});

// Illustrative hero previews. All content stays in the page; no requests or saved preferences.
document.querySelectorAll('[data-preview-carousel]').forEach(carousel => {
  const slides = [...carousel.querySelectorAll('[data-preview-slide]')];
  const dots = [...carousel.querySelectorAll('[data-preview-to]')];
  const toggle = carousel.querySelector('[data-preview-toggle]');
  const announcement = carousel.querySelector('[data-preview-announcement]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !reducedMotion.matches;
  let hovered = false;
  let focused = false;
  let inView = !('IntersectionObserver' in window);
  let timer;

  function schedule() {
    window.clearTimeout(timer);
    if (playing && !hovered && !focused && inView && !document.hidden) {
      timer = window.setTimeout(() => show(current + 1), 7000);
    }
  }

  function updateToggle() {
    toggle.textContent = playing ? carousel.dataset.previewPause : carousel.dataset.previewPlay;
    toggle.setAttribute('aria-label', toggle.textContent);
    carousel.dataset.previewPlaying = String(playing);
  }

  function show(index, manual = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      if (i === current) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (manual) {
      playing = false;
      updateToggle();
      announcement.textContent = carousel.dataset.previewStatus
        .replace('{number}', String(current + 1))
        .replace('{total}', String(slides.length))
        .replace('{name}', slides[current].dataset.previewName);
    }
    schedule();
  }

  carousel.querySelector('[data-preview-prev]').addEventListener('click', () => show(current - 1, true));
  carousel.querySelector('[data-preview-next]').addEventListener('click', () => show(current + 1, true));
  dots.forEach(dot => dot.addEventListener('click', () => show(Number(dot.dataset.previewTo), true)));
  toggle.addEventListener('click', () => {
    playing = !playing;
    // An explicit Play request resumes even while its button still has focus.
    if (playing) { focused = false; hovered = false; }
    updateToggle();
    schedule();
  });
  carousel.addEventListener('mouseenter', () => { hovered = true; schedule(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', () => { focused = true; schedule(); });
  carousel.addEventListener('focusout', () => {
    queueMicrotask(() => {
      focused = carousel.contains(document.activeElement);
      schedule();
    });
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) playing = false;
    updateToggle();
    schedule();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting && entries[0].intersectionRatio >= 0.2;
      schedule();
    }, { threshold: [0, 0.2] });
    observer.observe(carousel);
  }
  carousel.querySelector('[data-preview-controls]').hidden = false;
  updateToggle();
  schedule();
});
