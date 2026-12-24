window.JN = window.JN || {};
// Constellation des compétences : construite à partir de la liste HTML
// (le contenu reste lisible sans JavaScript et par les lecteurs d'écran).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = 300;          // centre du ciel (viewBox 600 × 600)
  const ORBIT = 170;      // distance des constellations au centre
  const SPREAD = 54;      // rayon d'une constellation

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    parent?.appendChild(n);
    return n;
  };

  function initSkills({ gsap, reduceMotion }) {
    const cats = [...document.querySelectorAll('.skill-cat')];
    const svg = document.querySelector('.sky');
    if (!cats.length || !svg) return;

    // Dégradé du halo central
    const defs = el('defs', {}, svg);
    const grad = el('radialGradient', { id: 'skyHalo' }, defs);
    el('stop', { offset: '0', 'stop-color': '#C5A15B', 'stop-opacity': '0.35' }, grad);
    el('stop', { offset: '1', 'stop-color': '#C5A15B', 'stop-opacity': '0' }, grad);

    el('circle', { class: 'orbit', cx: C, cy: C, r: ORBIT }, svg);
    el('circle', { class: 'orbit', cx: C, cy: C, r: ORBIT * 0.45 }, svg);
    const beam = el('line', { x1: C, y1: C, x2: C, y2: C, stroke: '#C5A15B', 'stroke-opacity': '0.45', 'stroke-dasharray': '3 5' }, svg);
    el('circle', { class: 'halo', cx: C, cy: C, r: 46 }, svg);
    el('path', {
      class: 'core',
      d: 'M300 284c.7 8.5 7.5 15.3 16 16-8.5.7-15.3 7.5-16 16-.7-8.5-7.5-15.3-16-16 8.5-.7 15.3-7.5 16-16Z',
    }, svg);

    const centers = [];
    const clusters = cats.map((cat, i) => {
      const angle = (-90 + i * (360 / cats.length)) * (Math.PI / 180);
      const cx = C + Math.cos(angle) * ORBIT;
      const cy = C + Math.sin(angle) * ORBIT;
      centers.push([cx, cy]);
      const g = el('g', { class: 'cluster' }, svg);

      // Étoiles = technologies principales (complétées par les autres si l'univers en a peu).
      const names = (sel) => [...cat.querySelectorAll(sel)].map((li) => li.textContent.trim());
      let techs = names('.chips--main li');
      if (techs.length < 3) techs = techs.concat(names('.chips--also li')).slice(0, 3);
      const pts = techs.map((_, k) => {
        const a = angle + Math.PI / 2 + (k / techs.length) * Math.PI * 2 + i * 0.6;
        const r = SPREAD * (k % 2 ? 0.78 : 1);
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      });

      const d = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + (pts.length > 2 ? ' Z' : '');
      const link = el('path', { class: 'link', d }, g);

      pts.forEach(([x, y], k) => {
        el('circle', { class: 'star', cx: x, cy: y, r: k === 0 ? 4.5 : 3.4 }, g);
        const right = x >= cx;
        const label = el('text', {
          class: 'label',
          x: x + (right ? 9 : -9),
          y: y + 4,
          'text-anchor': right ? 'start' : 'end',
        }, g);
        label.textContent = techs[k];
      });

      const name = el('text', { class: 'name', x: cx, y: cy + 5 }, g);
      name.textContent = cat.dataset.short || cat.querySelector('.skill-cat__name').textContent;
      return { g, link };
    });

    let active = -1;
    const setActive = (i) => {
      if (i === active) return;
      active = i;
      cats.forEach((cat, k) => {
        cat.classList.toggle('is-active', k === i);
        cat.querySelector('.skill-cat__btn').setAttribute('aria-pressed', String(k === i));
      });
      clusters.forEach(({ g }, k) => g.classList.toggle('is-active', k === i));
      const [x, y] = centers[i];
      if (gsap && !reduceMotion) {
        gsap.to(beam, { attr: { x2: x, y2: y }, duration: 0.8, ease: 'expo.out' });
        const link = clusters[i].link;
        const len = link.getTotalLength();
        gsap.fromTo(link, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out' });
        gsap.fromTo(clusters[i].g.querySelectorAll('.star'), { scale: 0, transformOrigin: 'center', transformBox: 'fill-box' },
          { scale: 1, duration: 0.7, stagger: 0.06, ease: 'back.out(3)' });
      } else {
        beam.setAttribute('x2', x);
        beam.setAttribute('y2', y);
      }
    };

    // Défilement automatique doux tant que la personne n'a pas interagi.
    let timer = null;
    const stopAuto = () => { clearInterval(timer); timer = null; };
    const startAuto = () => {
      if (reduceMotion || timer || touched) return;
      timer = setInterval(() => setActive((active + 1) % cats.length), 3200);
    };
    let touched = false;

    cats.forEach((cat, i) => {
      const btn = cat.querySelector('.skill-cat__btn');
      const pick = () => { touched = true; stopAuto(); setActive(i); };
      btn.addEventListener('click', pick);
      btn.addEventListener('focus', pick);
      cat.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(); });
    });

    setActive(0);
    new IntersectionObserver(([e]) => (e.isIntersecting ? startAuto() : stopAuto()), { threshold: 0.3 })
      .observe(document.querySelector('.skills'));
  }

  window.JN.initSkills = initSkills;
})();
