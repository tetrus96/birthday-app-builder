/* ═══════════════════════════════════════════════
   NIVER — JAVASCRIPT
   ═══════════════════════════════════════════════ */

// ─── NAVBAR SCROLL ──────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ─── HAMBURGER MENU ─────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');
const navCta    = document.getElementById('nav-cta');

hamburger?.addEventListener('click', () => {
  const isOpen = navLinks.style.display === 'flex';
  if (isOpen) {
    navLinks.style.display = '';
    navCta.style.display   = '';
    hamburger.classList.remove('open');
  } else {
    navLinks.style.cssText  = 'display:flex;flex-direction:column;position:fixed;top:70px;left:0;right:0;background:rgba(8,1,15,0.97);backdrop-filter:blur(20px);padding:24px;gap:16px;border-bottom:1px solid #1f0d33;z-index:99';
    navCta.style.cssText    = 'display:inline-flex;margin:0 24px 24px;position:fixed;bottom:0;display:none';
    hamburger.classList.add('open');
  }
});

// Close mobile menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.style.display = '';
    navCta.style.display   = '';
    hamburger?.classList.remove('open');
  });
});

// ─── CONFETTI ────────────────────────────────────
function createConfetti() {
  const container = document.getElementById('confettiContainer');
  if (!container) return;

  const colors = ['#a855f7','#ec4899','#3b82f6','#f59e0b','#10b981','#f97316'];
  const count  = 30;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      width: ${4 + Math.random() * 8}px;
      height: ${4 + Math.random() * 8}px;
      animation-duration: ${4 + Math.random() * 8}s;
      animation-delay: ${Math.random() * 8}s;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      opacity: 0;
    `;
    container.appendChild(piece);
  }
}
createConfetti();

// ─── SCROLL REVEAL ───────────────────────────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, idx) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, idx * 80);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

// Apply reveal to section children
document.querySelectorAll([
  '.problem-card',
  '.benefit-card',
  '.step-card',
  '.testimonial-card',
  '.price-card',
  '.faq-item',
  '.diff-row:not(.header-row)',
  '.section-title',
  '.section-sub',
  '.section-label',
  '.guarantee-card',
  '.rating-bar',
].join(',')).forEach(el => {
  el.classList.add('reveal');
  observer.observe(el);
});



// ─── FAQ ACCORDION ───────────────────────────────
function toggleFaq(btn) {
  const answerId = btn.getAttribute('aria-controls');
  const answer   = document.getElementById(answerId);
  const isOpen   = btn.getAttribute('aria-expanded') === 'true';

  // Close all others
  document.querySelectorAll('.faq-question').forEach(q => {
    if (q !== btn) {
      q.setAttribute('aria-expanded', 'false');
      const aid = q.getAttribute('aria-controls');
      const ans = document.getElementById(aid);
      if (ans) ans.hidden = true;
    }
  });

  // Toggle current
  btn.setAttribute('aria-expanded', String(!isOpen));
  if (answer) answer.hidden = isOpen;
}

// ─── SMOOTH ANCHOR SCROLL ────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── NUMBER COUNTER ANIMATION ────────────────────
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      counterObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const statsSection = document.querySelector('.hero-stats');
if (statsSection) counterObserver.observe(statsSection);

function animateCounters() {
  const counters = [
    { el: document.querySelectorAll('.stat-number')[0], from: 0, to: 12, suffix: 'k+', duration: 1200 },
    { el: document.querySelectorAll('.stat-number')[1], from: 90, to: 98, suffix: '%', duration: 1000 },
  ];

  counters.forEach(({ el, from, to, suffix, duration }) => {
    if (!el) return;
    const start  = performance.now();
    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(from + (to - from) * ease);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  });
}

// ─── ACTIVE NAV HIGHLIGHTING ─────────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navAnchors.forEach(a => {
        a.style.color = a.getAttribute('href') === `#${id}` ? 'white' : '';
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ─── CTA PULSE ANIMATION ─────────────────────────
const primaryBtns = document.querySelectorAll('.btn-primary');
primaryBtns.forEach(btn => {
  setInterval(() => {
    btn.style.boxShadow = '0 8px 60px rgba(147,51,234,0.8)';
    setTimeout(() => {
      btn.style.boxShadow = '';
    }, 400);
  }, 3000);
});

// ─── SCREENSHOT CAROUSEL ──────────────────────────
(function initCarousel() {
  const track   = document.getElementById('screensTrack');
  const dots    = document.querySelectorAll('#carouselDots .dot');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  if (!track) return;

  const total = track.children.length;
  let current = 0;
  let autoTimer = null;

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => goTo(current + 1), 4500);
  }

  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
  }

  prevBtn?.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  dots.forEach(dot => {
    dot.addEventListener('click', () => { goTo(+dot.dataset.index); startAuto(); });
  });

  // Touch / swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
    stopAuto();
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(dx < 0 ? current + 1 : current - 1);
    startAuto();
  }, { passive: true });

  // Keyboard arrows
  document.addEventListener('keydown', e => {
    const carousel = document.getElementById('screensCarousel');
    if (!carousel) return;
    const rect = carousel.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      if (e.key === 'ArrowLeft')  { goTo(current - 1); startAuto(); }
      if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
    }
  });

  // Pause on hover
  const carousel = document.getElementById('screensCarousel');
  carousel?.addEventListener('mouseenter', stopAuto);
  carousel?.addEventListener('mouseleave', startAuto);

  startAuto();
})();
