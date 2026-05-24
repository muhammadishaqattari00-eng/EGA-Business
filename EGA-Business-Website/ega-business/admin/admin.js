/* ============================================================
   EGA BUSINESS – admin.js
   Full admin panel: auth, portfolio, services, settings
   ============================================================ */

(function () {

  /* ── AUTH CREDENTIALS KEY ── */
  const CRED_KEY = 'ega_admin_creds';

  function getCreds() {
    try {
      const raw = localStorage.getItem(CRED_KEY);
      return raw ? JSON.parse(raw) : { user: 'admin', pass: 'ega2024' };
    } catch { return { user: 'admin', pass: 'ega2024' }; }
  }
  function saveCreds(u, p) {
    localStorage.setItem(CRED_KEY, JSON.stringify({ user: u, pass: p }));
  }

  const SESSION_KEY = 'ega_admin_session';
  function isLoggedIn() { return sessionStorage.getItem(SESSION_KEY) === '1'; }
  function setLogin()   { sessionStorage.setItem(SESSION_KEY, '1'); }
  function clearLogin() { sessionStorage.removeItem(SESSION_KEY); }

  /* ── TOAST ── */
  function toast(msg, type = 'info') {
    const icons = { info: 'ti-info-circle', success: 'ti-circle-check', error: 'ti-alert-circle' };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<i class="ti ${icons[type]}"></i> ${msg}`;
    document.body.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toast-out 0.3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, 3500);
  }

  /* ── DOM HELPERS ── */
  const $ = id => document.getElementById(id);
  function show(id) { const el = $(id); if (el) el.classList.remove('hidden'); }
  function hide(id) { const el = $(id); if (el) el.classList.add('hidden'); }

  /* ══════════════════════════════════════
     LOGIN
  ══════════════════════════════════════ */
  function initLogin() {
    const form   = $('loginForm');
    const errEl  = $('loginError');
    const toggle = $('passToggle');
    const passIn = $('loginPass');

    /* Show/hide password */
    toggle && toggle.addEventListener('click', () => {
      const isPass = passIn.type === 'password';
      passIn.type = isPass ? 'text' : 'password';
      toggle.querySelector('i').className = `ti ${isPass ? 'ti-eye-off' : 'ti-eye'}`;
    });

    form && form.addEventListener('submit', e => {
      e.preventDefault();
      const user = $('loginUser').value.trim();
      const pass = $('loginPass').value;
      const creds = getCreds();

      if (user === creds.user && pass === creds.pass) {
        setLogin();
        hide('adminLogin');
        show('adminApp');
        $('adminApp').classList.remove('hidden');
        initAdminApp();
      } else {
        show('loginError');
        setTimeout(() => hide('loginError'), 3000);
      }
    });
  }

  /* ══════════════════════════════════════
     ADMIN APP
  ══════════════════════════════════════ */
  function initAdminApp() {
    initSidebar();
    initPanels();
    renderDashboard();
    renderAdminPortfolio();
    renderAdminServices();
    renderPricingOverview();
    loadSettings();
    initPortfolioForm();
    initServiceForm();
    initSettingsForm();
  }

  /* ── SIDEBAR & PANELS ── */
  function initSidebar() {
    /* Overlay for mobile */
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    const sidebar = $('adminSidebar');
    const toggle  = $('sidebarToggle');
    const close   = $('sidebarClose');
    const logout  = $('logoutBtn');

    function openSidebar()  { sidebar.classList.add('open'); overlay.classList.add('visible'); }
    function closeSidebar() { sidebar.classList.remove('open'); overlay.classList.remove('visible'); }

    toggle  && toggle.addEventListener('click',  openSidebar);
    close   && close.addEventListener('click',   closeSidebar);
    overlay.addEventListener('click', closeSidebar);

    logout && logout.addEventListener('click', () => {
      clearLogin();
      location.reload();
    });
  }

  function initPanels() {
    const navItems  = document.querySelectorAll('.sidebar-nav-item');
    const panels    = document.querySelectorAll('.admin-panel');
    const pageTitle = $('pageTitle');
    const TITLES    = {
      dashboard: 'Dashboard',
      portfolio:  'Portfolio',
      services:   'Services',
      pricing:    'Pricing',
      settings:   'Settings'
    };

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const panel = item.dataset.panel;

        navItems.forEach(n => n.classList.remove('active'));
        panels.forEach(p  => p.classList.remove('active'));

        item.classList.add('active');
        const panelEl = $('panel-' + panel);
        if (panelEl) panelEl.classList.add('active');
        if (pageTitle) pageTitle.textContent = TITLES[panel] || panel;

        /* Close mobile sidebar */
        $('adminSidebar').classList.remove('open');
        document.querySelector('.sidebar-overlay').classList.remove('visible');
      });
    });

    /* Go to services from pricing panel */
    const btnGTS = $('btnGoToServices');
    if (btnGTS) {
      btnGTS.addEventListener('click', () => {
        document.querySelector('[data-panel="services"]').click();
      });
    }
  }

  /* ══════════════════════════════════════
     DASHBOARD
  ══════════════════════════════════════ */
  function renderDashboard() {
    const statsGrid = $('dashStats');
    const portfolio = EGA.Portfolio.getAll();
    const services  = EGA.Services.getActive();

    if (statsGrid) {
      statsGrid.innerHTML = [
        { icon: 'ti-layout-grid', value: portfolio.length, label: 'Portfolio Items' },
        { icon: 'ti-bolt',        value: services.length,  label: 'Active Services' },
        { icon: 'ti-eye',         value: '–',              label: 'Page Views' },
        { icon: 'ti-message',     value: '–',              label: 'Messages' }
      ].map(s => `
        <div class="admin-stat-card">
          <div class="admin-stat-icon"><i class="ti ${s.icon}"></i></div>
          <div class="admin-stat-info">
            <strong>${s.value}</strong>
            <span>${s.label}</span>
          </div>
        </div>
      `).join('');
    }

    /* Recent portfolio */
    const recentEl = $('dashRecentPortfolio');
    if (recentEl) {
      const recent = portfolio.slice(-5).reverse();
      recentEl.innerHTML = recent.length
        ? recent.map(p => `
            <div class="dash-list-item">
              <i class="ti ti-photo"></i>
              <span>${p.title}</span>
              <span>${EGA.CATEGORIES[p.category] || p.category}</span>
            </div>
          `).join('')
        : '<p class="dash-list-empty">No portfolio items yet.</p>';
    }

    /* Services list */
    const svcEl = $('dashServicesList');
    if (svcEl) {
      svcEl.innerHTML = services.length
        ? services.slice(0, 5).map(s => `
            <div class="dash-list-item">
              <i class="ti ti-bolt"></i>
              <span>${s.title}</span>
              <span>£${s.price}</span>
            </div>
          `).join('')
        : '<p class="dash-list-empty">No services yet.</p>';
    }
  }

  /* ══════════════════════════════════════
     PORTFOLIO ADMIN
  ══════════════════════════════════════ */
  function renderAdminPortfolio() {
    const grid  = $('adminPortfolioGrid');
    const empty = $('portfolioAdminEmpty');
    if (!grid) return;

    const items = EGA.Portfolio.getAll();

    if (!items.length) {
      grid.innerHTML = '';
      show('portfolioAdminEmpty');
      return;
    }
    hide('portfolioAdminEmpty');

    grid.innerHTML = items.map(item => `
      <div class="admin-portfolio-card" data-id="${item.id}">
        <div class="card-img">
          ${item.imageUrl
            ? `<img src="${item.imageUrl}" alt="${item.title}" loading="lazy" />`
            : `<div class="no-img"><i class="ti ti-photo"></i></div>`
          }
        </div>
        <div class="card-body">
          <h4>${item.title}</h4>
          <div class="tag">${EGA.CATEGORIES[item.category] || item.category}</div>
          <div class="card-actions">
            <button class="btn btn-outline btn-sm btn-edit-portfolio" data-id="${item.id}">
              <i class="ti ti-edit"></i> Edit
            </button>
            <button class="btn btn-danger btn-sm btn-del-portfolio" data-id="${item.id}">
              <i class="ti ti-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('.btn-edit-portfolio').forEach(btn => {
      btn.addEventListener('click', () => editPortfolioItem(btn.dataset.id));
    });
    grid.querySelectorAll('.btn-del-portfolio').forEach(btn => {
      btn.addEventListener('click', () => deletePortfolioItem(btn.dataset.id));
    });
  }

  function initPortfolioForm() {
    const addBtn    = $('btnAddPortfolio');
    const cancelBtn = $('cancelPortfolioForm');
    const form      = $('portfolioForm');
    const uploadZone = $('uploadZone');
    const fileInput  = $('pfImageFile');
    const preview    = $('uploadPreview');
    const previewImg = $('uploadPreviewImg');
    const removeBtn  = $('removeImage');
    let imageDataUrl = null;

    addBtn && addBtn.addEventListener('click', () => {
      resetPortfolioForm();
      show('portfolioFormCard');
      $('portfolioFormCard').scrollIntoView({ behavior: 'smooth' });
    });

    cancelBtn && cancelBtn.addEventListener('click', () => {
      hide('portfolioFormCard');
    });

    /* Upload zone click */
    uploadZone && uploadZone.addEventListener('click', () => fileInput && fileInput.click());

    /* Drag & drop */
    uploadZone && uploadZone.addEventListener('dragover', e => {
      e.preventDefault();
      uploadZone.classList.add('drag-over');
    });
    uploadZone && uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));
    uploadZone && uploadZone.addEventListener('drop', e => {
      e.preventDefault();
      uploadZone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) handleImageFile(file);
    });

    fileInput && fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) handleImageFile(fileInput.files[0]);
    });

    function handleImageFile(file) {
      if (file.size > 5 * 1024 * 1024) { toast('Image too large (max 5MB)', 'error'); return; }
      const reader = new FileReader();
      reader.onload = e => {
        imageDataUrl = e.target.result;
        previewImg.src = imageDataUrl;
        hide('uploadZone');
        show('uploadPreview');
        $('pfImageUrl').value = '';
      };
      reader.readAsDataURL(file);
    }

    removeBtn && removeBtn.addEventListener('click', () => {
      imageDataUrl = null;
      previewImg.src = '';
      if (fileInput) fileInput.value = '';
      show('uploadZone');
      hide('uploadPreview');
    });

    form && form.addEventListener('submit', e => {
      e.preventDefault();
      const urlInput = $('pfImageUrl').value.trim();
      const item = {
        id:        $('pfId').value || null,
        title:     $('pfTitle').value.trim(),
        category:  $('pfCategory').value,
        description: $('pfDesc').value.trim(),
        imageUrl:  imageDataUrl || urlInput || null
      };

      EGA.Portfolio.save(item);
      hide('portfolioFormCard');
      renderAdminPortfolio();
      renderDashboard();
      toast('Portfolio item saved!', 'success');
      /* Notify main site if open */
      localStorage.setItem('ega_portfolio_ts', Date.now());
    });
  }

  function resetPortfolioForm() {
    $('pfId').value       = '';
    $('pfTitle').value    = '';
    $('pfCategory').value = '';
    $('pfDesc').value     = '';
    $('pfImageUrl').value = '';
    $('uploadPreviewImg').src = '';
    show('uploadZone');
    hide('uploadPreview');
    $('portfolioFormTitle').textContent = 'Add Portfolio Item';
  }

  function editPortfolioItem(id) {
    const item = EGA.Portfolio.getAll().find(p => p.id === id);
    if (!item) return;

    resetPortfolioForm();
    $('pfId').value       = item.id;
    $('pfTitle').value    = item.title;
    $('pfCategory').value = item.category;
    $('pfDesc').value     = item.description || '';
    $('pfImageUrl').value = item.imageUrl || '';
    $('portfolioFormTitle').textContent = 'Edit Portfolio Item';

    if (item.imageUrl) {
      $('uploadPreviewImg').src = item.imageUrl;
      hide('uploadZone');
      show('uploadPreview');
    }

    show('portfolioFormCard');
    $('portfolioFormCard').scrollIntoView({ behavior: 'smooth' });
  }

  function deletePortfolioItem(id) {
    if (!confirm('Delete this portfolio item? This cannot be undone.')) return;
    EGA.Portfolio.delete(id);
    renderAdminPortfolio();
    renderDashboard();
    toast('Portfolio item deleted.', 'info');
    localStorage.setItem('ega_portfolio_ts', Date.now());
  }

  /* ══════════════════════════════════════
     SERVICES ADMIN
  ══════════════════════════════════════ */
  function renderAdminServices() {
    const list  = $('adminServicesList');
    const empty = $('servicesAdminEmpty');
    if (!list) return;

    const services = EGA.Services.getAll();
    if (!services.length) {
      list.innerHTML = '';
      show('servicesAdminEmpty');
      return;
    }
    hide('servicesAdminEmpty');

    list.innerHTML = services.map(svc => `
      <div class="admin-service-row" data-id="${svc.id}">
        <div class="svc-icon"><i class="ti ${svc.icon || 'ti-sparkles'}"></i></div>
        <div class="svc-info">
          <strong>${svc.title}</strong>
          <span>${svc.description.substring(0, 70)}…</span>
        </div>
        <div class="svc-price">${svc.currency || '£'}${svc.price}<small style="font-size:12px;color:var(--gray2);font-weight:400"> /${svc.unit}</small></div>
        <div class="svc-badges">
          ${svc.featured ? '<span class="badge badge-featured">Popular</span>' : ''}
          <span class="badge ${svc.active ? 'badge-active' : 'badge-inactive'}">${svc.active ? 'Active' : 'Hidden'}</span>
        </div>
        <div class="svc-actions">
          <button class="btn btn-outline btn-sm btn-edit-svc" data-id="${svc.id}">
            <i class="ti ti-edit"></i> Edit
          </button>
          <button class="btn btn-danger btn-sm btn-del-svc" data-id="${svc.id}">
            <i class="ti ti-trash"></i>
          </button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.btn-edit-svc').forEach(btn =>
      btn.addEventListener('click', () => editService(btn.dataset.id))
    );
    list.querySelectorAll('.btn-del-svc').forEach(btn =>
      btn.addEventListener('click', () => deleteService(btn.dataset.id))
    );
  }

  function initServiceForm() {
    const addBtn    = $('btnAddService');
    const cancelBtn = $('cancelServiceForm');
    const form      = $('serviceForm');

    addBtn && addBtn.addEventListener('click', () => {
      resetServiceForm();
      show('serviceFormCard');
      $('serviceFormCard').scrollIntoView({ behavior: 'smooth' });
    });

    cancelBtn && cancelBtn.addEventListener('click', () => hide('serviceFormCard'));

    form && form.addEventListener('submit', e => {
      e.preventDefault();
      const featuresRaw = $('sfFeatures').value.trim();
      const features = featuresRaw
        ? featuresRaw.split('\n').map(f => f.trim()).filter(Boolean)
        : [];

      const svc = {
        id:          $('sfId').value || null,
        title:       $('sfTitle').value.trim(),
        description: $('sfDesc').value.trim(),
        icon:        $('sfIcon').value.trim() || 'ti-sparkles',
        price:       parseFloat($('sfPrice').value) || 0,
        currency:    '£',
        unit:        $('sfUnit').value.trim() || 'per project',
        features,
        featured:    $('sfFeatured').checked,
        active:      $('sfActive').checked
      };

      EGA.Services.save(svc);
      hide('serviceFormCard');
      renderAdminServices();
      renderDashboard();
      renderPricingOverview();
      toast('Service saved!', 'success');
      localStorage.setItem('ega_services_ts', Date.now());
    });
  }

  function resetServiceForm() {
    $('sfId').value       = '';
    $('sfTitle').value    = '';
    $('sfDesc').value     = '';
    $('sfIcon').value     = '';
    $('sfPrice').value    = '';
    $('sfUnit').value     = '';
    $('sfFeatures').value = '';
    $('sfFeatured').checked = false;
    $('sfActive').checked   = true;
    $('serviceFormTitle').textContent = 'Add Service';
  }

  function editService(id) {
    const svc = EGA.Services.getAll().find(s => s.id === id);
    if (!svc) return;

    resetServiceForm();
    $('sfId').value       = svc.id;
    $('sfTitle').value    = svc.title;
    $('sfDesc').value     = svc.description;
    $('sfIcon').value     = svc.icon || '';
    $('sfPrice').value    = svc.price;
    $('sfUnit').value     = svc.unit || '';
    $('sfFeatures').value = (svc.features || []).join('\n');
    $('sfFeatured').checked = !!svc.featured;
    $('sfActive').checked   = !!svc.active;
    $('serviceFormTitle').textContent = 'Edit Service';

    show('serviceFormCard');
    $('serviceFormCard').scrollIntoView({ behavior: 'smooth' });
  }

  function deleteService(id) {
    if (!confirm('Delete this service? This cannot be undone.')) return;
    EGA.Services.delete(id);
    renderAdminServices();
    renderDashboard();
    renderPricingOverview();
    toast('Service deleted.', 'info');
    localStorage.setItem('ega_services_ts', Date.now());
  }

  /* ══════════════════════════════════════
     PRICING OVERVIEW
  ══════════════════════════════════════ */
  function renderPricingOverview() {
    const grid = $('pricingOverviewGrid');
    if (!grid) return;
    const services = EGA.Services.getActive();
    grid.innerHTML = services.map(s => `
      <div class="pricing-overview-card">
        <span class="name">${s.title}</span>
        <span class="price">${s.currency || '£'}${s.price}<small style="font-size:12px;color:var(--gray2)"> /${s.unit}</small></span>
      </div>
    `).join('') || '<p style="color:var(--gray2);font-size:14px;">No active services.</p>';
  }

  /* ══════════════════════════════════════
     SETTINGS
  ══════════════════════════════════════ */
  function loadSettings() {
    const s = EGA.Settings.get();
    if ($('setName'))      $('setName').value     = s.siteName    || '';
    if ($('setTagline'))   $('setTagline').value  = s.tagline     || '';
    if ($('setEmail'))     $('setEmail').value    = s.email       || '';
    if ($('setPhone'))     $('setPhone').value    = s.phone       || '';
    if ($('setLocation'))  $('setLocation').value = s.location    || '';
    if ($('setInstagram')) $('setInstagram').value= s.instagram   || '';
    if ($('setFacebook'))  $('setFacebook').value = s.facebook    || '';
    if ($('setTwitter'))   $('setTwitter').value  = s.twitter     || '';
    if ($('setLinkedin'))  $('setLinkedin').value = s.linkedin    || '';

    /* Pre-fill admin username */
    const creds = getCreds();
    if ($('setAdminUser')) $('setAdminUser').value = creds.user;
  }

  function initSettingsForm() {
    const form     = $('settingsForm');
    const resetBtn = $('resetSettingsBtn');

    form && form.addEventListener('submit', e => {
      e.preventDefault();

      EGA.Settings.save({
        siteName:  $('setName').value.trim(),
        tagline:   $('setTagline').value.trim(),
        email:     $('setEmail').value.trim(),
        phone:     $('setPhone').value.trim(),
        location:  $('setLocation').value.trim(),
        instagram: $('setInstagram').value.trim(),
        facebook:  $('setFacebook').value.trim(),
        twitter:   $('setTwitter').value.trim(),
        linkedin:  $('setLinkedin').value.trim()
      });

      /* Update credentials if changed */
      const newUser = $('setAdminUser').value.trim();
      const newPass = $('setAdminPass').value;
      if (newUser) {
        const creds = getCreds();
        saveCreds(newUser, newPass || creds.pass);
        if ($('setAdminPass')) $('setAdminPass').value = '';
      }

      toast('Settings saved successfully!', 'success');
    });

    resetBtn && resetBtn.addEventListener('click', () => {
      if (!confirm('Reset all settings to defaults?')) return;
      EGA.Settings.reset();
      loadSettings();
      toast('Settings reset to defaults.', 'info');
    });
  }

  /* ══════════════════════════════════════
     BOOT
  ══════════════════════════════════════ */
  function boot() {
    initLogin();

    if (isLoggedIn()) {
      hide('adminLogin');
      show('adminApp');
      $('adminApp').classList.remove('hidden');
      initAdminApp();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
