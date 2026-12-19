/**
 * SEREN — Interactions
 * Handles header scroll state, mobile navigation, reveal animations,
 * testimonial slider, and the inquiry form.
 */
(() => {
  'use strict';

  // -----------------------------
  // Header scroll state
  // -----------------------------
  const header = document.getElementById('site-header');

  const updateHeader = () => {
    if (!header) return;
    const scrolled = window.scrollY > 20;
    header.classList.toggle('scrolled', scrolled);
  };

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // -----------------------------
  // Mobile navigation
  // -----------------------------
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');

  const openMenu = () => {
    if (!toggle || !menu || !header) return;
    toggle.classList.add('active');
    menu.classList.add('open');
    header.classList.add('menu-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  };

  const closeMenu = () => {
    if (!toggle || !menu || !header) return;
    toggle.classList.remove('active');
    menu.classList.remove('open');
    header.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  };

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close menu when a nav link is clicked
    menu.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggle.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('open')) return;
      const withinHeader = header && header.contains(e.target);
      if (!withinHeader) {
        closeMenu();
      }
    });

    // Reset menu state on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 800) {
          closeMenu();
        }
      }, 100);
    });
  }

  // -----------------------------
  // Smooth scroll offset for fixed header
  // -----------------------------
  // Enhances anchor clicks so the fixed header doesn't overlap the target.
  const headerOffset = () => (header ? header.offsetHeight + 20 : 80);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth'
      });

      // Update hash without jump
      history.pushState(null, '', targetId);
    });
  });

  // -----------------------------
  // Reveal on scroll
  // -----------------------------
  const revealElements = document.querySelectorAll('.reveal');

  const showReveal = (el) => el.classList.add('is-visible');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          showReveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback: show everything
    revealElements.forEach(showReveal);
  }

  // -----------------------------
  // Testimonial slider
  // -----------------------------
  const slides = Array.from(document.querySelectorAll('.testimonial-slide'));
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const indexEl = document.getElementById('testimonial-index');

  let currentSlide = 0;

  const formatIndex = (n) => String(n).padStart(2, '0');

  const goToSlide = (index) => {
    if (!slides.length) return;
    const total = slides.length;
    currentSlide = (index + total) % total;

    slides.forEach((slide, i) => {
      const isActive = i === currentSlide;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    });

    if (indexEl) {
      indexEl.textContent = formatIndex(currentSlide + 1);
    }
  };

  if (slides.length) {
    // Initialize aria attributes
    slides.forEach((slide, i) => {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `Story ${i + 1} of ${slides.length}`);
    });
    goToSlide(0);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    }

    // Keyboard support when focus is within the testimonial card
    const testimonialCard = document.querySelector('.testimonial-card');
    if (testimonialCard) {
      testimonialCard.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToSlide(currentSlide - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToSlide(currentSlide + 1);
        }
      });
    }
  }

  // -----------------------------
  // Inquiry form (front-end only)
  // -----------------------------
  const form = document.getElementById('inquiry-form');
  const feedback = document.getElementById('form-feedback');

  const showFeedback = (message, isError) => {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.toggle('error', !!isError);
  };

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      if (!name) {
        showFeedback('Please enter your name.', true);
        if (nameInput) nameInput.focus();
        return;
      }

      if (!email) {
        showFeedback('Please enter your email address.', true);
        if (emailInput) emailInput.focus();
        return;
      }

      if (!isValidEmail(email)) {
        showFeedback('Please enter a valid email address.', true);
        if (emailInput) emailInput.focus();
        return;
      }

      // Simulate a successful submission (no network request).
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.75';
        submitBtn.style.cursor = 'wait';
      }

      showFeedback('Thank you, ' + name.split(/\s+/)[0] + '. Your inquiry has been received. We will be in touch soon.', false);

      // Soft reset after a moment
      window.setTimeout(() => {
        form.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '';
          submitBtn.style.cursor = '';
        }
      }, 600);

      // Keep the message visible, then gently clear it later
      window.setTimeout(() => {
        // Only clear if the form is still empty (user hasn't started typing again)
        const currentName = nameInput ? nameInput.value.trim() : '';
        const currentEmail = emailInput ? emailInput.value.trim() : '';
        const currentMsg = messageInput ? messageInput.value.trim() : '';
        if (!currentName && !currentEmail && !currentMsg) {
          showFeedback('', false);
        }
      }, 8000);
    });
  }

  // -----------------------------
  // Footer year
  // -----------------------------
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();