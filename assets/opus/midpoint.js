(() => {
  const diagram = document.querySelector('.midpoint');
  if (!diagram || !window.IntersectionObserver || !Element.prototype.animate) return;
  const replay = diagram.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function play() {
    diagram.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    if (reduced.matches) return;
    diagram.querySelectorAll('.span, .arcs path').forEach((path, index) => {
      path.animate([
        { strokeDasharray: '1', strokeDashoffset: 1 },
        { strokeDasharray: '1', strokeDashoffset: 0 },
      ], { delay: index ? 850 : 0, duration: index ? 1400 : 800, fill: 'backwards', easing: 'ease-in-out' });
    });
    diagram.querySelector('.answer').animate({ opacity: [0, 1] },
      { delay: 2250, duration: 700, fill: 'backwards' });
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    play();
  }, { threshold: 0.5 });
  observer.observe(diagram);
  replay.hidden = false;
  replay.addEventListener('click', play);
})();
