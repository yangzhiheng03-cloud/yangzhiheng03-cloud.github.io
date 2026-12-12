import { en, puzzles, playClip, stepKey } from './puzzle-data.js?v=47aed923c3d0';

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

const viewport = document.createElement('div');
viewport.className = 'study-viewport';
const touch = document.createElement('button');
touch.type = 'button';
touch.className = 'study-touch';
touch.hidden = !matchMedia('(any-pointer: coarse)').matches && !navigator.maxTouchPoints;
let active, loading, viewer;

function setTouch(on) {
  viewer.setTouchEnabled(on);
  touch.setAttribute('aria-pressed', String(on));
  touch.textContent = on ? (en ? 'Done' : '结束旋转') : (en ? 'Rotate' : '旋转');
}
touch.onclick = () => setTouch(touch.getAttribute('aria-pressed') !== 'true');

function closeModel() {
  viewport.remove();
  active.image.hidden = false;
  active.toggle.setAttribute('aria-pressed', 'false');
  active.toggle.textContent = en ? '3D model' : '3D 模型';
  active = null;
}

async function toggleModel(study) {
  const previous = active;
  if (previous) closeModel();
  if (previous === study) return;
  active = study;
  const {id, article, diagram, image, toggle, caption, keys} = study;
  toggle.textContent = en ? 'Loading…' : '载入中…';
  try {
    // One scene moves between studies. Keep the diagram readable until it is ready.
    loading ??= import('./assets/viewer.js?v=47aed923c3d0').then(module => module.createFactoryViewer(viewport));
    viewer = await loading;
    if (active !== study) return;
    image.hidden = true;
    diagram.append(viewport);
    viewport.append(touch);
    setTouch(false);
    viewer.focus(id, {immediate:true});
    viewer.setState(keys[article.dataset.step], {immediate:true});
    toggle.setAttribute('aria-pressed', 'true');
    toggle.textContent = en ? 'Diagram' : '图解';
  } catch {
    if (active !== study) return;
    viewer?.dispose();
    viewer = loading = null;
    closeModel();
    caption.textContent = puzzles[id].states[article.dataset.step][1] +
      (en ? ' 3D is unavailable. The diagram still works.' : ' 3D 模型暂不可用，可继续查看图解。');
  }
}

for (const article of document.querySelectorAll('article[data-study]')) {
  const id = article.dataset.study;
  const puzzle = puzzles[id];
  const diagram = article.querySelector('.study-diagram');
  const image = diagram.querySelector('img');
  const toggle = article.querySelector('.study-model');
  const steps = article.querySelector('.study-steps');
  const caption = article.querySelector('.study-caption');
  const movie = article.querySelector('.study-movie');
  const keys = Object.keys(puzzle.observation);
  const study = {id, article, diagram, image, toggle, caption, keys};
  const source = image.getAttribute('src');

  function showStep(index) {
    const distance = Math.abs(index - Number(article.dataset.step));
    article.dataset.step = index;
    for (const button of steps.children) {
      const selected = Number(button.dataset.index) === index;
      button.setAttribute('aria-pressed', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    const url = source.replace(/-\d+\.svg/, '-' + index + '.svg');
    if (image.getAttribute('src') !== url) image.src = url;
    image.alt = puzzle.title + ' · ' + puzzle.states[index][0];
    caption.textContent = puzzle.states[index][1];
    if (active === study) viewer?.setState(keys[index], {immediate:distance > 1});
  }
  for (const [index, [label]] of puzzle.states.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.index = index;
    button.onclick = () => showStep(index);
    steps.append(button);
  }
  steps.addEventListener('keydown', stepKey);
  caption.setAttribute('aria-live', 'polite');
  toggle.setAttribute('aria-pressed', 'false');
  toggle.onclick = () => toggleModel(study);
  if (movie) movie.onclick = () => showMovie(movie, id);
  showStep(Number(article.dataset.step) || 0);
}
