window.JN = window.JN || {};
// Apparitions au défilement + fil d'or qui se dessine + orbite du portrait.
(function () {
  function initReveal({ gsap, reduceMotion }) {
    const ST = window.ScrollTrigger;
    if (!gsap || !ST || reduceMotion) return;

    const items = gsap.utils.toArray('[data-reveal]');
    gsap.set(items, { opacity: 0, y: 40 });
    ST.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.09,
          overwrite: true,
          clearProps: 'transform', // rend la main aux effets de survol CSS
        }),
    });

    // Fil d'or des chronologies : se dessine au rythme du défilement.
    gsap.utils.toArray('[data-thread]').forEach((thread) => {
      gsap.fromTo(thread, { '--draw': 0 }, {
        '--draw': 1,
        ease: 'none',
        scrollTrigger: { trigger: thread, start: 'top 75%', end: 'bottom 55%', scrub: true },
      });
    });

    // Anneau doré autour du portrait.
    const orbit = document.querySelector('.portrait__orbit ellipse');
    if (orbit) {
      gsap.fromTo(orbit, { '--orbit': 1400 }, {
        '--orbit': 0,
        duration: 2.4,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: '.portrait', start: 'top 75%' },
      });
    }

    // Portrait : légère profondeur au défilement.
    const arch = document.querySelector('.portrait__arch img');
    if (arch) {
      gsap.fromTo(arch, { scale: 1.12 }, {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.portrait', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  }

  window.JN.initReveal = initReveal;
})();
