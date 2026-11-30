import { upperPuzzles } from './upper-puzzles.js';
import { poolPuzzles } from './pool-puzzles.js';

import { mountAtlas } from './atlas.js';
import { englishPuzzles, localizeControls } from './locale-en.js';

const en = document.documentElement.lang === 'en';
const element = id => document.getElementById(id);
const chinesePuzzles = {
  ...upperPuzzles,
  ...poolPuzzles,
  '1': {
    place: '第 1 题　/　门洞与内侧通道', title: '连续冻结两处喷口',
    explanation: '我把冻结射线放在门边。第一道蒸汽从门楣往下喷，第二道从门后管束横着喷过通道。玩家在门口学会冻结，再走几步就要换个方向找出第二处泄漏口。',
    middle: ['first-sealed','封住第一处'], solvedLabel: '封住第二处',
    observation: {
      initial: '门楣的蒸汽向下封住门洞。沿着通道往里看，成排的竖管还在向侧面喷出第二道蒸汽。',
      'first-sealed': '玩家取得射线，先冻住门楣喷口，穿过第一道门。门内竖管的横向蒸汽仍挡住前路。',
      solved: '玩家转向竖管束，再次用射线封住侧面的喷口，从第二处刚让开的通道继续前进。'
    },
    legend: {initial: '走到第一道蒸汽前','first-sealed':'穿过门洞，走到竖管前',solved:'通过两道障碍'}, poster: '入口门楣的下喷口和门后竖管的横喷口',
    states: [['初始','门前和门后各有一道蒸汽'],['封住第一处','穿过门洞，门后竖管仍在横向喷气'],['封住第二处','封住竖管喷口，穿过内侧通道']]
  },
  '2': {
    place: '第 2 题　/　栈道转角', title: '蒸汽推动冰块',
    explanation: '我把挡路物放在已冻结的喷口前，让玩家判断这次该冻住什么，又该解冻什么。',
    observation: {
      initial: '转角的物体挡在喷口前。从栈道边往下看，宝箱 B 就在下一层的回廊里。',
      solved: '玩家先冻住挡路物，再解冻喷口。蒸汽把冰块推入两道矮墙之间。玩家重新封住喷口，从让出的转角继续前进。'
    },
    legend: {initial: '走到栈道转角', solved: '沿高栈道前进'}, poster: '高栈道转角与下方的宝箱 B',
    states: [['初始','物体挡路，喷口已冻结'], ['通关','冻住挡路物，再解冻喷口，蒸汽推开冰块']]
  },
  '3': {
    place: '第 3 题　/　高栈道', title: '双喷口联动',
    explanation: '我把同一根管道的两个喷口放在不同高度，让玩家在封住低口时，看见高口的蒸汽伸到自己接下来要走的栈道上。',
    middle: ['low-sealed','只封低口'], solvedLabel: '再封高口',
    observation: {
      initial: '低处的喷口先挡住去路。抬头能看见同一根管道上的高口，它向下喷，但蒸汽末端离栈道面还有约 2 米。',
      'low-sealed': '低口冻结，近处的路打开了。高口的蒸汽向下伸长，挡在前方的栈道上。',
      solved: '玩家沿管道找到高口，再把它冻住。刚才被高处蒸汽截断的那段栈道可以通过了。'
    },
    legend: {initial: '走到低口前', 'low-sealed': '走到高口下方的蒸汽前', solved: '沿栈道通过两个喷口'},
    poster: '同一根管道在高栈道旁的低口与高口',
    states: [['初始','低处蒸汽挡路'], ['只封低口','低口停喷，高口向下伸长，截断前方栈道'], ['通关','再封高口，沿栈道通过']]
  },
  '4': {
    place: '第 4 题　/　栈道下方回廊', title: '隔栏调压推物',
    explanation: '我用横栏挡住玩家瞄准第二处喷口的角度，让玩家从栏外调压，用蒸汽推开挡在宝箱前的物体。',
    observation: {
      initial: '从升降台下口来到栏外，挡路物堵住通向宝箱的入口。隔着横栏，玩家瞄不到另一端的喷口。',
      solved: '玩家冻住挡路物，再封住栏外喷口。栏内的蒸汽伸长，把冰块推进两面墙之间的凹槽。玩家从冰块原先堵住的入口穿过，沿回廊走到宝箱 B。'
    },
    legend: {initial: '从升降台到挡路物', solved: '通往宝箱 B 的路线'}, poster: '栈道下方的回廊、横栏与宝箱 B',
    states: [['初始','横栏挡住射线，物体堵住入口'], ['变化','冻住挡路物，从栏外调压，蒸汽推开冰块'], ['通关','进栏取宝，再封住栏内喷口']]
  },
  '5': {
    place: '第 5 题　/　落物平台', title: '落物击敌登高',
    explanation: '我把高温机器人放在高处物体的落点下方，又让落点挨着侧边的高台。同一块物体砸中敌人后，正好留给玩家垫脚。',
    middle: ['impact','落物砸敌'], solvedLabel: '踩物登台',
    observation: {
      initial: '玩家还没有降温冰球，射线冻不住高温机器人。抬头能看见高处的物体和能把它推出去的蒸汽喷口。',
      impact: '玩家冻住高处物体，让蒸汽把它水平推出架边。冰块失去支撑后下落，砸中下方的机器人，停在高台旁。',
      solved: '玩家回到落点，先踩上约 1.25 米高的冰块，沿长边走到另一端，再跳上高出约 0.75 米的侧台。'
    },
    legend: {initial: '玩家起点', impact: '落物命中处', solved: '地面 → 冰块顶面 → 侧边高台'},
    poster: '落物架、下方的高温机器人和侧边高台',
    states: [['初始','高温机器人在下，可推物在上'], ['落物砸敌','先水平推出架边，再向下砸中敌人'], ['踩物登台','踩上冰块，沿长边登上侧面的高台']]
  }
};
const puzzles = en ? englishPuzzles : chinesePuzzles;
const selected = Object.fromEntries(Object.keys(puzzles).map(id => [id, 'initial']));
const embedded = document.documentElement.classList.contains('tour-embedded');
const atlasBox = element('atlas-viewport');
const detail = element('puzzle-detail');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let lastPuzzle;
let viewer;
let loadingViewer;
let mapAnimation;

