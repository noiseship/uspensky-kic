(() => {
  const route = document.querySelector('#tour-map');
  const stops = [...document.querySelectorAll('.stop')];
  const choices = [...route.querySelectorAll('[data-stop]')];
  if (!stops.length) return;
  const dialog = document.querySelector('#photo-dialog');
  let opener = null;
  let active = '';
  function render(focus = false, scroll = false) {
    const id = location.hash.slice(1);
    const stop = stops.find(x => x.id === id) || stops[0];
    if (active !== stop.id) {
      stops.forEach(x => { x.hidden = x !== stop; });
      choices.forEach(a => {
        if (a.hash.slice(1) === stop.id) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      active = stop.id;
    }
    if (focus) stop.querySelector('h2').focus({preventScroll:true});
    if (scroll) route.scrollIntoView({block:'start',behavior:'instant'});
  }
  document.body.classList.add('enhanced');
  render();
  window.addEventListener('hashchange', () => render());
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[data-stop],a[data-move],a[data-photo]');
    if (!link) return;
    if (link.matches('[data-photo]')) {
      if (!dialog?.showModal) return;
      event.preventDefault();
      const p = dialog.querySelector('img');
      p.src = link.href;
      p.alt = link.querySelector('img').alt;
      const caption = dialog.querySelector('p');
      caption.textContent = p.alt;
      opener = link;
      dialog.showModal();
      return;
    }
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    render(true, link.matches('[data-move]'));
  });
  window.addEventListener('popstate', () => render());
  dialog?.addEventListener('close', () => opener?.focus({preventScroll:true}));
})();
