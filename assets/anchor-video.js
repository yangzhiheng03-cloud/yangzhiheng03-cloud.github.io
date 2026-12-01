const videoButton = document.querySelector('[data-video]');
videoButton?.addEventListener('click', () => {
  const watchLink = document.querySelector('#play .video-caption a');
  const bvid = watchLink.pathname.split('/')[2];
  const frame = document.createElement('iframe');
  frame.src = 'https://player.bilibili.com/player.html?bvid=' + encodeURIComponent(bvid) + '&autoplay=0';
  frame.title = videoButton.dataset.video;
  frame.allow = 'fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  videoButton.replaceWith(frame);
  frame.focus();
});
