(() => {
  const route = document.querySelector('.ar-route');
  if (!route) return;
  const plate = route.querySelector('.ar-plate');
  const shot = plate.querySelector('.ar-shot');
  const rooms = [...plate.querySelectorAll('.ar-room')];
  const notes = [...route.querySelectorAll('.ar-note')];
  const header = document.querySelector('.bar');
  const toc = document.querySelector('.jam-reader .side');
  const target = room => document.getElementById(room.hash.slice(1));
  let current, selected, manualY, frame, top;

  function show(room) {
    if (selected === room) return;
    selected?.removeAttribute('aria-current');
    current?.classList.remove('ar-active');
    selected = room;
    current = target(room);
    current.classList.add('ar-active');
    selected.setAttribute('aria-current', 'location');
    plate.dataset.arStep = current.dataset.arPhase;
    shot.href = shot.querySelector('img').src = room.dataset.arImage;
    shot.querySelector('strong').textContent = shot.querySelector('img').alt = room.getAttribute('aria-label');
  }

  function line() {
    const stacked = matchMedia('(max-width:850px) and (min-height:431px)').matches;
    return top + (stacked ? plate.offsetHeight : 0) + 18;
  }

  function read() {
    frame = 0;
    if (Math.abs(scrollY - manualY) < 12) return;
    manualY = undefined;
    const bounds = route.getBoundingClientRect();
    if (bounds.top > innerHeight || bounds.bottom < top) return;
    const point = line();
    const mark = point + (innerHeight - point) * .33;
    const note = notes.findLast(el => el.getBoundingClientRect().top <= mark) || notes[0];
    if (note !== current) show(rooms.find(room => target(room) === note));
  }

  function resize() {
    top = Math.ceil(header.offsetHeight) + 10;
    if (matchMedia('(max-width:700px)').matches)
      top = parseFloat(getComputedStyle(toc).top) + toc.offsetHeight + 10;
    route.style.setProperty('--ar-top', top + 'px');
    read();
  }

  for (const room of rooms) room.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(room);
    const block = current.previousElementSibling?.matches('h3') ? current.parentElement : current;
    // Near the last room keep the entire map in reach for the next selection.
    const limit = route.querySelector('.ar-notes').getBoundingClientRect().bottom - top - plate.offsetHeight;
    const offset = Math.max(block.getBoundingClientRect().top - line(),
      current.getBoundingClientRect().bottom - innerHeight + 12);
    scrollBy({top: innerHeight <= 430 ? offset : Math.min(offset, limit), behavior: 'instant'});
    manualY = scrollY;
  });
  show(rooms[0]);
  resize();
  if (header) new ResizeObserver(resize).observe(header);
  new ResizeObserver(resize).observe(toc);
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(read);
  }, {passive: true});
})();
