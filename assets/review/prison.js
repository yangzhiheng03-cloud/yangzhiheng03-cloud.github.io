(() => {
  const score = document.querySelector('.pr-score');
  const video = score.querySelector('video');
  const marks = Array.from(score.querySelectorAll('[data-second]'));
  const notes = score.querySelector('.pr-note').children;
  let current = -1;

  function update() {
    const next = marks.findLastIndex(mark => Number(mark.dataset.second) <= video.currentTime);
    if (next === current) return;
    marks[current]?.setAttribute('aria-pressed', 'false');
    notes[current < 0 ? marks.length : current].hidden = true;
    current = next;
    notes[current < 0 ? marks.length : current].hidden = false;
    marks[current]?.setAttribute('aria-pressed', 'true');
  }

  marks.forEach(mark => mark.addEventListener('click', () => {
    video.currentTime = Number(mark.dataset.second);
    update();
    video.play().catch(() => video.focus({preventScroll:true}));
  }));
  video.addEventListener('timeupdate', update);
  video.addEventListener('seeking', update);
  update();
})();
