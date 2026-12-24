window.JN = window.JN || {};
// Animation d'entrée du texte de l'accueil.
(function () {

  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words
      .map((w) => `<span class="w" aria-hidden="true">${w}</span>`)
      .join(' ');
    return el.querySelectorAll('.w');
  }

  let els = null;

  function prepareHero({ gsap, reduceMotion }) {
    const hero = document.querySelector('.hero');
    if (!hero || !gsap || reduceMotion) return;

    els = {
      lines: hero.querySelectorAll('[data-hero-line]'),
      fades: hero.querySelectorAll('[data-hero]'),
      words: splitWords(hero.querySelector('[data-slogan]')),
      visual: hero.querySelector('[data-hero-visual]'),
      foot: hero.querySelector('.hero__foot'),
    };

    // État initial caché (seulement si l'animation va bien se jouer).
    gsap.set(els.lines, { yPercent: 110 });
    gsap.set(els.fades, { opacity: 0, y: 24 });
    gsap.set(els.words, { opacity: 0, y: '0.4em', filter: 'blur(6px)' });
    gsap.set(els.visual, { opacity: 0, scale: 0.9 });
    gsap.set(els.foot, { opacity: 0 });
  }

  function revealHero({ gsap, reduceMotion }) {
    if (!gsap || reduceMotion || !els) return;
    const [eyebrow, role, lead, actions] = els.fades;

    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to(els.visual, { opacity: 1, scale: 1, duration: 1.8 }, 0)
      .to(eyebrow, { opacity: 1, y: 0, duration: 1 }, 0.05)
      .to(els.lines, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.1)
      .to(role, { opacity: 1, y: 0, duration: 1 }, 0.45)
      .to(els.words, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.09 }, 0.6)
      .to([lead, actions], { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.85)
      .to(els.foot, { opacity: 1, duration: 1 }, 1.2);

    // Légère sortie en profondeur quand on quitte l'accueil.
    if (window.ScrollTrigger) {
      gsap.to('.hero__grid', {
        yPercent: -8,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }
  }

  window.JN.prepareHero = prepareHero;
  window.JN.revealHero = revealHero;
})();
