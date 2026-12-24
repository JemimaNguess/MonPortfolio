window.JN = window.JN || {};
// Curseur doré + boutons magnétiques. Souris uniquement (jamais au tactile).
(function () {
  function initCursor({ reduceMotion }) {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine || reduceMotion) return;

    const cursor = document.querySelector('.cursor');
    const ring = cursor?.querySelector('.cursor__ring');
    const dot = cursor?.querySelector('.cursor__dot');
    if (!cursor) return;
    document.documentElement.classList.add('has-cursor');

    let mx = -100, my = -100, rx = mx, ry = my;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();

    const interactive = 'a, button, [data-cursor]';
    document.addEventListener('pointerover', (e) => {
      if (e.target.closest(interactive)) cursor.classList.add('is-hover');
    });
    document.addEventListener('pointerout', (e) => {
      if (e.target.closest(interactive)) cursor.classList.remove('is-hover');
    });
    document.addEventListener('mouseleave', () => { mx = my = -100; });

    // Boutons magnétiques : ils suivent légèrement le pointeur.
    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  window.JN.initCursor = initCursor;
})();
