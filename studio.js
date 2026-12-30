// Ganti nama dan email di sini. Selama alamat berakhiran .example,
// formulir hanya mengunduh brief. Alamat asli membuka draf di aplikasi email.
const studio = {
  name: 'heygood.ai',
  email: 'sigitbnn97@gmail.com'
};

const films = {
  sirocco: {
    title: 'Sirocco',
    label: 'Fashion · Studio concept',
    description: 'A fashion study that cuts from folds of red silk to a windswept silhouette in the dunes.',
    service: 'Brand film'
  },
  orris: {
    title: 'Orris',
    label: 'Fragrance · Studio concept',
    description: 'Light passes through amber droplets before the bottle comes into view.',
    service: 'Product film'
  },
  solace: {
    title: 'Solace',
    label: 'Automotive · Studio concept',
    description: 'Red light trails trace the curve of a silver coupe on a coastal road.',
    service: 'Social campaign'
  },
  showreel: {
    title: studio.name + ' Showreel',
    label: 'Concept reel · 00:18',
    description: 'Three short film concepts for fashion, fragrance and automotive campaigns.'
  }
};

const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const demo = !studio.email || studio.email.toLowerCase().endsWith('.example');
document.title = studio.name + ' — AI Video Production Studio';
all('[data-studio]').forEach(el => el.textContent = studio.name);
$('[data-contact]').textContent = studio.email;
if (!demo) {
  $('[data-contact]').href = 'mailto:' + studio.email;
  $('#action').textContent = 'Create email draft';
  $('#brief-note').textContent = 'Tell us about the project. You can review your brief in your email app before sending it to ' + studio.email + '.';
}

// Mobile navigation
const menu = $('.menu');
function setMenu(open) {
  $('header').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('header').classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
$('header').addEventListener('focusout', e => {
  if (!$('header').contains(e.relatedTarget)) setMenu(false);
});

// Hero: jeda antarvideo dalam milidetik (1000 = 1 detik).
const slideDelay = 5000;
const hero = $('.hero');
const strip = $('.slides');
const scenes = all('.slides video.scene');
const controls = $('.controls');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const captions = all('.project .caption span');
// Durasi transisi dan waktu pemanasan video, dalam milidetik.
const glideMs = 1280;
const warmupMs = 160;
const wrap = n => (n % scenes.length + scenes.length) % scenes.length;
const shift = x => 'translate3d(' + (x * 100) + '%,0,0)';
let current = 0; // pilihan pengguna
let center = 0;  // video di tengah sebelum animasi
let offset = 0;
let animation = null;
let gesture = null;
let timer;
let warmup;
let inView = true;
let preview = -1;

const dots = scenes.map((scene, i) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'dot';
  dot.setAttribute('aria-label', 'Show ' + (captions[i]?.textContent || scene.src.split('/').pop()));
  function select() {
    if (!gesture && current !== i) showSlide(i);
    else if (!gesture) scheduleSlide();
  }
  dot.addEventListener('pointerup', e => {
    if (e.pointerType === 'touch' && e.isPrimary &&
        document.elementFromPoint(e.clientX, e.clientY) === dot) select();
  });
  dot.addEventListener('click', select);
  controls.append(dot);
  return dot;
});

function distance(from, to) {
  const d = to - from;
  return Math.abs(d) > scenes.length / 2 ? d - Math.sign(d) * scenes.length : d;
}

// Sisi kiri video berikutnya menyatu dengan tepi video sebelumnya.
function arrange(index) {
  center = wrap(index);
  scenes.forEach((clip, i) => {
    const slot = distance(center, i);
    clip.style.setProperty('--slot', slot);
    clip.style.zIndex = slot + scenes.length;
  });
}
function position(x) {
  offset = Math.max(-1, Math.min(1, x));
  strip.style.transform = shift(offset);
}
function visibleHero() {
  return inView && !document.hidden && !$('dialog[open]');
}

