/* ==========================================================================
   PREMIER FITNESS & PERFORMANCE — HOMEPAGE INTERACTIONS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------------------------------
     2. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const setMenuOpen = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080 && mobileDrawer.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Smooth Anchor Scrolling (for #programs & in-page links)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ------------------------------------------------------------------------
     4. Real People, Real Results — Google Reviews Slider
     ------------------------------------------------------------------------ */
  const viewport = document.getElementById('reviews-viewport');
  const track = document.getElementById('reviews-track');
  const prevBtn = document.getElementById('reviews-prev');
  const nextBtn = document.getElementById('reviews-next');
  const dotsWrap = document.getElementById('reviews-dots');

  if (viewport && track && prevBtn && nextBtn && dotsWrap) {
    const cards = Array.from(track.querySelectorAll('.review-card'));
    let currentIndex = 0;
    let visibleCount = 3;
    let maxIndex = 0;

    const getVisibleCount = () => {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1080) return 2;
      return 3;
    };

    const getGapPx = () => {
      const style = window.getComputedStyle(track);
      return parseFloat(style.columnGap || style.gap) || 24;
    };

    const renderDots = () => {
      dotsWrap.innerHTML = '';
      for (let i = 0; i <= maxIndex; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slider-dot' + (i === currentIndex ? ' is-active' : '');
        dot.setAttribute('aria-label', `Go to review slide ${i + 1} of ${maxIndex + 1}`);
        dot.setAttribute('aria-current', i === currentIndex ? 'true' : 'false');
        dot.addEventListener('click', () => {
          currentIndex = i;
          updateSlider();
        });
        dotsWrap.appendChild(dot);
      }
    };

    const updateSlider = () => {
      if (!cards.length) return;
      const gap = getGapPx();
      const cardWidth = cards[0].getBoundingClientRect().width;
      const offset = currentIndex * (cardWidth + gap);
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;

      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex >= maxIndex;

      dotsWrap.querySelectorAll('.slider-dot').forEach((dot, i) => {
        const active = i === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', String(active));
      });
    };

    const recalc = () => {
      visibleCount = getVisibleCount();
      maxIndex = Math.max(0, cards.length - visibleCount);
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      renderDots();
      updateSlider();
    };

    prevBtn.addEventListener('click', () => {
      if (currentIndex > 0) {
        currentIndex -= 1;
        updateSlider();
      }
    });

    nextBtn.addEventListener('click', () => {
      if (currentIndex < maxIndex) {
        currentIndex += 1;
        updateSlider();
      }
    });

    // Touch / swipe support
    let startX = 0;
    let deltaX = 0;
    let isPointerDown = false;

    viewport.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      deltaX = 0;
      isPointerDown = true;
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (!isPointerDown) return;
      deltaX = e.touches[0].clientX - startX;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (deltaX < -50 && currentIndex < maxIndex) {
        currentIndex += 1;
        updateSlider();
      } else if (deltaX > 50 && currentIndex > 0) {
        currentIndex -= 1;
        updateSlider();
      }
    });

    // Read more toggle for longer genuine reviews
    cards.forEach((card) => {
      const quote = card.querySelector('.review-quote');
      const btn = card.querySelector('.review-read-more');
      if (!quote || !btn) return;
      if (quote.textContent.trim().length > 260) {
        quote.classList.add('is-clamped');
        btn.hidden = false;
        btn.addEventListener('click', () => {
          const clamped = quote.classList.toggle('is-clamped');
          btn.textContent = clamped ? 'Read full review' : 'Show less';
        });
      } else {
        btn.hidden = true;
      }
    });

    // Initialize & resize listener
    recalc();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(recalc, 120);
    });
  }
});
