(() => {
  const dialog = document.getElementById('basin-original');
  if (!dialog) return;
  const select = dialog.querySelector('select');
  const previous = dialog.querySelector('[data-br-prev]');
  const next = dialog.querySelector('[data-br-next]');
  const close = dialog.querySelector('[data-br-close]');
  const stage = dialog.querySelector('.br-stage');
  const board = dialog.querySelector('.br-board');
  const image = board.querySelector('img');
  let opener, scrollX, scrollY;
  image.addEventListener('load', () => {
    board.style.setProperty('--board-ratio', image.naturalWidth / image.naturalHeight);
    board.style.setProperty('--board-width', image.naturalWidth + 'px');
  });

  function zoom(expanded) {
    board.setAttribute('aria-pressed', String(expanded));
    board.setAttribute('aria-label', expanded ? board.dataset.zoomOut : board.dataset.zoomIn);
    if (!expanded) stage.scrollTo(0, 0);
  }

  function showPage(number) {
    const option = select.options[number - 1];
    if (!option) return;
    select.value = option.value;
    image.src = option.dataset.image;
    image.alt = option.text;
    zoom(false);
    previous.disabled = number === 1;
    next.disabled = number === select.length;
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-original-page]');
    if (!trigger || dialog.open) return;
    const number = Number(trigger.dataset.originalPage);
    if (!select.options[number - 1]) return;
    event.preventDefault();
    opener = trigger;
    scrollX = window.scrollX;
    scrollY = window.scrollY;
    showPage(number);
    dialog.showModal();
  });

  previous.addEventListener('click', () => showPage(Number(select.value) - 1));
  next.addEventListener('click', () => showPage(Number(select.value) + 1));
  select.addEventListener('change', () => showPage(Number(select.value)));
  close.addEventListener('click', () => dialog.close());
  stage.addEventListener('click', event => {
    if (event.target === stage) dialog.close();
  });
  board.addEventListener('click', event => {
    const before = board.getBoundingClientRect();
    if (board.getAttribute('aria-pressed') === 'true') return zoom(false);
    const x = event.detail ? event.clientX : before.left + before.width / 2;
    const y = event.detail ? event.clientY : before.top + before.height / 2;
    zoom(true);
    const after = board.getBoundingClientRect();
    stage.scrollBy(after.left + (x - before.left) * after.width / before.width - x,
                   after.top + (y - before.top) * after.height / before.height - y);
  });
  dialog.addEventListener('keydown', event => {
    if (event.target === select || event.altKey || event.ctrlKey || event.metaKey ||
        board.getAttribute('aria-pressed') === 'true') return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPage(Number(select.value) + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('close', () => {
    opener?.focus({preventScroll: true});
    if (opener) window.scrollTo({left: scrollX, top: scrollY, behavior: 'instant'});
  });
})();
