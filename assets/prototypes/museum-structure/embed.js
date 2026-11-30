for (const figure of document.querySelectorAll('[data-museum-embed]')) {
  const stage = figure.querySelector('.museum-stage');
  const launch = figure.querySelector('.museum-launch');
  const close = figure.querySelector('.museum-close');
  launch.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (stage.querySelector('iframe')) return;
    const url = new URL(launch.href);
    url.searchParams.set('embed', '1');
    const frame = document.createElement('iframe');
    frame.title = stage.dataset.title;
    frame.src = url.href;
    launch.hidden = true;
    close.hidden = false;
    stage.append(frame);
    frame.focus({ preventScroll: true });
  });
  close.addEventListener('click', () => {
    stage.querySelector('iframe')?.remove();
    launch.hidden = false;
    close.hidden = true;
    launch.focus({ preventScroll: true });
  });
}
