/* ============================================================
   ANDREA CAMBÓN – ESCRIBANA
   main.js — Menú, dropdown, scroll, año, utilidades
   ============================================================ */

(function () {
  'use strict';

  /* ── Helpers ──────────────────────────────────────────── */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── DOM refs ─────────────────────────────────────────── */
  const header      = qs('#site-header');
  const hamburger   = qs('#hamburger');
  const mainNav     = qs('#main-nav');
  const dropToggle  = qs('.dropdown-toggle');
  const dropMenu    = qs('.dropdown-menu');
  const yearEl      = qs('#footer-year');

  /* ── Año en footer ────────────────────────────────────── */
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Header scroll shadow ─────────────────────────────── */
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Mobile hamburger ─────────────────────────────────── */
  let overlay = null;

  function createOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
    overlay.addEventListener('click', closeNav);
    return overlay;
  }

  function openNav() {
    mainNav.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Cerrar menú');
    document.body.style.overflow = 'hidden';
    createOverlay().classList.add('open');
  }

  function closeNav() {
    mainNav.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Abrir menú');
    document.body.style.overflow = '';
    if (overlay) overlay.classList.remove('open');
  }

  if (hamburger && mainNav) {
    hamburger.addEventListener('click', () => {
      const isOpen = mainNav.classList.contains('open');
      isOpen ? closeNav() : openNav();
    });
  }

  /* ── Dropdown (desktop + mobile, teclado) ─────────────── */
  function openDropdown() {
    if (!dropMenu || !dropToggle) return;
    dropMenu.classList.add('open');
    dropToggle.setAttribute('aria-expanded', 'true');
  }

  function closeDropdown() {
    if (!dropMenu || !dropToggle) return;
    dropMenu.classList.remove('open');
    dropToggle.setAttribute('aria-expanded', 'false');
  }

  if (dropToggle && dropMenu) {
    /* Click / tap */
    dropToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dropMenu.classList.contains('open');
      isOpen ? closeDropdown() : openDropdown();
    });

    /* Keyboard: Enter / Space */
    dropToggle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const isOpen = dropMenu.classList.contains('open');
        isOpen ? closeDropdown() : openDropdown();
      }
      if (e.key === 'Escape') closeDropdown();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        openDropdown();
        const firstItem = qs('.dropdown-item', dropMenu);
        if (firstItem) firstItem.focus();
      }
    });

    /* Keyboard within dropdown */
    dropMenu.addEventListener('keydown', (e) => {
      const items = qsa('.dropdown-item', dropMenu);
      const idx   = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = items[idx + 1] || items[0];
        next.focus();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = items[idx - 1] || items[items.length - 1];
        prev.focus();
      }
      if (e.key === 'Escape') {
        closeDropdown();
        dropToggle.focus();
      }
    });

    /* Close on outside click */
    document.addEventListener('click', (e) => {
      if (!dropToggle.closest('.has-dropdown').contains(e.target)) {
        closeDropdown();
      }
    });

    /* Hover (desktop only) */
    const hasDropdown = dropToggle.closest('.has-dropdown');
    if (hasDropdown) {
      hasDropdown.addEventListener('mouseenter', () => {
        if (window.innerWidth > 768) openDropdown();
      });
      hasDropdown.addEventListener('mouseleave', () => {
        if (window.innerWidth > 768) closeDropdown();
      });
    }
  }

  /* ── Active nav link ──────────────────────────────────── */
  function setActiveNav() {
    const path = window.location.pathname;
    qsa('.nav-link, .dropdown-toggle').forEach(link => {
      link.classList.remove('active');
    });
    qsa('.nav-link[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (href === '/' && path === '/') {
        link.classList.add('active');
      } else if (href !== '/' && path.startsWith(href)) {
        link.classList.add('active');
      }
    });
    /* Mark dropdown toggle active if in /servicios/ */
    if (dropToggle && path.startsWith('/servicios')) {
      dropToggle.classList.add('active');
    }
    /* Mark active dropdown items */
    qsa('.dropdown-item').forEach(item => {
      const href = item.getAttribute('href');
      if (href && path === href) {
        item.style.fontWeight = '700';
        item.style.color = 'var(--color-navy)';
      }
    });
    /* Mark active sidebar nav */
    qsa('.sidebar-nav a').forEach(link => {
      const href = link.getAttribute('href');
      if (href && path.includes(href.replace(/.*\//, ''))) {
        link.classList.add('active');
      }
    });
  }
  setActiveNav();

  /* ── Close mobile nav on link click ──────────────────── */
  qsa('.nav-link[href], .dropdown-item').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768) closeNav();
    });
  });

  /* ── Smooth scroll for anchor links ──────────────────── */
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = qs(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY
                    - (parseInt(getComputedStyle(document.documentElement)
                       .getPropertyValue('--header-h')) || 72) - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ── Intersection observer: fade-in on scroll ─────────── */
  if ('IntersectionObserver' in window) {
    const style = document.createElement('style');
    style.textContent = `
      .fade-in { opacity: 0; transform: translateY(24px); transition: opacity .6s ease, transform .6s ease; }
      .fade-in.visible { opacity: 1; transform: translateY(0); }
    `;
    document.head.appendChild(style);

    qsa('.feature-card, .service-card, .contact-detail, .value-item').forEach(el => {
      el.classList.add('fade-in');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    qsa('.fade-in').forEach(el => observer.observe(el));
  }

  /* ── Contact form handler ─────────────────────────────── */
  const contactForm = qs('#contact-form');
  if (contactForm) {
    const feedback = qs('#form-feedback');

    function showError(inputId, msg) {
      const input = qs(`#${inputId}`);
      const errEl = qs(`#${inputId}-error`);
      if (input)  input.classList.add('error');
      if (errEl) { errEl.textContent = msg; errEl.classList.add('visible'); }
    }
    function clearError(inputId) {
      const input = qs(`#${inputId}`);
      const errEl = qs(`#${inputId}-error`);
      if (input)  input.classList.remove('error');
      if (errEl)  errEl.classList.remove('visible');
    }
    function clearAllErrors() {
      qsa('.form-control', contactForm).forEach(el => el.classList.remove('error'));
      qsa('.form-error', contactForm).forEach(el => el.classList.remove('visible'));
    }
    function validateForm() {
      let valid = true;
      clearAllErrors();

      const nombre  = qs('#nombre', contactForm);
      const email   = qs('#email',  contactForm);
      const asunto  = qs('#asunto', contactForm);
      const mensaje = qs('#mensaje', contactForm);

      if (!nombre.value.trim() || nombre.value.trim().length < 2) {
        showError('nombre', 'Por favor ingresá tu nombre completo.');
        valid = false;
      }
      const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRx.test(email.value.trim())) {
        showError('email', 'Ingresá un email válido.');
        valid = false;
      }
      if (!asunto.value) {
        showError('asunto', 'Seleccioná un asunto.');
        valid = false;
      }
      if (!mensaje.value.trim() || mensaje.value.trim().length < 10) {
        showError('mensaje', 'El mensaje debe tener al menos 10 caracteres.');
        valid = false;
      }
      return valid;
    }

    /* Clear error on input */
    ['nombre','email','asunto','mensaje'].forEach(id => {
      const el = qs(`#${id}`, contactForm);
      if (el) el.addEventListener('input', () => clearError(id));
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      /* Honeypot check */
      const honeypot = qs('#website', contactForm);
      if (honeypot && honeypot.value) return;

      const submitBtn = qs('[type="submit"]', contactForm);
      const btnText   = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando…';
      if (feedback) { feedback.className = 'form-feedback'; }

      try {
        const data = {
          nombre:  qs('#nombre',  contactForm).value.trim(),
          email:   qs('#email',   contactForm).value.trim(),
          telefono:qs('#telefono',contactForm)?.value.trim() || '',
          asunto:  qs('#asunto',  contactForm).value,
          mensaje: qs('#mensaje', contactForm).value.trim(),
        };

        const res = await fetch('/api/contact', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(data),
        });

        if (res.ok) {
          contactForm.reset();
          if (feedback) {
            feedback.className = 'form-feedback success';
            feedback.textContent = '¡Mensaje enviado! Me pondré en contacto con vos a la brevedad.';
          }
        } else {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Error del servidor');
        }
      } catch (err) {
        if (feedback) {
          feedback.className = 'form-feedback error';
          feedback.textContent = 'Hubo un problema al enviar el mensaje. Por favor, intentá de nuevo o escribime directamente a esc.acambon@gmail.com';
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = btnText;
        if (feedback) feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /* ── Expose utils globally for other scripts ──────────── */
  window.ACUtils = { qs, qsa };

})();