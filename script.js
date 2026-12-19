/**
 * CV Website Interactions
 * - Mobile navigation toggle
 * - Header scroll state
 * - Active navigation link on scroll
 * - Skill bar animation on reveal
 * - Contact form (mailto demo)
 * - Download/print CV button
 * - Footer year
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const downloadBtn = document.getElementById('download-cv');
  const contactForm = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const yearEl = document.getElementById('footer-year');

  // -----------------------------
  // Footer year
  // -----------------------------
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // -----------------------------
  // Header scroll state
  // -----------------------------
  function updateHeader() {
    if (!header) return;
    const scrolled = window.scrollY > 10;
    header.classList.toggle('scrolled', scrolled);
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // -----------------------------
  // Mobile navigation
  // -----------------------------
  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add('open');
    navToggle.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      const isOpen = nav.classList.contains('open');
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });
  }

  // Close menu when a nav link is clicked
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeNav();
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', function (e) {
    if (!nav || !navToggle) return;
    const isOpen = nav.classList.contains('open');
    if (!isOpen) return;

    const clickedInsideNav = nav.contains(e.target);
    const clickedToggle = navToggle.contains(e.target);

    if (!clickedInsideNav && !clickedToggle) {
      closeNav();
    }
  });

  // Close menu on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav && nav.classList.contains('open')) {
      closeNav();
      navToggle.focus();
    }
  });

  // Reset nav state when resizing to desktop
  let resizeTimer;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (window.innerWidth > 860) {
        closeNav();
      }
    }, 100);
  });

  // -----------------------------
  // Smooth scroll with header offset
  // -----------------------------
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 90;
  }

  function smoothScrollTo(targetId) {
    const target = document.querySelector(targetId);
    if (!target) return;

    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({
      top: Math.max(top, 0),
      behavior: 'smooth'
    });
  }

  // Handle in-page anchor clicks (including brand and scroll hint)
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    smoothScrollTo(href);

    // Update hash without jump
    history.pushState(null, '', href);
  });

  // -----------------------------
  // Active nav link on scroll
  // -----------------------------
  function updateActiveLink() {
    if (!sections.length || !navLinks.length) return;

    const offset = getHeaderOffset() + 60;
    let currentId = '';

    sections.forEach(function (section) {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.id;
      }
    });

    // If near bottom of page, highlight contact
    if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 60)) {
      currentId = 'contact';
    }

    navLinks.forEach(function (link) {
      const isActive = link.getAttribute('href') === '#' + currentId;
      link.classList.toggle('active', isActive);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('load', updateActiveLink);
  updateActiveLink();

  // -----------------------------
  // Skill bar animation
  // -----------------------------
  const skillBars = Array.from(document.querySelectorAll('.skill-bar-fill'));

  function animateSkillBars() {
    skillBars.forEach(function (bar) {
      const level = bar.getAttribute('data-level');
      bar.style.width = level + '%';
    });
  }

  if ('IntersectionObserver' in window && skillBars.length) {
    const skillsSection = document.getElementById('skills');
    let animated = false;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !animated) {
          animated = true;
          animateSkillBars();
          observer.disconnect();
        }
      });
    }, { threshold: 0.2 });

    if (skillsSection) {
      observer.observe(skillsSection);
    } else {
      animateSkillBars();
    }
  } else {
    // Fallback: show immediately
    skillBars.forEach(function (bar) {
      bar.style.width = bar.getAttribute('data-level') + '%';
    });
  }

  // -----------------------------
  // Download / Print CV
  // -----------------------------
  if (downloadBtn) {
    downloadBtn.addEventListener('click', function () {
      window.print();
    });
  }

  // -----------------------------
  // Contact form (demo mailto)
  // -----------------------------
  function showFeedback(message, isError) {
    if (!feedback) return;
    feedback.textContent = message;
    feedback.classList.toggle('is-error', !!isError);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = (document.getElementById('name').value || '').trim();
      const email = (document.getElementById('email').value || '').trim();
      const subject = (document.getElementById('subject').value || '').trim();
      const message = (document.getElementById('message').value || '').trim();

      if (!name || !email || !subject || !message) {
        showFeedback('Please fill in all fields before sending.', true);
        return;
      }

      if (!isValidEmail(email)) {
        showFeedback('Please enter a valid email address.', true);
        return;
      }

      const mailSubject = encodeURIComponent(subject + ' — from ' + name);
      const mailBody = encodeURIComponent(
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n\n' +
        message
      );

      const mailto = 'mailto:alex.morgan@example.com?subject=' + mailSubject + '&body=' + mailBody;

      showFeedback('Opening your email app...', false);

      // Small delay so the feedback is visible
      window.setTimeout(function () {
        window.location.href = mailto;
      }, 250);

      // Optionally reset after a moment
      window.setTimeout(function () {
        contactForm.reset();
        showFeedback('Your email draft is ready. If nothing opened, please email alex.morgan@example.com directly.', false);
      }, 1200);
    });
  }
})();