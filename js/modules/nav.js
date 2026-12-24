window.JN = window.JN || {};
// En-tête : état au défilement, masquage intelligent, lien actif, menu mobile.
(function () {
  function initNav() {
    const nav = document.getElementById('nav');
    const burger = nav?.querySelector('.burger');
    const menu = document.getElementById('menu');
    if (!nav) return;

    // --- État au défilement ---
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 40);
      const goingDown = y > lastY && y > 400;
      if (!menu?.classList.contains('is-open')) nav.classList.toggle('is-hidden', goingDown);
      lastY = y;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();
    // Le menu réapparaît dès qu'on y navigue au clavier.
    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

    // --- Lien actif selon la section visible ---
    const links = [...document.querySelectorAll('.nav__links a')];
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.removeAttribute('aria-current'));
        byId.get(e.target.id)?.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s));

    // --- Menu mobile ---
    if (!burger || !menu) return;
    const setOpen = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menu.classList.toggle('is-open', open);
      nav.classList.toggle('menu-open', open);
      menu.toggleAttribute('inert', !open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) {
        nav.classList.remove('is-hidden');
        menu.querySelector('a')?.focus({ preventScroll: true });
      }
    };
    burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });
  }

  window.JN.initNav = initNav;
})();
