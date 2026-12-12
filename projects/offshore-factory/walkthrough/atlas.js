// Marker centres from the authored H-shaft cutaway, in its original projection.
const puzzles = [
  [810.93,673.00,'冻结喷口开路','Freeze the leaks'],
  [591.38,253.30,'蒸汽推动冰块','Push the ice block'],
  [862.44,148.77,'双喷口联动','Link two vents'],
  [807.92,518.24,'隔栏调压取宝','Reach chest B'],
  [1173.46,645.60,'落物击敌登高','Drop a block and climb'],
  [1152.40,368.30,'冰球降温处决','Cool and freeze a robot'],
  [1363.59,415.57,'三喷口往返','Revisit three vents'],
  [1347.56,648.13,'L 形廊道撞敌','Knockback in the corridor'],
  [1476.14,558.92,'开阔场地撞敌','Line up two robots'],
  [1785.15,468.38,'双组管道迷宫','Solve the pipe maze'],
  [1573.76,970.02,'沿池岸绕行','Follow the pool edge'],
  [1345.84,1086.02,'落物搭桥','Drop a bridge'],
  [1489.39,859.86,'冰块化渡池','Freeze yourself and float'],
  [1087.63,962.65,'双喷口过弯','Turn with two jets'],
  [1158.04,780.15,'上行清障','Reopen the high walkway'],
  [1100.64,1190.24,'三喷口渡池','Cross with three jets'],
  [819.20,1076.15,'大池搭桥渡池','Bridge and cross the final pool']
];
const facilities = [
  ['A','入口楼梯','Entry stairs'],['B','栈道下的宝箱','Chest beneath the catwalk'],
  ['C','降温冰球装置','Cooling-orb device'],['D','西侧岔口锁门','Locked west door'],
  ['E','自身冰块化装置','Self-freeze device'],['F','升回上层入口','Lift to the upper entrance'],
  ['G','回控制室电梯','Lift to the control room'],['H','E 旁升降台，接 D 门内侧走廊','Lift beside E to the corridor behind D']
];

