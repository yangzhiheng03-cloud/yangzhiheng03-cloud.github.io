(() => {
  const tour = document.getElementById('factory-walkthrough');
  const frame = tour.querySelector('iframe');
  const toggle = tour.querySelector('[data-tour-expand]');
  const label = toggle.querySelector('span');
  const plan = document.getElementById('plan-detail');
  const pins = document.querySelectorAll('[data-plan-puzzle]');
  const frames = [frame, plan];
  function syncTheme() {
    for (const panel of frames) {
      const root = panel.contentDocument?.documentElement;
      if (root) root.dataset.theme = document.documentElement.dataset.theme || 'light';
    }
  }
  new MutationObserver(syncTheme).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
  let readingPosition = 0;

  function select(panel, id) {
    panel.loading = 'eager';
    if (!panel.hasAttribute('data-connected')) {
      panel.dataset.pending = id;
      return;
    }
    panel.contentWindow.dispatchEvent(new CustomEvent('puzzleselect', {detail:id}));
  }

  function pauseOthers(current) {
    for (const video of document.querySelectorAll('main video')) {
      if (current !== video && !video.paused) video.pause();
    }
    for (const panel of frames) {
      if (panel !== current) panel.contentDocument?.querySelector('#gameplay')?.pause();
    }
  }
  document.addEventListener('play', event => pauseOthers(event.target), true);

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

  function align(panel, target) {
    if (panel === frame && tour.classList.contains('is-expanded')) return;
    const rect = panel.getBoundingClientRect();
    const margin = innerWidth <= 900 ? 134 : 90;
    const y = target ? rect.top + target.getBoundingClientRect().top : rect.top;
    if (y < margin || y > margin + 48) window.scrollBy({top:y - margin, behavior:'instant'});
  }

  function connect(panel) {
    const doc = panel.contentDocument;
    const main = doc?.querySelector('main');
    if (!main || doc.readyState !== 'complete' || main.dataset.connected) return;
    main.dataset.connected = panel.dataset.connected = 'true';
    doc.documentElement.classList.toggle('tour-wide', panel === frame && tour.classList.contains('is-expanded'));
    syncTheme();
    doc.addEventListener('keydown', handleEscape);
    const resize = () => {
      if (panel === frame && tour.classList.contains('is-expanded')) return;
      panel.style.setProperty('--tour-height', Math.ceil(main.getBoundingClientRect().height) + 'px');
    };
    new ResizeObserver(resize).observe(main);
    panel.addEventListener('puzzlechange', event => {
      const closed = event.detail === 'map';
      if (panel === plan) {
        const previous = document.querySelector('[data-plan-puzzle][aria-expanded="true"]');
        for (const pin of pins) pin.setAttribute('aria-expanded', String(pin.dataset.planPuzzle === event.detail));
        plan.hidden = closed;
        if (closed) {
          previous?.focus({preventScroll:true});
          previous?.scrollIntoView({block:'center',behavior:'instant'});
          return;
        }
      }
      resize();
      align(panel, closed ? null : doc.getElementById('puzzle-detail'));
    });
    if (panel.dataset.pending) {
      select(panel, panel.dataset.pending);
      delete panel.dataset.pending;
    }
  }
  for (const pin of pins) {
    pin.addEventListener('click', () => {
      plan.hidden = false;
      select(plan, pin.getAttribute('aria-expanded') === 'true' ? 'map' : pin.dataset.planPuzzle);
    });
  }
  document.querySelectorAll('a[data-tour-start]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      frame.loading = 'eager';
      if (frame.hasAttribute('data-connected') && frame.contentDocument.body.dataset.view !== 'map') {
        select(frame, link.dataset.tourStart);
      }
    });
  });
  for (const panel of frames) {
    panel.addEventListener('puzzleplay', () => pauseOthers(panel));
    panel.addEventListener('load', () => connect(panel));
    connect(panel);
  }
})();
