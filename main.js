// ---------- Canvas 3D Constellation ----------
const canvas = document.getElementById('dimension-canvas');
const ctx = canvas.getContext('2d');

let width, height, dpr;
let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
let particles = [];
let lines = [];
let tick = 0;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + 'px';
  canvas.style.height = height + 'px';
  ctx.scale(dpr, dpr);
  initParticles();
}

function initParticles() {
  particles = [];
  const count = width < 768 ? 60 : 120;
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 1.5 - 0.75,
      size: Math.random() * 1.5 + 0.5,
      baseX: 0,
      baseY: 0,
      phase: Math.random() * Math.PI * 2,
      speed: 0.2 + Math.random() * 0.4
    });
  }
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  mouse.x += (mouse.targetX - mouse.x) * 0.05;
  mouse.y += (mouse.targetY - mouse.y) * 0.05;

  tick += 0.004;

  const centerX = width / 2 + (mouse.x - width / 2) * 0.05;
  const centerY = height / 2 + (mouse.y - height / 2) * 0.05;

  // Draw constellation connections
  ctx.lineWidth = 0.4;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.baseX = p.x + Math.sin(tick * p.speed + p.phase) * 20;
    p.baseY = p.y + Math.cos(tick * p.speed + p.phase) * 20;

    // Perspective offset
    const dx = (p.baseX - centerX) * p.z * 0.06;
    const dy = (p.baseY - centerY) * p.z * 0.06;
    const px = p.baseX + dx;
    const py = p.baseY + dy;
    const alpha = 0.25 + (p.z + 0.75) * 0.35;

    for (let j = i + 1; j < particles.length; j++) {
      const p2 = particles[j];
      const d2x = (p2.baseX - centerX) * p2.z * 0.06;
      const d2y = (p2.baseY - centerY) * p2.z * 0.06;
      const p2x = p2.baseX + d2x;
      const p2y = p2.baseY + d2y;

      const dist = Math.hypot(px - p2x, py - p2y);
      if (dist < 140) {
        const lineAlpha = (1 - dist / 140) * 0.15;
        ctx.strokeStyle = `rgba(215, 38, 61, ${lineAlpha})`;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(p2x, p2y);
        ctx.stroke();
      }
    }

    // Mouse repulsion
    const mDist = Math.hypot(mouse.x - px, mouse.y - py);
    if (mDist < 150) {
      const force = (150 - mDist) / 150;
      const ang = Math.atan2(py - mouse.y, px - mouse.x);
      const push = force * 12;
      p.x += Math.cos(ang) * push;
      p.y += Math.sin(ang) * push;
    }

    // Keep in bounds
    if (p.x < 0) p.x += width;
    if (p.x > width) p.x -= width;
    if (p.y < 0) p.y += height;
    if (p.y > height) p.y -= height;

    // Draw point
    const glow = p.size * 3;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, glow);
    grad.addColorStop(0, `rgba(215, 38, 61, ${alpha})`);
    grad.addColorStop(1, 'rgba(215, 38, 61, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, glow, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central portal glow
  const portalGrad = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, Math.min(width, height) * 0.55
  );
  portalGrad.addColorStop(0, 'rgba(215, 38, 61, 0.04)');
  portalGrad.addColorStop(0.6, 'rgba(215, 38, 61, 0.01)');
  portalGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = portalGrad;
  ctx.fillRect(0, 0, width, height);

  requestAnimationFrame(draw);
}

window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
  mouse.targetX = e.clientX;
  mouse.targetY = e.clientY;
});
window.addEventListener('touchstart', (e) => {
  mouse.targetX = e.touches[0].clientX;
  mouse.targetY = e.touches[0].clientY;
}, { passive: true });

resize();
draw();

// ---------- Custom Cursor ----------
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');

document.addEventListener('mousemove', (e) => {
  dot.style.left = e.clientX + 'px';
  dot.style.top = e.clientY + 'px';
});

let ringX = 0, ringY = 0;
let ringTargetX = 0, ringTargetY = 0;

document.addEventListener('mousemove', (e) => {
  ringTargetX = e.clientX;
  ringTargetY = e.clientY;
});

function animateRing() {
  ringX += (ringTargetX - ringX) * 0.12;
  ringY += (ringTargetY - ringY) * 0.12;
  ring.style.left = ringX + 'px';
  ring.style.top = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

const hoverTargets = document.querySelectorAll('a, button');
hoverTargets.forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hover'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
});

// ---------- Intro ----------
const intro = document.getElementById('intro');
window.addEventListener('load', () => {
  setTimeout(() => {
    intro.classList.add('done');
  }, 3000);
});

// ---------- Mobile Menu ----------
const toggle = document.getElementById('nav-toggle');
const menu = document.getElementById('nav-menu');

toggle.addEventListener('click', () => {
  menu.classList.toggle('open');
});

menu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => menu.classList.remove('open'));
});

// ---------- Hero Image Crossfade ----------
const heroImages = document.querySelectorAll('.hero-image');
let heroIndex = 0;

setInterval(() => {
  heroImages[heroIndex].classList.remove('active');
  heroIndex = (heroIndex + 1) % heroImages.length;
  heroImages[heroIndex].classList.add('active');
}, 7000);

// ---------- Scroll Reveal ----------
const reveals = document.querySelectorAll('[data-reveal]');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, i * 80);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

reveals.forEach(el => observer.observe(el));

// ---------- Parallax on hero images ----------
window.addEventListener('scroll', () => {
  const scroll = window.scrollY;
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const heroH = hero.offsetHeight;
  if (scroll < heroH) {
    const y = scroll * 0.25;
    heroImages.forEach(img => {
      img.style.transform = `translateY(${y}px) ${img.classList.contains('active') ? 'scale(1.02)' : 'scale(1.08)'}`;
    });
  }
});
