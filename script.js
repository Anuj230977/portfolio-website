/* ==========================================================================
   PORTFOLIO — MotionSites Reference Implementation
   Navigation, Hero, Scroll Reveal, Marquee, Modal, Role Rotation
   ========================================================================== */

(function() {
  'use strict';

  /* ------------------------------------------------------------------------
     DOM References
     ---------------------------------------------------------------------- */
  const pill = document.getElementById('pill');
  const mobileToggle = document.querySelector('.nav-mobile-toggle');
  const drawer = document.querySelector('.nav-drawer');
  const drawerBackdrop = document.querySelector('.nav-drawer-backdrop');
  const drawerClose = document.querySelector('.nav-drawer-close');
  const drawerLinks = document.querySelectorAll('.nav-drawer-link');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const revealElements = document.querySelectorAll('.rv');
  const hero = document.getElementById('home');
  let roleEl = document.getElementById('role');
  const marquee = document.getElementById('mq');

  /* ------------------------------------------------------------------------
     State
     ---------------------------------------------------------------------- */
  let lastScrollY = 0;
  let ticking = false;
  let drawerOpen = false;
  let roleIndex = 0;
  const roles = ['Data Analyst', 'Python Developer', 'Data Scientist', 'AI/ML Engineer'];

  /* ------------------------------------------------------------------------
     Utilities
     ---------------------------------------------------------------------- */
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Hero Entrance Animation (GSAP-like but vanilla)
     ---------------------------------------------------------------------- */
  function initHeroEntrance() {
    if (prefersReducedMotion()) {
      document.querySelectorAll('.name-reveal, .blur-in').forEach(el => el.style.opacity = '1');
      return;
    }

    // Name reveal
    const nameReveal = document.querySelector('.name-reveal');
    if (nameReveal) {
      setTimeout(() => {
        nameReveal.style.opacity = '1';
        nameReveal.style.transform = 'translateY(0)';
      }, 100);
    }

    // Blur-in elements staggered
    const blurIns = document.querySelectorAll('.blur-in');
    blurIns.forEach((el, i) => {
      setTimeout(() => {
        el.style.opacity = '1';
        el.style.filter = 'blur(0px)';
        el.style.transform = 'translateY(0)';
      }, 300 + i * 100);
    });
  }

  /* ------------------------------------------------------------------------
     Role Rotation
     ---------------------------------------------------------------------- */
  function initRoleRotation() {
    if (!roleEl) return;
    if (prefersReducedMotion()) return;

    const roleContainer = roleEl.parentNode;
    if (!roleContainer) return;

    setInterval(() => {
      if (!roleContainer.contains(roleEl)) return;
      roleIndex = (roleIndex + 1) % roles.length;
      const newEl = document.createElement('b');
      newEl.className = 'disp';
      newEl.textContent = roles[roleIndex];
      roleContainer.replaceChild(newEl, roleEl);
      roleEl = newEl;
    }, 2000);
  }

  /* ------------------------------------------------------------------------
     Navigation — Scroll Effect (shadow on scroll)
     ---------------------------------------------------------------------- */
  function onScroll() {
    lastScrollY = window.scrollY;

    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        if (pill) {
          pill.classList.toggle('sc', lastScrollY > 100);
        }
        ticking = false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Navigation — Active Section Highlighting
     ---------------------------------------------------------------------- */
  function updateActiveSection() {
    const scrollY = window.scrollY + window.innerHeight / 3;
    let currentSection = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSection = section.id;
      }
    });

    // Fallback to first section if at top
    if (!currentSection && sections.length > 0) {
      currentSection = sections[0].id;
    }

    // Update desktop nav links
    navLinks.forEach((link) => {
      const href = link.getAttribute('href')?.slice(1);
      link.classList.toggle('on', href === currentSection);
    });

    // Update mobile drawer links
    drawerLinks.forEach((link) => {
      const section = link.dataset.section;
      link.classList.toggle('on', section === currentSection);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Drawer
     ---------------------------------------------------------------------- */
  function openDrawer() {
    if (drawerOpen) return;
    drawerOpen = true;
    drawer?.classList.add('open');
    drawerBackdrop?.classList.add('visible');
    mobileToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(() => drawerClose?.focus(), 150);
  }

  function closeDrawer() {
    if (!drawerOpen) return;
    drawerOpen = false;
    drawer?.classList.remove('open');
    drawerBackdrop?.classList.remove('visible');
    mobileToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    mobileToggle?.focus();
  }

  function toggleDrawer() {
    drawerOpen ? closeDrawer() : openDrawer();
  }

  function onDrawerLinkClick(e) {
    const link = e.currentTarget;
    const targetId = link.getAttribute('href');
    closeDrawer();
    if (targetId?.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.pushState(null, '', targetId);
        updateActiveSection();
      }
    }
  }

  function onBackdropClick() { closeDrawer(); }
  function onEscapeKey(e) { if (e.key === 'Escape' && drawerOpen) closeDrawer(); }
  function onResize() { if (window.innerWidth >= 768 && drawerOpen) closeDrawer(); }

  /* ------------------------------------------------------------------------
     Smooth Scroll for Anchor Links
     ---------------------------------------------------------------------- */
  function onAnchorClick(e) {
    const link = e.currentTarget;
    const href = link.getAttribute('href');
    if (href?.startsWith('#')) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.pushState(null, '', href);
        updateActiveSection();
      }
    }
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal — IntersectionObserver
     ---------------------------------------------------------------------- */
  function initRevealObserver() {
    if (prefersReducedMotion() || !revealElements.length) {
      revealElements.forEach(el => el.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -100px 0px', threshold: 0.1 }
    );

    revealElements.forEach(el => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Marquee Animation
     ---------------------------------------------------------------------- */
  function initMarquee() {
    if (!marquee) return;

    const text = 'BUILDING THE FUTURE • ';
    let content = '';
    for (let i = 0; i < 10; i++) content += text;
    marquee.textContent = content;

    if (prefersReducedMotion()) return;

    // CSS-based animation (no GSAP)
    marquee.style.animation = 'marquee 40s linear infinite';
    marquee.style.display = 'inline-block';
    marquee.style.willChange = 'transform';

    // Add keyframes dynamically
    const style = document.createElement('style');
    style.textContent = `
      @keyframes marquee {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }
    `;
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------------
     Hero Video Initialization
     ---------------------------------------------------------------------- */
  function initHeroVideo() {
    const heroVideo = document.getElementById('v1');
    if (!heroVideo) return;
    if (prefersReducedMotion()) { heroVideo.style.display = 'none'; return; }

    const SRC = 'assets/videos/cosmic-hero.mp4';
    let loaded = false;

    function tryPlay() {
      if (loaded) return;
      loaded = true;
      heroVideo.classList.add('loaded');
      const playPromise = heroVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => heroVideo.pause());
      }
    }

    heroVideo.addEventListener('canplay', tryPlay, { once: true });
    heroVideo.addEventListener('error', () => {
      heroVideo.style.display = 'none';
    }, { once: true });

    // Fallback timer
    setTimeout(() => {
      if (!loaded) {
        heroVideo.style.display = 'none';
      }
    }, 8000);

    heroVideo.load();
  }

  /* ------------------------------------------------------------------------
     Footer Video (same cinematic source, flipped, lazy-loaded near footer)
     ---------------------------------------------------------------------- */
  function initFooterVideo() {
    const footer = document.querySelector('footer#contact');
    const footerVideo = document.getElementById('v2');
    if (!footer || !footerVideo) return;

    const SRC = 'assets/videos/cosmic-hero.mp4';

    if (prefersReducedMotion()) {
      footerVideo.removeAttribute('autoplay');
      footerVideo.style.display = 'none';
      return;
    }

    footerVideo.muted = true;
    footerVideo.defaultMuted = true;

    let started = false;
    let visible = false;

    function playVideo() {
      const playPromise = footerVideo.play();
      if (playPromise !== undefined) playPromise.catch(() => {});
    }

    function startPlayback() {
      if (!visible || started) return;
      started = true;
      footerVideo.src = SRC;
      footerVideo.load();
      playVideo();
    }

    footerVideo.addEventListener('canplay', () => {
      footerVideo.classList.add('loaded');
      if (visible) playVideo();
    });
    footerVideo.addEventListener('playing', () => footerVideo.classList.add('loaded'));
    footerVideo.addEventListener('error', () => {
      footerVideo.classList.remove('loaded');
      footerVideo.style.display = 'none';
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          if (visible) {
            startPlayback();
            if (started) playVideo();
          } else if (started) {
            footerVideo.pause();
          }
        });
      }, { rootMargin: '240px 0px' });
      observer.observe(footer);
    } else {
      visible = true;
      startPlayback();
    }
  }

  /* ------------------------------------------------------------------------
     Case Study Modals (RDI + ApexTrade AI)
     ---------------------------------------------------------------------- */
  function initModal() {
    const modals = document.querySelectorAll('.modal');
    if (!modals.length) return;

    let openModalEl = null;
    let lastFocused = null;

    function getFocusable(modalEl) {
      return modalEl.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    }

    function trapFocus(e) {
      if (e.key !== 'Tab' || !openModalEl) return;
      const focusable = getFocusable(openModalEl);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    function openModal(modalEl) {
      if (openModalEl) closeModal();
      openModalEl = modalEl;
      lastFocused = document.activeElement;
      modalEl.classList.add('on');
      document.body.style.overflow = 'hidden';
      const closeBtn = modalEl.querySelector('.modal-close');
      closeBtn?.focus();
    }

    function closeModal() {
      if (!openModalEl) return;
      const modalEl = openModalEl;
      openModalEl = null;
      modalEl.classList.remove('on');
      document.body.style.overflow = '';
      lastFocused?.focus();
    }

    modals.forEach((modalEl) => {
      if (!modalEl.id) return;
      const triggers = document.querySelectorAll(`a[href="#${modalEl.id}"]`);
      triggers.forEach((trigger) => {
        trigger.addEventListener('click', (e) => { e.preventDefault(); openModal(modalEl); });
      });
      modalEl.querySelector('.modal-close')?.addEventListener('click', closeModal);
      modalEl.querySelector('.modal-backdrop')?.addEventListener('click', closeModal);
      modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });
    });

    document.addEventListener('keydown', (e) => {
      if (!openModalEl) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'Tab') trapFocus(e);
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All
     ---------------------------------------------------------------------- */
  function init() {
    initHeroEntrance();
    initRoleRotation();
    initHeroVideo();
    initFooterVideo();
    initMarquee();
    initModal();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', updateActiveSection, { passive: true });

    mobileToggle?.addEventListener('click', toggleDrawer);
    drawerClose?.addEventListener('click', closeDrawer);
    drawerBackdrop?.addEventListener('click', onBackdropClick);
    drawerLinks.forEach(link => link.addEventListener('click', onDrawerLinkClick));
    document.addEventListener('keydown', onEscapeKey);
    window.addEventListener('resize', onResize);

    document.querySelectorAll('a[href^="#"]').forEach(link => link.addEventListener('click', onAnchorClick));

    initRevealObserver();
    updateActiveSection();
    onScroll();
  }

  /* ------------------------------------------------------------------------
     DOM Ready
     ---------------------------------------------------------------------- */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ------------------------------------------------------------------------
     Debug Exports
     ---------------------------------------------------------------------- */
  window.Portfolio = { openDrawer, closeDrawer, toggleDrawer };
})();