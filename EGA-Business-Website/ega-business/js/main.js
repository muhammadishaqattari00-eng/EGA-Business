/* ============================================================
   EGA BUSINESS – main.js
   Hamburger nav, contact form, footer year, toast utility
   ============================================================ */

(function () {

  /* ── YEAR ── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── MOBILE HAMBURGER ── */
  function initHamburger() {
    const btn   = document.getElementById('hamburger');
    const links = document.getElementById('navLinks');
    if (!btn || !links) return;

    btn.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      btn.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    /* Close when a link is clicked */
    links.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        links.classList.remove('open');
        btn.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── SMOOTH SCROLL for nav links ── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const navH = 74;
        const top  = target.getBoundingClientRect().top + window.scrollY - navH;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ── CONTACT FORM ── */
  function initContactForm() {
    const form    = document.getElementById('contactForm');
    const success = document.getElementById('formSuccess');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const btn = form.querySelector('[type="submit"]');
      const origText = btn.innerHTML;
      btn.disabled  = true;
      btn.innerHTML = '<i class="ti ti-loader"></i> Sending…';

      /* Simulate send (replace with real endpoint later) */
      setTimeout(() => {
        btn.disabled  = false;
        btn.innerHTML = origText;
        form.reset();
        if (success) {
          success.classList.remove('hidden');
          setTimeout(() => success.classList.add('hidden'), 5000);
        }
        showToast('Message sent! We\'ll be in touch soon.', 'success');
      }, 1200);
    });
  }

  /* ── TOAST UTILITY ── */
  function showToast(message, type = 'info') {
    const icons = { info: 'ti-info-circle', success: 'ti-circle-check', error: 'ti-alert-circle' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="ti ${icons[type] || icons.info}"></i> ${message}`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toast-out 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  /* Expose globally */
  window.showToast = showToast;

  /* ── INIT ── */
  function init() {
    initHamburger();
    initSmoothScroll();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
