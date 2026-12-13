import { mountAtlas } from './atlas.js?v=7495c1403eea';
import { localizeControls } from './locale-en.js?v=7495c1403eea';
import { en, language, puzzles, clips, playClip } from './puzzle-data.js?v=7495c1403eea';
import { modelPlayer } from './model-player.js?v=7495c1403eea';

const element = id => document.getElementById(id);
const recording = element('gameplay');
recording.addEventListener('play', () => {
  if (embedded) window.frameElement.dispatchEvent(new Event('puzzleplay'));
});
function timestamp(time) {
  return new Date(Math.floor(time) * 1000).toISOString().slice(14,19);
}
const embedded = document.documentElement.classList.contains('tour-embedded');
const atlasBox = element('atlas-viewport');
const detail = element('puzzle-detail');
const t = (zh, eng) => en ? eng : zh;
let lastPuzzle;
const planOnly = embedded && new URLSearchParams(location.search).get('embed') === 'plan';
const stateSwitch = element('states');
const atlas = planOnly ? null : mountAtlas(element('factory-atlas'), {
  lang:language,
  onSelect:id => navigate(document.body.dataset.view === id ? 'map' : id)
});

function readLocation() {
  const id = location.hash.slice(1);
  return id === 'pools' || Object.hasOwn(puzzles, id) ? id : 'map';
}

if (en) localizeControls();
if (planOnly) detail.dataset.inline = '';
element('footage-heading').textContent = t('UE5 实况','UE5 gameplay');
element('back-to-map').lastChild.textContent = t('收起详情','Close');
const player = modelPlayer(element('model'), document.querySelector('.model-play'),
  stateSwitch, element('observation'), applyState, model => {
    document.body.dataset.status = model ? 'ready' : 'error';
    const status = element('status');
    status.hidden = !!model;
    status.textContent = model ? '' : t('当前设备使用模型关键帧播放，无法旋转。','Showing model frames. Rotation is unavailable on this device.');
    for (const button of document.querySelectorAll('.tools button')) {
      button.disabled = !model;
      if (button.id.endsWith('-switch')) button.setAttribute('aria-pressed',String(button.id === 'label-switch'));
    }
  });

function applyState(id, state) {
  const puzzle = puzzles[id];
  document.body.dataset.puzzleState = state;
  element('legend').textContent = puzzle.legend[state];
  document.querySelector('.sight-key').hidden = id !== '2';
  document.querySelector('.origin-key').hidden = !(['2','4'].includes(id) && state !== 'initial');
  document.querySelector('.clear-key').hidden = !(['2','4'].includes(id) && state === 'solved');
  document.querySelector('.push-key').hidden = id !== '4' || state !== 'solved';
  document.querySelector('.steam-key').hidden = !(id === '1' && state !== 'solved' || id === '3' && ['initial','low-sealed'].includes(state) || id === '7' && state === 'first-two');
  document.querySelector('.drop-key').hidden = id !== '5' || state !== 'impact';
  document.querySelector('.kick-key').hidden = !(['8','9'].includes(id) && state === 'solved');
  document.querySelector('.cut-key').hidden = !['13','14','16'].includes(id);
}

function show(id, userNavigation = false) {
  const puzzle = puzzles[id];
  atlasBox.hidden = planOnly;
  detail.hidden = !puzzle;
  document.body.dataset.view = puzzle ? id : 'map';
  atlas?.select(puzzle ? id : null);
  if (!puzzle) {
    recording.pause();
    document.title = t('谜题总图 · 极地海上工厂','Factory puzzle map | Offshore Factory');
    if (id === 'pools') atlas?.focus('11');
    else if (lastPuzzle) atlas?.focus(lastPuzzle);
  } else {
    lastPuzzle = id;
    const n = Number(id);
    document.body.dataset.floor = n >= 11 ? 'lower' : 'upper';
    document.title = puzzle.title + t(' · 极地海上工厂', ' | Offshore Factory');
    element('detail-heading').textContent = id.padStart(2,'0') + '  /  ' + puzzle.title;
    element('floor').textContent = (n >= 11 ? t('下层','Lower') : t('上层','Upper')) + ' · ' + puzzle.place.split('/').at(-1).trim();
    element('explanation').textContent = puzzle.explanation;
    element('prev-puzzle').disabled = n === 1;
    element('next-puzzle').disabled = n === (planOnly ? 5 : clips.length);
    player.show(id);
    if (userNavigation) element('detail-heading').focus({preventScroll:true});
    const [start, end] = clips[n-1];
    element('place').textContent = timestamp(start) + ' – ' + timestamp(end);
    playClip(recording, n);
  }
  if (!userNavigation) return;
  if (embedded) window.frameElement.dispatchEvent(new CustomEvent('puzzlechange',{detail:document.body.dataset.view}));
  if (!embedded || document.documentElement.classList.contains('tour-wide')) {
    (puzzle ? detail : atlasBox).scrollIntoView({block:'start',behavior:'instant'});
  }
}
function navigate(value) {
  const id = String(value);
  if (embedded) show(id, true);
  else location.hash = id;
}
if (embedded) window.addEventListener('puzzleselect', event => navigate(event.detail));
element('back-to-map').onclick = () => navigate('map');
element('prev-puzzle').onclick = () => navigate(Number(lastPuzzle)-1);
element('next-puzzle').onclick = () => navigate(Number(lastPuzzle)+1);
window.addEventListener('hashchange', () => show(readLocation(), true));
element('reset-camera').onclick = () => player.viewer?.reset();
element('zoom-in').onclick = () => player.viewer?.zoomBy(1.25);
element('zoom-out').onclick = () => player.viewer?.zoomBy(0.8);
for (const [id,method] of [['label-switch','setLabelsVisible'],['touch-switch','setTouchEnabled']]) {
  const toggle = element(id);
  toggle.onclick = () => {
    const active = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed',String(active));
    player.viewer?.[method](active);
  };
}
const initial = readLocation();
show(initial, !embedded && Boolean(puzzles[initial]));
