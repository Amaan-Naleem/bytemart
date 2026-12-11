// const digits      = Array.from(document.querySelectorAll('.oq-digit'));
//  const DEMO_CODE   = '284710'; // ← change to your real OTP logic
//  let timerInterval, secondsLeft = 30, verified = false;
//
//  /* ── Timer ── */
//  function startTimer() {
//    secondsLeft = 30;
//    document.getElementById('oq-timer-wrap').style.display = '';
//    document.getElementById('oq-resend-btn').style.display = 'none';
//    clearInterval(timerInterval);
//    timerInterval = setInterval(() => {
//      secondsLeft--;
//      const el = document.getElementById('oq-countdown');
//      if (el) el.textContent = secondsLeft;
//      if (secondsLeft <= 0) {
//        clearInterval(timerInterval);
//        document.getElementById('oq-timer-wrap').style.display = 'none';
//        document.getElementById('oq-resend-btn').style.display  = '';
//      }
//    }, 1000);
//  }
//
//  /* ── Input Behavior ── */
//  digits.forEach((inp, i) => {
//    inp.addEventListener('input', () => {
//      const val = inp.value.replace(/[^0-9]/g, '');
//      inp.value = val.slice(-1);
//      if (inp.value) {
//        inp.classList.add('filled');
//        inp.classList.remove('error');
//        if (i < digits.length - 1) digits[i + 1].focus();
//        else checkAutoSubmit();
//      } else {
//        inp.classList.remove('filled');
//      }
//      clearStatus();
//    });
//
//    inp.addEventListener('keydown', e => {
//      if (e.key === 'Backspace') {
//        if (!inp.value && i > 0) {
//          digits[i - 1].focus();
//          digits[i - 1].value = '';
//          digits[i - 1].classList.remove('filled');
//        }
//        inp.classList.remove('error');
//      }
//      if (e.key === 'ArrowLeft'  && i > 0)              digits[i - 1].focus();
//      if (e.key === 'ArrowRight' && i < digits.length - 1) digits[i + 1].focus();
//    });
//
//    inp.addEventListener('paste', e => {
//      e.preventDefault();
//      const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
//      text.split('').forEach((ch, j) => {
//        if (i + j < digits.length) {
//          digits[i + j].value = ch;
//          digits[i + j].classList.add('filled');
//        }
//      });
//      const nextEmpty = digits.findIndex((d, k) => k >= i && !d.value);
//      (nextEmpty > -1 ? digits[nextEmpty] : digits[digits.length - 1]).focus();
//      checkAutoSubmit();
//    });
//
//    inp.addEventListener('focus', () => inp.select());
//  });
//
//  /* ── Auto-submit ── */
//  function checkAutoSubmit() {
//    if (getCode().length === 6 && !verified) setTimeout(verifyCode, 180);
//  }
//
//  /* ── Verify ── */
//  function verifyCode() {
//    if (verified) return;
//    const code = getCode();
//    if (code.length < 6) { setStatus('Please enter all 6 digits.', 'err'); return; }
//
//    if (code === DEMO_CODE) {
//      verified = true;
//      clearInterval(timerInterval);
//      digits.forEach(d => { d.classList.remove('error', 'filled'); d.classList.add('success'); d.disabled = true; });
//      setStatus('✓ Verified successfully! Welcome to Outfique.', 'ok');
//      document.getElementById('oq-verify-btn').disabled = true;
//      document.getElementById('oq-timer-wrap').style.display = 'none';
//      document.getElementById('oq-resend-btn').style.display = 'none';
//    } else {
//      digits.forEach(d => d.classList.add('error'));
//      setTimeout(() => digits.forEach(d => d.classList.remove('error')), 400);
//      setStatus('Incorrect code. Please try again.', 'err');
//      digits.forEach(d => { d.value = ''; d.classList.remove('filled'); });
//      digits[0].focus();
//    }
//  }
//
//  /* ── Resend ── */
//  function resendCode() {
//    digits.forEach(d => { d.value = ''; d.disabled = false; d.classList.remove('filled', 'error', 'success'); });
//    verified = false;
//    document.getElementById('oq-verify-btn').disabled = false;
//    setStatus('A new code has been sent to your email.', 'ok');
//    setTimeout(clearStatus, 3000);
//    digits[0].focus();
//    startTimer();
//  }
//
//  /* ── Helpers ── */
//  function getCode()         { return digits.map(d => d.value).join(''); }
//  function clearStatus()     { const s = document.getElementById('oq-status'); s.textContent = ''; s.className = 'oq-status-msg'; }
//  function setStatus(msg, t) { const s = document.getElementById('oq-status'); s.textContent = msg; s.className = 'oq-status-msg ' + t; }
//
//  /* ── Init ── */
//  digits[0].focus();
//  startTimer();
const digits = Array.from(document.querySelectorAll('.oq-digit'));

/* ── Input Animations & Design ── */
digits.forEach((inp, i) => {
  inp.addEventListener('input', () => {
    const val = inp.value.replace(/[^0-9]/g, '');
    inp.value = val.slice(-1);

    if (inp.value) {
      inp.classList.add('filled');   // animation: input filled
      inp.classList.remove('error'); // remove error animation
      if (i < digits.length - 1) digits[i + 1].focus();
    } else {
      inp.classList.remove('filled');
    }
  });

  inp.addEventListener('keydown', e => {
    if (e.key === 'Backspace') {
      if (!inp.value && i > 0) {
        digits[i - 1].focus();
        digits[i - 1].value = '';
        digits[i - 1].classList.remove('filled');
      }
      inp.classList.remove('error'); // remove error animation
    }
    if (e.key === 'ArrowLeft' && i > 0) digits[i - 1].focus();
    if (e.key === 'ArrowRight' && i < digits.length - 1) digits[i + 1].focus();
  });

  inp.addEventListener('paste', e => {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
    text.split('').forEach((ch, j) => {
      if (i + j < digits.length) {
        digits[i + j].value = ch;
        digits[i + j].classList.add('filled'); // animation on paste
      }
    });
    const nextEmpty = digits.findIndex((d, k) => k >= i && !d.value);
    (nextEmpty > -1 ? digits[nextEmpty] : digits[digits.length - 1]).focus();
  });

  inp.addEventListener('focus', () => inp.select()); // design: auto-select on focus
});

/* ── Init ── */
digits[0].focus();