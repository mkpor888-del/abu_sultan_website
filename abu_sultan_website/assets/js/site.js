(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const menuToggle = document.getElementById('mobileToggle');
  const sidebar = document.getElementById('mobileSidebar');
  const overlay = document.getElementById('mobileOverlay');
  const closeButton = document.getElementById('closeSidebar');
  const themeButton = document.getElementById('themeToggle');
  const progress = document.getElementById('progressBar');
  const dock = document.querySelector('.contact-dock');
  const form = document.getElementById('contactForm');
  const home = body?.dataset.page === 'home';
  const mobile = window.matchMedia('(max-width: 1199px)');
  const themeSetting = window.matchMedia('(prefers-color-scheme: dark)');
  const contacts = Object.freeze({ primaryPhone: '+966540659923', whatsappURL: 'https://wa.me/966540659923' });

  function onMediaChange(mediaQuery, callback) {
    if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', callback);
    else if (mediaQuery.addListener) mediaQuery.addListener(callback);
  }

  function getTheme() {
    try {
      const saved = localStorage.getItem('abu-sultan-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return themeSetting.matches ? 'dark' : 'light';
  }
  function setTheme(value) {
    root.dataset.theme = value;
    themeButton?.setAttribute('aria-pressed', String(value === 'dark'));
  }
  setTheme(getTheme());
  if (themeButton) {
    themeButton.hidden = false;
    themeButton.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(next);
      try { localStorage.setItem('abu-sultan-theme', next); } catch (_) {}
    });
    onMediaChange(themeSetting, () => setTheme(getTheme()));
  }

  const subnavTriggers = [...document.querySelectorAll('[data-subnav-trigger]')];
  const secondaryNavs = [...document.querySelectorAll('.secondary-nav')];
  const secondaryShell = document.getElementById('secondaryNavShell');
  const path = window.location.pathname.replace(/\/+/g, '/');
  const isAreaPage = path.startsWith('/jeddah/');
  const isServicePage = body?.classList.contains('service-detail-page') || path === '/services/' || path.startsWith('/services/');
  const homeFacebook = document.querySelector('.header-social-link');
  if (homeFacebook) homeFacebook.hidden = !home;
  function closeSecondaryNavs(except = null) {
    if (secondaryShell) secondaryShell.hidden = !except;
    secondaryNavs.forEach(panel => {
      panel.hidden = panel !== except;
    });
    subnavTriggers.forEach(trigger => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      trigger.setAttribute('aria-expanded', String(panel === except));
      trigger.classList.toggle('active', panel === except);
    });
  }
  // Contextual secondary bar: show the matching links only on service/area pages.
  const initialPanel = isServicePage ? document.getElementById('servicesSubnav') : (isAreaPage ? document.getElementById('areasSubnav') : null);
  closeSecondaryNavs(initialPanel);
  subnavTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const shouldOpen = panel?.hidden;
      closeSecondaryNavs(shouldOpen ? panel : null);
    });
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.pro-header') && !event.target.closest('.secondary-nav-shell')) closeSecondaryNavs();
  });

  function openMobileMenu() {
    if (!sidebar || !overlay || !mobile.matches) return;
    sidebar.inert = false;
    sidebar.setAttribute('aria-hidden', 'false');
    sidebar.classList.add('active');
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('active'));
    body.classList.add('menu-open');
    menuToggle?.setAttribute('aria-expanded', 'true');
    menuToggle?.setAttribute('aria-label', 'إغلاق القائمة');
    closeButton?.focus();
  }
  function closeMobileMenu(restoreFocus = false) {
    if (!sidebar || !overlay) return;
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    sidebar.setAttribute('aria-hidden', 'true');
    sidebar.inert = true;
    body.classList.remove('menu-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'فتح القائمة');
    sidebar.querySelectorAll('.sidebar-submenu.open').forEach(sub => sub.classList.remove('open'));
    sidebar.querySelectorAll('[data-mobile-subnav][aria-expanded="true"]').forEach(btn => { btn.setAttribute('aria-expanded', 'false'); const icon = btn.querySelector('span'); if (icon) icon.textContent = '＋'; });
    window.setTimeout(() => { if (!sidebar.classList.contains('active')) overlay.hidden = true; }, 280);
    if (restoreFocus) menuToggle?.focus();
  }
  if (menuToggle) {
    menuToggle.hidden = false;
    menuToggle.addEventListener('click', () => sidebar?.classList.contains('active') ? closeMobileMenu(true) : openMobileMenu());
  }
  closeButton?.addEventListener('click', () => closeMobileMenu(true));
  overlay?.addEventListener('click', () => closeMobileMenu(true));
  sidebar?.querySelectorAll('[data-mobile-subnav]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const submenu = document.getElementById(trigger.getAttribute('aria-controls'));
      const willOpen = !submenu?.classList.contains('open');
      sidebar.querySelectorAll('.sidebar-submenu').forEach(item => item.classList.remove('open'));
      sidebar.querySelectorAll('[data-mobile-subnav]').forEach(item => {
        item.setAttribute('aria-expanded', 'false');
        const icon = item.querySelector('span'); if (icon) icon.textContent = '＋';
      });
      if (willOpen && submenu) {
        submenu.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        const icon = trigger.querySelector('span'); if (icon) icon.textContent = '−';
      }
    });
  });
  sidebar?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMobileMenu(false)));
  onMediaChange(mobile, () => {
    closeMobileMenu(false);
    closeSecondaryNavs();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (sidebar?.classList.contains('active')) closeMobileMenu(true);
    closeSecondaryNavs();
  });

  const year = document.getElementById('currentYear');
  if (year) year.textContent = String(new Date().getFullYear());

  let frame = 0;
  const sections = home && nav ? [...nav.querySelectorAll(':scope > a[href^="#"], [data-section-link]')]
    .map(link => ({ link, section: document.getElementById(link.hash?.slice(1) || '') }))
    .filter(item => item.section) : [];
  let currentIndex = -1;
  function updateScroll() {
    frame = 0;
    const top = Math.max(0, window.scrollY);
    const max = root.scrollHeight - window.innerHeight;
    const headerHeight = header?.getBoundingClientRect().height || 0;
    if (progress) progress.style.width = `${max > 0 ? Math.min(100, top / max * 100) : 0}%`;
    header?.classList.toggle('scrolled', top > 20);
    if (!sections.length) return;
    let index = 0;
    sections.forEach((item, i) => { if (item.section.getBoundingClientRect().top <= headerHeight + 24) index = i; });
    if (max > 0 && top >= max - 2) index = sections.length - 1;
    if (index === currentIndex) return;
    sections.forEach(({ link }, i) => {
      link.classList.toggle('active', i === index);
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    currentIndex = index;
  }
  function requestScroll() { if (!frame) frame = requestAnimationFrame(updateScroll); }
  function measureChrome() {
    if (header) root.style.setProperty('--page-header-size', `${header.getBoundingClientRect().height}px`);
    if (dock) root.style.setProperty('--contact-dock-size', `${dock.getBoundingClientRect().height}px`);
    requestScroll();
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', measureChrome, { passive: true });
  window.addEventListener('load', measureChrome, { once: true });
  if ('ResizeObserver' in window && header) {
    const observer = new ResizeObserver(measureChrome);
    observer.observe(header);
    if (dock) observer.observe(dock);
  }
  measureChrome();

  if (form) {
    const name = form.elements.namedItem('name');
    const phone = form.elements.namedItem('phone');
    const details = form.elements.namedItem('message');
    function saudiMobile(value) {
      const digits = value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) - (digit <= '٩' ? 0x660 : 0x6f0))).replace(/[\s()-]/g, '');
      const match = digits.match(/^(?:0|\+966|00966|966)?(5\d{8})$/);
      return match ? `+966${match[1]}` : '';
    }
    [name, phone, details].filter(Boolean).forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const customerName = name?.value.trim() || '';
      const message = details?.value.trim() || '';
      const number = saudiMobile(phone?.value || '');
      name?.setCustomValidity(customerName.length < 2 ? 'يرجى إدخال اسم من حرفين على الأقل.' : '');
      phone?.setCustomValidity(phone?.value.trim() && !number ? 'يرجى إدخال رقم جوال سعودي صحيح، مثل 05XXXXXXXX، أو ترك الحقل فارغًا.' : '');
      details?.setCustomValidity(message.length < 5 ? 'يرجى كتابة تفاصيل الطلب في خمسة أحرف على الأقل.' : '');
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const url = new URL(contacts.whatsappURL);
      url.searchParams.set('text', [
        'السلام عليكم، أرغب في طلب تقييم من أبو سلطان.',
        `الاسم: ${customerName}`,
        `رقم التواصل: ${number || 'لم يُذكر'}`,
        `المدينة: ${data.get('city') || 'جدة'}`,
        `نوع الأغراض: ${data.get('category') || 'غير محدد'}`,
        `التفاصيل: ${message}`
      ].join('\n'));
      window.location.assign(url.href);
    });
    form.noValidate = true;
    form.hidden = false;
    const fallback = document.getElementById('contactFallback');
    if (fallback) fallback.hidden = true;
  }

  if (home) {
    const url = new URL(window.location.href);
    if (url.searchParams.get('action') === 'call') {
      url.searchParams.delete('action');
      try { history.replaceState(history.state, '', url.href); } catch (_) {}
      window.location.assign(`tel:${contacts.primaryPhone}`);
    }
  }
})();