function readLocation() {
  const id = location.hash.slice(1);
  return id === 'pools' || Object.hasOwn(puzzles, id) ? id : 'map';
}
const stateImage = (id, index) => 'assets/step-' + id + '-' + index + '.svg';

if (en) localizeControls();
const atlas = mountAtlas(element('factory-atlas'), {lang: en ? 'en' : 'zh', onSelect: pickOnMap});
const stateSwitch = document.querySelector('.state-switch');
function buildSwitch(puzzle) {
  const keys = Object.keys(puzzle.observation);
  stateSwitch.replaceChildren(...keys.map((key, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'state-' + (keys.length === 3 && index === 1 ? 'middle' : key);
    button.dataset.state = key;
    button.setAttribute('aria-controls','model');
    button.textContent = key === 'initial' ? (en ? 'Initial state' : '初始状态') : key === 'solved' ? (puzzle.solvedLabel || (en ? 'Solved' : '通关状态')) : (puzzle.middle?.[1] || puzzle.states[index][0]);
    return button;
  }));
}
stateSwitch.addEventListener('click', event => {
  const button = event.target.closest('button[data-state]');
  if (button) applyState(button.dataset.state);
});
function applyState(state, immediate = false) {
  const id = document.body.dataset.view;
  const puzzle = puzzles[id];
  selected[id] = state;
  document.body.dataset.puzzleState = state;
  for (const button of stateSwitch.children) {
    button.setAttribute('aria-pressed', String(button.dataset.state === state));
  }
  element('observation').textContent = puzzle.observation[state];
  element('legend').textContent = puzzle.legend[state];
  document.querySelector('.sight-key').hidden = id !== '2';
  document.querySelector('.origin-key').hidden = !(['2','4'].includes(id) && state === 'solved');
  document.querySelector('.clear-key').hidden = !(['2','4'].includes(id) && state === 'solved');
  document.querySelector('.push-key').hidden = id !== '4' || state !== 'solved';
  document.querySelector('.steam-key').hidden = !(id === '1' && state !== 'solved' || id === '3' && ['initial','low-sealed'].includes(state) || id === '7' && state === 'first-two');
  document.querySelector('.drop-key').hidden = id !== '5' || state !== 'impact';
  document.querySelector('.kick-key').hidden = !(['8','9'].includes(id) && state === 'solved');
  document.querySelector('.cut-key').hidden = !['13','14','16'].includes(id);
  const index = state === 'solved' ? puzzle.states.length - 1 : Object.keys(puzzle.observation).indexOf(state);
  for (const [i, figure] of [...element('states').children].entries()) {
    figure.classList.toggle('is-current', i === index);
    if (i === index) figure.setAttribute('aria-current', 'step');
    else figure.removeAttribute('aria-current');
  }
  if (document.body.dataset.status !== 'ready') {
    element('poster').src = stateImage(id, index);
    element('poster').alt = puzzle.states[index].join(en ? '. ' : '，');
  }
  viewer?.setState(state, {immediate});
}
function show(id, userNavigation = false) {
  mapAnimation?.cancel();
  mapAnimation = undefined;
  const puzzle = puzzles[id];
  atlasBox.hidden = Boolean(puzzle);
  detail.hidden = !puzzle;
  document.body.dataset.view = puzzle ? id : 'map';
  if (!puzzle) {
    document.title = en ? 'Factory puzzle map | Offshore Factory' : '谜题总图 · 极地海上工厂';
    if (id === 'pools') atlas.focus('11');
    else if (lastPuzzle) atlas.focus(lastPuzzle);
    return;
  }
  const previous = lastPuzzle;
  lastPuzzle = id;
  document.body.dataset.floor = Number(id) >= 11 ? 'lower' : 'upper';
  document.title = puzzle.title + (en ? ' | Offshore Factory' : ' · 极地海上工厂');
  element('detail-heading').textContent = id.padStart(2,'0') + '  /  ' + puzzle.title;
  element('place').textContent = puzzle.place;
  element('explanation').textContent = puzzle.explanation;
  buildSwitch(puzzle);
  document.querySelector('.chest-icon').hidden = id !== '2' && id !== '4';
  const next = Number(id) + 1;
  const nextLink = element('next-puzzle');
  nextLink.hidden = !puzzles[next];
  if (puzzles[next]) {
    nextLink.href = '#' + next;
    nextLink.textContent = (en ? 'Next puzzle' : '下一题') + ' · ' + puzzles[next].title + ' →';
  }
  element('states').replaceChildren(...puzzle.states.map(([label, detail], index) => {
    const fig = document.createElement('figure');
    const heading = document.createElement('figcaption');
    const img = document.createElement('img');
    const description = document.createElement('p');
    heading.textContent = label;
    img.src = stateImage(id, index);
    img.alt = '';
    description.textContent = detail;
    fig.append(heading, img, description);
    return fig;
  }));
  viewer?.focus(id, {immediate: !previous && !userNavigation});
  applyState(selected[id], true);
  if (userNavigation) {
    scrollToGuide();
    element('detail-heading').focus({preventScroll: true});
  }
  if (!loadingViewer) loadingViewer = loadViewer();
}
function scrollToGuide() {
  if (embedded && !document.documentElement.classList.contains('tour-wide')) {
    window.frameElement?.closest('.factory-tour')?.scrollIntoView({block:'start'});
  } else {
    window.scrollTo({top:0, behavior:'instant'});
  }
}
function navigate(id) {
  if (embedded) location.replace('#' + id);
  else location.hash = id;
}
function pickOnMap(value) {
  const id = String(value);
  if (mapAnimation || !Object.hasOwn(puzzles, id)) return;
  const map = element('factory-atlas');
  const pin = map.querySelector('[data-atlas-puzzle="' + id + '"]');
  if (!pin || reducedMotion.matches) return navigate(id);
  const a = map.getBoundingClientRect(), p = pin.getBoundingClientRect();
  const origin = (p.left + p.width / 2 - a.left) + 'px ' + (p.top + p.height / 2 - a.top) + 'px';
  mapAnimation = map.animate([{transform:'scale(1)', transformOrigin:origin}, {transform:'scale(1.45)', transformOrigin:origin, opacity:.36}], {duration:215,easing:'ease-in',fill:'forwards'});
  mapAnimation.onfinish = () => navigate(id);
}
document.querySelectorAll('.map-return, #next-puzzle').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  navigate(link.hash.slice(1));
  if (link.hash === '#map') scrollToGuide();
}));
window.addEventListener('hashchange', () => show(readLocation(), true));
element('reset-camera').onclick = () => viewer?.reset();
element('zoom-in').onclick = () => viewer?.zoomBy(1.25);
element('zoom-out').onclick = () => viewer?.zoomBy(0.8);
function report(kind, message) {
  document.body.dataset.status = kind;
  element('status').textContent = message;
  element('status').hidden = kind === 'ready';
  for (const id of ['reset-camera','zoom-in','zoom-out']) element(id).disabled = kind !== 'ready';
}
async function loadViewer() {
  report('loading', en ? 'Loading the factory model…' : '正在载入工厂模型…');
  try {
    const {createFactoryViewer} = await import('./assets/viewer.js?v=atlas1');
    viewer = await createFactoryViewer(element('model'), {onNavigate:navigate, onStatus:report});
    const id = document.body.dataset.view;
    if (puzzles[id]) {
      viewer.focus(id, {immediate: reducedMotion.matches});
      applyState(selected[id], true);
    }
  } catch (error) {
    console.error('Factory viewer:', error);
    viewer?.dispose();
    viewer = undefined;
    report('error', en ? 'Showing the puzzle diagram. A WebGL 2 browser can display the 3D model.' : '当前显示谜题示意图。支持 WebGL 2 的浏览器可以旋转模型。');
    const id = document.body.dataset.view;
    if (puzzles[id]) applyState(selected[id], true);
  }
}
show(readLocation());
