window.JN = window.JN || {};
// Fil d'or en haut de page : progression du défilement.
(function () {
  function initProgress() {
    const bar = document.querySelector('.progress');
    if (!bar) return;
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--progress', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
      ticking = false;
    };
    const request = () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  window.JN.initProgress = initProgress;
})();
