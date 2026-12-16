(() => {
  const reel = document.querySelector('.featured-reel');
  const cover = reel.querySelector('.disc-art');
  const surface = reel.querySelector('.reel-swipe');
  const slides = [
    {id:'sweet-dream', title:'Sweet Dream', tech:'Unity / Terror', page:'./juegos/sweet-dream.html', key:'sweet', art:'assets/sweet-dream/cover.png'},
    {id:'duelo-de-gremios', title:'Duelo de Gremios', tech:'Web / Duelos', page:'./juegos/duelo-de-gremios.html', key:'gremios', art:'assets/duelo-de-gremios/cover.png'},
    {id:'what-if', title:'¿Y si...? Perú', tech:'Novela visual / Historia', page:'./juegos/what-if.html', key:'whatif', art:'assets/what-if/cover.png'},
    {id:'fast-waiter', title:'Fast Waiter', tech:'Pixel art / Arcade', page:'./juegos/fast-waiter.html', key:'fastwaiter', art:'assets/fast-waiter/cover.png'}
  ];
  let index = 0;
  let drag = null;
  const disc = reel.querySelector('.game-disc');
  const stage = reel.querySelector('.reel-screen');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;
  let offset = 0;

  const music = reel.querySelector('audio');
  const volume = reel.querySelector('.reel-volume');
  function updateVolume() {
    if (music && volume) music.volume = volume.valueAsNumber / 100;
  }
  if (volume) {
    updateVolume();
    volume.addEventListener('input', updateVolume);
  }

  function playMusic() {
    if (music && music.paused && music.src) music.play().catch(() => {});
  }
  // Retry on a user gesture if the browser blocks audible autoplay.
  playMusic();
  document.addEventListener('pointerup', playMusic);
  document.addEventListener('keydown', playMusic);
  document.addEventListener('click', playMusic);

  function position(x) {
    const angle = reduced.matches ? 0 : x / stage.clientWidth * 16;
    return 'translateX(' + x + 'px) rotate(' + angle + 'deg)';
  }

  function move(x) {
    offset = x;
    disc.style.transform = position(x);
  }

  async function glide(from, to, duration, easing) {
    move(to);
    if (reduced.matches || from === to) return;
    const animation = disc.animate([{transform:position(from)}, {transform:position(to)}], {duration, easing});
    await animation.finished;
  }

  async function step(direction) {
    if (busy || drag) return;
    busy = true;
    const edge = stage.clientWidth * direction;
    await glide(offset, -edge, 200, 'ease-in');
    index = (index + direction + slides.length) % slides.length;
    const slide = slides[index];
    disc.dataset.cover = slide.key;
    cover.src = slide.art;
    reel.querySelector('.reel-sheet').href = slide.page;
    reel.querySelector('.disc-name').textContent = slide.title;
    reel.querySelector('small').textContent = slide.tech;
    reel.querySelector('.reel-title').textContent = slide.title;
    if (music) {
      if (slide.music) music.src = slide.music;
      else music.removeAttribute('src');
    }
    playMusic();
    await glide(edge, 0, 340, 'cubic-bezier(.16,.76,.24,1)');
    busy = false;
  }

  for (const button of reel.querySelectorAll('[data-step]')) {
    button.onclick = () => step(Number(button.dataset.step));
  }

  surface.onpointerdown = event => {
    if (busy || !event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
    surface.setPointerCapture(event.pointerId);
  };
  surface.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    const limit = stage.clientWidth * .75;
    move(Math.max(-limit, Math.min(limit, event.clientX - drag.x)));
  };

  async function settle() {
    busy = true;
    await glide(offset, 0, 190, 'ease-out');
    busy = false;
  }
  surface.onpointerup = event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = null;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    } else {
      settle();
    }
  };
  surface.onlostpointercapture = surface.onpointercancel = () => {
    if (!drag) return;
    drag = null;
    settle();
  };
})();
