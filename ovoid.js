(() => {
  const page = document.querySelector('.home-redesign');
  if (!page) return;
  const header = page.querySelector('.site-header');
  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  updateHeader();
  addEventListener('scroll', updateHeader, {passive:true});

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }), {threshold:.08, rootMargin:'0px 0px 30px 0px'});
  page.querySelectorAll('.statement,.section-heading,.theme-card,.publication,.project,.contact').forEach(el => {
    el.classList.add('reveal-ready');
    observer.observe(el);
  });
})();
