import {modelPlayer} from '/projects/offshore-factory/walkthrough/model-player.js?v=1b8797f0997a';
import {clips, en, language} from '/projects/offshore-factory/walkthrough/puzzle-data.js?v=1b8797f0997a';
import {mountMap} from './overview.js';

const reader = document.querySelector('.reader');
const beats = [...reader.querySelectorAll('.beat')];
const media = reader.querySelector('.media');
const video = media.querySelector('video');
const cover = media.querySelector('.case-play-poster');
const swap = media.querySelector('.swap');
const toggle = media.querySelector('.model-play');
const model = modelPlayer(media.querySelector('#scene'), toggle, media.querySelector('.study-steps'),
  media.querySelector('#description'), () => {});
const spans = beats.map(b => b.dataset.id ? clips[b.dataset.id-1] : b.dataset.range.split(' ').map(Number));
console.assert(spans.every(([from,to], i) => from === (spans[i-1]?.[1] ?? 0) && to > from) &&
  spans.at(-1)[1] === 599, 'Factory clips must cover the walkthrough in order.');
const time = n => [Math.floor(n / 60), Math.floor(n % 60)].map(x => String(x).padStart(2,'0')).join(':');
let beat, start, end;
const t = (zh, english) => en ? english : zh;
const $ = sel => document.querySelector(sel);
const [outward,inward,reset,labels] = document.querySelectorAll('.local-tools button');
outward.onclick = () => model.viewer?.zoomBy(.8);
inward.onclick = () => model.viewer?.zoomBy(1.25);
reset.onclick = () => model.viewer?.reset();
labels.onclick = () => labels.setAttribute('aria-pressed', String(labels.getAttribute('aria-pressed') !== 'true'));
const menu = $('.contents');
const menuLinks = [...menu.querySelectorAll('a')];
const chapterNames = menuLinks.map(a => a.lastChild.textContent);
const pages = [...document.querySelectorAll('.leaf,.beat')];
const title = $('#page-title');
const prev = $('.prev'), next = $('.next');
const small = matchMedia('(max-width:1020px), (max-height:570px)');
const brief = $('#factory-overview'), credits = $('#credits');
const separateCredits = matchMedia('(max-width:700px) and (max-height:910px), (max-width:370px), (max-height:650px)');
let page;
const markLocation = mountMap(reader, beats.filter(b => b.dataset.id), en, target => {
  reader.classList.remove('show-film');
  navigate(target);
});

function display(next) {
  video.pause();
  beat?.classList.remove('current');
  beat = next;
  beat.classList.add('current');
  const id = beat.dataset.id;
  markLocation(id);
  const place = beat.querySelector('.where span').textContent;
  const label = (id ? String(id).padStart(2,'0') + ' · ' : '') + place;
  reader.classList.toggle('only-film', !id);
  reader.setAttribute('aria-label',label);
  media.querySelector('#scene').setAttribute('aria-label',label);
  if (id) model.show(id);
  [start,end] = spans[beats.indexOf(beat)];
  media.querySelector('#duration').textContent = time(start) + ' – ' + time(end);
  video.setAttribute('aria-label', label);
  cover.hidden = video.controls = false;
  cover.setAttribute('aria-label', (en ? 'Play ' : '播放实况 · ') + label);
  if (id) {
    cover.style.backgroundImage = 'url(/assets/review/factory-still-' + String(id).padStart(2,'0') + '.webp)';
  } else {
    cover.style.backgroundImage = 'none';
    if (!video.src) loadFilm();
    // Hold on the scene discussed in the text. Play still starts at the beginning of the clip.
    video.currentTime = Number(beat.dataset.still);
  }
}
function loadFilm() {
  video.preload = 'metadata';
  video.src = '/assets/review/factory-demo-' + language + '.mp4';
}
cover.onclick = () => {
  if (!video.src) loadFilm();
  video.currentTime = start;
  cover.hidden = true;
  video.controls = true;
  video.focus({preventScroll:true});
  video.play().catch(() => {});
};
video.onplay = () => {
  if (video.currentTime < start || video.currentTime >= end) video.currentTime = start;
  if (beat.dataset.id && toggle.dataset.paused === 'false') toggle.click();
};
video.ontimeupdate = () => { if (video.currentTime >= end) video.pause(); };
video.onseeking = () => {
  if (video.currentTime < start || video.currentTime > end + .4) video.currentTime = start;
};

function updateSwitch() {
  const show = reader.classList.contains('show-film');
  swap.textContent = show ? t('3D 解法','3D solution') : t('UE5 实况','UE5 clip');
}
swap.onclick = () => {
  if (!reader.classList.toggle('show-film')) video.pause();
  updateSwitch();
};

