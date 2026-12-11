/* ─────────────────────────────────────────────
   OUTFIQUE — UI Animations Only
   ───────────────────────────────────────────── */

(function () {
  'use strict';

  /* ── Password strength animation ───────────── */
  const pwInput       = document.getElementById('password');
  const strengthWrap  = document.getElementById('strengthWrap');
  const strengthFill  = document.getElementById('strengthFill');
  const strengthLabel = document.getElementById('strengthLabel');

  function scorePassword(pw) {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
  }

  function updateStrength(pw) {
    if (!pw) {
      strengthWrap.classList.remove('visible');
      strengthFill.style.width = '0%';
      strengthLabel.textContent = '';
      return;
    }

    strengthWrap.classList.add('visible');
    const score = scorePassword(pw);

    if (score <= 2) {
      strengthFill.className = 'strength-fill weak';
      strengthLabel.textContent = 'Weak';
    } else if (score <= 3) {
      strengthFill.className = 'strength-fill fair';
      strengthLabel.textContent = 'Fair';
    } else {
      strengthFill.className = 'strength-fill strong';
      strengthLabel.textContent = 'Strong';
    }
  }

  pwInput.addEventListener('input', () => {
    updateStrength(pwInput.value);
  });

  /* ── Password visibility toggle ───────────── */
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('data-target'));
      const eyeOpen = btn.querySelector('.eye-open');
      const eyeClosed = btn.querySelector('.eye-closed');

      if (input.type === 'password') {
        input.type = 'text';
        eyeOpen.style.display = 'none';
        eyeClosed.style.display = '';
      } else {
        input.type = 'password';
        eyeOpen.style.display = '';
        eyeClosed.style.display = 'none';
      }
    });
  });

  /* ── Social button click animation ─────────── */
  document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.style.transform = 'scale(0.95)';
      btn.style.opacity = '.7';

      setTimeout(() => {
        btn.style.transform = '';
        btn.style.opacity = '';
      }, 200);
    });
  });

  /* ── Side image slider ─────────────────────── */
  const slides = document.querySelectorAll('.image-slider .slide');
  const dots = document.querySelectorAll('.slider-dot');
  let currentSlide = 0;
  let sliderInterval;

  function setSlide(index) {
    if (!slides.length) return;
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

  /* ── Prevent page refresh on form submit ────── */
  const form = document.getElementById('signupForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
    });
  }

})();