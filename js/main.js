// Point d'entrée : modules communs, puis chaque section présente sur la page.
// Scripts classiques (pas de modules ES) : le site marche aussi en ouvrant index.html en double-clic.
(function () {
const {
  playIntro, initNav, initProgress, initCursor, prepareHero, revealHero,
  initReveal, initSkills, initProjects, initContact, loadHeroScene,
} = window.JN;

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsap = window.gsap;
const ST = window.ScrollTrigger;
const ctx = { gsap, reduceMotion };

if (gsap && ST) gsap.registerPlugin(ST);

initNav();
initProgress();
initCursor(ctx);

// Ordre de la page : l'épinglage des projets doit exister avant les animations situées en dessous.
initProjects(ctx);
initSkills(ctx);
initReveal(ctx);
initContact();

prepareHero(ctx);
playIntro(ctx).then(() => {
  revealHero(ctx);
  ST?.refresh();
});

// Les polices changent la hauteur des blocs : on recalcule les déclencheurs une fois chargées.
if (ST && document.fonts) document.fonts.ready.then(() => ST.refresh());
if (ST) window.addEventListener('load', () => ST.refresh());

// La scène 3D est chargée après l'affichage : elle ne bloque jamais le texte.
if (document.querySelector('.hero__scene')) {
  const loadScene = () =>
    loadHeroScene()
      .then((initHeroScene) => initHeroScene({ reduceMotion }))
      .catch((err) => console.warn('[hero] scène 3D indisponible :', err));
  if ('requestIdleCallback' in window) requestIdleCallback(loadScene, { timeout: 1500 });
  else setTimeout(loadScene, 300);
}
})();