function arrangeCredits(){
  if (separateCredits.matches && !pages.includes(credits)) {
    pages.splice(1,0,credits);
    brief.after(credits);
  } else if (!separateCredits.matches && pages.includes(credits)) {
    pages.splice(1,1);
    brief.append(credits);
    credits.hidden=false;
  }
}
function resolve(id) {
  const item = document.getElementById(id);
  if (id==='factory-map') return beats[1];
  if (id==='credits' && pages.includes(credits)) return credits;
  return item?.closest('.leaf,.beat') || item?.querySelector('.beat') || brief;
}
function show(target) {
  const i = pages.indexOf(target);
  if (i < 0) return;
  if (page !== target) {
    $('#gameplay-demo video').pause();
    video.pause();
  }
  page = target;
  const isBeat = target.classList.contains('beat');
  const chapter = isBeat ? target.parentElement : target;
  const entry = [brief,credits].includes(target) ? 0 :
    target.matches('.study,.mechanic-notes') ? 1 : menuLinks.findIndex(a => a.hash==='#'+chapter.id);
  for (const leaf of pages) leaf.hidden = leaf!==target;
  for (const section of reader.querySelectorAll('.trail section')) section.hidden = section!==chapter;
  reader.hidden = !isBeat;
  if (isBeat && beat!==target) display(target);
  if (!isBeat) {
    beat?.classList.remove('current');
    beat=null;
  }
  updateSwitch();
  const label = isBeat ? chapter.querySelector('h2').lastChild.textContent :
    target===credits ? t('我的职责与设计目标','My role and design goal') :
    target.id==='objects' ? target.querySelector('h3').textContent :
    entry===2 ? target.querySelector('h2').lastChild.textContent : chapterNames[entry];
  title.textContent=label;
  title.dataset.no=entry ? String(entry).padStart(2,'0') : '';
  $('.pager output').textContent = String(i+1).padStart(2,'0')+' / '+pages.length;
  const name=target.querySelector('h3')?.textContent;
  $('.pager output').setAttribute('aria-label', [label, name, (i+1)+' / '+pages.length].filter(Boolean).join(' · '));
  prev.disabled = !i;
  next.disabled = i===pages.length-1;
  for (const [index,a] of menuLinks.entries()) {
    if (index === entry) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  if (small.matches) menu.open=false;
  window.syncProjectToc?.();
  for(const a of document.querySelectorAll('[data-language]')) a.hash=target.id;
}
function navigate(target) {
  if (!target) return;
  if (target!==page || location.hash==='#factory-map') history.pushState(null,'','#'+target.id);
  show(target);
}
function restore(){
  // Bookmarks from the earlier long-form walkthrough.
  let id = location.hash.slice(1).replace(/^(?:puzzle|model)-(\d+)$/, 'beat-$1');
  if (id==='factory-footage') id='beat-4';
  if (['factory-walkthrough','puzzle-tour','factory-tour-title','factory-puzzles','plan-detail'].includes(id)) id='factory-map';
  if (id && location.hash !== '#'+id) history.replaceState(null,'','#'+id);
  show(resolve(id));
  if (id==='factory-map') $('.map-open').click();
}
prev.onclick=()=>navigate(pages[pages.indexOf(page)-1]);
next.onclick=()=>navigate(pages[pages.indexOf(page)+1]);
for(const a of menuLinks) a.onclick = e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
  e.preventDefault();
  navigate(resolve(a.hash.slice(1)));
};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||$('dialog[open]')||
     e.target.closest('canvas,video,.study-steps,input,textarea,select,[contenteditable]')) return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  (e.key==='ArrowLeft'?prev:next).click();
});
document.addEventListener('pointerdown',e=>{
  if(small.matches && !menu.contains(e.target))menu.open=false;
});
const theme = $('[data-theme-toggle]');
theme.setAttribute('aria-pressed', String(document.documentElement.dataset.theme==='dark'));
theme.onclick=()=>{
  const dark = document.documentElement.dataset.theme!=='dark';
  document.documentElement.dataset.theme=dark?'dark':'light';
  theme.setAttribute('aria-pressed',String(dark));
  try { localStorage.setItem('portfolio-theme',document.documentElement.dataset.theme); } catch {}
};
small.onchange=()=>{menu.open=!small.matches};
small.onchange();
separateCredits.onchange=()=>{
  arrangeCredits();
  show(pages.includes(page)?page:brief);
};
arrangeCredits();
history.scrollRestoration='manual';
window.onpopstate=restore;
restore();
