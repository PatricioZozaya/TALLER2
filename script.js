/* ============================================================
   Penalty Cup by TyC Sports — Scripts
   ============================================================ */

// ── Header scroll effect ──────────────────────────────────────
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ── Mobile nav toggle ─────────────────────────────────────────
const burger = document.getElementById('burger');
const nav    = document.getElementById('nav');

burger.addEventListener('click', () => {
  const open = burger.classList.toggle('open');
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
  });
});

// ── Modal ─────────────────────────────────────────────────────
const backdrop  = document.getElementById('modalBackdrop');
const modalClose = document.getElementById('modalClose');

function openModal() {
  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  // Focus first input for accessibility
  setTimeout(() => {
    const first = backdrop.querySelector('input, select, button');
    if (first) first.focus();
  }, 280);
}

function closeModal() {
  backdrop.classList.remove('open');
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// All "open modal" triggers
document.querySelectorAll('.open-modal-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    openModal();
  });
});

// Close on X button
modalClose.addEventListener('click', closeModal);

// Close on backdrop click (outside modal card)
backdrop.addEventListener('click', e => {
  if (e.target === backdrop) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
});

// ── Form validation & submission ──────────────────────────────
const form        = document.getElementById('inscripcionForm');
const formSuccess = document.getElementById('formSuccess');

const fields = {
  nombre:       { el: document.getElementById('nombre'),       err: document.getElementById('nombreError') },
  email:        { el: document.getElementById('email'),        err: document.getElementById('emailError') },
  nacionalidad: { el: document.getElementById('nacionalidad'), err: document.getElementById('nacionalidadError') },
};

function validateField(key) {
  const { el, err } = fields[key];
  const group = el.closest('.form__group');
  let message = '';

  if (!el.value.trim()) {
    message = 'Este campo es obligatorio.';
  } else if (key === 'nombre' && el.value.trim().split(' ').filter(Boolean).length < 2) {
    message = 'Ingresá nombre y apellido.';
  } else if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim())) {
    message = 'Ingresá un correo electrónico válido.';
  }

  err.textContent = message;
  group.classList.toggle('has-error', !!message);
  return !message;
}

Object.keys(fields).forEach(key => {
  fields[key].el.addEventListener('blur', () => validateField(key));
  fields[key].el.addEventListener('input', () => {
    if (fields[key].el.closest('.form__group').classList.contains('has-error')) {
      validateField(key);
    }
  });
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const valid = Object.keys(fields).map(validateField).every(Boolean);
  if (!valid) return;

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Enviando…';

  // Simulated async — replace with real endpoint when ready
  await new Promise(resolve => setTimeout(resolve, 1200));

  form.style.display = 'none';
  formSuccess.classList.add('visible');
});

// ── Carrusel ──────────────────────────────────────────────────
function initCarousel(carouselEl) {
  const track  = carouselEl.querySelector('.carousel__track');
  const slides = carouselEl.querySelectorAll('.carousel__slide');
  const btnPrev = carouselEl.querySelector('.carousel__btn--prev');
  const btnNext = carouselEl.querySelector('.carousel__btn--next');
  const dotsContainer = carouselEl.querySelector('.carousel__dots');

  if (slides.length === 0) return;

  let current  = 0;
  let autoplay = null;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel__dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ir a imagen ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  // Hide controls when only 1 slide
  if (slides.length === 1) {
    btnPrev.classList.add('hidden');
    btnNext.classList.add('hidden');
    dotsContainer.classList.add('hidden');
    return;
  }

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsContainer.querySelectorAll('.carousel__dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function startAutoplay() {
    autoplay = setInterval(() => goTo(current + 1), 4000);
  }
  function stopAutoplay() {
    clearInterval(autoplay);
  }

  btnPrev.addEventListener('click', () => { stopAutoplay(); goTo(current - 1); startAutoplay(); });
  btnNext.addEventListener('click', () => { stopAutoplay(); goTo(current + 1); startAutoplay(); });

  // Touch / swipe support
  let touchStartX = 0;
  carouselEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carouselEl.addEventListener('touchend', e => {
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      stopAutoplay();
      goTo(delta > 0 ? current + 1 : current - 1);
      startAutoplay();
    }
  });

  startAutoplay();
}

document.querySelectorAll('.carousel').forEach(initCarousel);

// ── Reveal on scroll ──────────────────────────────────────────
const revealEls = document.querySelectorAll(
  '.premio__card, .torneo__rule, .torneo__info-card, .bracket, .sede__detail'
);

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(28px)';
  el.style.transition = 'opacity .5s ease, transform .5s ease';
  io.observe(el);
});
