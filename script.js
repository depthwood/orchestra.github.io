(() => {
  const root = document.documentElement;
  const header = document.querySelector('[data-header]');
  const themeButton = document.querySelector('[data-theme-toggle]');
  const menuButton = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const applyThemeLabel = () => {
    const isDark = root.dataset.theme === 'dark';
    themeButton?.setAttribute('aria-label', isDark ? '切换为浅色主题' : '切换为深色主题');
    themeMeta?.setAttribute('content', isDark ? '#08111e' : '#f7f9fc');
  };

  applyThemeLabel();

  themeButton?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = nextTheme;
    localStorage.setItem('orchestra-site-theme', nextTheme);
    applyThemeLabel();
  });

  const setMenuOpen = (isOpen) => {
    if (!menuButton || !mobileNav) return;
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? '关闭导航菜单' : '打开导航菜单');
    mobileNav.hidden = !isOpen;
  };

  menuButton?.addEventListener('click', () => {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) setMenuOpen(false);
  });

  const updateHeader = () => {
    header?.classList.toggle('scrolled', window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const tabs = Array.from(document.querySelectorAll('[data-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-panel]'));

  const activateTab = (target) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === target;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      const active = panel.dataset.panel === target;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();

      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;

      activateTab(tabs[nextIndex].dataset.tab);
      tabs[nextIndex].focus();
    });
  });

  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px' }
    );
    revealElements.forEach((element) => revealObserver.observe(element));
  }

  const sectionLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;

        sectionLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`);
        });
      },
      { rootMargin: '-30% 0px -55%', threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  if (!prefersReducedMotion) {
    const liveTitle = document.querySelector('[data-live-title]');
    const liveDetail = document.querySelector('[data-live-detail]');
    const liveTime = document.querySelector('[data-live-time]');
    const streamProgress = document.querySelector('[data-stream-progress]');
    const events = [
      ['调用分析工具', 'calculator · processing', '09:41:05', '58%'],
      ['整理结构化数据', 'ui_table · rendering', '09:41:07', '76%'],
      ['生成动态结果', 'A2UI surface · streaming', '09:41:09', '91%']
    ];
    let eventIndex = 0;

    window.setInterval(() => {
      eventIndex = (eventIndex + 1) % events.length;
      const [title, detail, time, progress] = events[eventIndex];
      if (liveTitle) liveTitle.textContent = title;
      if (liveDetail) liveDetail.textContent = detail;
      if (liveTime) liveTime.textContent = time;
      if (streamProgress) streamProgress.style.width = progress;
    }, 2800);
  }

  document.querySelectorAll('[data-year]').forEach((year) => {
    year.textContent = String(new Date().getFullYear());
  });
})();