// Sesuaikan hanya klip pendek agar tidak mengulang sebelum keluar dari layar.
scenes.forEach(clip => {
  function fitDuration() {
    const seconds = (slideDelay + glideMs + warmupMs + 120) / 1000;
    if (Number.isFinite(clip.duration)) {
      clip.playbackRate = Math.max(.6, Math.min(1, clip.duration / seconds));
    }
  }
  if (clip.readyState >= 1) fitDuration();
  clip.addEventListener('loadedmetadata', fitDuration);
  clip.addEventListener('error', () => {
    if (!clip.poster && clip.dataset.fallback) clip.poster = clip.dataset.fallback;
  });
});

function syncPlayback() {
  const visible = visibleHero();
  scenes.forEach((clip, i) => {
    const needed = i === center || i === preview || (!gesture && i === current);
    if (visible && needed) {
      if (!clip.paused) return;
      clip.muted = true;
      clip.play().catch(error => {
        if (error.name === 'NotAllowedError' && !clip.poster && clip.dataset.fallback) {
          clip.poster = clip.dataset.fallback;
        }
      });
    } else {
      clip.pause();
      if (!needed && clip.currentTime > 0) clip.currentTime = 0;
    }
  });
}

function clearTimers() {
  clearTimeout(timer);
  clearTimeout(warmup);
}
function scheduleSlide() {
  clearTimers();
  if (!animation && !gesture) preview = -1;
  syncPlayback();
  if (!visibleHero() || gesture || scenes.length < 2) return;
  warmup = setTimeout(() => {
    if (!visibleHero() || $('header.open') || animation || gesture) return;
    preview = wrap(current + 1);
    syncPlayback();
  }, Math.max(0, slideDelay - warmupMs));
  timer = setTimeout(() => {
    if (!visibleHero() || $('header.open') || gesture) scheduleSlide();
    else showSlide(current + 1);
  }, slideDelay);
}

// Ambil posisi yang terlihat sebelum mengganti arah atau menyeret slider.
function takeOver() {
  if (animation) {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(strip).transform);
    const x = matrix.m41 / strip.getBoundingClientRect().width;
    animation.cancel();
    animation = null;
    position(x);
  }
  // Geser patokan tanpa memindahkan piksel yang terlihat.
  if (Math.abs(offset) > .5) {
    const step = Math.sign(offset);
    arrange(center - step);
    position(offset - step);
  }
}

function settle() {
  arrange(current);
  position(0);
  animation?.cancel();
  animation = null;
  preview = -1;
  syncPlayback();
}
function showSlide(index, source = 'control', velocity = 0) {
  takeOver();
  current = wrap(index);
  const target = -distance(center, current);
  const span = Math.abs(target - offset);
  preview = offset ? wrap(center - Math.sign(offset)) : -1;
  scenes.forEach((clip, i) => {
    clip.classList.toggle('current', i === current);
    dots[i].setAttribute('aria-current', String(i === current));
  });
  if (reducedMotion.matches || span < .001) {
    settle();
  } else {
    const dragged = source === 'drag';
    const speed = Math.max(0, velocity * Math.sign(target - offset));
    const duration = dragged
      ? Math.max(230, Math.min(840, 850 * Math.sqrt(span) / (1 + speed * .19)))
      : glideMs * Math.min(1.12, Math.sqrt(span));
    const ease = dragged
      ? 'cubic-bezier(.20,.7,.28,1)'
      : 'cubic-bezier(.38,.02,.26,1)';
    animation = strip.animate(
      [{transform: shift(offset)}, {transform: shift(target)}],
      {duration, easing: ease, fill: 'forwards'}
    );
    animation.onfinish = e => {
      if (animation === e.target) settle();
    };
  }
  scheduleSlide();
}

controls.addEventListener('keydown', e => {
  if (gesture || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  e.preventDefault();
  showSlide(current + (e.key === 'ArrowRight' ? 1 : -1));
  dots[current].focus({preventScroll:true});
});

hero.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || gesture || e.target.closest('button,a,nav')) return;
  clearTimers();
  takeOver();
  gesture = {
    id:e.pointerId, x:e.clientX, y:e.clientY, origin:offset,
    lastX:e.clientX, lastTime:e.timeStamp, width:strip.getBoundingClientRect().width,
    speed:0, dragging:false
  };
  hero.setPointerCapture(e.pointerId);
});

