import {modelPlayer} from '/projects/offshore-factory/walkthrough/model-player.js?v=1b8797f0997a';
import {clips, en, language} from '/projects/offshore-factory/walkthrough/puzzle-data.js?v=1b8797f0997a';
import {mountMap} from './overview.js?v=dd262abfe1de';

const reader = document.querySelector('.reader');
const beats = [...reader.querySelectorAll('.beat')];
const menu = document.querySelector('.contents');
const links = [...menu.querySelectorAll('a')];
const chapters = links.map(a => document.getElementById(a.hash.slice(1)));
const languages = document.querySelectorAll('[data-language]');
const compact = matchMedia('(max-width:1100px), (max-height:570px)');
const time = n => [Math.floor(n / 60), Math.floor(n % 60)].map(x => String(x).padStart(2,'0')).join(':');
const clone = id => document.getElementById(id).content.firstElementChild.cloneNode(true);
const root = '/assets/review/factory-demo-' + language;
const templateVideo = document.querySelector('#gameplay-demo video');
const video = templateVideo.cloneNode(false);
video.removeAttribute('src');
video.append(templateVideo.querySelector('track').cloneNode(true));
video.controls = true;
const offscreen = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting && !entry.target.matches(':fullscreen')) entry.target.pause();
  }
});
offscreen.observe(templateVideo);
offscreen.observe(video);

// Keep a single clip decoder. All other scenes are lightweight stills until selected.
let from, to;
video.onplay = () => {
  if (video.currentTime < from || video.currentTime >= to) video.currentTime = from;
  const motion = video.closest('.beat')?.querySelector('.model-play');
  if (motion?.dataset.paused === 'false') motion.click();
};
video.ontimeupdate = () => { if (video.currentTime >= to) video.pause(); };
video.onseeking = () => {
  if (video.currentTime < from || video.currentTime > to + .4) video.currentTime = from;
};
function addModel(beat, id, name) {
  const part = clone('puzzle-model');
  const stage = part.querySelector('.study-stage');
  const description = part.querySelector('.study-caption');
  stage.id = 'scene-' + id;
  stage.setAttribute('aria-label',name);
  description.id = 'description-' + id;
  beat.append(part);
  const model = modelPlayer(stage, part.querySelector('.model-play'),
    part.querySelector('.study-steps'), description, () => {});
  const [minus, plus, reset, labels] = part.querySelectorAll('.local-tools button');
  minus.onclick = () => model.viewer?.zoomBy(.8);
  plus.onclick = () => model.viewer?.zoomBy(1.25);
  reset.onclick = () => model.viewer?.reset();
  labels.onclick = () => labels.setAttribute('aria-pressed', String(labels.getAttribute('aria-pressed') !== 'true'));
  model.show(id);
}

for (const beat of beats) {
  const id = beat.dataset.id;
  const [start,end] = clips[id-1];
  console.assert(end > start, 'Check the factory clip at', beat.id);
  const number = id.padStart(2,'0');
  const label = number + ' · ' + beat.querySelector('h3').textContent;
  addModel(beat,id,label);
  const clip = clone('clip');
  clip.querySelector('.strip span').textContent = time(start) + ' – ' + time(end);
  const cover = clip.querySelector('button');
  const image = document.createElement('img');
  image.loading = 'lazy';
  image.alt = '';
  image.src = '/assets/review/factory-still-' + number + '.webp';
  cover.prepend(image);
  cover.setAttribute('aria-label', (en ? 'Play ' : '播放实况 · ') + label);
  cover.onclick = () => {
    video.pause();
    from = start;
    to = end;
    cover.after(video);
    if (!video.src) video.src = root + '.mp4';
    video.setAttribute('aria-label',label);
    video.currentTime = start;
    video.focus({preventScroll:true});
    video.play().catch(() => {});
  };
  beat.append(clip);
}

const mark = mountMap(reader, beats, en, beat => {
  if (location.hash !== '#' + beat.id) history.pushState(null, '', '#' + beat.id);
  beat.scrollIntoView({block:'start', behavior:'instant'});
  sync();
});
const map = document.getElementById('factory-map');
const nav = document.querySelector('.rv-bar');
const summary = menu.querySelector('summary');
const landmarks = [...document.querySelectorAll('.leaf, .beat')];
let active, chapter, queued = false;
function sync() {
  queued = false;
  const top = nav.offsetHeight + (compact.matches ? summary.offsetHeight + 3 : 0);
  const line = top + Math.min(110, (innerHeight-top)*.18);
  const focus = top + (getComputedStyle(reader).display === 'block' ? map.offsetHeight : 0);
  const point = focus + Math.max(34, (innerHeight-focus)*.29);
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const article = bottom ? landmarks.at(-1) : landmarks.findLast(item => {
    const start = item.matches('.beat:first-of-type') ? item.parentElement : item;
    return start.getBoundingClientRect().top <= (item.matches('.beat') ? point : line);
  }) || landmarks[0];
  if (article === active) return;
  const beat = article.matches('.beat');
  const current = article.matches('.study,.mechanic-notes') ? 1 : chapters.indexOf(beat ? article.parentElement : article);
  if (chapter !== current) {
    links[chapter]?.removeAttribute('aria-current');
    links[current].setAttribute('aria-current','location');
    chapter = current;
    window.syncProjectToc?.();
  }
  active?.classList.remove('current');
  active = article;
  if (beat) active.classList.add('current');
  mark(beat ? active.dataset.id : null);
  for (const link of languages) link.hash = active.id;
}
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(sync);
}
function measure() {
  const top = nav.offsetHeight + (compact.matches ? summary.offsetHeight + 3 : 0);
  document.documentElement.style.setProperty('--bar-h', nav.offsetHeight + 'px');
  document.documentElement.style.setProperty('--read-top', top + 'px');
  schedule();
}
const resizer = new ResizeObserver(measure);
resizer.observe(nav);
resizer.observe(summary);
resizer.observe(map);
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', measure);
function adapt() {
  menu.open = !compact.matches;
  measure();
}
compact.onchange = adapt;
menu.addEventListener('click', e => {
  if (compact.matches && e.target.closest('a')) menu.open = false;
});
document.addEventListener('pointerdown', e => {
  if (compact.matches && !menu.contains(e.target)) menu.open = false;
});

const theme = document.querySelector('[data-theme-toggle]');
theme.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === 'dark'));
theme.onclick = () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  try { localStorage.setItem('portfolio-theme',document.documentElement.dataset.theme); } catch {}
};
function restore() {
  let id = location.hash.slice(1).replace(/^(?:puzzle|model)-(\d+)$/, 'beat-$1');
  if (id === 'factory-footage') id = 'beat-4';
  if (id === 'beat-0') id = 'pressure';
  if (['power','beat-315','beat-346'].includes(id)) id = 'traversal';
  if (['rig','beat-514.7','beat-541','beat-571'].includes(id)) id = 'beat-17';
  if (['factory-walkthrough','puzzle-tour','factory-tour-title','factory-puzzles','plan-detail'].includes(id)) id = 'factory-map';
  if (id && location.hash !== '#' + id) history.replaceState(null,'','#'+id);
  const target = id === 'factory-map' ? reader : document.getElementById(id);
  if (target) target.scrollIntoView({block:'start', behavior:'instant'});
  if (id === 'factory-map' && !document.querySelector('.deck-dialog[open]')) map.querySelector('.deck-expand').click();
  sync();
}
adapt();
restore();
window.addEventListener('hashchange', restore);
