const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold: 0.15 });

document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));

function animateCounter(el, target, duration = 1500) {
  let start = 0;
  const step = (timestamp) => {
    if (!el.startTime) el.startTime = timestamp;
    const progress = Math.min((timestamp - el.startTime) / duration, 1);
    el.textContent = Math.floor(progress * (target - start) + start);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

document.querySelectorAll('.stat').forEach(stat => {
  const target = parseInt(stat.dataset.target, 10);
  const counterObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(stat, target);
        obs.unobserve(stat);
      }
    });
  }, { threshold: 0.4 });
  counterObs.observe(stat);
});

// News carousel: infinite auto-scroll with hover pause and drag/wheel/touch controls
function initNewsCarousel() {
  const wrap = document.getElementById('newsWrap');
  const track = document.getElementById('newsTrack');
  if (!wrap || !track) return;

  // Duplicate items once to enable seamless looping
  const originals = Array.from(track.children);
  originals.forEach((node) => {
    const clone = node.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.dataset.clone = 'true';
    track.appendChild(clone);
  });

  let offsetX = 0;
  let baseSpeed = 0.6; // px per frame
  let isHovering = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartOffset = 0;
  let originalWidth = 0;

  function measure() {
    // After duplication, original width equals half of total scrollWidth
    originalWidth = track.scrollWidth / 2;
  }

  function wrapOffset() {
    if (originalWidth <= 0) return;
    // Keep offset in [0, originalWidth)
    if (offsetX >= originalWidth) offsetX -= originalWidth;
    if (offsetX < 0) offsetX += originalWidth;
  }

  function render() {
    track.style.transform = `translateX(${-offsetX}px)`;
  }

  function tick() {
    if (!isHovering && !isDragging) {
      offsetX += baseSpeed;
      wrapOffset();
      render();
    }
    requestAnimationFrame(tick);
  }

  // Hover pause
  wrap.addEventListener('mouseenter', () => { isHovering = true; });
  wrap.addEventListener('mouseleave', () => { isHovering = false; });

  // Wheel to scroll horizontally
  wrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    offsetX += delta;
    wrapOffset();
    render();
  }, { passive: false });

  // Drag / touch via pointer events
  wrap.addEventListener('pointerdown', (e) => {
    isDragging = true;
    wrap.classList.add('dragging');
    dragStartX = e.clientX;
    dragStartOffset = offsetX;
    wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    offsetX = dragStartOffset - dx;
    wrapOffset();
    render();
  });
  wrap.addEventListener('pointerup', (e) => {
    isDragging = false;
    wrap.classList.remove('dragging');
    wrap.releasePointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointercancel', () => {
    isDragging = false;
    wrap.classList.remove('dragging');
  });

  // Recalculate on resize
  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      const progress = originalWidth ? (offsetX / originalWidth) : 0;
      measure();
      offsetX = originalWidth * progress;
      wrapOffset();
      render();
    }, 100);
  });

  measure();
  render();
  tick();
}

window.addEventListener('load', initNewsCarousel);
