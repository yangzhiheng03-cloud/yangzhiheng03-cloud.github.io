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

  function draftReplay(root) {
    const find = selector => root.querySelector(selector);
    const page = find('#draft'), frame = find('.cy-window');
    const finish = find('[data-final]'), title = find('.cy-sheet-head strong');
    const finalTitle = title.textContent;
    const toggle = find('[data-toggle]'), back = find('[data-back]'), next = find('[data-next]');
    const chapters = [...root.querySelectorAll('[data-at]')];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const rows = [];
    let heading;
    // Keep the original paragraph nodes in reading order, even when writing out of order.
    for (const line of page.children) {
      if (line.matches('h3')) {
        heading = line;
        continue;
      }
      const {ink, start = ink, before} = line.dataset;
      rows.push({line, heading, ink:+ink, start:+start, before, text:line.textContent,
        deleted:line.querySelector('del')});
    }
    const correction = +find('.cy-revision').dataset.ink;
    const end = Math.max(...rows.map(r => r.ink));
    let step = 0, playing = false, visible = false, timer, typing;
    function position() {
      if (step > end) return;
      const edits = page.querySelectorAll('.cy-edit');
      let first = edits[0], last = edits[edits.length-1];
      if (step === correction) {
        const cut = page.querySelector('del').parentNode;
        if (last.offsetTop+last.offsetHeight-cut.offsetTop < frame.clientHeight-8) first = cut;
      }
      const center = (first.offsetTop + last.offsetTop + last.offsetHeight)/2;
      const offset = Math.max(0, Math.min(page.offsetHeight-frame.clientHeight,center-frame.clientHeight/2));
      page.style.transform = 'translateY(-'+Math.round(offset)+'px)';
    }
    // Reserve the unwritten text so a wrapped line never moves the playhead.
    function write(line) {
      const node = line.lastChild, text = node.textContent;
      const pending = document.createElement('span');
      pending.className = 'cy-pending';
      line.append(pending);
      const start = performance.now()+320;
      function type(now) {
        const count = Math.max(0,Math.floor((now-start)*text.length/850));
        node.textContent = text.slice(0,count);
        pending.textContent = text.slice(count);
        if (count < text.length) typing = requestAnimationFrame(type);
      }
      type(start);
    }
    function schedule() {
      clearTimeout(timer);
      toggle.textContent = playing ? t('暂停','Pause') : t('播放','Play');
      toggle.classList.toggle('is-playing',playing);
      if (!playing || !visible || document.hidden) {
        cancelAnimationFrame(typing);
        const pending = page.querySelector('.cy-pending');
        if (pending) pending.previousSibling.textContent += pending.textContent;
        pending?.remove();
        return;
      }
      const length = find('.cy-spoken').textContent.length;
      timer = setTimeout(() => show(step+1), Math.max(2400, 900 + length*(zh ? 76 : 29)));
    }
    function show(index) {
      cancelAnimationFrame(typing);
      const final = index > end;
      const animate = !final && !motion.matches && index === step+1;
      const old = new Map();
      if (animate) {
        for (const line of page.children) {
          if (!line.hidden) old.set(line,line.getBoundingClientRect().top);
        }
      }
      for (const line of page.children) {
        line.hidden = true;
        line.classList.remove('cy-caret','cy-edit');
        line.getAnimations().forEach(animation => animation.cancel());
      }
      const type = animate && playing;
      step = index;
      if (final && root.contains(document.activeElement)) finish.focus({preventScroll:true});
      root.classList.toggle('is-final',final);
      title.textContent = final ? finalTitle : t('构思回放','Draft history');
      finish.textContent = final ? t('重播构思','Replay edits') : t('查看终稿','View final draft');
      const changes = [];
      for (const row of rows) {
        const {line, heading, ink, start, before, text, deleted} = row;
        if (step < start) continue;
        line.hidden = heading.hidden = false;
        const editing = step === ink || step === start;
        line.classList.toggle('cy-edit',editing);
        if (deleted && step >= correction) line.replaceChildren(deleted);
        else line.textContent = step < ink ? before : text;
        if (!editing) continue;
        if (before && step === ink) {
          const cut = document.createElement('s');
          cut.textContent = before;
          line.prepend(cut);
        }
        changes.push(row);
      }
      if (final) {
        playing = false;
        page.style.transform = '';
        find('.cy-spoken').textContent = finalTitle;
        schedule();
        return;
      }
      const cursor = changes[changes.length-1].line;
      cursor.classList.add('cy-caret');
      position();
      if (animate) {
        for (const line of page.children) {
          if (line.hidden) continue;
          const shift = old.get(line) - line.getBoundingClientRect().top;
          if (Number.isFinite(shift) && shift)
            line.animate([{transform:'translateY('+shift+'px)'},{transform:'translateY(0)'}],{duration:400,easing:'ease-out'});
          if (!old.has(line) || line.classList.contains('cy-edit'))
            line.animate([{opacity:0},{opacity:1}],{duration:350,delay:210,fill:'backwards'});
        }
      }
      const edited = changes[0];
      const section = edited.heading.textContent.match(/^[A-Z ]+/)[0].trim();
      const rewrite = edited.before && step === edited.ink;
      const earlier = rows.some(row => row.start < step && row.line.offsetTop > cursor.offsetTop);
      const existing = rows.some(row => row.heading === edited.heading && row.start < step);
      const action = rewrite ? t('改写','Revise') : !existing ? t('新建','Start') :
        earlier ? t('补写','Insert') : t('续写','Add');
      find('.cy-section').textContent = action+' · '+section;
      const spoken = find('.cy-spoken');
      spoken.setAttribute('aria-live',playing ? 'off' : 'polite');
      spoken.textContent = changes.map(r => step < r.ink ? r.before : r.text).join(' ');
      find('.cy-count').textContent = String(step+1).padStart(2,'0')+' / '+(end+1);
      chapters.forEach((button,i) => {
        const from = +button.dataset.at, to = +(chapters[i+1]?.dataset.at ?? end+1);
        button.setAttribute('aria-pressed',step >= from && step < to);
        button.style.setProperty('--progress',Math.max(0,Math.min(1,(step+1-from)/(to-from))));
      });
      back.disabled = step === 0;
      next.textContent = step === end ? t('完成','Finish') : t('下一步','Next');
      schedule();
      if (type) write(cursor);
    }
    finish.onclick = () => {
      playing = step > end;
      show(playing ? 0 : end+1);
    };
    toggle.onclick = () => { playing = !playing; schedule(); };
    back.onclick = () => { playing = false; show(step-1); };
    next.onclick = () => { playing = false; show(step+1); };
    switches(find('.cy-threads'),'at',at => show(+at));
    motion.onchange = () => { if (motion.matches) show(end+1); };
    document.addEventListener('visibilitychange',schedule);
    finish.hidden = false;
    playing = !motion.matches && location.hash !== '#draft';
    show(playing ? 0 : end+1);
    const resize = new ResizeObserver(position);
    resize.observe(frame);
    resize.observe(page);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      schedule();
    },{threshold:.5}).observe(frame);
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
  close.textContent = t('收起实况','Close clip');
  let source, board;

  function stop(notify=true) {
    if (!player.isConnected) return;
    player.pause();
    if (source) source.hidden = false;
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
    if (start===null) return;
    if (shot) inspect(shot,false);
    if (scene.dataset.scene) choose(scene.closest('.cy-board'),scene.dataset.scene);
    const button = scene.querySelector('[data-start]');
    if (typeof start !== 'number') {
      if (button) mountClip(button);
      detail.media=scene.querySelector('video');
      return;
    }
    if (scene.matches('.cy-encounters > div')) {
      mountClip(scene.querySelector('a.zoom'),start);
    } else {
      caption.textContent=label;
      regional.replaceChildren(player,caption);
      scene.after(regional);
      player.src='/assets/review/city-shot-'+start+'.mp4';
    }
    player.setAttribute('aria-label',label);
    detail.media=player;
  });

  // The detailed viewer owns camera gestures only while its dialog is open.
  const viewer = document.querySelector('.cy-viewer');
  const stage = viewer.querySelector('.museum-stage');
  for (const control of document.querySelectorAll('[data-city-shot]')) {
    control.onclick = () => {
      const shot = control.dataset.cityShot;
      const url = new URL('/assets/prototypes/museum-structure/index.html',location.href);
      url.search = new URLSearchParams({lang:t('zh','en'),v:'7',embed:'1'});
      if (shot) url.searchParams.set(shot==='gold'?'tour':'photo',shot);
      for (const video of document.querySelectorAll('.cy-field video')) video.pause();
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
  draftReplay(document.querySelector('.cy-replay'));
})();
