(() => {
  const figure = document.querySelector('.case-recording');
  if (!figure) return;
  const stage = figure.querySelector('.case-stage');
  const video = stage.querySelector('video');
  const poster = stage.querySelector('.case-play-poster');
  let activeEmbed;
  function showEmbed(control) {
    if (activeEmbed !== control) {
      const frame = document.createElement('iframe');
      frame.src = control.dataset.embed;
      frame.title = control.getAttribute('aria-label') || control.textContent;
      frame.allow = 'autoplay; fullscreen; picture-in-picture; gamepad';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.querySelector('iframe')?.remove();
      poster.hidden = true;
      stage.append(frame);
      activeEmbed = control;
    }
    stage.querySelector('iframe').focus({preventScroll:true});
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.matches('[data-case-demo]')) {
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      figure.scrollIntoView({block:'start', behavior:'instant'});
      if (video) video.play().catch(() => video.focus({preventScroll:true}));
      else showEmbed(poster);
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
  // Carry the time of a local walkthrough across an explicit language change.
  if (video) {
    const stateKey = 'case-film:' + video.getAttribute('src');
    document.querySelectorAll('[data-language]:not([aria-current])').forEach(link => {
      link.addEventListener('click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !video.currentTime) return;
        try {
          sessionStorage.setItem(stateKey, JSON.stringify({path:link.pathname,time:video.currentTime,
            playing:!video.paused,muted:video.muted,volume:video.volume,rate:video.playbackRate}));
        } catch {}
      });
    });
    try {
      const saved = JSON.parse(sessionStorage.getItem(stateKey));
      sessionStorage.removeItem(stateKey);
      if (saved?.path === location.pathname && Number.isFinite(saved.time)) {
        video.preload = 'metadata';
        video.currentTime = saved.time;
        video.muted = saved.muted;
        video.volume = saved.volume;
        video.playbackRate = saved.rate;
        if (saved.playing) video.play().catch(() => {});
      }
    } catch {}
  }
})();
