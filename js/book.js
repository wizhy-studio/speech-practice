/* =====================================================================
   Hindi Speech & Language Picture Workbook — Interactive Reader JS
   Supports Scroll-All view, Single-Page flip mode, Jump-to-page, Print
   ===================================================================== */

(function () {
  const pages = Array.from(document.querySelectorAll('.book-page'));
  const totalPages = pages.length;
  if (!totalPages) return;

  const btnMode = document.getElementById('btnToggleMode');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnPrint = document.getElementById('btnPrint');
  const jumpSel = document.getElementById('pageJump');
  const progressFill = document.getElementById('progressFill');
  const bnPrev = document.getElementById('bnPrev');
  const bnNext = document.getElementById('bnNext');
  const bnStatus = document.getElementById('bnStatus');

  let currentIndex = 0;
  let singleMode = false;

  // Populate page jump dropdown
  if (jumpSel) {
    jumpSel.innerHTML = '';
    pages.forEach((pg, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      const title = pg.getAttribute('data-title') || `Page ${idx + 1}`;
      opt.textContent = `${idx + 1}. ${title}`;
      jumpSel.appendChild(opt);
    });
  }

  function updateUI(scrollIntoView = false) {
    pages.forEach((pg, idx) => {
      pg.classList.toggle('is-current', idx === currentIndex);
    });

    if (jumpSel) jumpSel.value = String(currentIndex);
    if (bnStatus) bnStatus.textContent = `${currentIndex + 1} / ${totalPages}`;
    if (progressFill) {
      progressFill.style.width = `${((currentIndex + 1) / totalPages) * 100}%`;
    }

    if (btnPrev) btnPrev.disabled = currentIndex === 0;
    if (bnPrev) bnPrev.disabled = currentIndex === 0;
    if (btnNext) btnNext.disabled = currentIndex === totalPages - 1;
    if (bnNext) bnNext.disabled = currentIndex === totalPages - 1;

    if (scrollIntoView) {
      if (singleMode) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        pages[currentIndex].scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  function goToPage(index) {
    const clamped = Math.max(0, Math.min(totalPages - 1, index));
    currentIndex = clamped;
    updateUI(true);
  }

  function toggleMode() {
    singleMode = !singleMode;
    document.body.classList.toggle('single-mode', singleMode);
    if (btnMode) {
      btnMode.classList.toggle('active', singleMode);
      btnMode.textContent = singleMode ? 'Scroll View' : 'Page View';
    }
    updateUI(true);
  }

  if (btnMode) btnMode.addEventListener('click', toggleMode);
  if (btnPrev) btnPrev.addEventListener('click', () => goToPage(currentIndex - 1));
  if (btnNext) btnNext.addEventListener('click', () => goToPage(currentIndex + 1));
  if (bnPrev) bnPrev.addEventListener('click', () => goToPage(currentIndex - 1));
  if (bnNext) bnNext.addEventListener('click', () => goToPage(currentIndex + 1));
  if (jumpSel) jumpSel.addEventListener('change', (e) => goToPage(Number(e.target.value)));
  if (btnPrint) btnPrint.addEventListener('click', () => window.print());

  // Smooth jump for Table of Contents links
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-jump-page]');
    if (!link) return;
    e.preventDefault();
    const pgNum = Number(link.getAttribute('data-jump-page'));
    if (!Number.isNaN(pgNum)) goToPage(pgNum - 1);
  });

  // Keyboard navigation in single-page mode
  document.addEventListener('keydown', (e) => {
    if (!singleMode) return;
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      goToPage(currentIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goToPage(currentIndex - 1);
    }
  });

  // Mobile/Tablet Touch Swipe Left/Right in single-page mode
  let touchStartX = 0;
  let touchStartY = 0;
  const bookWrap = document.querySelector('.book-wrap');
  if (bookWrap) {
    bookWrap.addEventListener('touchstart', (e) => {
      if (!singleMode || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    bookWrap.addEventListener('touchend', (e) => {
      if (!singleMode || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToPage(currentIndex + 1);
        else goToPage(currentIndex - 1);
      }
    }, { passive: true });
  }

  // Track visible page on scroll in continuous mode
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        if (singleMode) return;
        let best = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!best || entry.intersectionRatio > best.intersectionRatio) best = entry;
          }
        }
        if (best) {
          const idx = pages.indexOf(best.target);
          if (idx !== -1 && idx !== currentIndex) {
            currentIndex = idx;
            updateUI(false);
          }
        }
      },
      { threshold: [0.35, 0.6] }
    );
    pages.forEach((pg) => obs.observe(pg));
  }

  updateUI(false);
})();
