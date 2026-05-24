/* ============================================================
   EGA BUSINESS – portfolio.js
   Renders portfolio grid, handles category filtering & lightbox
   ============================================================ */

(function () {

  let activeFilter = 'all';

  /* ── RENDER PORTFOLIO ── */
  function renderPortfolio(filter) {
    activeFilter = filter || 'all';
    const grid  = document.getElementById('portfolioGrid');
    const empty = document.getElementById('portfolioEmpty');
    if (!grid) return;

    const items = EGA.Portfolio.getAll();

    /* Update filter buttons */
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === activeFilter);
    });

    const filtered = activeFilter === 'all'
      ? items
      : items.filter(item => item.category === activeFilter);

    if (!filtered.length) {
      grid.innerHTML = '';
      if (empty) empty.classList.remove('hidden');
      return;
    }

    if (empty) empty.classList.add('hidden');

    grid.innerHTML = filtered.map(item => `
      <div class="portfolio-item reveal" data-id="${item.id}" data-category="${item.category}">
        <div class="portfolio-img-wrap">
          ${item.imageUrl
            ? `<img src="${item.imageUrl}" alt="${item.title}" loading="lazy" />`
            : `<div class="portfolio-placeholder">
                <i class="ti ti-photo"></i>
                <span>${EGA.CATEGORIES[item.category] || item.category}</span>
              </div>`
          }
          <div class="portfolio-overlay">
            <i class="ti ti-zoom-in"></i>
          </div>
        </div>
        <div class="portfolio-info">
          <h3>${item.title}</h3>
          <span class="tag">${EGA.CATEGORIES[item.category] || item.category}</span>
        </div>
      </div>
    `).join('');

    /* Attach click handlers */
    grid.querySelectorAll('.portfolio-item').forEach(card => {
      card.addEventListener('click', () => {
        const id   = card.dataset.id;
        const item = EGA.Portfolio.getAll().find(p => p.id === id);
        if (item) openLightbox(item);
      });
    });

    /* Re-observe reveals */
    if (window.EGA_OBSERVER) {
      grid.querySelectorAll('.reveal').forEach(el => window.EGA_OBSERVER.observe(el));
    }
  }

  /* ── FILTER BUTTONS ── */
  function initFilters() {
    const filtersEl = document.getElementById('portfolioFilters');
    if (!filtersEl) return;

    filtersEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      renderPortfolio(btn.dataset.filter);
    });
  }

  /* ── LIGHTBOX ── */
  function openLightbox(item) {
    const lb    = document.getElementById('lightbox');
    const img   = document.getElementById('lightboxImg');
    const title = document.getElementById('lightboxTitle');
    const cat   = document.getElementById('lightboxCat');
    if (!lb) return;

    img.src       = item.imageUrl || '';
    img.alt       = item.title;
    title.textContent = item.title;
    cat.textContent   = EGA.CATEGORIES[item.category] || item.category;

    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }

  function initLightbox() {
    const lb     = document.getElementById('lightbox');
    const btnClose = document.getElementById('lightboxClose');
    if (!lb) return;

    btnClose && btnClose.addEventListener('click', closeLightbox);
    lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
  }

  /* ── INIT ── */
  function init() {
    renderPortfolio('all');
    initFilters();
    initLightbox();

    /* Listen for storage changes from admin panel */
    window.addEventListener('storage', function (e) {
      if (e.key === 'ega_portfolio') renderPortfolio(activeFilter);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.EGA_renderPortfolio = renderPortfolio;

})();
