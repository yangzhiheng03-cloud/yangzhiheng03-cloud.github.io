(() => {
  const figure = document.querySelector('.case-recording');
  if (!figure) return;
  const stage = figure.querySelector('.case-stage');
  const video = stage.querySelector('video');
  const poster = stage.querySelector('.case-play-poster');
  const media = video || poster;
  const gameTools = figure.querySelector('.case-game-tools');
  const anchor = document.body.classList.contains('rv-anchor');
  let activeEmbed;
  if (gameTools) {
    // Anchor has a fixed 960 × 600 canvas plus Unity and itch.io controls.
    if (anchor) {
      new ResizeObserver(([entry]) => {
        const frame = stage.querySelector('.anchor-player');
        if (!frame) return;
        const {width, height} = entry.contentRect;
        frame.style.setProperty('--game-scale', Math.min(width / frame.offsetWidth, height / frame.offsetHeight));
      }).observe(stage);
    }
    const expand = gameTools.querySelector('[data-game-fullscreen]');
    expand.hidden = !document.fullscreenEnabled;
    expand.onclick = async () => {
      try {
        await stage.requestFullscreen();
        stage.querySelector('iframe')?.focus({preventScroll:true});
      } catch { expand.hidden = true; }
    };
    gameTools.querySelector('[data-game-close]').onclick = endGame;
  }
  function endGame() {
    stage.querySelector('iframe')?.remove();
    gameTools.hidden = true;
    media.hidden = false;
    activeEmbed?.focus({preventScroll:true});
    activeEmbed = null;
  }
  function showEmbed(control) {
    if (activeEmbed !== control) {
      const frame = document.createElement('iframe');
      frame.src = control.dataset.embed;
      frame.title = control.getAttribute('aria-label') || control.textContent;
      frame.allow = 'autoplay; fullscreen; picture-in-picture; gamepad';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.querySelector('iframe')?.remove();
      video?.pause();
      media.hidden = true;
      if (gameTools) {
        gameTools.hidden = !control.hasAttribute('data-case-game');
        if (!gameTools.hidden && anchor) frame.className = 'anchor-player';
      }
      stage.append(frame);
      activeEmbed = control;
    }
    stage.querySelector('iframe').focus({preventScroll:true});
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.matches('[data-case-demo],[data-case-time]')) {
      event.preventDefault();
      if (video && activeEmbed) endGame();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      figure.scrollIntoView({block:'start', behavior:'instant'});
      if (video) {
        if (link.hasAttribute('data-case-time')) video.currentTime = Number(link.dataset.caseTime);
        video.play().catch(() => video.focus({preventScroll:true}));
      } else showEmbed(poster);
    } else if (link === poster || link.hasAttribute('data-case-game')) {
      event.preventDefault();
      showEmbed(link);
      if (link !== poster) figure.scrollIntoView({block:'start', behavior:'instant'});
    }
  });
  document.addEventListener('play', event => {
    if (event.target.tagName !== 'VIDEO') return;
    document.querySelectorAll('main video').forEach(other => {
      if (other !== event.target && !other.paused) other.pause();
    });
  }, true);
  document.addEventListener('toggle', event => {
    if (!event.target.matches('dialog[open]')) return;
    document.querySelectorAll('main video').forEach(other => {
      if (!other.paused) other.pause();
    });
  }, true);
  // Both dubs use the same timeline, including the short puzzle excerpt.
  if (video) {
    const excerpt = document.querySelector('#factory-footage video');
    const stateKey = 'case-film:' + (excerpt ? 'offshore-factory' : anchor ? 'anchor' : video.getAttribute('src'));
    let current = video;
    excerpt?.addEventListener('play', () => { current = excerpt; });
    video.addEventListener('play', () => { current = video; });
    document.addEventListener('click', event => {
      const link = event.target.closest('[data-language]:not([aria-current])');
      if (!link || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !current.currentTime) return;
      // Keep the visible player in view after the chapter navigation sets its hash.
      if (excerpt) {
        const rect = current.getBoundingClientRect();
        if (rect.top < innerHeight && rect.bottom > 100) link.hash = current.closest('figure').id;
      }
      try {
        sessionStorage.setItem(stateKey, JSON.stringify({path:link.pathname,clip:current === excerpt,time:current.currentTime,
          playing:!current.paused,muted:current.muted,volume:current.volume,rate:current.playbackRate,
          captions:current.textTracks[0]?.mode}));
      } catch {}
    });
    try {
      const saved = JSON.parse(sessionStorage.getItem(stateKey));
      sessionStorage.removeItem(stateKey);
      if (saved?.path === location.pathname && Number.isFinite(saved.time)) {
        if (saved.clip && excerpt) current = excerpt;
        current.preload = 'metadata';
        current.currentTime = saved.time;
        current.muted = saved.muted;
        current.volume = saved.volume;
        current.playbackRate = saved.rate;
        if (saved.captions && current.textTracks[0]) current.textTracks[0].mode = saved.captions;
        if (saved.playing) current.play().catch(() => {});
      }
    } catch {}
  }
})();
