// ---------- Canvas 3D Constellation ----------
const canvas = document.getElementById('dimension-canvas');
const ctx = canvas?.getContext('2d');

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = 1;
let mouse = { x: width / 2, y: height / 2, targetX: width / 2, targetY: height / 2 };
let particles = [];
let tick = 0;
let rafId = null;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function resize() {
  if (!canvas || !ctx) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  initParticles();
}

function initParticles() {
  const count = width < 768 ? 28 : width < 1200 ? 48 : 66;
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 1.4 - 0.7,
    size: Math.random() * 1.2 + 0.35,
    phase: Math.random() * Math.PI * 2,
    speed: 0.18 + Math.random() * 0.28
  }));
}

function draw() {
  if (!canvas || !ctx || reduceMotion) return;
  ctx.clearRect(0, 0, width, height);
  mouse.x += (mouse.targetX - mouse.x) * 0.045;
  mouse.y += (mouse.targetY - mouse.y) * 0.045;
  tick += 0.0032;

  const centerX = width / 2 + (mouse.x - width / 2) * 0.035;
  const centerY = height / 2 + (mouse.y - height / 2) * 0.035;

  const projected = particles.map((p) => {
    const bx = p.x + Math.sin(tick * p.speed + p.phase) * 14;
    const by = p.y + Math.cos(tick * p.speed + p.phase) * 14;
    const px = bx + (bx - centerX) * p.z * 0.035;
    const py = by + (by - centerY) * p.z * 0.035;
    return { ...p, px, py };
  });

  ctx.lineWidth = 0.35;
  for (let i = 0; i < projected.length; i++) {
    const p = projected[i];
    for (let j = i + 1; j < projected.length; j++) {
      const p2 = projected[j];
      const dist = Math.hypot(p.px - p2.px, p.py - p2.py);
      if (dist < 125) {
        ctx.strokeStyle = `rgba(215, 38, 61, ${(1 - dist / 125) * 0.08})`;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();
      }
    }

    const glow = p.size * 3.2;
    const grad = ctx.createRadialGradient(p.px, p.py, 0, p.px, p.py, glow);
    grad.addColorStop(0, 'rgba(215,38,61,.42)');
    grad.addColorStop(1, 'rgba(215,38,61,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.px, p.py, glow, 0, Math.PI * 2);
    ctx.fill();
  }

  rafId = requestAnimationFrame(draw);
}

if (canvas && ctx && !reduceMotion) {
  resize();
  draw();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;
  }, { passive: true });
}

// ---------- Custom Cursor ----------
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');

if (dot && ring && !reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  let ringX = width / 2;
  let ringY = height / 2;
  let ringTargetX = ringX;
  let ringTargetY = ringY;

  document.addEventListener('mousemove', (e) => {
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
    ringTargetX = e.clientX;
    ringTargetY = e.clientY;
  }, { passive: true });

  const animateRing = () => {
    ringX += (ringTargetX - ringX) * 0.13;
    ringY += (ringTargetY - ringY) * 0.13;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
  };
  animateRing();

  document.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
}

// ---------- Intro ----------
const intro = document.getElementById('intro');
window.addEventListener('load', () => {
  const seen = sessionStorage.getItem('casain-intro-seen');
  const isMobile = window.matchMedia('(max-width: 700px)').matches;
  const delay = seen ? 400 : (isMobile ? 1050 : 1650);
  window.setTimeout(() => {
    intro?.classList.add('done');
    sessionStorage.setItem('casain-intro-seen', '1');
  }, delay);
});

// ---------- Navigation ----------
const nav = document.getElementById('nav');
const toggle = document.getElementById('nav-toggle');
const menu = document.getElementById('nav-menu');

const syncNav = () => {
  nav?.classList.toggle('scrolled', window.scrollY > 60);
};
syncNav();
window.addEventListener('scroll', syncNav, { passive: true });

function closeMenu() {
  menu?.classList.remove('open');
  toggle?.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

function openMenu() {
  menu?.classList.add('open');
  toggle?.classList.add('open');
  toggle?.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

toggle?.addEventListener('click', () => {
  menu?.classList.contains('open') ? closeMenu() : openMenu();
});

menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});

// ---------- Hero Image Crossfade ----------
const heroImages = [...document.querySelectorAll('.hero-image')];
let heroIndex = 0;
if (heroImages.length > 1 && !reduceMotion) {
  window.setInterval(() => {
    heroImages[heroIndex].classList.remove('active');
    heroIndex = (heroIndex + 1) % heroImages.length;
    heroImages[heroIndex].classList.add('active');
  }, 7200);
}

// ---------- Scroll Reveal ----------
const reveals = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13, rootMargin: '0px 0px -55px 0px' });
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('visible'));
}

// ---------- Hero categories fisheye ----------
const categoryBar = document.querySelector('.hero-categories');
if (categoryBar && !reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  const items = [...categoryBar.querySelectorAll('.hero-cat')];
  categoryBar.addEventListener('mousemove', (e) => {
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const dist = e.clientX - cx;
      const abs = Math.abs(dist);
      const threshold = 150;
      const f = Math.max(0, 1 - abs / threshold);
      const scale = 1 + f * 0.55;
      const lift = -f * 18;
      const gap = f * 12;
      item.style.transform = `scale(${scale}) translateY(${lift}px)`;
      item.style.marginInline = `${gap / 2}px`;
    });
  });
  categoryBar.addEventListener('mouseleave', () => {
    items.forEach((item) => {
      item.style.transform = '';
      item.style.marginInline = '';
    });
  });
}

// ---------- Magnetic hover ----------
const magneticEls = document.querySelectorAll('[data-magnetic]');
if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  magneticEls.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });
}

// ---------- Hero motion ----------
const hero = document.querySelector('.hero');
const heroMonogram = document.querySelector('.hero-monogram');
const heroOrbitA = document.querySelector('.hero-orbit-a');
const heroOrbitB = document.querySelector('.hero-orbit-b');

if (hero && !reduceMotion) {
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scroll = window.scrollY;
      const heroH = hero.offsetHeight;
      if (scroll < heroH) {
        const p = scroll / heroH;
        heroMonogram?.style.setProperty('transform', `translateY(calc(-51% + ${p * 46}px)) rotate(${p * 2.5}deg)`);
        heroOrbitA?.style.setProperty('transform', `translateY(-50%) rotate(${p * 14}deg)`);
        heroOrbitB?.style.setProperty('transform', `translateY(-50%) rotate(${-p * 18}deg)`);
      }
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}
