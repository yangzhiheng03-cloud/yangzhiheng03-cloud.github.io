(() => {
  if (!document.body.classList.contains('rv-basinhold')) return;
  const small = matchMedia('(max-width:700px)');
  const root = document.documentElement;
  const find = selector => document.querySelector(selector);
  const label = (en, zh) => root.lang === 'en' ? en : zh;
  let localeRequest;
  let renderedPath = location.pathname;
  let chapters = [];
  let scrollPending = false;

  function setTheme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    find('[data-theme-toggle]').setAttribute('aria-pressed', String(dark));
  }
  let dark = false;
  try { dark = localStorage.getItem('portfolio-theme') === 'dark'; } catch {}
  setTheme(dark);

  function currentChapter() {
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const barEdge = find('.bar').offsetHeight + 55;
    return chapters.findLast(section => {
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      return section.getBoundingClientRect().top <= Math.max(barEdge, padding + margin + 2);
    });
  }

  function markChapter() {
    scrollPending = false;
    const atEnd = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= root.scrollHeight - 1;
    const active = atEnd ? chapters.at(-1) : currentChapter();
    for (const link of document.querySelectorAll('.contents a[href^="#"]')) {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    window.syncProjectToc?.();
  }

  function readChapters(tocOpen = !small.matches) {
    // The introduction has its own reading position, while the chapter list starts at Study Focus.
    chapters = [...document.querySelectorAll('#page-01, .board-pages > section[id]')];
    find('.contents').open = tocOpen;
    markChapter();
  }
  readChapters();
  small.addEventListener('change', () => { find('.contents').open = !small.matches; });
  addEventListener('scroll', () => {
    if (!scrollPending) requestAnimationFrame(markChapter);
    scrollPending = true;
  }, {passive:true});

  function readPosition() {
    if (scrollY === 0) return {id:'', fraction:0};
    const explicit = document.getElementById(location.hash.slice(1));
    if (explicit) {
      const top = explicit.getBoundingClientRect().top;
      if (top >= 0 && top < innerHeight) return {id:explicit.id, offset:top};
    }
    const section = currentChapter();
    if (!section) return {id:'', offset:scrollY};
    const rect = section.getBoundingClientRect();
    // A visible heading keeps its screen position even if the translated chapter is much taller.
    if (rect.top >= 0) return {id:section.id, offset:rect.top};
    return {id:section.id, fraction:(find('.bar').offsetHeight - rect.top) / rect.height};
  }

  function restorePosition(position) {
    const section = document.getElementById(position.id);
    let top = position.offset || 0;
    if (section) {
      const rect = section.getBoundingClientRect();
      const offset = position.offset ?? (find('.bar').offsetHeight - rect.height * position.fraction);
      top = scrollY + rect.top - offset;
    }
    window.scrollTo({top, behavior:'instant'});
    markChapter();
  }

  function translateDialogs(page) {
    // Reader and lightbox handlers are bound to these nodes. Retain the controls themselves.
    for (const selector of ['#basin-original [aria-label]', 'dialog.lightbox', 'dialog.lightbox [aria-label]']) {
      const old = document.querySelectorAll(selector);
      page.querySelectorAll(selector).forEach((item, i) => {
        if (item.hasAttribute('aria-label')) old[i]?.setAttribute('aria-label', item.getAttribute('aria-label'));
      });
    }
    const reader = find('#basin-original');
    if (reader) {
      const fresh = page.querySelector('#basin-original');
      reader.querySelector('#br-title').textContent = fresh.querySelector('#br-title').textContent;
      reader.querySelector('select').replaceChildren(...fresh.querySelectorAll('option'));
      Object.assign(reader.querySelector('.br-board').dataset, fresh.querySelector('.br-board').dataset);
    }
  }

  function mediaKey(video) {
    const src = video.getAttribute('src') || video.querySelector('source')?.getAttribute('src');
    return video.closest('section[id]')?.id + '/' + src;
  }

  function pauseOtherFilms(active) {
    document.querySelectorAll('main video').forEach(video => {
      if (video !== active && !video.paused) video.pause();
    });
  }
  document.addEventListener('play', event => {
    if (event.target.matches('main video')) pauseOtherFilms(event.target);
  }, true);
  document.addEventListener('toggle', event => {
    if (event.target.matches('dialog[open]')) pauseOtherFilms();
  }, true);

  function translateMain(next) {
    const frame = find('#full-playthrough iframe');
    if (!frame) {
      find('main#main').replaceWith(next);
      return;
    }
    // Detaching any ancestor reloads the YouTube player. Translate its siblings in place.
    let kept = frame.parentElement;
    let fresh = next.querySelector('.basin-cover-stage');
    frame.title = fresh.dataset.title;
    kept.dataset.title = frame.title;
    while (fresh !== next) {
      const parent = kept.parentElement;
      const source = fresh.parentElement;
      for (const node of [...parent.childNodes]) if (node !== kept) node.remove();
      while (fresh.previousSibling) kept.before(source.firstChild);
      while (fresh.nextSibling) kept.after(source.lastChild);
      if (source.hasAttribute('aria-label')) parent.setAttribute('aria-label', source.getAttribute('aria-label'));
      kept = parent;
      fresh = source;
    }
  }

  async function switchLanguage(url, fromHistory = false) {
    localeRequest?.abort();
    if (url.pathname === renderedPath) return;
    const controller = new AbortController();
    localeRequest = controller;
    try {
      const response = await fetch(url.pathname + url.search, {signal:controller.signal});
      if (!response.ok) throw new Error(String(response.status));
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      if (!page.querySelector('body.rv-basinhold main #page-01')) throw new Error('Missing project');
      // DOMParser treats noscript as live markup when the translated page is imported.
      page.querySelector('.basin-cover-stage noscript')?.remove();
      const position = readPosition();
      const example = find('.bh-framework input:checked');
      const tocOpen = find('.contents').open;
      const playback = new Map();
      for (const video of document.querySelectorAll('main video')) {
        if (video.currentTime || !video.paused) {
          playback.set(mediaKey(video), {time:video.currentTime, playing:!video.paused,
            muted:video.muted, volume:video.volume, speed:video.playbackRate});
          video.pause();
        }
      }
      translateMain(document.importNode(page.querySelector('main#main'), true));
      const translatedExample = example && document.getElementById(example.id);
      if (translatedExample) translatedExample.checked = true;
      for (const selector of ['.skip', 'header.bar', 'footer.rv-foot']) {
        find(selector).replaceWith(document.importNode(page.querySelector(selector), true));
      }
      translateDialogs(page);
      root.lang = page.documentElement.lang;
      document.title = page.title;
      setTheme(root.dataset.theme === 'dark');
      const description = page.querySelector('meta[name="description"]');
      if (description && find('meta[name="description"]')) find('meta[name="description"]').content = description.content;
      renderedPath = url.pathname;
      if (!fromHistory) {
        url.hash = position.id;
        history.replaceState({...history.state, basinPosition:position}, '', location.href);
        history.pushState({basinPosition:position}, '', url);
      }
      readChapters(tocOpen);
      for (const video of document.querySelectorAll('main video')) {
        const previous = playback.get(mediaKey(video));
        if (previous) {
          video.preload = 'metadata';
          video.muted = previous.muted;
          video.volume = previous.volume;
          video.playbackRate = previous.speed;
          video.currentTime = previous.time;
          if (previous.playing) video.play().catch(() => {});
        }
      }
      if (!fromHistory) find('[data-language][aria-current]').focus({preventScroll:true});
      if (fromHistory && history.state?.basinPosition) restorePosition(history.state.basinPosition);
      else if (fromHistory && url.hash) document.getElementById(url.hash.slice(1))?.scrollIntoView({behavior:'instant'});
      else restorePosition(position);
      document.dispatchEvent(new Event('basin:language'));
    } catch (error) {
      if (error.name === 'AbortError') return;
      // Keep the article available and allow the language switch to be retried.
      if (!find('.basin-language-status')) {
        const status = document.createElement('span');
        status.className = 'basin-language-status';
        status.setAttribute('role', 'status');
        status.textContent = label('Could not load this language. Try again.', '语言版本暂时无法载入，请重试。');
        find('[data-language]').parentElement.append(status);
      }
    }
  }
  addEventListener('popstate', () => switchLanguage(new URL(location.href), true));

  const panel = document.createElement('dialog');
  panel.className = 'basin-nav-preview';
  panel.setAttribute('aria-labelledby', 'basin-nav-heading');
  panel.innerHTML = '<header><strong id="basin-nav-heading"></strong><button type="button" autofocus>×</button></header>';
  document.body.append(panel);
  const dismiss = panel.querySelector('button');
  let opener, returnY;
  function openPage(link) {
    if (panel.open) return;
    opener = link;
    returnY = scrollY;
    const name = (link.querySelector('b')?.innerText || link.innerText).trim().replace(/\s+/g, ' ');
    panel.querySelector('strong').textContent = name;
    dismiss.setAttribute('aria-label', label('Close preview', '关闭预览'));
    const frame = document.createElement('iframe');
    frame.title = name;
    frame.className = 'basin-nav-frame';
    const resource = link.dataset.resourcePreview;
    if (resource) frame.allowFullscreen = true;
    frame.addEventListener('load', () => {
      if (resource) return;
      const child = frame.contentDocument;
      if (!child) return;
      child.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !child.querySelector('dialog[open]') && !child.fullscreenElement) {
          event.preventDefault();
          panel.close();
        }
      });
    });
    frame.src = resource || link.href;
    panel.append(frame);
    panel.showModal();
    dismiss.focus({preventScroll:true});
  }
  dismiss.addEventListener('click', () => panel.close());
  panel.addEventListener('click', event => { if (event.target === panel) panel.close(); });
  panel.addEventListener('close', () => {
    panel.querySelector('iframe')?.remove();
    opener?.focus({preventScroll:true});
    window.scrollTo({top:returnY, behavior:'instant'});
  });

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target.closest('[data-theme-toggle]')) {
      setTheme(root.dataset.theme !== 'dark');
      try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
      return;
    }
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('data-language')) {
      event.preventDefault();
      switchLanguage(new URL(link.href));
    } else if (link.getAttribute('href').startsWith('#')) {
      if (small.matches && link.closest('.contents')) find('.contents').open = false;
    } else if (link.matches('.rv-basin-links [data-resource-preview]')) {
      event.preventDefault();
      openPage(link);
    } else if (window === window.top && link.origin === location.origin &&
               link.matches('.bar a, .rv-foot a, .back, .rv-case-end a')) {
      event.preventDefault();
      openPage(link);
    }
  });
})();
