# Portfolio · Mathieu Magarino

Site statique (HTML, CSS, JavaScript sans framework), prêt pour GitHub Pages.

## Structure

```
index.html          page principale
404.html            page d'erreur (utilisée automatiquement par GitHub Pages)
robots.txt
css/style.css       styles (variables de couleurs en haut du fichier)
js/boot.js          active les animations quand JavaScript est disponible
js/main.js          navigation, filtres, visionneuse, copie de l'email
js/veille.js        fiches de veille technologique (à compléter)
assets/             images, favicon, image de partage (og-image.png)
docs/               CV et comptes rendus en PDF
```

## Mettre à jour le site

- **Ajouter une fiche de veille** : ouvrir `js/veille.js`, copier le modèle et le remplir. La fiche apparaît toute seule dans la section Veille.
- **Ajouter un projet** : dans `index.html`, copier un bloc `<article class="card project reveal">` complet, puis adapter le texte, les images (`assets/`) et la galerie (`<template data-gallery="…">` en bas du fichier).
- **Certification obtenue** : dans la section Objectifs, remplacer `<span class="badge badge--muted">Visée</span>` par `<span class="badge badge--ok">Obtenue · 2027</span>`.
- **Stage trouvé** : modifier l'encart « Recherche de stage » (section Parcours) et la ligne « Statut » de la carte d'accueil.

## Après la mise en ligne

Remplacer `VOTRE-ADRESSE` dans la balise `canonical` de `index.html` (actuellement en commentaire), et passer l'adresse de `og:image` en adresse complète (`https://…/assets/og-image.png`) pour que l'aperçu s'affiche sur LinkedIn et les messageries.
