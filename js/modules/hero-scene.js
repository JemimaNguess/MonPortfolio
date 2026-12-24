// Scène 3D de l'accueil (Three.js) — éléments de la charte :
// planète de verre, anneau d'or, orbite lavande, étoiles 4 branches et poussière d'étoiles.
// Le monogramme (image HTML) reste au centre de la planète : il n'est jamais redessiné.
// Three.js est chargé à la demande depuis le CDN (fonctionne aussi en ouvrant le fichier en local).
window.JN = window.JN || {};
(function () {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

  window.JN.loadHeroScene = async function loadHeroScene() {
    const THREE = await import(THREE_URL);

    const COLORS = {
      violet: new THREE.Color('#35204E'),
      violetVif: new THREE.Color('#6B3FA0'),
      lavande: new THREE.Color('#BCA5DC'),
      rose: new THREE.Color('#DDAFC2'),
      or: new THREE.Color('#C5A15B'),
      orClair: new THREE.Color('#E2C98F'),
      lilas: new THREE.Color('#F7F3FA'),
    };

    /* ---------- Matériaux ---------- */
    const glassMaterial = () => new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uInner: { value: COLORS.violet },
        uMid: { value: COLORS.violetVif },
        uRim: { value: COLORS.lavande },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */`
        varying vec3 vN; varying vec3 vView; varying vec3 vPos;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          vPos = position;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uInner, uMid, uRim; uniform float uTime;
        varying vec3 vN; varying vec3 vView; varying vec3 vPos;
        void main() {
          float fres = pow(1.0 - max(dot(vN, vView), 0.0), 2.4);
          // reflet principal en haut à gauche, comme la sphère de la charte
          vec3 L = normalize(vec3(-0.55, 0.7, 0.6));
          vec3 H = normalize(L + vView);
          float spec = pow(max(dot(vN, H), 0.0), 60.0);
          float soft = pow(max(dot(vN, L), 0.0), 3.0) * 0.18;
          // voile intérieur qui ondule doucement (effet satin)
          float wave = 0.5 + 0.5 * sin(vPos.y * 3.0 + vPos.x * 2.0 + uTime * 0.6);
          vec3 col = mix(uInner, uMid, wave * 0.35 + 0.15);
          col = mix(col, uRim, fres);
          col += vec3(1.0) * spec * 0.9 + uRim * soft;
          float alpha = clamp(0.18 + fres * 0.85 + spec, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
        }`,
    });

    const goldRingMaterial = () => new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { uTime: { value: 0 }, uA: { value: COLORS.or }, uB: { value: COLORS.orClair } },
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uA, uB; varying vec2 vUv;
        void main() {
          // reflet qui court le long de l'anneau
          float shine = pow(0.5 + 0.5 * sin(vUv.x * 6.2831 * 2.0 - uTime * 0.8), 6.0);
          float edge = 1.0 - abs(vUv.y - 0.5) * 1.4;
          vec3 col = mix(uA * 0.75, uB, shine * 0.9 + edge * 0.25);
          gl_FragColor = vec4(col, 0.95);
        }`,
    });

    /* ---------- Texture : étoile 4 branches de la charte ---------- */
    function sparkleTexture() {
      const s = 128;
      const c = document.createElement('canvas');
      c.width = c.height = s;
      const g = c.getContext('2d');
      const glow = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      glow.addColorStop(0, 'rgba(226,201,143,0.55)');
      glow.addColorStop(0.35, 'rgba(197,161,91,0.12)');
      glow.addColorStop(1, 'rgba(197,161,91,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, s, s);
      // même tracé que le symbole SVG #i-sparkle
      g.translate(s / 2, s / 2);
      g.scale(s / 64, s / 64);
      g.translate(-12, -12);
      g.fillStyle = '#E2C98F';
      g.fill(new Path2D('M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z'));
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    /* ---------- Poussière d'étoiles ---------- */
    function starDust(count, spread) {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const seed = new Float32Array(count);
      const palette = [COLORS.lavande, COLORS.lilas, COLORS.or, COLORS.rose, COLORS.lavande];
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spread.x;
        pos[i * 3 + 1] = (Math.random() - 0.5) * spread.y;
        pos[i * 3 + 2] = (Math.random() - 0.5) * spread.z - 1;
        const c = palette[(Math.random() * palette.length) | 0];
        col.set([c.r, c.g, c.b], i * 3);
        seed[i] = Math.random();
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));

      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        uniforms: { uTime: { value: 0 }, uPx: { value: 1 } },
        vertexShader: /* glsl */`
          uniform float uTime, uPx; attribute float aSeed; varying vec3 vColor; varying float vA;
          void main() {
            vColor = color;
            vec3 p = position;
            p.y += sin(uTime * 0.15 + aSeed * 40.0) * 0.12;
            p.x += cos(uTime * 0.1 + aSeed * 25.0) * 0.08;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 60.0));
            gl_PointSize = (1.2 + aSeed * 2.6) * uPx * (8.0 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */`
          varying vec3 vColor; varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            gl_FragColor = vec4(vColor, a * vA * 0.9);
          }`,
      });
      return new THREE.Points(geo, mat);
    }

    /* ---------- Scène ---------- */
    function initHeroScene({ reduceMotion }) {
      const hero = document.querySelector('.hero');
      const canvas = hero?.querySelector('.hero__scene');
      const visual = hero?.querySelector('.hero__visual');
      const logo = hero?.querySelector('.hero__logo');
      if (!canvas || !visual) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch {
        return; // pas de WebGL : la planète CSS de repli reste affichée
      }
      document.documentElement.classList.add('has-webgl');

      const small = window.matchMedia('(max-width: 768px)').matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.z = 10;

      // Planète (sphère de verre + anneaux)
      const planet = new THREE.Group();
      scene.add(planet);

      const glass = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), glassMaterial());
      planet.add(glass);

      const ringPivot = new THREE.Group();
      ringPivot.rotation.set(1.22, 0.18, -0.32);
      planet.add(ringPivot);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.014, 12, 220), goldRingMaterial());
      ringPivot.add(ring);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.06, 8, 160),
        new THREE.MeshBasicMaterial({ color: COLORS.or, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ringPivot.add(halo);

      // Orbite lavande secondaire (anneau orbital de la charte)
      const orbitPts = new THREE.EllipseCurve(0, 0, 1.8, 1.8).getPoints(200);
      const orbit = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints(orbitPts.map((p) => new THREE.Vector3(p.x, p.y, 0))),
        new THREE.LineBasicMaterial({ color: COLORS.lavande, transparent: true, opacity: 0.28 })
      );
      orbit.rotation.set(1.35, -0.5, 0.55);
      planet.add(orbit);

      // Étoiles 4 branches
      const tex = sparkleTexture();
      const sparkles = [];
      const sparkleSpots = [[1.25, 1.15, 0.4, 0.42], [-1.6, -0.9, 0.2, 0.3], [1.9, -0.6, -0.3, 0.22], [-1.2, 1.55, -0.2, 0.2]];
      sparkleSpots.forEach(([x, y, z, s], i) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        sp.position.set(x, y, z);
        sp.userData = { base: s, phase: i * 1.7 };
        planet.add(sp);
        sparkles.push(sp);
      });

      // Petite lune dorée qui suit l'anneau d'or
      const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      moon.scale.setScalar(0.18);
      ringPivot.add(moon);

      // Poussière d'étoiles sur toute la section
      const dust = starDust(small ? 260 : 650, { x: 22, y: 13, z: 6 });
      scene.add(dust);

      /* ---------- Placement : la planète suit le bloc .hero__visual ---------- */
      let W = 0, H = 0, unit = 1;
      const resize = () => {
        W = hero.clientWidth; H = hero.clientHeight;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        const visibleH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        unit = visibleH / H; // unités 3D par pixel
        dust.material.uniforms.uPx.value = renderer.getPixelRatio();
      };
      const place = () => {
        const h = hero.getBoundingClientRect();
        const v = visual.getBoundingClientRect();
        const cx = v.left - h.left + v.width / 2;
        const cy = v.top - h.top + v.height / 2;
        planet.position.set((cx - W / 2) * unit, -(cy - H / 2) * unit, 0);
        planet.scale.setScalar(v.width * 0.3 * unit);
      };
      resize();
      new ResizeObserver(resize).observe(hero);

      /* ---------- Interaction : parallaxe à la souris ---------- */
      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      if (!reduceMotion) {
        window.addEventListener('pointermove', (e) => {
          mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
          mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
        }, { passive: true });
      }

      /* ---------- Boucle ---------- */
      const clock = new THREE.Clock();
      let running = false;

      const render = () => {
        const t = clock.getElapsedTime();
        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;

        place();
        glass.material.uniforms.uTime.value = t;
        ring.material.uniforms.uTime.value = t;
        dust.material.uniforms.uTime.value = t;

        ring.rotation.z = t * 0.12;
        orbit.rotation.z = -t * 0.05;
        const a = t * 0.45;
        moon.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);

        planet.rotation.y = mouse.x * 0.25;
        planet.rotation.x = mouse.y * 0.15;
        dust.position.x = -mouse.x * 0.35;
        dust.position.y = mouse.y * 0.2;
        dust.rotation.z = t * 0.004;

        sparkles.forEach((sp) => {
          const k = 0.75 + 0.25 * Math.sin(t * 1.4 + sp.userData.phase);
          sp.scale.setScalar(sp.userData.base * k);
        });

        if (logo) {
          logo.style.transform =
            `translate3d(${mouse.x * 10}px, ${mouse.y * 8 + Math.sin(t * 0.9) * 6}px, 0) rotate(${mouse.x * 2}deg)`;
        }
        renderer.render(scene, camera);
      };

      const loop = () => {
        if (!running) return;
        render();
        requestAnimationFrame(loop);
      };
      const start = () => { if (!running && !reduceMotion) { running = true; clock.start(); loop(); } };
      const stop = () => { running = false; };

      // Animation coupée hors écran et onglet masqué (économie de batterie)
      let visible = true;
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        visible && !document.hidden ? start() : stop();
      }).observe(hero);
      document.addEventListener('visibilitychange', () => {
        document.hidden ? stop() : visible && start();
      });

      render(); // première image (et image fixe si animations réduites)
      if (reduceMotion) {
        new ResizeObserver(() => render()).observe(hero);
        window.addEventListener('scroll', () => requestAnimationFrame(render), { passive: true });
      }
      requestAnimationFrame(() => canvas.classList.add('is-ready'));
      start();
    }

    return initHeroScene;
  };
})();
