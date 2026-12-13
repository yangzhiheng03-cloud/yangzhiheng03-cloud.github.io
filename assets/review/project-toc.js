// Both project readers track the current chapter, including after a language change.
function syncProjectToc() {
  const toc = document.querySelector('.side .contents');
  if (!toc) return;
  const current = toc.querySelector('a[aria-current]');
  const summary = toc.querySelector('summary');
  const title = current?.textContent.trim().replace(/^(\d\d)\s*/, '$1 · ');
  if (summary.dataset.current === title) return;
  if (current) summary.dataset.current = title;
  else delete summary.dataset.current;
  if (toc.open) revealCurrentLink(toc);
}

function revealCurrentLink(toc) {
  const nav = toc.querySelector('nav');
  const link = nav.querySelector('a[aria-current]');
  if (!link || nav.scrollHeight <= nav.clientHeight) return;
  // Scroll only the directory. The page may be following the 3D museum walkthrough.
  const box = nav.getBoundingClientRect(), row = link.getBoundingClientRect();
  if (row.top < box.top) nav.scrollTop += row.top - box.top;
  else if (row.bottom > box.bottom) nav.scrollTop += row.bottom - box.bottom;
}

document.addEventListener('toggle', event => {
  if (event.target.matches('.side .contents[open]')) revealCurrentLink(event.target);
}, true);

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const toc = event.target.closest('.side .contents[open]');
  if (toc) {
    toc.open = false;
    toc.querySelector('summary').focus({preventScroll:true});
  }
});
