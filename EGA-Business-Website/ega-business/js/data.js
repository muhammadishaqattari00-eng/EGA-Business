/* ============================================================
   EGA BUSINESS – data.js
   Central data store: services & portfolio using localStorage
   ============================================================ */

const EGA = (function () {

  /* ── DEFAULT SERVICES DATA ── */
  const DEFAULT_SERVICES = [
    {
      id: 'svc-1',
      title: 'Screen Printing Design',
      description: 'High-quality, vibrant screen printing designs ready for garment, merchandise, and promotional printing.',
      icon: 'ti-shirt',
      price: 25,
      currency: '£',
      unit: 'per design',
      features: ['Print-ready files', 'Spot colour separation', 'Pantone colour matching', 'Unlimited revisions'],
      featured: false,
      active: true
    },
    {
      id: 'svc-2',
      title: 'Embroidery Design',
      description: 'Professional embroidery digitising for logos, patches, uniforms, and custom apparel.',
      icon: 'ti-needle-thread',
      price: 20,
      currency: '£',
      unit: 'per design',
      features: ['DST / PES / EMB formats', 'Thread colour matching', 'Run test included', 'Complex logos supported'],
      featured: true,
      active: true
    },
    {
      id: 'svc-3',
      title: 'T-Shirt Design',
      description: 'Custom T-shirt graphics and artwork for bands, businesses, events, and merchandise lines.',
      icon: 'ti-shirt',
      price: 35,
      currency: '£',
      unit: 'per design',
      features: ['Front & back design', 'Multiple colourways', 'Print & DTG ready', 'Commercial licence included'],
      featured: false,
      active: true
    },
    {
      id: 'svc-4',
      title: 'Vector Redraw',
      description: 'Convert raster images and low-quality logos into clean, scalable vector artwork.',
      icon: 'ti-vector-triangle',
      price: 15,
      currency: '£',
      unit: 'per file',
      features: ['AI / EPS / SVG output', 'Pixel-perfect accuracy', '24-hr turnaround available', 'Any complexity accepted'],
      featured: false,
      active: true
    },
    {
      id: 'svc-5',
      title: 'Wrap Design',
      description: 'Stunning vehicle wrap and product packaging designs that command attention and build brand identity.',
      icon: 'ti-car',
      price: 80,
      currency: '£',
      unit: 'per wrap',
      features: ['Full vehicle templates', 'High-resolution output', 'Print-ready PDF files', 'Partial & full wraps'],
      featured: true,
      active: true
    },
    {
      id: 'svc-6',
      title: 'Social Media Design',
      description: 'Eye-catching posts, stories, banners, and graphics for all major social media platforms.',
      icon: 'ti-brand-instagram',
      price: 12,
      currency: '£',
      unit: 'per post',
      features: ['All platform sizes', 'Brand-consistent style', 'Editable source files', 'Bulk packages available'],
      featured: false,
      active: true
    },
    {
      id: 'svc-7',
      title: 'Website Design',
      description: 'Modern, responsive website design with stunning UI/UX tailored to your brand and goals.',
      icon: 'ti-world',
      price: 199,
      currency: '£',
      unit: 'per project',
      features: ['Custom UI/UX design', 'Mobile responsive', 'SEO-optimised structure', 'Delivered as HTML/CSS/JS'],
      featured: false,
      active: true
    },
    {
      id: 'svc-8',
      title: 'Logo Design',
      description: 'Unique, professional logo design that captures your brand essence and stands the test of time.',
      icon: 'ti-star',
      price: 45,
      currency: '£',
      unit: 'per logo',
      features: ['Multiple concepts', 'Full vector source files', 'Brand colour palette', 'Full commercial rights'],
      featured: false,
      active: true
    }
  ];

  /* ── STORAGE KEYS ── */
  const KEYS = {
    services:  'ega_services',
    portfolio: 'ega_portfolio',
    settings:  'ega_settings'
  };

  /* ── DEFAULT SETTINGS ── */
  const DEFAULT_SETTINGS = {
    siteName:    'EGA Business',
    tagline:     'Giving Life to Imaginations',
    email:       'hello@egabusiness.co.uk',
    phone:       '+44 7000 000000',
    location:    'United Kingdom',
    instagram:   '#',
    facebook:    '#',
    twitter:     '#',
    linkedin:    '#'
  };

  /* ── HELPERS ── */
  function save(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); return true; }
    catch (e) { console.error('Storage error:', e); return false; }
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function generateId(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
  }

  /* ── SERVICES API ── */
  const Services = {
    getAll()   { return load(KEYS.services, DEFAULT_SERVICES); },
    getActive(){ return Services.getAll().filter(s => s.active); },

    save(service) {
      const list = Services.getAll();
      const idx  = list.findIndex(s => s.id === service.id);
      if (idx >= 0) list[idx] = service;
      else { service.id = generateId('svc'); list.push(service); }
      save(KEYS.services, list);
      return service;
    },

    delete(id) {
      const list = Services.getAll().filter(s => s.id !== id);
      save(KEYS.services, list);
    },

    reset() { save(KEYS.services, DEFAULT_SERVICES); }
  };

  /* ── PORTFOLIO API ── */
  const Portfolio = {
    getAll()   { return load(KEYS.portfolio, []); },

    save(item) {
      const list = Portfolio.getAll();
      const idx  = list.findIndex(p => p.id === item.id);
      if (idx >= 0) list[idx] = item;
      else { item.id = generateId('prt'); list.push(item); }
      save(KEYS.portfolio, list);
      return item;
    },

    delete(id) {
      const list = Portfolio.getAll().filter(p => p.id !== id);
      save(KEYS.portfolio, list);
    },

    getByCategory(cat) {
      const list = Portfolio.getAll();
      return cat === 'all' ? list : list.filter(p => p.category === cat);
    }
  };

  /* ── SETTINGS API ── */
  const Settings = {
    get()       { return load(KEYS.settings, DEFAULT_SETTINGS); },
    save(data)  { save(KEYS.settings, { ...Settings.get(), ...data }); },
    reset()     { save(KEYS.settings, DEFAULT_SETTINGS); }
  };

  /* ── CATEGORY LABELS ── */
  const CATEGORIES = {
    'all':            'All Work',
    'screen-printing':'Screen Printing',
    'embroidery':     'Embroidery',
    'tshirt':         'T-Shirt Design',
    'vector':         'Vector Redraw',
    'wrap':           'Wrap Design',
    'social':         'Social Media',
    'website':        'Website Design',
    'logo':           'Logo Design',
    'other':          'Other'
  };

  return { Services, Portfolio, Settings, CATEGORIES, generateId };

})();

/* Make globally available */
window.EGA = EGA;
