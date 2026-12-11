(() => {
  let player;

  function pauseClips() {
    document.querySelectorAll('main video').forEach(video => { if (!video.paused) video.pause(); });
  }

  function playDemo() {
    const stage = document.querySelector('#full-playthrough .basin-cover-stage');
    let frame = stage.querySelector('iframe');
    if (!frame) {
      frame = document.createElement('iframe');
      const url = new URL(stage.dataset.embed);
      url.search = new URLSearchParams({autoplay:1, playsinline:1, enablejsapi:1, origin:location.origin});
      frame.src = url;
      frame.title = stage.dataset.title;
      frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      stage.replaceChildren(frame);
      window.onYouTubeIframeAPIReady = () => {
        player = new YT.Player(frame, {events:{
          onStateChange(event) { if (event.data === YT.PlayerState.PLAYING) pauseClips(); }
        }});
      };
      const api = document.createElement('script');
      api.src = 'https://www.youtube.com/iframe_api';
      document.head.append(api);
    } else {
      player?.playVideo?.();
    }
    pauseClips();
    frame.focus({preventScroll:true});
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target.closest('a[href="#full-playthrough"], .basin-gameplay-play')) playDemo();
  });
  document.addEventListener('play', event => {
    if (event.target.matches('main video')) player?.pauseVideo?.();
  }, true);
  document.addEventListener('toggle', event => {
    if (event.target.matches('dialog[open]')) player?.pauseVideo?.();
  }, true);
})();
