/* ============================================================
   DINE OUT RESTAURANT — script.js
   Handles: Navbar scroll, mobile menu, scroll animations,
   menu filter tabs, testimonial slider, form submission,
   back-to-top, and copyright year.
   ============================================================ */

'use strict';

/* ============================================================
   UTILITY: Query helpers
   ============================================================ */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


/* ============================================================
   1. DYNAMIC COPYRIGHT YEAR
   ============================================================ */
const yearEl = qs('#copyrightYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ============================================================
   2. NAVBAR — Scroll shrink + active state
   ============================================================ */
const navbar = qs('#navbar');

function handleNavbarScroll() {
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // run on load in case page is refreshed mid-scroll


/* ============================================================
   3. MOBILE HAMBURGER MENU
   ============================================================ */
const hamburger  = qs('#hamburger');
const mobileMenu = qs('#mobileMenu');

function toggleMobileMenu() {
  const isOpen = hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', toggleMobileMenu);

  // Close menu when any mobile link is clicked
  qsa('.mobile-link', mobileMenu).forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Close menu on outside click
  document.addEventListener('click', e => {
    if (
      mobileMenu.classList.contains('open') &&
      !navbar.contains(e.target)
    ) {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}


/* ============================================================
   4. SMOOTH SCROLL — for anchor links (polyfill for older browsers)
   ============================================================ */
qsa('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;
    const target = qs(targetId);
    if (target) {
      e.preventDefault();
      const navH = navbar ? navbar.offsetHeight : 0;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* ============================================================
   5. SCROLL REVEAL ANIMATIONS
   Uses IntersectionObserver to add 'revealed' class
   to elements with .reveal-fade, .reveal-left, .reveal-right
   ============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target); // fire once
      }
    });
  },
  {
    threshold: 0.12,       // trigger when 12% visible
    rootMargin: '0px 0px -40px 0px' // slight offset from bottom
  }
);

// Observe all reveal elements
qsa('.reveal-fade, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// Stagger cards inside grids for a wave effect
function staggerCards(gridSelector, cardSelector, baseDelay = 0, step = 80) {
  const grids = qsa(gridSelector);
  grids.forEach(grid => {
    const cards = qsa(cardSelector, grid);
    cards.forEach((card, i) => {
      card.style.transitionDelay = `${baseDelay + i * step}ms`;
    });
  });
}

staggerCards('.menu-grid',     '.menu-card',     0, 70);
staggerCards('.services-grid', '.service-card',  0, 60);
staggerCards('.team-grid',     '.team-card',     0, 80);


/* ============================================================
   6. MENU FILTER TABS
   Filters menu cards by data-category attribute
   ============================================================ */
const tabBtns  = qsa('.tab-btn');
const menuGrid = qs('#menuGrid');

if (tabBtns.length && menuGrid) {
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active tab
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      const cards  = qsa('.menu-card', menuGrid);

      cards.forEach((card, i) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;

        if (show) {
          card.classList.remove('hidden');
          // Re-stagger visible cards
          card.style.transitionDelay = `${i * 60}ms`;
          // Ensure reveal animation re-runs
          requestAnimationFrame(() => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            requestAnimationFrame(() => {
              card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}


/* ============================================================
   7. TESTIMONIALS SLIDER
   Supports: prev/next buttons, dot nav, auto-play, touch/swipe
   ============================================================ */
const track      = qs('#testimonialTrack');
const slides     = track ? qsa('.testimonial-slide', track) : [];
const prevBtn    = qs('#sliderPrev');
const nextBtn    = qs('#sliderNext');
const dotsContainer = qs('#sliderDots');

let currentSlide = 0;
let autoPlayTimer = null;
const AUTO_PLAY_DELAY = 5500;

function buildDots() {
  if (!dotsContainer) return;
  dotsContainer.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.classList.add('dot');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });
}

function updateDots(index) {
  const dots = qsa('.dot', dotsContainer);
  dots.forEach((d, i) => d.classList.toggle('active', i === index));
}

function goToSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  if (track) track.style.transform = `translateX(-${currentSlide * 100}%)`;
  updateDots(currentSlide);
  resetAutoPlay();
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

function startAutoPlay() {
  autoPlayTimer = setInterval(nextSlide, AUTO_PLAY_DELAY);
}
function resetAutoPlay() {
  clearInterval(autoPlayTimer);
  startAutoPlay();
}

if (track && slides.length) {
  buildDots();

  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    const slider = qs('#testimonialSlider');
    if (!slider) return;
    const rect = slider.getBoundingClientRect();
    const inView = rect.top < window.innerHeight && rect.bottom > 0;
    if (!inView) return;
    if (e.key === 'ArrowLeft')  prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
  });

  // Touch / swipe support
  let touchStartX = 0;
  let touchEndX   = 0;

  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) { // minimum swipe distance
      if (diff > 0) nextSlide(); else prevSlide();
    }
  }, { passive: true });

  // Pause auto-play when user hovers
  const sliderWrapper = qs('#testimonialSlider');
  if (sliderWrapper) {
    sliderWrapper.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
    sliderWrapper.addEventListener('mouseleave', startAutoPlay);
  }

  startAutoPlay();
}


