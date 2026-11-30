(() => {
  const tour = document.getElementById('factory-walkthrough');
  const frame = tour.querySelector('iframe');
  const toggle = tour.querySelector('[data-tour-expand]');
  const label = toggle.querySelector('span');
  let pendingPuzzle;
  let observer;
  let readingPosition = 0;

  function selectPuzzle() {
    const main = frame.contentDocument?.querySelector('main');
    if (!main || !pendingPuzzle) return;
    const target = new URL(frame.src);
    target.hash = pendingPuzzle;
    if (frame.contentWindow.location.href !== target.href) frame.contentWindow.location.replace(target.href);
    pendingPuzzle = undefined;
  }

  function setExpanded(expanded) {
    tour.classList.toggle('is-expanded', expanded);
    frame.contentDocument?.documentElement.classList.toggle('tour-wide', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    label.textContent = expanded ? toggle.dataset.close : toggle.dataset.open;
    if (!expanded) {
      toggle.focus({preventScroll: true});
      window.scrollTo({top: readingPosition, behavior: 'instant'});
    }
  }
  toggle.addEventListener('click', async () => {
    if (document.fullscreenElement === tour) {
      await document.exitFullscreen();
    } else if (tour.classList.contains('is-expanded')) {
      setExpanded(false);
    } else {
      readingPosition = window.scrollY;
      try {
        await tour.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === tour || tour.classList.contains('is-expanded')) {
      setExpanded(document.fullscreenElement === tour);
    }
  });
  function handleEscape(event) {
    if (event.key === 'Escape' && !document.fullscreenElement && tour.classList.contains('is-expanded')) {
      setExpanded(false);
    }
  }
  document.addEventListener('keydown', handleEscape);

  function connect() {
    const doc = frame.contentDocument;
    const main = doc?.querySelector('main');
    if (!main) return;
    doc.documentElement.classList.toggle('tour-wide', tour.classList.contains('is-expanded'));
    doc.addEventListener('keydown', handleEscape);
    observer?.disconnect();
    observer = new ResizeObserver(() => {
      if (!tour.classList.contains('is-expanded')) {
        frame.style.setProperty('--tour-height', Math.ceil(main.getBoundingClientRect().height) + 'px');
      }
    });
    observer.observe(main);
    selectPuzzle();
  }
  document.querySelectorAll('a[data-tour-start]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      frame.loading = 'eager';
      pendingPuzzle = link.dataset.tourStart;
      selectPuzzle();
    });
  });
  frame.addEventListener('load', connect);
  connect();
})();
