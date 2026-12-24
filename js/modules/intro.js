window.JN = window.JN || {};
// Intro : monogramme → fil d'or → « Digital Elegance » → ouverture du rideau.
// Jouée une seule fois par visite, ignorée si l'utilisateur réduit les animations.
(function () {
  const KEY = 'jn-intro-vue';

  function alreadySeen() {
    try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* stockage indisponible : sans effet */ }
  }

  function playIntro({ gsap, reduceMotion }) {
    const intro = document.getElementById('intro');
    if (!intro) return Promise.resolve();

    const finish = () => {
      intro.classList.add('is-done');
      document.documentElement.style.overflow = '';
    };

    if (!gsap || reduceMotion || alreadySeen()) {
      finish();
      return Promise.resolve();
    }

    markSeen();
    document.documentElement.style.overflow = 'hidden';

    const top = intro.querySelector('.intro__panel--top');
    const bottom = intro.querySelector('.intro__panel--bottom');
    const logo = intro.querySelector('.intro__logo');
    const tag = intro.querySelector('.intro__tag');
    const content = intro.querySelector('.intro__content');
    const skip = intro.querySelector('.intro__skip');

    return new Promise((resolve) => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => { finish(); resolve(); },
      });

      tl.from(logo, { opacity: 0, scale: 0.82, filter: 'blur(14px)', duration: 1.1 })
        .to(top, { '--line': 1, duration: 0.9, ease: 'power3.inOut' }, '-=0.55')
        .from(tag, { opacity: 0, letterSpacing: '0.9em', duration: 1 }, '<0.1')
        .to(content, { opacity: 0, y: -12, duration: 0.45, ease: 'power2.in' }, '+=0.25')
        .to(top, { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '-=0.1')
        .to(bottom, { yPercent: 100, duration: 1, ease: 'expo.inOut' }, '<');

      // Le contenu de l'accueil commence à apparaître pendant l'ouverture du rideau.
      tl.call(resolve, null, '-=0.75');

      skip.tabIndex = 0;
      skip.addEventListener('click', () => tl.progress(1), { once: true });
      window.addEventListener('keydown', (e) => { if (e.key === 'Escape') tl.progress(1); }, { once: true });
    });
  }

  window.JN.playIntro = playIntro;
})();