export function mountAtlas(container, {lang, onSelect}) {
  const en = lang.toLowerCase().startsWith('en');
  const t = (zh, english) => en ? english : zh;
  const zoomIn = t('放大地图', 'Zoom in');
  const zoomOut = t('缩小地图', 'Zoom out');
  const floors = [t('上层', 'Upper'), t('下层', 'Lower')];
  const names = [t('蒸汽管道', 'Steam works'), t('生化池', 'Pools')];
  container.classList.add('factory-atlas');
  container.innerHTML = `
    <div class="atlas-toolbar">
      <div class="atlas-floors" role="group" aria-label="${t('楼层', 'Floors')}">
        ${floors.map((label, i) => `<button type="button" data-floor="${i}" aria-pressed="${i===0}">${label}<span> · ${names[i]}</span></button>`).join('')}
      </div>
      <div class="atlas-tools">
        <button type="button" class="atlas-out" aria-label="${zoomOut}" title="${zoomOut}" disabled>−</button>
        <button type="button" class="atlas-in" aria-label="${zoomIn}" title="${zoomIn}">+</button>
        <button type="button" class="atlas-fit">${t('全图', 'Fit')}</button>
      </div>
    </div>
    <div class="atlas-layout">
      <div class="atlas-stage">
        <div class="atlas-window" role="group" aria-label="${t('双层地图', 'Floor map')}">
          <div class="atlas-map">
            <img src="assets/factory-atlas.svg" draggable="false" width="2020" height="1320" alt="${t('上下两层轴测图，蒸汽管道与生化池由升降台相连。','Cutaway of the steam works above the pools, connected by lifts.')}">
          </div>
        </div>
      </div>
      <ol class="atlas-index"></ol>
    </div>
    <div class="atlas-note">
      <strong>${t('图例 · 设施与升降台','Key · Facilities and lifts')}</strong>
      <span class="atlas-hint"></span>
      <div class="atlas-legend"><dl></dl></div>
    </div>`;

  const windowBox = container.querySelector('.atlas-window');
  const map = container.querySelector('.atlas-map');
  const index = container.querySelector('.atlas-index');
  const floorButtons = container.querySelectorAll('.atlas-floors button');
  const zoomInButton = container.querySelector('.atlas-in');
  const zoomOutButton = container.querySelector('.atlas-out');
  const hint = container.querySelector('.atlas-hint');
  const entries = [];
  let zoom = 1;
  let focusX = .5, focusY = .5;

  function caption(text) {
    hint.textContent = text || (zoom > 1 ? t('拖动地图查看细节', 'Drag to pan') : t('点选编号或题名，查看3D 解法与实况', 'Select a puzzle for the 3D solution and gameplay'));
  }
  function center(x = focusX, y = focusY) {
    focusX = x;
    focusY = y;
    windowBox.scrollLeft = x * map.offsetWidth - windowBox.clientWidth / 2;
    windowBox.scrollTop = y * map.offsetHeight - windowBox.clientHeight / 2;
  }
  function reveal(left, top) {
    const x = left * map.offsetWidth - windowBox.scrollLeft;
    const y = top * map.offsetHeight - windowBox.scrollTop;
    if (x < 24 || y < 24 || x > windowBox.clientWidth - 24 || y > windowBox.clientHeight - 24) center(left, top);
  }
  windowBox.onscroll = () => {
    if (!map.offsetWidth || zoom === 1) return;
    focusX = (windowBox.scrollLeft + windowBox.clientWidth / 2) / map.offsetWidth;
    focusY = (windowBox.scrollTop + windowBox.clientHeight / 2) / map.offsetHeight;
  };
  new ResizeObserver(() => { if (zoom > 1) center(); }).observe(windowBox);
  function resize(next, x, y) {
    zoom = next;
    if (zoom === 1) delete container.dataset.isolate;
    map.style.width = zoom * 100 + '%';
    windowBox.classList.toggle('is-zoomed', zoom > 1);
    windowBox.tabIndex = zoom > 1 ? 0 : -1;
    zoomInButton.disabled = zoom === 3;
    zoomOutButton.disabled = zoom === 1;
    if (zoom === 1) center(.5, .5);
    else center(x, y);
    caption();
  }
  zoomInButton.onclick = () => resize(zoom + .5);
  zoomOutButton.onclick = () => resize(zoom - .5);
  container.querySelector('.atlas-fit').onclick = () => resize(1);
  let drag;
  windowBox.onpointerdown = e => {
    if (zoom > 1 && e.pointerType === 'mouse' && e.button === 0)
      drag = {x:e.clientX, y:e.clientY, left:windowBox.scrollLeft, top:windowBox.scrollTop};
  };
  windowBox.onpointermove = e => {
    if (!drag || e.buttons !== 1) return;
    const dx = drag.x - e.clientX, dy = drag.y - e.clientY;
    if (!windowBox.hasPointerCapture(e.pointerId)) {
      if (Math.hypot(dx,dy) < 7) return;
      windowBox.setPointerCapture(e.pointerId);
    }
    windowBox.scrollLeft = drag.left + dx;
    windowBox.scrollTop = drag.top + dy;
  };
  windowBox.onpointerup = windowBox.onpointercancel = windowBox.onlostpointercapture = () => { drag = null; };

  puzzles.forEach(([x, y, zh, english], i) => {
    const id = String(i + 1);
    const left = (x - 30) / 2020, top = (y - 98) / 1320;
    const floor = Number(i >= 10);
    const name = t(zh, english);
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.tabIndex = -1; // The floor index exposes the same puzzles to the keyboard.
    marker.className = 'atlas-marker';
    marker.dataset.atlasPuzzle = id;
    marker.dataset.floor = floor;
    marker.style.left = left * 100 + '%';
    marker.style.setProperty('--y', top * 100 + '%');
    marker.setAttribute('aria-label', t(`第 ${id} 题 · ${name}`, `Puzzle ${id} · ${name}`));
    marker.textContent = id;
    map.append(marker);
    const li = document.createElement('li');
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.innerHTML = `<span>${id.padStart(2,'0')}</span>${name}`;
    li.append(entry);
    index.append(li);
    entries.push({marker, entry, li, floor, left, top});
    function highlight(active) {
      marker.classList.toggle('is-highlighted',active);
      entry.classList.toggle('is-highlighted',active);
      caption(active && `${floors[floor]} · ${id.padStart(2,'0')}  ${name}`);
    }
    for (const trigger of [marker,entry]) {
      trigger.setAttribute('aria-controls', 'puzzle-detail');
      trigger.setAttribute('aria-expanded', 'false');
      trigger.onpointerenter = () => highlight(true);
      trigger.onpointerleave = () => highlight(false);
      trigger.onfocus = () => {
        highlight(true);
        if (zoom > 1 && trigger.matches(':focus-visible')) reveal(left, top);
      };
      trigger.onblur = () => highlight(false);
      trigger.onclick = () => onSelect(id);
    }
  });
  function setFloor(selected) {
    container.dataset.level = selected;
    floorButtons.forEach((button, i) => button.setAttribute('aria-pressed',String(selected === i)));
    for (const {floor,li} of entries) li.hidden = floor !== selected;
  }
  floorButtons.forEach((button, i) => {
    button.onclick = () => {
      setFloor(i);
      container.dataset.isolate = i;
      resize(i ? 2 : 1.5, .576, i ? .66 : .25);
    };
  });
  setFloor(0);
  caption();
  const key = container.querySelector('.atlas-legend dl');
  for (const [code,zhLabel,enLabel] of facilities) {
    const pair = document.createElement('div');
    pair.innerHTML = `<dt>${code}</dt><dd>${t(zhLabel,enLabel)}</dd>`;
    key.append(pair);
  }
  return {
    select(id) {
      for (const {marker,entry} of entries) {
        const active = marker.dataset.atlasPuzzle === id;
        marker.setAttribute('aria-expanded', String(active));
        entry.setAttribute('aria-expanded', String(active));
      }
      if (id) {
        const {floor} = entries[Number(id)-1];
        if (container.hasAttribute('data-isolate') && Number(container.dataset.isolate) !== floor)
          floorButtons[floor].click();
        else setFloor(floor);
      }
    },
    focus(id) {
      const target = entries[Number(id) - 1];
      if (!target) return;
      setFloor(target.floor);
      if (zoom > 1) {
        if (container.hasAttribute('data-isolate') && Number(container.dataset.isolate) !== target.floor)
          floorButtons[target.floor].click();
        else reveal(target.left, target.top);
      }
      target.marker.focus({preventScroll:true});
    }
  };
}
