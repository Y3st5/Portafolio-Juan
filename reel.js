'use strict';

/* Disc console: uses the same project library and language as the archive. */
(() => {
  const station = document.getElementById('retroStation');
  const shelf = document.getElementById('discShelf');
  if (!station || !shelf) return;

  const hero = station.closest('.hero');
  const $ = id => document.getElementById(id);
  const screen = $('crtScreen');
  const drive = $('consoleDrive');
  const eject = $('consoleEject');
  const status = $('consoleStatus');
  const reading = $('crtReading');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let games = [], current = null, busy = false, mode = 'standby';
  const buttons = new Map();
  const color = p => /^#[0-9a-f]{6}$/i.test(p?.disc?.color || '') ? p.disc.color : '#7df9ff';
  const local = value => localized(value, document.documentElement.lang || 'es');
  const title = p => local(p.disc.title) || local(p.title);
  const wait = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms));

  function makeDisc(p) {
    const disc = document.createElement('span');
    disc.className = 'library-disc';
    disc.dataset.cover = p.disc.key || '';
    disc.style.setProperty('--disc-color', color(p));
    const fallback = document.createElement('span');
    fallback.className = 'disc-fallback-title';
    fallback.textContent = title(p);
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.addEventListener('error', () => { img.hidden = true; });
    img.src = safeURL(p.disc.art) || '';
    disc.append(fallback, img);
    return disc;
  }

  function updateButtons() {
    buttons.forEach((button, id) => {
      const p = games.find(game => game.id === id);
      const selected = current?.id === id;
      button.setAttribute('aria-pressed', String(selected));
      button.setAttribute('aria-disabled', String(busy));
      button.classList.toggle('is-inserted', selected);
      button.querySelector('.disc-label').textContent = title(p);
      button.querySelector('.disc-fallback-title').textContent = title(p);
      button.setAttribute('aria-label', t(selected ? 'console.selected' : 'console.select') + ': ' + title(p));
    });
    eject.disabled = busy || !current;
    drive.classList.toggle('is-loaded', !!current);
    station.setAttribute('aria-busy', String(busy));
  }

  function render() {
    const p = current;
    hero.style.setProperty('--console-accent', p ? color(p) : '#a884ff');
    screen.dataset.mode = mode;
    const loading = mode === 'reading' || mode === 'ejecting';
    reading.hidden = !loading;
    $('crtReadingText').textContent = t(mode === 'ejecting' ? 'console.ejecting' : 'console.reading');
    $('crtStandby').hidden = !!p || loading;
    $('crtProject').hidden = !p || loading;
    const preview = $('crtPreview');
    if (p) {
      $('crtTitle').textContent = title(p);
      $('crtCategory').textContent = categoryLabel(p.category, document.documentElement.lang) + ' / ' + local(p.preview);
      $('crtDescription').textContent = local(p.description);
      $('crtTech').textContent = local(p.tech);
      $('crtDetails').href = safeURL(p.page) || '#proyectos';
      const src = safeURL(p.disc.preview);
      if (src && preview.getAttribute('src') !== src) {
        preview.hidden = false;
        preview.src = src;
      }
      if (!src) preview.hidden = true;
    } else {
      preview.hidden = true;
      preview.removeAttribute('src');
    }
    status.textContent = t(loading ? 'console.' + mode : p ? 'console.loaded' : 'console.standby') + (p && !loading ? ' · ' + title(p) : '');
    updateButtons();
  }

  $('crtPreview').addEventListener('error', () => { $('crtPreview').hidden = true; });

  function populate(list, loaded) {
    games = list.filter(p => p.category === 'videojuegos' && p.disc);
    buttons.clear();
    shelf.replaceChildren();
    for (const p of games) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'disc-choice';
      button.style.setProperty('--disc-color', color(p));
      button.dataset.projectId = p.id;
      const label = document.createElement('span');
      label.className = 'disc-label';
      label.textContent = title(p);
      button.append(makeDisc(p), label);
      button.addEventListener('click', () => insert(p));
      shelf.append(button);
      buttons.set(p.id, button);
    }
    shelf.setAttribute('aria-busy', 'false');
    $('discError').hidden = loaded && games.length > 0;
    render();
  }

  // A real fixed-position copy moves between the shelf and the optical slot.
  async function fly(p, reverse) {
    if (reduced.matches || !Element.prototype.animate) return;
    const source = buttons.get(p.id)?.querySelector('.library-disc');
    if (!source) return;
    const a = source.getBoundingClientRect();
    const b = drive.getBoundingClientRect();
    const clone = makeDisc(p);
    clone.classList.add('disc-flight');
    clone.setAttribute('aria-hidden','true');
    const size = a.width;
    if (!size) return;
    Object.assign(clone.style, { left: a.left + 'px', top: a.top + 'px', width: size + 'px', height: size + 'px' });
    document.body.append(clone);
    const x = b.left + b.width/2 - (a.left + size/2);
    const y = b.top + b.height/2 - (a.top + size/2);
    const scale = Math.min(1, b.width / size * .85);
    const frames = [
      {transform:'translate(0,0) rotate(0deg)', opacity:1},
      {transform:'translate('+(x*.5)+'px,'+(y*.5-35)+'px) rotate(-18deg) scale(.8)', opacity:1, offset:.48},
      {transform:'translate('+x+'px,'+y+'px) rotate(5deg) scale('+scale+',.11)', opacity:0}
    ];
    if (reverse) {
      frames.reverse();
      frames[1].offset=.52;
    }
    source.style.visibility = 'hidden';
    try {
      await clone.animate(frames, {duration:650,easing:'cubic-bezier(.22,.68,.24,1)',fill:'forwards'}).finished;
    } catch (_) { /* Cancellation must not lock the console. */ }
    finally { clone.remove(); source.style.visibility = ''; }
  }

  async function removeCurrent() {
    if (!current) return;
    const previous = current;
    mode = 'ejecting';
    render();
    current = null;
    drive.classList.remove('is-loaded');
    await fly(previous,true);
    mode = 'standby';
    render();
  }

  async function insert(p) {
    if (busy || current?.id === p.id) return;
    busy = true;
    updateButtons();
    try {
      await removeCurrent();
      mode = 'reading';
      hero.style.setProperty('--console-accent',color(p));
      render();
      hero.style.setProperty('--console-accent',color(p));
      await fly(p,false);
      current = p;
      render();
      await wait(350);
      mode = 'loaded';
    } finally {
      busy = false;
      mode = current ? 'loaded' : 'standby';
      render();
      if (station.getBoundingClientRect().top < 0 || screen.getBoundingClientRect().bottom > innerHeight) {
        station.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
      }
    }
  }

  eject.addEventListener('click', async () => {
    if (busy || !current) return;
    const old = current;
    busy = true;
    try { await removeCurrent(); }
    finally {
      busy = false;
      mode = 'standby';
      render();
      buttons.get(old.id)?.focus({preventScroll:true});
    }
  });

  document.addEventListener('y3st:projects', event => populate(event.detail.projects,event.detail.loaded));
  document.addEventListener('y3st:language', render);
  if (typeof projectLibrary.loaded === 'boolean') populate(projectLibrary.projects, projectLibrary.loaded);
  else render();
})();
