import { mountAtlas } from './atlas.js?v=47aed923c3d0';
import { localizeControls } from './locale-en.js?v=47aed923c3d0';
import { en, language, puzzles, clips, playClip, stepKey } from './puzzle-data.js?v=47aed923c3d0';

const element = id => document.getElementById(id);
const recording = element('gameplay');
recording.addEventListener('play', () => {
  if (embedded) window.frameElement.dispatchEvent(new Event('puzzleplay'));
});
function timestamp(time) {
  return new Date(Math.floor(time) * 1000).toISOString().slice(14,19);
}
const selected = Object.fromEntries(Object.keys(puzzles).map(id => [id, 'initial']));
const embedded = document.documentElement.classList.contains('tour-embedded');
const atlasBox = element('atlas-viewport');
const detail = element('puzzle-detail');
const t = (zh, eng) => en ? eng : zh;
let lastPuzzle;
let viewer;
let loadingViewer;
const planOnly = embedded && new URLSearchParams(location.search).get('embed') === 'plan';
let diagram = true;
const stateSwitch = element('states');
const atlas = planOnly ? null : mountAtlas(element('factory-atlas'), {
  lang:language,
  onSelect:id => navigate(document.body.dataset.view === id ? 'map' : id)
});

function readLocation() {
  const id = location.hash.slice(1);
  return id === 'pools' || Object.hasOwn(puzzles, id) ? id : 'map';
}
const stateImage = (id, index) => 'assets/step-' + id + '-' + index + '.svg';

if (en) localizeControls();
if (planOnly) detail.dataset.inline = '';
element('footage-heading').textContent = t('UE5 实况','UE5 gameplay');
element('back-to-map').lastChild.textContent = t('收起详情','Close');
viewDiagram(true);

function buildSwitch(puzzle, id) {
  stateSwitch.replaceChildren(...Object.keys(puzzle.observation).map((key, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.state = key;
    button.setAttribute('aria-controls','stage observation');
    const [label, caption] = puzzle.states[index];
    const order = document.createElement('span');
    order.textContent = String(index + 1).padStart(2,'0');
    button.title = caption;
    button.append(order, label);
    return button;
  }));
}
stateSwitch.addEventListener('click', event => {
  const button = event.target.closest('button[data-state]');
  if (button) applyState(button.dataset.state);
});
stateSwitch.addEventListener('keydown', stepKey);
function applyState(state, immediate = false) {
  const id = document.body.dataset.view;
  const puzzle = puzzles[id];
  const keys = Object.keys(puzzle.observation);
  const index = keys.indexOf(state);
  const distance = Math.abs(keys.indexOf(selected[id]) - index);
  selected[id] = state;
  document.body.dataset.puzzleState = state;
  for (const button of stateSwitch.children) {
    button.setAttribute('aria-pressed', String(button.dataset.state === state));
  }
  element('observation').textContent = puzzle.observation[state];
  element('legend').textContent = puzzle.legend[state];
  document.querySelector('.sight-key').hidden = id !== '2';
  document.querySelector('.origin-key').hidden = !(['2','4'].includes(id) && state !== 'initial');
  document.querySelector('.clear-key').hidden = !(['2','4'].includes(id) && state === 'solved');
  document.querySelector('.push-key').hidden = id !== '4' || state !== 'solved';
  document.querySelector('.steam-key').hidden = !(id === '1' && state !== 'solved' || id === '3' && ['initial','low-sealed'].includes(state) || id === '7' && state === 'first-two');
  document.querySelector('.drop-key').hidden = id !== '5' || state !== 'impact';
  document.querySelector('.kick-key').hidden = !(['8','9'].includes(id) && state === 'solved');
  document.querySelector('.cut-key').hidden = !['13','14','16'].includes(id);

  element('poster').src = stateImage(id, index);
  element('poster').alt = puzzle.states[index].join(en ? '. ' : '，');
  viewer?.setState(state, {immediate:immediate || distance > 1 || diagram});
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
    buildSwitch(puzzle, id);
    viewer?.focus(id, {immediate:diagram});
    applyState(selected[id], true);
    if (userNavigation) element('detail-heading').focus({preventScroll:true});
    if (!diagram && !loadingViewer) loadingViewer = loadViewer();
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
element('reset-camera').onclick = () => viewer?.reset();
element('zoom-in').onclick = () => viewer?.zoomBy(1.25);
element('zoom-out').onclick = () => viewer?.zoomBy(0.8);
function viewDiagram(active) {
  diagram = active;
  document.body.classList.toggle('show-plan', diagram);
  element('view-3d').setAttribute('aria-pressed',String(!diagram));
  element('view-plan').setAttribute('aria-pressed',String(diagram));
  element('model').inert = diagram;
}
element('view-plan').onclick = () => viewDiagram(true);
element('view-3d').onclick = () => {
  viewDiagram(false);
  if (!loadingViewer) loadingViewer = loadViewer();
};
for (const [id,method] of [['label-switch','setLabelsVisible'],['touch-switch','setTouchEnabled']]) {
  const toggle = element(id);
  toggle.onclick = () => {
    const active = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed',String(active));
    viewer[method](active);
  };
}
function report(kind, message) {
  document.body.dataset.status = kind;
  element('status').textContent = message;
  element('status').hidden = kind === 'ready';
  if (kind === 'error') {
    viewDiagram(true);
    element('view-3d').disabled = true;
  }
  for (const id of ['reset-camera','zoom-in','zoom-out','label-switch','touch-switch']) element(id).disabled = kind !== 'ready';
}
async function loadViewer() {
  report('loading', en ? 'Loading the factory model…' : '正在载入工厂模型…');
  try {
    const {createFactoryViewer} = await import('./assets/viewer.js?v=47aed923c3d0');
    viewer = await createFactoryViewer(element('model'), {onNavigate:navigate, onStatus:report});
    const id = document.body.dataset.view;
    if (puzzles[id]) {
      viewer.focus(id, {immediate:true});
      applyState(selected[id], true);
    }
  } catch (error) {
    console.error('Factory viewer:', error);
    viewer?.dispose();
    viewer = undefined;
    report('error', en ? '3D is unavailable. You can still follow each step in the diagram.' : '暂时无法载入模型，可以用图解逐步查看。');
    const id = document.body.dataset.view;
    if (puzzles[id]) applyState(selected[id], true);
  }
}
const initial = readLocation();
show(initial, !embedded && Boolean(puzzles[initial]));
