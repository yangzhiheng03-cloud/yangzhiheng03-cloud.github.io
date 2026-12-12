(() => {
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn, en) => zh ? cn : en;

  function switches(group, attribute, choose) {
    const buttons = [...group.querySelectorAll('button')];
    buttons.forEach((button, i) => {
      button.onclick = () => choose(button.dataset[attribute]);
      button.onkeydown = event => {
        const n = buttons.length;
        const target = {ArrowRight:i+1, ArrowLeft:i-1, Home:0, End:n-1}[event.key];
        if (target === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        const next = buttons[(target+n)%n];
        next.focus({preventScroll:true});
        next.click();
      };
    });
  }

  const junction = document.querySelector('.cy-junction');
  function inspect(id) {
    junction.dataset.current = id;
    for (const button of junction.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed',String(button.dataset.view === id));
    }
    for (const shot of junction.querySelectorAll('[data-shot]')) shot.hidden = shot.dataset.shot !== id;
  }
  switches(junction.querySelector('.cy-plan'),'view',inspect);
  switches(junction.querySelector('.cy-picks'),'view',inspect);

  // Reuse one native video for all the excerpts. Keep the full walkthrough independent.
  const player = document.createElement('video');
  player.controls = player.playsInline = true;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'cy-return';
  close.textContent = t('收起实录','Close clip');
  let source, board;

  function follow() {
    const floors = board?.querySelector('[data-city-floors]');
    if (floors) floors.dispatchEvent(new CustomEvent('city-film',{detail:player}));
  }
  function stop() {
    if (!source) return;
    player.pause();
    if (board) {
      const floors = board.querySelector('[data-city-floors]');
      floors.dispatchEvent(new CustomEvent('city-film'));
      if (floors.dataset.route !== board.dataset.choice) floors.dataset.route = board.dataset.choice;
      board.removeAttribute('data-reverse');
    }
    source.hidden = false;
    player.remove();
    close.remove();
    source = board = null;
  }
  close.onclick = () => {
    const origin = source;
    stop();
    origin.focus({preventScroll:true});
  };
  player.onplay = player.onplaying = player.onpause = player.onseeking = player.onseeked = follow;
  for (const button of document.querySelectorAll('.cy-clip [data-start]')) {
    button.onclick = () => {
      stop();
      source = button;
      board = button.closest('.cy-board');
      if (board?.dataset.choice === 'service') {
        board.dataset.reverse = '';
        board.querySelector('[data-city-floors]').dataset.route = 'service-return';
      }
      button.hidden = true;
      button.after(player);
      button.parentElement.append(close);
      player.setAttribute('aria-label',button.getAttribute('aria-label'));
      player.src = '/assets/review/city-shot-' + button.dataset.start + '.mp4';
      player.play().catch(follow);
      player.focus({preventScroll:true});
    };
  }

  for (const picks of document.querySelectorAll('.cy-board .cy-picks')) {
    const block = picks.closest('.cy-board');
    switches(picks,'path',key => {
      if (key === block.dataset.choice) return;
      block.querySelector('video')?.pause();
      if (block === board) stop();
      block.dataset.choice = key;
      block.querySelector('[data-city-floors]').dataset.route = key;
      for (const button of block.querySelectorAll('[data-path]')) {
        button.setAttribute('aria-pressed',String(button.dataset.path === key));
      }
      for (const item of block.querySelectorAll('[data-scene]')) item.hidden = item.dataset.scene !== key;
    });
  }

  // The detailed viewer owns camera gestures only while its dialog is open.
  const viewer = document.querySelector('.cy-viewer');
  const stage = viewer.querySelector('.museum-stage');
  for (const control of document.querySelectorAll('[data-city-shot]')) {
    control.onclick = () => {
      const shot = control.dataset.cityShot;
      const url = new URL('/assets/prototypes/museum-structure/index.html',location.href);
      url.search = new URLSearchParams({lang:t('zh','en'),v:'7',embed:'1', [shot==='gold'?'tour':'photo']:shot});
      const frame = document.createElement('iframe');
      frame.title = document.getElementById('cy-view-title').textContent;
      frame.src = url.href;
      frame.onload = () => frame.contentDocument?.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !e.defaultPrevented) viewer.close();
      });
      stage.replaceChildren(frame);
      viewer.showModal();
    };
  }
  viewer.querySelector('.museum-close').onclick = () => viewer.close();
  viewer.onclose = () => stage.replaceChildren();
})();
