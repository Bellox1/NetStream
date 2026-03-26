# NetAnime 🎌

Une plateforme moderne de recherche et d'exploration d'animés, inspirée par Anime Sama mais construite avec des APIs 100% publiques et légales.

## ✨ Fonctionnalités

- **Page d'accueil Premium** : Slider tendance, sections par genres (Action, Romance, Shonen, Comédie, Drame) et dernières sorties.
- **Recherche Instantanée** : Barre de recherche avec suggestions dynamiques (autocomplete) en temps réel.
- **Détails Complets** : Informations détaillées (Synopsis, Score, Genres, Studio, Cast, Trailer).
- **Lecteur Intégré** : Support pour les épisodes avec sélection de langue (VOSTFR/VF) et gestion des contrôles.
- **Lecteur de Scans** : Interface immersive pour la lecture des chapitres manga.
- **Filtrage Avancé** : Navigation par catégorie, année et popularité.
- **Optimisation** : Cache intelligent (TanStack Query), Lazy Loading des images et animations fluides.

## 🛠️ Stack Technique

- **Frontend** : React 19 + Vite + TailwindCSS 4.0
- **Animations** : Framer Motion
- **Gestion d'état & Cache** : TanStack Query (React Query) v5
- **Icons** : Lucide React
- **API Support** : MyAnimeList (via Jikan API), AniList & Kitsu.

## 🚀 Installation & Lancement

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Construire pour la production
npm run build

# Prévisualiser la version de production
npm run preview
```

## 📜 Notes Importantes

- Ce projet utilise uniquement des APIs publiques et légales (Jikan/MyAnimeList).
- Pour des raisons de conformité, le lecteur utilise les trailers officiels lorsque les liens de streaming directs ne sont pas disponibles via l'API publique.
- L'interface a été conçue pour être "Wow" dès le premier coup d'œil, avec un mode sombre natif et des micro-animations.
