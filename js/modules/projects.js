window.JN = window.JN || {};
// Projets : défilement horizontal épinglé (grand écran) + inclinaison 3D au survol.
(function () {
  function initProjects({ gsap, reduceMotion }) {
    const section = document.querySelector('.projects');
    if (!section) return;

    // Inclinaison 3D des aperçus (souris uniquement)
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine && !reduceMotion) {
      section.querySelectorAll('[data-tilt]').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
      });
    }

    const ST = window.ScrollTrigger;
    if (!gsap || !ST || reduceMotion) return;

    const track = section.querySelector('.projects__track');
    const pin = section.querySelector('.projects__pin');
    const current = section.querySelector('.projects__current');
    const cards = track.querySelectorAll('.project');

    gsap.matchMedia().add('(min-width: 1024px) and (min-height: 620px)', () => {
      section.classList.add('is-horizontal');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          pin: true,
          start: 'top top',
          end: () => '+=' + distance(),
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const n = Math.min(cards.length, Math.round(self.progress * (cards.length - 1)) + 1);
            current.textContent = String(n).padStart(2, '0');
          },
        },
      });

      // Chaque carte gagne en présence quand elle arrive au centre.
      cards.forEach((card) => {
        gsap.fromTo(card, { opacity: 0.45, scale: 0.94 }, {
          opacity: 1,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            containerAnimation: tween,
            start: 'left 95%',
            end: 'left 45%',
            scrub: true,
          },
        });
      });

      return () => {
        section.classList.remove('is-horizontal');
        gsap.set([track, ...cards], { clearProps: 'all' });
      };
    });
  }

  window.JN.initProjects = initProjects;
})();
