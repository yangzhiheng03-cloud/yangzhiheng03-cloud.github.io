// Leave native controls available if the script or playback fails.
(() => {
  const video = document.querySelector('.case-stage video');
  if (!video || !video.paused || video.currentTime) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'case-play-poster';
  button.setAttribute('aria-label', (document.documentElement.lang.startsWith('zh') ? '播放' : 'Play ') + video.getAttribute('aria-label'));
  button.append(document.createElement('span'));
  function showControls() {
    video.controls = true;
    if (document.activeElement === button) video.focus({preventScroll:true});
    button.remove();
  }
  video.addEventListener('play', showControls, {once:true});
  button.addEventListener('click', () => video.play().catch(showControls));
  video.after(button);
  video.controls = false;
})();
