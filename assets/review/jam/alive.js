(() => {
  const root = document.querySelector('.al-turn');
  if (!root) return;
  const choices = root.querySelector('.al-choices');
  const orders = [...choices.children];
  const lists = root.querySelectorAll('.al-steps');
  const play = root.querySelector('.al-run');
  const status = root.querySelector('.al-status');
  let timer;

  function stop() {
    clearTimeout(timer);
    play.classList.remove('al-playing');
    play.textContent = play.dataset.playLabel;
  }

  function select(order, step) {
    root.dataset.order = order;
    root.dataset.step = step;
    orders.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === order);
      lists[i].hidden = i !== order;
    });
    const active = lists[order].children[step];
    lists[order].querySelector('[aria-current]').removeAttribute('aria-current');
    active.setAttribute('aria-current', 'step');
    status.firstElementChild.textContent = orders[order].textContent;
    status.lastElementChild.textContent = order === 1 && step === 2
      ? status.dataset.stayed : active.querySelector('strong').textContent;
  }

  choices.hidden = play.hidden = false;
  orders.forEach((button, i) => {
    button.onclick = () => {
      stop();
      select(i, 2);
    };
  });
  root.querySelectorAll('[data-al-step]').forEach(button => {
    button.disabled = false;
    button.onclick = () => {
      stop();
      select(+root.dataset.order, +button.dataset.alStep);
    };
  });
  play.onclick = () => {
    if (play.classList.contains('al-playing')) return stop();
    play.classList.add('al-playing');
    play.textContent = play.dataset.stopLabel;
    function advance(step) {
      select(+root.dataset.order, step);
      if (step === 2) stop();
      else timer = setTimeout(() => advance(step + 1), 1500);
    }
    advance(root.dataset.step === '1' ? 1 : 0);
  };
})();
