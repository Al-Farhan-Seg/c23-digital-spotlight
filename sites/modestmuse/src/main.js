import './style.css';

const root = document.documentElement;
const body = document.body;
const desktopQuery = window.matchMedia('(min-width: 64rem)');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function initMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  const label = document.querySelector('[data-menu-label]');
  if (!toggle || !menu) return;

  const links = [...menu.querySelectorAll('a')];
  menu.querySelectorAll('.menu-nav a').forEach((link, index) => link.style.setProperty('--i', index));

  const setOpen = (open, returnFocus = true) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
    label.textContent = open ? 'Close' : 'Menu';
    menu.inert = !open;
    if (open) links[0]?.focus({ preventScroll: true });
    else if (returnFocus) toggle.focus({ preventScroll: true });
  };

  menu.inert = true;
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  links.forEach((link) => link.addEventListener('click', () => setOpen(false, false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('is-open')) setOpen(false);
  });
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) setOpen(false, false);
  });
}

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const scrollingDown = y > lastY + 4;
    const scrollingUp = y < lastY - 4;
    header.classList.toggle('is-scrolled', y > 24);
    if (y < 160 || scrollingUp || header.contains(document.activeElement)) header.classList.remove('is-hidden');
    else if (scrollingDown && !body.classList.contains('menu-open')) header.classList.add('is-hidden');
    if (scrollingDown || scrollingUp) lastY = y;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    },
    { passive: true }
  );
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
  update();
}

function initReveal() {
  const targets = [...document.querySelectorAll('[data-reveal], .footer-wordmark')];
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, index) => child.style.setProperty('--i', index));
  });

  if (!('IntersectionObserver' in window) || reducedMotionQuery.matches) return;

  root.classList.add('reveal-ready');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
  );
  targets.forEach((target) => observer.observe(target));
}

function initPanels() {
  const panels = [...document.querySelectorAll('[data-panel]')];
  if (!panels.length) return;

  const activate = (target) => {
    panels.forEach((panel) => {
      const active = panel === target;
      const toggle = panel.querySelector('.panel-toggle');
      panel.classList.toggle('is-active', active);
      toggle.setAttribute('aria-expanded', String(active));
      toggle.setAttribute('aria-disabled', String(active));
      panel.querySelector('.panel-detail').inert = !active;
    });
  };

  panels.forEach((panel) => {
    panel.querySelector('.panel-toggle').addEventListener('click', () => activate(panel));
    panel.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && desktopQuery.matches) activate(panel);
    });
  });
}

function initTabs() {
  const tabs = [...document.querySelectorAll('.occasion-tab')];
  const panels = [...document.querySelectorAll('.occasion-panel')];
  const media = [...document.querySelectorAll('.occasion-media')];
  if (!tabs.length) return;

  const select = (index, moveFocus = false) => {
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.classList.toggle('is-active', active);
      panels[tabIndex].hidden = !active;
      media[tabIndex].classList.toggle('is-active', active);
    });
    if (moveFocus) tabs[index].focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const last = tabs.length - 1;
      const keyTargets = {
        ArrowRight: index === last ? 0 : index + 1,
        ArrowDown: index === last ? 0 : index + 1,
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowUp: index === 0 ? last : index - 1,
        Home: 0,
        End: last,
      };
      if (!(event.key in keyTargets)) return;
      event.preventDefault();
      select(keyTargets[event.key], true);
    });
  });
}

function initDock() {
  const dock = document.querySelector('[data-dock]');
  const hero = document.querySelector('.hero-stage');
  const closing = document.querySelector('[data-closing]');
  const footer = document.querySelector('[data-footer]');
  if (!dock || !hero || !closing || !footer || !('IntersectionObserver' in window)) return;

  const state = { heroVisible: true, closingVisible: false, footerVisible: false };
  const render = () =>
    dock.classList.toggle('is-visible', !state.heroVisible && !state.closingVisible && !state.footerVisible);

  new IntersectionObserver(
    ([entry]) => {
      state.heroVisible = entry.isIntersecting;
      render();
    },
    { threshold: 0.35 }
  ).observe(hero);

  new IntersectionObserver(
    ([entry]) => {
      state.closingVisible = entry.isIntersecting;
      render();
    },
    { threshold: 0.2 }
  ).observe(closing);

  new IntersectionObserver(
    ([entry]) => {
      state.footerVisible = entry.isIntersecting;
      render();
    },
    { threshold: 0.05 }
  ).observe(footer);
}

function initYear() {
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

initMenu();
initHeader();
initReveal();
initPanels();
initTabs();
initDock();
initYear();