/* ============================================================
   8. CONTACT FORM — Fake submission with validation
   ============================================================ */
const contactForm  = qs('#contactForm');
const formSuccess  = qs('#formSuccess');

if (contactForm && formSuccess) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    // Basic validation
    const fname = qs('#fname', contactForm);
    const email = qs('#email', contactForm);
    const date  = qs('#date',  contactForm);
    let valid = true;

    [fname, email, date].forEach(field => {
      if (field && !field.value.trim()) {
        field.style.borderColor = 'var(--error)';
        field.style.boxShadow = '0 0 0 3px rgba(212, 92, 92, 0.18)';
        valid = false;
      } else if (field) {
        field.style.borderColor = '';
        field.style.boxShadow = '';
      }
    });

    if (!valid) return;

    // Simulate async submission
    const submitBtn = qs('[type="submit"]', contactForm);
    const btnText   = qs('.btn-text', submitBtn);
    if (btnText) btnText.textContent = 'Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      formSuccess.classList.add('visible');
      contactForm.reset();
      if (btnText) btnText.textContent = 'Confirm Reservation';
      submitBtn.disabled = false;

      // Hide success message after 6s
      setTimeout(() => formSuccess.classList.remove('visible'), 6000);
    }, 1400);
  });

  // Clear error styling on input
  qsa('input, select, textarea', contactForm).forEach(field => {
    field.addEventListener('input', () => {
      field.style.borderColor = '';
      field.style.boxShadow = '';
    });
  });
}


/* ============================================================
   9. BACK TO TOP BUTTON
   ============================================================ */
const backToTopBtn = qs('#backToTop');

if (backToTopBtn) {
  window.addEventListener('scroll', () => {
    backToTopBtn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


/* ============================================================
   10. ACTIVE NAV LINK — Highlight based on scroll position
   ============================================================ */
const sections  = qsa('section[id]');
const navLinks  = qsa('.nav-link');

const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          const href = link.getAttribute('href').replace('#', '');
          link.classList.toggle('active-link', href === id);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);

sections.forEach(sec => sectionObserver.observe(sec));

// Add active-link style dynamically (keeping CSS clean)
const activeStyle = document.createElement('style');
activeStyle.textContent = `.nav-link.active-link { color: var(--cream); } .nav-link.active-link::after { width: 100%; left: 0; }`;
document.head.appendChild(activeStyle);


/* ============================================================
   11. HERO PARALLAX — subtle depth on scroll
   ============================================================ */
const hero = qs('.hero');

if (hero) {
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    // Only move if hero is in view
    if (scrolled < window.innerHeight * 1.2) {
      hero.style.backgroundPositionY = `calc(50% + ${scrolled * 0.3}px)`;
    }
  }, { passive: true });
}


/* ============================================================
   12. INIT LOG
   ============================================================ */
console.log('%cDine Out Restaurant 🍽️', 'font-size:18px; font-family:Georgia,serif; color:#c8962e; font-style:italic;');
console.log('%cFront-end by design. Every detail matters.', 'font-size:11px; color:#a89070;');
