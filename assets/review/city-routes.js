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
  const focus = block => block?.dispatchEvent(new CustomEvent('city-focus',{bubbles:true}));
  function inspect(id,notify=true) {
    junction.dataset.current = id;
    for (const button of junction.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed',String(button.dataset.view === id));
    }
    for (const shot of junction.querySelectorAll('[data-shot]')) shot.hidden = shot.dataset.shot !== id;
    if (notify) focus(junction);
  }
  switches(junction.querySelector('.cy-plan'),'view',inspect);
  switches(junction.querySelector('.cy-picks'),'view',inspect);

  // Reuse one native video for all the excerpts. Keep the full walkthrough independent.
  const player = document.createElement('video');
  player.controls = player.playsInline = true;
  const regional = document.createElement('figure');
  regional.className = 'cy-clip cy-regional';
  const caption = document.createElement('figcaption');
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'cy-return';
  close.textContent = t('收起实录','Close clip');
  let source, board, originalCaption;

  function stop(notify=true) {
    if (!player.isConnected) return;
    player.pause();
    board?.removeAttribute('data-reverse');
    if (source) source.hidden = false;
    if (originalCaption) caption.replaceWith(originalCaption);
    originalCaption = null;
    regional.remove();
    player.remove();
    close.remove();
    if (notify) focus(board);
    source = board = null;
  }
  close.onclick = () => {
    const origin = source;
    stop();
    origin.focus({preventScroll:true});
  };
  function mountClip(button,start=button.dataset.start) {
    source = button;
    board = button.closest('.cy-board');
    if (board?.dataset.choice === 'service') board.dataset.reverse = '';
    button.hidden = true;
    button.after(player);
    player.setAttribute('aria-label',button.getAttribute('aria-label') || button.querySelector('img').alt);
    player.src = '/assets/review/city-shot-' + start + '.mp4';
  }
  for (const button of document.querySelectorAll('.cy-clip [data-start]')) {
    button.onclick = () => {
      stop();
      mountClip(button);
      button.parentElement.append(close);
      focus(board);
      player.muted=false;
      player.play().catch(()=>{});
      player.focus({preventScroll:true});
    };
  }

  function choose(block,key) {
    if (key === block.dataset.choice) return;
    block.querySelector('video')?.pause();
    if (block === board) stop(false);
    block.dataset.choice = key;
    for (const button of block.querySelectorAll('[data-path]')) {
      button.setAttribute('aria-pressed',String(button.dataset.path === key));
    }
    for (const item of block.querySelectorAll('[data-scene]')) item.hidden = item.dataset.scene !== key;
  }
  for (const picks of document.querySelectorAll('.cy-board .cy-picks')) {
    const block = picks.closest('.cy-board');
    switches(picks,'path',key => {
      choose(block,key);
      focus(block);
    });
  }

  // A model selection uses the article's own controls, without sending another selection back.
  document.querySelector('.cy-copy').addEventListener('city-locate',({detail})=>{
    stop(false);
    const {shot,scene,source:start,label} = detail;
    if (shot) inspect(shot,false);
    if (scene.dataset.scene) choose(scene.closest('.cy-board'),scene.dataset.scene);
    const button = scene.querySelector('[data-start]');
    if (typeof start !== 'number') {
      if (button) mountClip(button);
      detail.media=scene.querySelector('video');
      return;
    }
    if (button || scene.matches('.cy-encounters > div')) {
      mountClip(button || scene.querySelector('a.zoom'),start);
    } else {
      regional.replaceChildren(player);
      scene.after(regional);
      player.src='/assets/review/city-shot-'+start+'.mp4';
    }
    player.setAttribute('aria-label',label);
    if (!scene.matches('.cy-encounters > div')) {
      caption.textContent=label;
      originalCaption = scene.querySelector('figcaption');
      if (originalCaption) originalCaption.replaceWith(caption);
      else player.after(caption);
    }
    detail.media=player;
  });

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
