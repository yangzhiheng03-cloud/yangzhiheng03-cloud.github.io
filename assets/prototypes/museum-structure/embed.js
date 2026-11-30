for (const figure of document.querySelectorAll('[data-museum-embed]')) {
  const stage = figure.querySelector('.museum-stage');
  const launch = figure.querySelector('.museum-launch');
  const close = figure.querySelector('.museum-close');
  const tour = figure.querySelector('[data-museum-tour]');
  let opener = launch;
  function openViewer(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const link = event.currentTarget;
    const url = new URL(link.href);
    url.searchParams.set('embed', '1');
    let frame = stage.querySelector('iframe');
    if (!frame) {
      opener = link;
      frame = document.createElement('iframe');
      frame.title = stage.dataset.title;
      frame.src = url.href;
      launch.hidden = true;
      close.hidden = false;
      stage.append(frame);
    } else if (link === tour || link.dataset.museumShot) {
      if (location.protocol !== 'file:' && frame.contentDocument?.querySelector('#viewport[data-ready="true"]')) {
        const action = link === tour ? { type: 'museum:start-tour' } : { type: 'museum:open-photo', id: Number(link.dataset.museumShot) };
        frame.contentWindow.postMessage(action, location.origin);
      } else {
        frame.src = url.href;
      }
    }
    if (link !== launch) {
      if (location.hash !== '#' + figure.id) location.hash = figure.id;
      stage.scrollIntoView({ block: 'center' });
    }
    frame.focus({ preventScroll: true });
  }
  launch.addEventListener('click', openViewer);
  tour?.addEventListener('click', openViewer);
  document.querySelectorAll('[data-museum-shot]').forEach(link => link.addEventListener('click', openViewer));
  close.addEventListener('click', () => {
    stage.querySelector('iframe')?.remove();
    launch.hidden = false;
    close.hidden = true;
    opener.focus({ preventScroll: true });
  });
}
