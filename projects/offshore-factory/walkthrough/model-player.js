import { en, puzzles, stepKey } from './puzzle-data.js?v=7495c1403eea';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const idle = [];
const players = new Map();
// Return offscreen canvases first, even when the reader jumps several chapters.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries.sort((a,b) => a.intersectionRatio - b.intersectionRatio)) {
    players.get(entry.target)(entry.intersectionRatio);
  }
}, {threshold:[0, .3]});

function scene(inline) {
  const host = document.createElement('div');
  host.className = inline ? 'study-viewport' : 'tour-viewport';
  const ready = import('./assets/viewer.js?v=7495c1403eea').then(m => m.createFactoryViewer(host));
  return {host, ready};
}

export function modelPlayer(stage, toggle, steps, caption, onStep, onViewer) {
  const inline = !onViewer;
  const poses = document.createElement('img');
  poses.className = 'model-poses';
  poses.alt = '';
  poses.draggable = false;
  poses.loading = 'lazy';
  stage.append(poses);
  const bar = document.createElement('i');
  bar.className = 'step-time';
  const saved = new Map();
  let id, index, state, slot, viewer, clock, ratio = 0, ready = false;

  function sync() {
    const paused = state.paused || !ready || ratio < .3 || document.hidden;
    if (paused) clock.pause();
    else clock.play();
    viewer?.pauseMotion(paused);
    toggle.dataset.paused = String(state.paused);
    toggle.textContent = state.paused ? (en ? 'Play' : '播放') : (en ? 'Pause' : '暂停');
    caption.setAttribute('aria-live', state.paused ? 'polite' : 'off');
  }

  function render(next, animate = false) {
    clock?.cancel();
    state.index = index = next;
    const current = steps.children[index];
    const key = current.dataset.state;
    for (const [i, button] of [...steps.children].entries()) {
      button.setAttribute('aria-pressed', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
      caption.children[i].style.visibility = i === index ? 'visible' : 'hidden';
    }
    poses.style.left = -100 * index + '%';
    viewer?.setState(key, {immediate:!animate || index === 0});
    onStep(id, key, index);
    current.append(bar);
    clock = bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
      {duration:index ? 3400 : 2200, fill:'both'});
    clock.onfinish = () => render((index + 1) % steps.children.length, true);
    sync();
  }

  function show(number) {
    id = number;
    const puzzle = puzzles[id];
    state = saved.get(id) || {index:0, paused:reduced.matches};
    saved.set(id, state);
    const keys = Object.keys(puzzle.observation);
    poses.style.width = keys.length * 100 + '%';
    poses.src = new URL('./assets/poses-' + id + '.webp', import.meta.url).href;
    caption.replaceChildren();
    steps.replaceChildren(...puzzle.states.map(([label, text], i) => {
      const key = keys[i];
      const line = document.createElement('span');
      line.textContent = inline ? text : puzzle.observation[key];
      caption.append(line);
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.state = key;
      button.setAttribute('aria-controls', stage.id + ' ' + caption.id);
      if (!inline) {
        const order = document.createElement('span');
        order.textContent = String(i+1).padStart(2,'0');
        button.append(order);
      }
      button.append(label);
      button.onclick = () => {
        state.paused = true;
        render(i);
      };
      return button;
    }));
    viewer?.focus(id, {immediate:true});
    render(state.index);
  }

  async function visibility(value) {
    ratio = value;
    if (!id) return;
    if (!ratio && slot) {
      sync();
      slot.host.remove();
      idle.push(slot);
      viewer = slot = null;
      ready = false;
      return;
    }
    if (!ratio || slot) return sync();
    const pending = slot = idle.pop() || scene(inline);
    const model = await pending.ready.catch(() => null);
    if (slot !== pending) return;
    if (model) {
      viewer = model;
      stage.append(slot.host);
      viewer.focus(id, {immediate:true});
      viewer.setState(steps.children[index].dataset.state, {immediate:true});
      viewer.setTouchEnabled(stage.parentElement.querySelector('.study-touch')?.getAttribute('aria-pressed') === 'true');
      viewer.setLabelsVisible(true);
    }
    // With WebGL disabled, play the same camera stops from the rendered strip.
    onViewer?.(model);
    ready = true;
    sync();
  }

  function togglePlayback() {
    state.paused = !state.paused;
    sync();
  }
  let start;
  stage.addEventListener('pointerdown', e => {
    start = e.isPrimary && e.button === 0 ? e : null;
  }, true);
  stage.addEventListener('pointermove', e => {
    if (start && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 6) start = null;
  }, true);
  stage.addEventListener('pointercancel', () => start = null, true);
  stage.addEventListener('click', e => {
    if (start && !e.target.closest('button')) togglePlayback();
    start = null;
  });
  stage.addEventListener('keydown', e => {
    if (e.target.tagName === 'CANVAS' && ['Enter',' '].includes(e.key)) {
      e.preventDefault();
      if (!e.repeat) togglePlayback();
    }
  });
  toggle.onclick = togglePlayback;
  steps.addEventListener('keydown', stepKey);
  document.addEventListener('visibilitychange', () => { if (id) sync(); });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    for (const s of saved.values()) s.paused = true;
    if (id) sync();
  });
  players.set(stage, visibility);
  observer.observe(stage);
  return {show, get viewer() { return viewer; }};
}
