# Jemima N'Guessan — Digital Elegance

Portfolio personnel. Site statique : HTML5, CSS3, JavaScript, GSAP, Three.js.
Aucune base de données, aucune compilation.

## Lancer en local

Double-cliquer sur `index.html` suffit (connexion internet nécessaire pour les polices, GSAP et Three.js).
Les scripts sont des scripts classiques (pas de modules ES) : ils fonctionnent aussi en `file://`.

Pour tester exactement comme en ligne (formulaire mis à part), on peut aussi lancer un petit serveur :

```bash
python -m http.server 5520
```

Après une modification de CSS ou de JS, augmenter le numéro `?v=` dans les balises `<link>` / `<script>`
des pages HTML pour que les visiteurs reçoivent la nouvelle version.

## Mise en ligne

Netlify publie la racine du dépôt (voir `netlify.toml`). Un `git push` sur `main` suffit.

## Structure

```
index.html              page unique (toutes les sections)
projets/                pages détaillées des projets
assets/brand/           logo officiel, monogramme, favicons
assets/img/             portrait, captures
css/tokens.css          palette, typographies, espacements, animations
css/base.css            reset, typographie, accessibilité
css/components.css      intro, menu, barre de progression, boutons, curseur
css/sections/           un fichier par section
js/main.js              démarrage
js/modules/             un script par fonctionnalité (enregistré dans window.JN)
```

## Identité visuelle

Violet profond `#35204E` · Lavande `#BCA5DC` · Rose poudré `#DDAFC2` · Or champagne `#C5A15B` · Noir prune `#141218` · Blanc lilas `#F7F3FA`
Space Grotesk (titres) · Inter (textes) · Playfair Display (touches élégantes)

Les contenus à compléter sont marqués `[À COMPLÉTER]` / classe `.placeholder`.
