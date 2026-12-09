/**
 * Hotel LN Courtyard — Vanilla JavaScript UI & Animation Controller
 * Zero frameworks, zero external runtime dependencies.
 */

(function () {
  'use strict';

  const booking = window.LNBooking;
  const motion = window.LNMotion;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. Adaptive Four-Corner Frame Contrast, Scroll Progress & Parallax
     ------------------------------------------------------------------------ */
  function initFrameAndParallax() {
    const frame = document.querySelector('.site-frame');
    const bands = Array.from(document.querySelectorAll('[data-band-tone]'));
    const heroImg = document.querySelector('[data-hero-parallax]');
    const photoFrames = Array.from(document.querySelectorAll('.photo-frame[data-tilt]'));

    // Inject top editorial scroll progress hairline
    const progressWrap = document.createElement('div');
    progressWrap.className = 'scroll-progress';
    progressWrap.setAttribute('aria-hidden', 'true');
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress__bar';
    progressWrap.appendChild(progressBar);
    document.body.prepend(progressWrap);

    let ticking = false;

    function getToneAtY(viewportY) {
      for (let i = 0; i < bands.length; i++) {
        const rect = bands[i].getBoundingClientRect();
        if (rect.top <= viewportY && rect.bottom >= viewportY) {
          return bands[i].getAttribute('data-band-tone') || 'dark';
        }
      }
      return 'dark';
    }

    function onScrollFrame() {
      ticking = false;

      if (frame && bands.length > 0) {
        const topTone = getToneAtY(36);
        const bottomTone = getToneAtY(window.innerHeight - 36);
        frame.setAttribute('data-top-tone', topTone);
        frame.setAttribute('data-bottom-tone', bottomTone);
      }

      if (motion) {
        const ratio = motion.computeScrollProgress(
          window.scrollY,
          document.documentElement.scrollHeight,
          window.innerHeight
        );
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (prefersReducedMotion) return;

      const scrollY = window.scrollY;
      if (heroImg) {
        const clamped = Math.min(scrollY, window.innerHeight);
        const progress = clamped / Math.max(window.innerHeight, 1);
        const scale = 1.06 + progress * 0.08;
        const shiftY = progress * 28;
        heroImg.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }

      const vh = window.innerHeight;
      for (let i = 0; i < photoFrames.length; i++) {
        const el = photoFrames[i];
        if (el.dataset.isHovered === '1') continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const baseTilt = parseFloat(el.getAttribute('data-tilt') || '0');
        const speed = parseFloat(el.getAttribute('data-parallax-speed') || '18');
        const centerProgress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const deltaRotate = centerProgress * (baseTilt >= 0 ? 2.8 : -2.8);
        const deltaY = centerProgress * speed;
        el.dataset.scrollY = deltaY.toFixed(1);
        el.dataset.scrollRot = (baseTilt + deltaRotate).toFixed(2);
        el.style.transform = `translate3d(0, ${deltaY.toFixed(1)}px, 0) rotate(${(baseTilt + deltaRotate).toFixed(2)}deg)`;
      }
    }

    function requestTick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    }

    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick, { passive: true });
    onScrollFrame();
  }

  /* ------------------------------------------------------------------------
     2. Scroll Reveal (IntersectionObserver for fade, curtain & staggered rows)
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const els = Array.from(document.querySelectorAll('.reveal, .reveal-curtain, .attraction-row'));
    if (els.length === 0) return;

    // Assign clean incremental stagger to attraction rows
    const attractionRows = Array.from(document.querySelectorAll('.attraction-row'));
    attractionRows.forEach((row, idx) => {
      row.style.transitionDelay = `${idx * 75}ms`;
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Interactive 3D Perspective Tilt & Magnetic CTA Micro-Interactions
     ------------------------------------------------------------------------ */
  function initPointerMotion() {
    if (prefersReducedMotion || !hasFinePointer || !motion) return;

    // 3D tilt on Polaroid photo frames & oversized editorial CTA blocks
    const tiltTargets = Array.from(document.querySelectorAll('.photo-frame, .editorial-cta-block'));
    tiltTargets.forEach((el) => {
      const isPhoto = el.classList.contains('photo-frame');
      el.addEventListener('pointerenter', () => {
        el.dataset.isHovered = '1';
      });
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const angles = motion.computeTiltAngles(e.clientX, e.clientY, rect, isPhoto ? 5.5 : 3.2);
        const baseY = parseFloat(el.dataset.scrollY || '0');
        const baseRot = isPhoto ? parseFloat(el.dataset.scrollRot || el.getAttribute('data-tilt') || '0') * 0.35 : 0;
        el.style.transform = `perspective(900px) translate3d(0, ${(baseY - 4).toFixed(1)}px, 0) rotate(${baseRot.toFixed(2)}deg) rotateX(${angles.rotateX}deg) rotateY(${angles.rotateY}deg)`;
      });
      el.addEventListener('pointerleave', () => {
        el.dataset.isHovered = '0';
        if (isPhoto) {
          const baseY = parseFloat(el.dataset.scrollY || '0');
          const baseRot = parseFloat(el.dataset.scrollRot || el.getAttribute('data-tilt') || '0');
          el.style.transform = `translate3d(0, ${baseY.toFixed(1)}px, 0) rotate(${baseRot.toFixed(2)}deg)`;
        } else {
          el.style.transform = '';
        }
      });
    });

    // Gentle magnetic pull on primary buttons & floating WhatsApp concierge
    const magneticTargets = Array.from(document.querySelectorAll('.btn--primary, .floating-whatsapp'));
    magneticTargets.forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const offset = motion.computeMagneticOffset(e.clientX, e.clientY, rect, 5.5);
        btn.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Subtle editorial cursor follower (runs rAF only while settling, zero idle CPU)
    const cursor = document.createElement('div');
    cursor.className = 'editorial-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);

    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = null;

    function animateCursor() {
      curX = motion.lerp(curX, targetX, 0.22);
      curY = motion.lerp(curY, targetY, 0.22);
      cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

      if (Math.abs(curX - targetX) > 0.35 || Math.abs(curY - targetY) > 0.35) {
        rafId = window.requestAnimationFrame(animateCursor);
      } else {
        rafId = null;
      }
    }

    document.addEventListener(
      'pointermove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!cursor.classList.contains('is-visible')) {
          curX = targetX;
          curY = targetY;
          cursor.classList.add('is-visible');
        }
        if (!rafId) rafId = window.requestAnimationFrame(animateCursor);
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      cursor.classList.remove('is-visible');
    });

    const interactiveSelector = 'a, button, .gallery-item, .editorial-slide, input, select';
    document.addEventListener('pointerover', (e) => {
      if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
        cursor.classList.add('is-hovering');
      }
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target && e.target.closest && e.target.closest(interactiveSelector)) {
        cursor.classList.remove('is-hovering');
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Full-Screen Editorial Menu Drawer
     ------------------------------------------------------------------------ */
  function initMenuDrawer() {
    const drawer = document.getElementById('menu-drawer');
    if (!drawer) return;

    const openers = Array.from(document.querySelectorAll('[data-open-menu]'));
    const closers = Array.from(drawer.querySelectorAll('[data-close-menu], a'));
    let lastTrigger = null;

    function openDrawer(trigger) {
      lastTrigger = trigger || null;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      openers.forEach((btn) => btn.setAttribute('aria-expanded', 'true'));
      const closeBtn = drawer.querySelector('[data-close-menu]');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      openers.forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
      if (lastTrigger) lastTrigger.focus();
    }

    openers.forEach((btn) => {
      btn.addEventListener('click', () => openDrawer(btn));
    });

    closers.forEach((el) => {
      el.addEventListener('click', () => closeDrawer());
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  /* ------------------------------------------------------------------------
     5. Accessible Tab Switcher (with smooth panel entrance)
     ------------------------------------------------------------------------ */
  function initTabs() {
    const tabGroups = Array.from(document.querySelectorAll('[data-tab-group]'));
    tabGroups.forEach((group) => {
      const buttons = Array.from(group.querySelectorAll('[role="tab"]'));
      const panels = Array.from(group.querySelectorAll('[role="tabpanel"]'));

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('aria-controls');
          buttons.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-selected', active ? 'true' : 'false');
            b.classList.toggle('is-active', active);
          });
          panels.forEach((panel) => {
            const match = panel.id === targetId;
            panel.hidden = !match;
            if (match) {
              panel.classList.remove('panel-animate-in');
              void panel.offsetWidth;
              panel.classList.add('panel-animate-in');
            }
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Filterable Photo Gallery & Lightbox
     ------------------------------------------------------------------------ */
  function initGalleryAndLightbox() {
    const filterButtons = Array.from(document.querySelectorAll('[data-gallery-filter]'));
    const galleryItems = Array.from(document.querySelectorAll('[data-gallery-category]'));
    const lightbox = document.getElementById('gallery-lightbox');

    if (filterButtons.length > 0 && galleryItems.length > 0) {
      filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const category = btn.getAttribute('data-gallery-filter');
          filterButtons.forEach((b) => {
            const active = b === btn;
            b.setAttribute('aria-selected', active ? 'true' : 'false');
            b.classList.toggle('is-active', active);
          });

          galleryItems.forEach((item) => {
            const itemCat = item.getAttribute('data-gallery-category');
            const show = category === 'all' || itemCat === category;
            item.hidden = !show;
            if (show) {
              item.classList.add('is-visible');
              item.classList.remove('panel-animate-in');
              void item.offsetWidth;
              item.classList.add('panel-animate-in');
            }
          });
        });
      });
    }

    if (!lightbox || galleryItems.length === 0) return;

    const lbImg = lightbox.querySelector('[data-lightbox-img]');
    const lbTitle = lightbox.querySelector('[data-lightbox-title]');
    const lbCategory = lightbox.querySelector('[data-lightbox-category]');
    const lbClose = lightbox.querySelector('[data-lightbox-close]');
    const lbPrev = lightbox.querySelector('[data-lightbox-prev]');
    const lbNext = lightbox.querySelector('[data-lightbox-next]');

    let currentIdx = 0;

    function getVisibleItems() {
      return galleryItems.filter((item) => !item.hidden);
    }

    function renderLightbox(index) {
      const visible = getVisibleItems();
      if (visible.length === 0) return;
      currentIdx = (index + visible.length) % visible.length;
      const target = visible[currentIdx];
      const img = target.querySelector('img');
      if (lbImg && img) {
        lbImg.src = img.getAttribute('src') || '';
        lbImg.alt = img.getAttribute('alt') || '';
      }
      if (lbTitle) lbTitle.textContent = target.getAttribute('data-caption') || '';
      if (lbCategory) lbCategory.textContent = target.getAttribute('data-category-label') || '';
    }

    function openLightbox(item) {
      const visible = getVisibleItems();
      const idx = visible.indexOf(item);
      renderLightbox(idx >= 0 ? idx : 0);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      if (!lightbox.classList.contains('is-open')) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    }

    galleryItems.forEach((item) => {
      item.addEventListener('click', () => openLightbox(item));
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(currentIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => renderLightbox(currentIdx + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(currentIdx - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIdx + 1);
    });
  }

  /* ------------------------------------------------------------------------
     7. Horizontal Editorial Carousels (Buttons + Pointer Drag-to-Scroll)
     ------------------------------------------------------------------------ */
  function initCarousels() {
    const carousels = Array.from(document.querySelectorAll('[data-carousel]'));
    carousels.forEach((wrapper) => {
      const track = wrapper.querySelector('[data-carousel-track]');
      const prevBtn = wrapper.querySelector('[data-carousel-prev]');
      const nextBtn = wrapper.querySelector('[data-carousel-next]');
      if (!track) return;

      function getStep() {
        const firstSlide = track.querySelector('.editorial-slide');
        return firstSlide ? firstSlide.getBoundingClientRect().width + 32 : 420;
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          track.scrollBy({ left: -getStep(), behavior: 'smooth' });
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          track.scrollBy({ left: getStep(), behavior: 'smooth' });
        });
      }

      // Smooth pointer drag-to-scroll on desktop
      let isDown = false;
      let startX = 0;
      let scrollStart = 0;

      track.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.closest('a, button')) return;
        isDown = true;
        startX = e.clientX;
        scrollStart = track.scrollLeft;
        track.classList.add('is-dragging');
      });

      window.addEventListener('pointermove', (e) => {
        if (!isDown) return;
        const dx = e.clientX - startX;
        track.scrollLeft = scrollStart - dx * 1.2;
      });

      window.addEventListener('pointerup', () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove('is-dragging');
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Check Availability Modal & Live Booking Forms
     ------------------------------------------------------------------------ */
  function wireStayForm(form) {
    if (!form || !booking) return;

    const checkInInput = form.querySelector('input[name="checkIn"]');
    const checkOutInput = form.querySelector('input[name="checkOut"]');
    const roomSelect = form.querySelector('select[name="roomId"]');
    const guestsInput = form.querySelector('select[name="guests"], input[name="guests"]');
    const roomsInput = form.querySelector('select[name="rooms"], input[name="rooms"]');
    const estimateLabel = form.querySelector('[data-estimate-label]');
    const estimateTotal = form.querySelector('[data-estimate-total]');
    const feedbackBox = form.querySelector('[data-form-feedback]');

    const defaults = booking.getDefaultStayDates();
    if (checkInInput && !checkInInput.value) checkInInput.value = defaults.checkIn;
    if (checkOutInput && !checkOutInput.value) checkOutInput.value = defaults.checkOut;

    function updateEstimate() {
      if (!estimateLabel || !estimateTotal) return;
      const result = booking.calculateStayEstimate({
        roomId: roomSelect ? roomSelect.value : 'deluxe',
        checkIn: checkInInput ? checkInInput.value : '',
        checkOut: checkOutInput ? checkOutInput.value : '',
        guests: guestsInput ? Number(guestsInput.value) : 2,
        rooms: roomsInput ? Number(roomsInput.value) : 1,
      });

      if (!result.valid) {
        estimateLabel.textContent = 'Select valid check-in & check-out dates';
        estimateTotal.textContent = '—';
        return;
      }

      const nightWord = result.nights === 1 ? 'night' : 'nights';
      estimateLabel.textContent = `${result.room.name} · ${result.nights} ${nightWord} (incl. ${result.gstPercent}% GST & breakfast)`;
      estimateTotal.textContent = booking.formatINR(result.total);
    }

    [checkInInput, checkOutInput, roomSelect, guestsInput, roomsInput].forEach((el) => {
      if (el) el.addEventListener('change', updateEstimate);
    });
    updateEstimate();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!feedbackBox) return;

      const formData = new FormData(form);
      const inquiryType = form.getAttribute('data-inquiry-type') || 'stay';
      const payload = {
        inquiryType,
        name: String(formData.get('name') || ''),
        phone: String(formData.get('phone') || ''),
        checkIn: String(formData.get('checkIn') || ''),
        checkOut: String(formData.get('checkOut') || ''),
        roomId: String(formData.get('roomId') || 'deluxe'),
        guests: Number(formData.get('guests') || 2),
        rooms: Number(formData.get('rooms') || 1),
        date: String(formData.get('date') || ''),
        time: String(formData.get('time') || ''),
        notes: String(formData.get('notes') || ''),
      };

      const validation = booking.validateBookingInput(payload);
      if (!validation.valid) {
        feedbackBox.hidden = false;
        feedbackBox.className = 'form-feedback form-feedback--error panel-animate-in';
        feedbackBox.innerHTML = '<strong>Please fix the following:</strong> ' + validation.errors.join(' ');
        return;
      }

      let waDetails = {
        inquiryType,
        name: payload.name,
        phone: payload.phone,
        guests: payload.guests,
        notes: payload.notes,
      };
      let summaryText = '';

      if (inquiryType === 'stay') {
        const est = booking.calculateStayEstimate(payload);
        waDetails.roomName = est.room.name;
        waDetails.checkIn = payload.checkIn;
        waDetails.checkOut = payload.checkOut;
        waDetails.nights = est.nights;
        waDetails.estimateTotal = est.total;
        summaryText = `Availability request ready for ${est.room.name} (${payload.checkIn} to ${payload.checkOut}, ${est.nights} ${est.nights === 1 ? 'night' : 'nights'}, Est. ${booking.formatINR(est.total)}).`;
      } else if (inquiryType === 'dining') {
        waDetails.date = payload.date;
        waDetails.time = payload.time;
        summaryText = `Rooftop table reservation request prepared for ${payload.guests} guests on ${payload.date || 'your chosen evening'} at ${payload.time || 'dinner'}.`;
      } else {
        const pkgId = String(formData.get('packageId') || 'rooftop_dinner');
        const evEst = booking.calculateEventEstimate({ packageId: pkgId, guestCount: payload.guests });
        waDetails.packageName = evEst.package.name;
        waDetails.date = payload.date;
        waDetails.estimateTotal = evEst.total;
        summaryText = `Event inquiry prepared for ${evEst.package.name} (${evEst.guestCount} guests, Est. ${booking.formatINR(evEst.total)} incl. GST).`;
      }

      const waUrl = booking.buildWhatsAppUrl(waDetails);
      feedbackBox.hidden = false;
      feedbackBox.className = 'form-feedback form-feedback--success panel-animate-in';
      feedbackBox.innerHTML = `
        <strong>Request Confirmed — Direct Reception Handoff Ready</strong>
        <p style="margin-top: 0.35rem;">${summaryText} Send directly on WhatsApp or call our 24/7 desk at ${booking.HOTEL_PHONE_DISPLAY} for instant confirmation.</p>
        <div class="form-feedback__actions">
          <a class="btn btn--whatsapp" href="${waUrl}" target="_blank" rel="noopener noreferrer">Confirm on WhatsApp</a>
          <a class="btn btn--outline-dark" href="tel:+${booking.HOTEL_PHONE_E164}">Call ${booking.HOTEL_PHONE_DISPLAY}</a>
        </div>
      `;
    });
  }

  function initBookingModalAndForms() {
    const modal = document.getElementById('availability-modal');
    const modalForm = modal ? modal.querySelector('form') : null;
    const inlineForms = Array.from(document.querySelectorAll('[data-booking-form]'));

    inlineForms.forEach(wireStayForm);

    if (modal) {
      const openers = Array.from(document.querySelectorAll('[data-open-booking]'));
      const closers = Array.from(modal.querySelectorAll('[data-close-booking]'));
      let lastTrigger = null;

      function openModal(trigger) {
        lastTrigger = trigger || null;
        const preselectedRoom = trigger ? trigger.getAttribute('data-room-id') : null;
        if (preselectedRoom && modalForm) {
          const select = modalForm.querySelector('select[name="roomId"]');
          if (select) {
            select.value = preselectedRoom;
            select.dispatchEvent(new Event('change'));
          }
        }
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('no-scroll');
        const firstInput = modal.querySelector('input, select, button');
        if (firstInput) firstInput.focus();
      }

      function closeModal() {
        if (!modal.classList.contains('is-open')) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('no-scroll');
        if (lastTrigger) lastTrigger.focus();
      }

      openers.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openModal(btn);
        });
      });

      closers.forEach((btn) => btn.addEventListener('click', closeModal));

      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
      });
    }

    const eventForm = document.querySelector('[data-event-estimator]');
    if (eventForm && booking) {
      const pkgSelect = eventForm.querySelector('select[name="packageId"]');
      const guestsInput = eventForm.querySelector('input[name="guests"]');
      const outLabel = eventForm.querySelector('[data-event-label]');
      const outTotal = eventForm.querySelector('[data-event-total]');

      function updateEventQuote() {
        if (!pkgSelect || !guestsInput || !outLabel || !outTotal) return;
        const est = booking.calculateEventEstimate({
          packageId: pkgSelect.value,
          guestCount: Number(guestsInput.value || 25),
        });
        outLabel.textContent = `${est.package.name} · ${est.guestCount} guests (incl. 18% GST)`;
        outTotal.textContent = booking.formatINR(est.total);
      }

      if (pkgSelect) pkgSelect.addEventListener('change', updateEventQuote);
      if (guestsInput) guestsInput.addEventListener('input', updateEventQuote);
      updateEventQuote();
    }
  }

  /* ------------------------------------------------------------------------
     9. FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    const triggers = Array.from(document.querySelectorAll('[data-faq-trigger]'));
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        const symbol = btn.querySelector('[data-faq-icon]');
        if (symbol) symbol.textContent = expanded ? '+' : '−';
        if (panel) {
          panel.hidden = expanded;
          if (!expanded) {
            panel.classList.remove('panel-animate-in');
            void panel.offsetWidth;
            panel.classList.add('panel-animate-in');
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Controllers on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initFrameAndParallax();
    initScrollReveals();
    initPointerMotion();
    initMenuDrawer();
    initTabs();
    initGalleryAndLightbox();
    initCarousels();
    initBookingModalAndForms();
    initFaqAccordion();
  });
})();
