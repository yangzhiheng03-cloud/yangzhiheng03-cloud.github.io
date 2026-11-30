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
  const title = en ? 'Factory puzzle map' : '工厂谜题总图';
  container.classList.add('factory-atlas');
  container.innerHTML = `
    <figure class="atlas-figure" aria-label="${title}">
      <figcaption>${en ? 'Select a number on the map to explore that puzzle.' : '点选图中编号，进入对应区域查看谜题。'}</figcaption>
      <div class="atlas-map">
        <img src="assets/factory-atlas.svg" width="2020" height="1320" alt="${en ? 'Cutaway of the steam works above the biochemical pools. Matching lift shafts line up vertically.' : '蒸汽管道在上，生化池在下，两层竖向展开，升降台上下对齐。'}">
        <div class="atlas-markers"></div>
        <div class="atlas-index atlas-upper"><h2>${en ? 'Upper · Steam works' : '上层 · 蒸汽管道'}</h2><ol></ol></div>
        <div class="atlas-index atlas-lower"><h2>${en ? 'Lower · Biochemical pools' : '下层 · 生化池'}</h2><ol start="11"></ol></div>
      </div>
    </figure>
    <details class="atlas-legend"><summary>${en ? 'Map key · Facilities and lifts' : '图例 · 场景设施与升降台'}</summary><dl></dl></details>`;
  const markers = container.querySelector('.atlas-markers');
  const lists = container.querySelectorAll('.atlas-index ol');
  puzzles.forEach(([x,y,zhName,enName], index) => {
    const id = String(index + 1);
    const name = en ? enName : zhName;
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'atlas-marker';
    marker.dataset.atlasPuzzle = id;
    marker.dataset.floor = index < 10 ? 'upper' : 'lower';
    marker.style.left = ((x - 30) * 100 / 2020) + '%';
    marker.style.top = ((y - 98) * 100 / 1320) + '%';
    const description = en ? `Puzzle ${id} · ${name}` : `第 ${id} 题 · ${name}`;
    marker.setAttribute('aria-label', description);
    marker.title = description;
    marker.textContent = id;
    markers.append(marker);
    const li = document.createElement('li');
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.tabIndex = -1; // The matching map button is already in the keyboard sequence.
    entry.innerHTML = `<span>${id}</span>${name}`;
    li.append(entry);
    lists[Number(index >= 10)].append(li);
    function highlight(active) {
      marker.classList.toggle('is-highlighted',active);
      entry.classList.toggle('is-highlighted',active);
    }
    for (const trigger of [marker,entry]) {
      trigger.addEventListener('pointerenter', () => highlight(true));
      trigger.addEventListener('pointerleave', () => highlight(false));
      trigger.addEventListener('focus', () => highlight(true));
      trigger.addEventListener('blur', () => highlight(false));
      trigger.addEventListener('click', () => onSelect(id));
    }
  });
  const key = container.querySelector('.atlas-legend dl');
  for (const [code,zhLabel,enLabel] of facilities) {
    const pair = document.createElement('div');
    pair.innerHTML = `<dt>${code}</dt><dd>${en ? enLabel : zhLabel}</dd>`;
    key.append(pair);
  }
  return {
    focus(id) {
      const button = Array.from(markers.children).find(b => b.dataset.atlasPuzzle === String(id));
      button?.focus({preventScroll:true});
    }
  };
}