hero.addEventListener('pointermove', e => {
  if (e.pointerId !== gesture?.id) return;
  const g = gesture;
  const dx = e.clientX - g.x;
  if (!g.dragging) {
    if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return;
    g.dragging = true;
    hero.classList.add('dragging');
  }
  const dt = Math.max(8, e.timeStamp - g.lastTime);
  const speed = (e.clientX - g.lastX) * 1000 / (dt * g.width);
  g.speed = g.speed * .35 + speed * .65;
  g.lastX = e.clientX;
  g.lastTime = e.timeStamp;
  position(g.origin + dx / g.width);
  const side = offset === 0 ? -1 : wrap(center - Math.sign(offset));
  if (preview !== side) {
    preview = side;
    syncPlayback();
  }
});

function endDrag(e) {
  if (e.pointerId !== gesture?.id) return;
  const g = gesture;
  gesture = null;
  hero.classList.remove('dragging');
  if (!g.dragging || e.type !== 'pointerup') {
    showSlide(current, 'drag');
    return;
  }
  const speed = e.timeStamp - g.lastTime > 90 ? 0 : g.speed;
  // Saat tangan mengambil alih animasi, pilih posisi terdekat agar tidak melewati dua slide.
  const interrupted = Math.abs(g.origin) > .035;
  const limit = interrupted ? .17 : .3;
  const prediction = offset + Math.max(-limit, Math.min(limit, speed * .13));
  const threshold = interrupted ? .5 : Math.min(.17, 80 / g.width);
  const step = Math.abs(prediction) > threshold ? -Math.sign(prediction) : 0;
  showSlide(center + step, 'drag', speed);
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  hero.addEventListener(type, endDrag);
}

function updateVisibility() {
  if (!visibleHero() && animation) settle();
  scheduleSlide();
}
document.addEventListener('visibilitychange', updateVisibility);
all('dialog').forEach(dialog => {
  new MutationObserver(updateVisibility).observe(dialog, {attributes:true, attributeFilter:['open']});
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (inView === entry.isIntersecting) return;
    inView = entry.isIntersecting;
    updateVisibility();
  }).observe(hero);
}
arrange(0);
showSlide(0);

// Film viewer
const player = $('#player');
const video = $('#player video');
let selected;
all('[data-film]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.film;
  selected = films[key] ?? {
    title: button.querySelector('.caption')?.textContent.trim() || key,
    label: button.querySelector('.category')?.textContent.trim() || '',
    description: ''
  };
  $('#film-title').textContent = selected.title;
  $('#film-label').textContent = selected.label;
  $('#film-description').textContent = selected.description;
  video.poster = button.querySelector('.still img')?.src || 'assets/sirocco.webp';
  video.src = button.dataset.video || 'assets/' + key + '.mp4';
  player.showModal();
  video.play().catch(error => {
    if (error.name !== 'AbortError') $('#film-description').textContent = 'Use the video controls to start playback.';
  });
}));
player.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
});
all('[data-dismiss]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
all('dialog').forEach(dialog => dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
}));

// Project brief
const form = $('#brief form');
const message = form.elements.message;
const result = $('#result');
all('[data-brief]').forEach(button => button.addEventListener('click', () => {
  if (player.open) {
    player.close();
    if (selected.service) form.elements.type.value = selected.service;
  }
  result.textContent = '';
  $('#brief').showModal();
}));
message.addEventListener('input', () => message.setCustomValidity(message.value.trim() ? '' : 'Please describe the project.'));
form.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(form);
  const brand = data.get('brand').trim();
  const type = data.get('type');
  const subject = type + ' enquiry from ' + brand;
  const body = ['Hello ' + studio.name + ',', '', 'Company — ' + brand, 'Project — ' + type, '', data.get('message').trim()].join('\r\n');
  if (demo) {
    const file = new Blob([body], {type:'text/plain;charset=utf-8'});
    const link = document.createElement('a');
    link.download = 'project-brief.txt';
    link.href = URL.createObjectURL(file);
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    result.textContent = 'Your brief is ready. No message was sent.';
  } else {
    location.href = 'mailto:' + studio.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    result.textContent = 'If your email app did not open, email your brief to ' + studio.email + '.';
  }
});
