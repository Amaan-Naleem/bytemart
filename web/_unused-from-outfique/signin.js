/* ─────────────────────────────────────────────
   OUTFIQUE — Sign In · JavaScript
   Handles: UI animations only
   ───────────────────────────────────────────── */

(function () {
  'use strict';

  /* ── Password visibility toggle ─────────────── */
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input    = document.getElementById(targetId);
      const eyeOpen  = btn.querySelector('.eye-open');
      const eyeClosed = btn.querySelector('.eye-closed');

      if (input.type === 'password') {
        input.type = 'text';
        eyeOpen.style.display  = 'none';
        eyeClosed.style.display = '';
        btn.setAttribute('aria-label', 'Hide password');
      } else {
        input.type = 'password';
        eyeOpen.style.display  = '';
        eyeClosed.style.display = 'none';
        btn.setAttribute('aria-label', 'Show password');
      }
    });
  });

  /* ── Side image slider ─────────────────────── */
  const slides = document.querySelectorAll('.image-slider .slide');
  const dots = document.querySelectorAll('.slider-dot');
  let currentSlide = 0;
  let sliderInterval;

  function setSlide(index) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
    });
    currentSlide = index;
  }

  function nextSlide() {
    const nextIndex = (currentSlide + 1) % slides.length;
    setSlide(nextIndex);
  }

  if (slides.length && dots.length) {
    sliderInterval = setInterval(nextSlide, 4500);
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        setSlide(index);
        clearInterval(sliderInterval);
        sliderInterval = setInterval(nextSlide, 4500);
      });
    });
  }

  /* ── Social button feedback ─────────────────── */
  document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const original = btn.innerHTML;
      btn.style.opacity = '.7';
      btn.style.pointerEvents = 'none';
      setTimeout(() => {
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
      }, 800);
    });
  });

  /* ── Input label float effect (subtle) ──────── */
  const emailInput = document.getElementById('email');
  const pwInput = document.getElementById('password');

  [emailInput, pwInput].forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.classList.add('focused');
    });
    input.addEventListener('blur', () => {
      input.parentElement.classList.remove('focused');
    });
  });

  /* ── Prevent page refresh on form submit ────── */
  const form = document.getElementById('signinForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
    });
  }

})();