document.addEventListener('DOMContentLoaded', () => {
  // Header: mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      navMenu.classList.toggle('open');
    });
  }

  // Sticky header shadow on scroll
  const header = document.querySelector('.site-header');
  let lastScrollY = 0;
  window.addEventListener('scroll', () => {
    const currentY = window.scrollY || window.pageYOffset;
    if (!header) return;
    if (currentY > 8) header.style.boxShadow = '0 6px 20px rgba(0,0,0,0.06)';
    else header.style.boxShadow = '0 6px 20px rgba(0,0,0,0.06)';
    lastScrollY = currentY;
  });

  // Year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // IntersectionObserver for reveal animations
  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.reveal, .event-card, .past-card, .t-item, .testimonial, .photo').forEach((el) => {
    revealObserver.observe(el);
  });

  // Countdown timer to next event
  const nextEventNameEl = document.getElementById('next-event-name');
  const dd = document.getElementById('dd');
  const hh = document.getElementById('hh');
  const mm = document.getElementById('mm');
  const ss = document.getElementById('ss');

  const nextEventDate = new Date('2025-12-20T10:00:00+05:30'); // IST
  function updateCountdown() {
    const now = new Date();
    const distance = Math.max(0, nextEventDate.getTime() - now.getTime());
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);
    if (dd) dd.textContent = String(days);
    if (hh) hh.textContent = String(hours);
    if (mm) mm.textContent = String(minutes);
    if (ss) ss.textContent = String(seconds);
  }
  if (dd && hh && mm && ss) {
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // Generic Carousel class
  class Carousel {
    constructor(root, options = {}) {
      this.root = typeof root === 'string' ? document.querySelector(root) : root;
      if (!this.root) return;
      this.viewport = this.root.querySelector('.viewport');
      this.track = this.root.querySelector('.track');
      this.slides = Array.from(this.root.querySelectorAll('.slide'));
      this.prevBtn = this.root.querySelector('[data-carousel="prev"]');
      this.nextBtn = this.root.querySelector('[data-carousel="next"]');
      this.dotsContainer = this.root.querySelector('.dots');
      this.intervalMs = Number(this.root.getAttribute('data-interval')) || options.interval || 5000;
      this.autoplay = (this.root.getAttribute('data-autoplay') || 'false') === 'true';

      // Determine slides per view via breakpoints
      this.breakpoints = {
        default: Number(this.root.getAttribute('data-slides-default')) || 1,
        768: Number(this.root.getAttribute('data-slides-768')) || undefined,
        1024: Number(this.root.getAttribute('data-slides-1024')) || undefined,
      };

      this.currentIndex = 0;
      this.timer = null;

      this.setup();
      this.attach();
      this.update();
      if (this.autoplay) this.play();
    }

    slidesPerView() {
      const w = window.innerWidth;
      if (w >= 1024 && this.breakpoints[1024]) return this.breakpoints[1024];
      if (w >= 768 && this.breakpoints[768]) return this.breakpoints[768];
      return this.breakpoints.default;
    }

    setup() {
      const spv = this.slidesPerView();
      this.slides.forEach((slide) => {
        slide.style.flex = `0 0 calc(${100 / spv}% - 16px)`; // minus gap to avoid overflow
      });
    }

    attach() {
      if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.prev());
      if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.next());

      // Hover pause
      this.root.addEventListener('mouseenter', () => this.pause());
      this.root.addEventListener('mouseleave', () => this.play());

      // Resize handler
      window.addEventListener('resize', () => {
        this.setup();
        this.update();
      });

      // Dots for testimonials (if dots container exists)
      if (this.dotsContainer) {
        this.dotsContainer.innerHTML = '';
        this.slides.forEach((_, idx) => {
          const dot = document.createElement('button');
          dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
          dot.addEventListener('click', () => {
            this.currentIndex = idx;
            this.update();
            this.restart();
          });
          this.dotsContainer.appendChild(dot);
        });
      }
    }

    play() {
      if (!this.autoplay) return;
      this.pause();
      this.timer = setInterval(() => this.next(), this.intervalMs);
    }

    pause() {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    }

    restart() { this.pause(); this.play(); }

    prev() {
      const spv = this.slidesPerView();
      const maxIndex = Math.max(0, this.slides.length - spv);
      this.currentIndex = (this.currentIndex - 1 + (maxIndex + 1)) % (maxIndex + 1);
      this.update();
      this.restart();
    }

    next() {
      const spv = this.slidesPerView();
      const maxIndex = Math.max(0, this.slides.length - spv);
      this.currentIndex = (this.currentIndex + 1) % (maxIndex + 1);
      this.update();
      this.restart();
    }

    update() {
      const spv = this.slidesPerView();
      const translatePercent = (100 / spv) * this.currentIndex;
      this.track.style.transform = `translateX(-${translatePercent}%)`;
      // Update dots
      if (this.dotsContainer) {
        const dots = Array.from(this.dotsContainer.children);
        dots.forEach((d, i) => d.classList.toggle('active', i === this.currentIndex));
      }
    }
  }

  // Init carousels
  new Carousel('#upcoming-slider');
  new Carousel('#gallery-slider');
  new Carousel('#testimonials-slider', { interval: 6000 });

  // Past events filter/search
  const yearSel = document.getElementById('filter-year');
  const typeSel = document.getElementById('filter-type');
  const searchInput = document.getElementById('filter-search');
  const pastGrid = document.getElementById('past-grid');

  function filterPastEvents() {
    const y = yearSel ? yearSel.value : 'all';
    const t = typeSel ? typeSel.value : 'all';
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    if (!pastGrid) return;
    const cards = Array.from(pastGrid.querySelectorAll('.past-card'));
    for (const card of cards) {
      const cy = card.getAttribute('data-year');
      const ct = card.getAttribute('data-type');
      const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
      const meta = (card.querySelector('.meta')?.textContent || '').toLowerCase();
      const yearOk = y === 'all' || y === cy;
      const typeOk = t === 'all' || t === ct;
      const textOk = q === '' || title.includes(q) || meta.includes(q);
      const show = yearOk && typeOk && textOk;
      card.style.display = show ? '' : 'none';
    }
  }
  if (yearSel) yearSel.addEventListener('change', filterPastEvents);
  if (typeSel) typeSel.addEventListener('change', filterPastEvents);
  if (searchInput) searchInput.addEventListener('input', filterPastEvents);

  // Feedback form validation + stars
  const fbForm = document.getElementById('feedback-form');
  const fbStars = document.querySelectorAll('.stars .star');
  const fbRating = document.getElementById('fb-rating');
  const fbSuccess = document.getElementById('fb-success');

  function setStars(value) {
    fbStars.forEach((s) => s.classList.toggle('active', Number(s.getAttribute('data-value')) <= value));
    if (fbRating) fbRating.value = String(value);
  }
  fbStars.forEach((star) => {
    star.addEventListener('click', () => {
      const val = Number(star.getAttribute('data-value')) || 0;
      setStars(val);
    });
    star.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const val = Number(star.getAttribute('data-value')) || 0;
        setStars(val);
      }
    });
  });

  if (fbForm) {
    fbForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const required = form.querySelectorAll('[required]');
      let valid = true;
      required.forEach((el) => {
        if (!el.value || (el.id === 'fb-rating' && Number(el.value) === 0)) {
          el.classList.add('invalid');
          valid = false;
        } else {
          el.classList.remove('invalid');
        }
      });
      if (!valid) return;
      form.reset();
      setStars(0);
      if (fbSuccess) {
        fbSuccess.hidden = false;
        setTimeout(() => (fbSuccess.hidden = true), 3500);
      }
    });
  }

  // Registration modal
  const modal = document.getElementById('register-modal');
  const openBtns = document.querySelectorAll('.register-btn');
  const closeEls = modal ? modal.querySelectorAll('[data-close]') : [];
  const regEvent = document.getElementById('reg-event');
  const regForm = document.getElementById('register-form');
  const regSuccess = document.getElementById('reg-success');

  function openModal(eventName) {
    if (!modal) return;
    if (regEvent) regEvent.value = eventName || '';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  openBtns.forEach((btn) => btn.addEventListener('click', () => openModal(btn.getAttribute('data-event'))));
  closeEls.forEach((el) => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const required = form.querySelectorAll('[required]');
      let valid = true;
      required.forEach((el) => {
        if (!el.value) { el.classList.add('invalid'); valid = false; } else { el.classList.remove('invalid'); }
      });
      if (!valid) return;
      form.reset();
      if (regSuccess) { regSuccess.hidden = false; setTimeout(() => { regSuccess.hidden = true; closeModal(); }, 2200); }
    });
  }

  // Map pins tooltip interaction
  const tooltip = document.getElementById('map-tooltip');
  document.querySelectorAll('.map .pin').forEach((pin) => {
    pin.addEventListener('mouseenter', () => {
      if (!tooltip) return;
      tooltip.textContent = pin.getAttribute('data-label') || '';
      tooltip.hidden = false;
      const rect = pin.getBoundingClientRect();
      // Position tooltip by calculating relative to map container
      const mapRect = pin.closest('.map').getBoundingClientRect();
      const left = rect.left - mapRect.left + rect.width / 2;
      const top = rect.top - mapRect.top;
      tooltip.style.left = left + 'px';
      tooltip.style.top = top + 'px';
    });
    pin.addEventListener('mouseleave', () => { if (tooltip) tooltip.hidden = true; });
    pin.addEventListener('click', () => {
      if (!tooltip) return;
      tooltip.textContent = pin.getAttribute('data-label') || '';
      tooltip.hidden = false;
      setTimeout(() => (tooltip.hidden = true), 1800);
    });
  });
});
