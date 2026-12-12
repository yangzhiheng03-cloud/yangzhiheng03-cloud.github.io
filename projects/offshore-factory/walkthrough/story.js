import { en, puzzles, playClip } from './puzzle-data.js?v=dc5850af9319';
import { modelPlayer } from './model-player.js?v=dc5850af9319';

const video = document.createElement('video');
video.controls = video.playsInline = true;
video.className = 'study-video';
let cover;

function showMovie(button, id) {
  video.pause();
  if (cover) cover.hidden = false;
  cover = button;
  cover.after(video);
  cover.hidden = true;
  video.setAttribute('aria-label', puzzles[id].title + (en ? ' · UE5 gameplay' : ' · UE5 实况'));
  playClip(video, id);
  video.focus({preventScroll:true});
}

for (const article of document.querySelectorAll('article[data-study]')) {
  const id = article.dataset.study;
  const stage = article.querySelector('.study-stage');
  const caption = article.querySelector('.study-caption');
  caption.id = 'caption-' + id;
  const player = modelPlayer(stage, article.querySelector('.model-play'),
    article.querySelector('.study-steps'), caption, (_, key, index) => article.dataset.step = index);
  player.show(id);
  const movie = article.querySelector('.study-movie');
  if (movie) movie.onclick = () => showMovie(movie, id);

  if (matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints) {
    const touch = document.createElement('button');
    touch.type = 'button';
    touch.className = 'study-touch';
    touch.textContent = en ? 'Rotate' : '旋转';
    touch.setAttribute('aria-pressed','false');
    touch.onclick = () => {
      const active = touch.getAttribute('aria-pressed') !== 'true';
      player.viewer?.setTouchEnabled(active);
      touch.setAttribute('aria-pressed',String(active));
      touch.textContent = active ? (en ? 'Done' : '结束旋转') : (en ? 'Rotate' : '旋转');
    };
    article.querySelector('.model-play').before(touch);
  }
}
