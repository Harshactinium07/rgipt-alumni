// Intersection Observer to trigger fade-in-left/right for Alumni Contributions
(function(){
  const section = document.querySelector('.alumni-contribution');
  if (!section) return;
  const left = section.querySelector('.fade-left');
  const right = section.querySelector('.fade-right');

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (left) left.classList.add('visible');
        if (right) right.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  io.observe(section);
})();
