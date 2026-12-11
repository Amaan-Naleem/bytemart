/* =====================================================
   OUTFIQUE — ADMIN LOGIN
   JS : ANIMATIONS ONLY (no validation, no auth, no API)
   ===================================================== */

(() => {
  'use strict';

  /* ---------------------------------------------------
     1. PAGE LOAD — trigger cinematic reveal
     --------------------------------------------------- */
  const card = document.getElementById('card');

  window.addEventListener('load', () => {
    // small delay so first paint is clean, then kick off reveal
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.body.classList.add('ready');
        card?.classList.add('in');
      }, 120);
    });
  });

  /* ---------------------------------------------------
     2. CURSOR-BASED PARALLAX + GLOW
     --------------------------------------------------- */
  const cursorGlow = document.querySelector('.cursor-glow');
  const visualImg  = document.querySelector('.visual__image');
  const halo       = document.querySelector('.panel__halo');

  // lerp helpers
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let glowX  = mouseX;
  let glowY  = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Subtle parallax on fashion image
    if (visualImg) {
      const dx = (e.clientX / window.innerWidth  - 0.5) * 14;
      const dy = (e.clientY / window.innerHeight - 0.5) * 14;
      visualImg.style.transform = `scale(1.05) translate(${-dx}px, ${-dy}px)`;
    }

    // Parallax on halo behind card
    if (halo) {
      const hx = (e.clientX / window.innerWidth  - 0.5) * 30;
      const hy = (e.clientY / window.innerHeight - 0.5) * 30;
      halo.style.transform = `translate(calc(-50% + ${hx}px), calc(-50% + ${hy}px))`;
    }
  }, { passive: true });

  // Smooth cursor glow animation loop
  function animateGlow() {
    glowX += (mouseX - glowX) * 0.12;
    glowY += (mouseY - glowY) * 0.12;
    if (cursorGlow) {
      cursorGlow.style.transform =
        `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
    }
    requestAnimationFrame(animateGlow);
  }
  animateGlow();

  /* ---------------------------------------------------
     3. INPUT FOCUS MICRO-INTERACTIONS
     --------------------------------------------------- */
  document.querySelectorAll('.field__input').forEach((input) => {
    const field = input.closest('.field');

    input.addEventListener('focus', () => {
      field?.classList.add('is-focused');

      // tiny icon bounce on focus
      const icon = field?.querySelector('.field__icon');
      if (icon) {
        icon.animate(
          [
            { transform: 'translateY(-50%) scale(1)' },
            { transform: 'translateY(-50%) scale(1.18)' },
            { transform: 'translateY(-50%) scale(1)' }
          ],
          { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' }
        );
      }
    });

    input.addEventListener('blur', () => {
      field?.classList.remove('is-focused');
    });

    // typing pulse — extremely subtle
    input.addEventListener('input', () => {
      field?.classList.add('is-typing');
      clearTimeout(field.__t);
      field.__t = setTimeout(() => field.classList.remove('is-typing'), 260);
    });
  });

  /* ---------------------------------------------------
     4. PASSWORD VISIBILITY TOGGLE (UI ONLY)
     --------------------------------------------------- */
  const toggleBtn   = document.getElementById('togglePwd');
  const passwordInp = document.getElementById('password');

  toggleBtn?.addEventListener('click', () => {
    const isText = passwordInp.type === 'text';
    passwordInp.type = isText ? 'password' : 'text';
    toggleBtn.classList.toggle('is-visible', !isText);
    toggleBtn.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');

    // tiny icon wobble
    toggleBtn.animate(
      [
        { transform: 'translateY(-50%) scale(1)' },
        { transform: 'translateY(-50%) scale(.82) rotate(-8deg)' },
        { transform: 'translateY(-50%) scale(1.1)  rotate(0)' },
        { transform: 'translateY(-50%) scale(1)' }
      ],
      { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' }
    );
  });

  /* ---------------------------------------------------
     5. SIGN IN BUTTON — ripple + press feedback
     --------------------------------------------------- */
  const signIn = document.getElementById('signInBtn');

  signIn?.addEventListener('click', (e) => {
    // UI-only ripple
    const rect = signIn.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);

    Object.assign(ripple.style, {
      position: 'absolute',
      left:   `${e.clientX - rect.left - size / 2}px`,
      top:    `${e.clientY - rect.top  - size / 2}px`,
      width:  `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      background: 'radial-gradient(closest-side, rgba(230,201,129,.35), transparent 70%)',
      transform: 'scale(0)',
      opacity: '0.9',
      pointerEvents: 'none',
      transition: 'transform .8s cubic-bezier(.2,.7,.2,1), opacity .8s ease'
    });

    signIn.appendChild(ripple);
    requestAnimationFrame(() => {
      ripple.style.transform = 'scale(2.4)';
      ripple.style.opacity   = '0';
    });
    setTimeout(() => ripple.remove(), 820);
  });

  /* ---------------------------------------------------
     6. CARD TILT — ultra subtle 3D follow
     --------------------------------------------------- */
  const panel = document.querySelector('.panel');
  if (panel && card) {
    panel.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const rx = ((e.clientY - cy) / rect.height) * -3; // -3 / 3 deg
      const ry = ((e.clientX - cx) / rect.width)  *  3;

      card.style.transform =
        `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
    });

    panel.addEventListener('mouseleave', () => {
      card.style.transform =
        'perspective(1200px) rotateX(0) rotateY(0) translateZ(0)';
    });
  }

  /* ---------------------------------------------------
     7. INTERSECTION REVEAL (for small viewports that scroll)
     --------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll('.card').forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------
     8. KEYBOARD MICRO-FEEDBACK
     --------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.activeElement?.classList.contains('field__input')) {
      signIn?.animate(
        [
          { transform: 'translateY(0) scale(1)' },
          { transform: 'translateY(-2px) scale(1.02)' },
          { transform: 'translateY(0) scale(1)' }
        ],
        { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    }
  });
})();