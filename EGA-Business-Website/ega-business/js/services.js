/* ============================================================
   EGA BUSINESS – services.js
   Renders service cards and pricing section from data store
   ============================================================ */

(function () {

  /* ── SERVICE ICON MAP ── */
  const ICON_MAP = {
    'ti-shirt':             'ti-shirt',
    'ti-needle-thread':     'ti-needle-thread',
    'ti-vector-triangle':   'ti-vector-triangle',
    'ti-car':               'ti-car',
    'ti-brand-instagram':   'ti-brand-instagram',
    'ti-world':             'ti-world',
    'ti-star':              'ti-star',
    'ti-palette':           'ti-palette',
    'ti-photo':             'ti-photo',
    'ti-layout':            'ti-layout',
    'ti-printer':           'ti-printer',
    'ti-pencil':            'ti-pencil'
  };

  function getIcon(iconClass) {
    return ICON_MAP[iconClass] || 'ti-sparkles';
  }

  /* ── RENDER SERVICE CARDS ── */
  function renderServices() {
    const grid = document.getElementById('servicesGrid');
    if (!grid) return;

    const services = EGA.Services.getActive();
    if (!services.length) {
      grid.innerHTML = '<p style="text-align:center;color:var(--gray2);padding:40px 0;">No services listed yet.</p>';
      return;
    }

    grid.innerHTML = services.map(svc => `
      <div class="service-card reveal">
        <div class="service-icon">
          <i class="ti ${getIcon(svc.icon)}"></i>
        </div>
        <h3 class="service-title">${svc.title}</h3>
        <p class="service-desc">${svc.description}</p>
        <div class="service-price">
          ${svc.currency}${svc.price}
          <span>/ ${svc.unit}</span>
        </div>
      </div>
    `).join('');

    /* Re-trigger reveal observer for newly injected cards */
    if (window.EGA_OBSERVER) {
      grid.querySelectorAll('.reveal').forEach(el => window.EGA_OBSERVER.observe(el));
    }
  }

  /* ── RENDER PRICING CARDS ── */
  function renderPricing() {
    const grid = document.getElementById('pricingGrid');
    if (!grid) return;

    const services = EGA.Services.getActive();
    if (!services.length) {
      grid.innerHTML = '<p style="text-align:center;color:var(--gray2);padding:40px 0;">No pricing available yet.</p>';
      return;
    }

    grid.innerHTML = services.map(svc => `
      <div class="pricing-card ${svc.featured ? 'featured' : ''} reveal">
        <div class="pricing-icon">
          <i class="ti ${getIcon(svc.icon)}"></i>
        </div>
        <h3 class="pricing-name">${svc.title}</h3>
        <div class="pricing-amount"><sup>${svc.currency}</sup>${svc.price}</div>
        <p class="pricing-from">starting from / ${svc.unit}</p>
        <ul class="pricing-features">
          ${(svc.features || []).map(f => `
            <li><i class="ti ti-circle-check"></i> ${f}</li>
          `).join('')}
        </ul>
        <a href="#contact" class="btn btn-outline btn-full">Get Started</a>
      </div>
    `).join('');

    if (window.EGA_OBSERVER) {
      grid.querySelectorAll('.reveal').forEach(el => window.EGA_OBSERVER.observe(el));
    }
  }

  /* ── INIT ── */
  function init() {
    renderServices();
    renderPricing();

    /* Listen for storage changes (admin panel updates) */
    window.addEventListener('storage', function (e) {
      if (e.key === 'ega_services') {
        renderServices();
        renderPricing();
      }
    });
  }

  /* Wait for DOM */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Expose for manual refresh */
  window.EGA_renderServices = init;

})();
