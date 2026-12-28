# TRANSMISSION ASTRA — LE MONDE AIME® · Vitrine, Atelier & PRISME

**Branche :** `arena/89fc2637-hazel-olive-yellow-tiger`
**Base :** `main` (`8cb476d`)
**Statut :** Référence transmise. Astra dispose déjà d'AIME OS avancé ; ce dépôt constitue la référence pour la **vitrine**, l'**architecture éditoriale**, l'**Atelier** et la **transformation PRISME**.

---

## 1. Vision & philosophie

**LE MONDE AIME®** est une architecture numérique à trois représentations complémentaires d'une même entité :

- **Le site vitrine** *présente*.
- **L'Atelier** *concoit*.
- **Le bureau (AIME OS)** *utilise et organise*.

Le mécanisme de transformation entre ces représentations se nomme **PRISME**. Le **+ universel** est la porte d'entrée : un geste simple, fixe, discret, qui ouvre la capsule **AI + ME** et transforme le site en bureau intelligent.

**Philosophie :**
- *La complexité appartient au moteur. La simplicité appartient au geste.*
- Editorial premium minimalisme : fonds clairs (blanc / ivoire / nacre), typographie Outfit, très grands titres, espace généreux, photos cinématiques, illustrations au trait, animations fluides et discrètes, transparence légère.
- **Ne jamais inventer** de performances, caractéristiques, résultats techniques, contributeurs ou montants.
- **Ne jamais supprimer** de données existantes. **Ne jamais publier** de contenu fictif sans validation.
- Respect strict de `prefers-reduced-motion`.
- Respect de l'autonomie d'écriture : Atelier universelle, no-code, administrable entièrement.

**Couleurs fondatrices :**
| Nom | Hex | Rôle |
|---|---|---|
| Architecture / AIME | `#61E9C8` | mint — création, l'intersection centrale |
| Intelligente | `#50BFFF` | ciel — compréhension (AI) |
| Mémoire | `#B5A2FF` | lavande — mémoire (ME) |
| Ensemble | `#F68BC9` | rose — collectif |

---

## 2. Architecture technique complète

**Stack :** TanStack Start (React 19, SSR) + Tailwind CSS v4 + Better Auth + Kysely/PGLite (Neon si `DATABASE_URL` défini).

### 2.1 Structure

```
src/
├── routes/                      # Routage TanStack Start
│   ├── __root.tsx               # Shell document + PrismGate global
│   ├── index.tsx                # → Landing (vitrine)
│   ├── aime-os.tsx              # AIME OS
│   ├── applications.tsx         # Applications
│   ├── technologies.tsx         # AIME Technologies
│   ├── artothèque.tsx           # Artothèque
│   ├── metiers.tsx / metiers.$slug.tsx
│   ├── manifeste.tsx            # Manifeste original préservé
│   ├── assistance.tsx
│   ├── recherche.tsx
│   ├── compte.tsx
│   ├── page.$slug.tsx           # Pages administrables dynamiques
│   ├── projet.$slug.tsx         # Créations (existant, préservé)
│   ├── login.tsx / atelier.tsx  # Passerelles d'authentification
├── components/aime/
│   ├── chrome.tsx               # SiteHeader (méga-menus), SiteFooter, Frame, SubNav, PageShell
│   ├── landing.tsx              # Homepage imbriquée (sections)
│   ├── hero.tsx                 # Première écran humain/artistique
│   ├── creation-mosaic.tsx      # Mosaïque de créations
│   ├── project-page.tsx         # Page de création (Présentation/Fonctionnalités/...)
│   ├── technologies-page.tsx    # Catalogue technologies
│   ├── artothèque-page.tsx      # Catalogue artothèque
│   ├── metiers-page.tsx         # Pages métiers
│   ├── aime-os-page.tsx         # AIME OS + bouton « Je veux ce bureau »
│   ├── simple-pages.tsx         # Pages simples (assistance, recherche, compte)
│   ├── atelier-studio.tsx       # Studio d'administration (12 onglets)
│   ├── media.ts                 # videoEmbedSrc, isDirectVideo
│   ├── reveal.tsx               # Reveal (IntersectionObserver, reduced-motion safe)
│   ├── prism-gate.tsx           # + universel, capsule, transformation PRISME, bureau
│   └── sections/
│       ├── dossiers.tsx         # Démo animée Dossiers intelligents
│       └── ai-me.tsx            # Rosace AI + ME
├── lib/
│   ├── db.ts                    # Neon(pg) sinon PGLite + migrations/*.sql
│   └── atelier/
│       ├── server.ts            # CRUD complet + getPublicSite/getAtelierBundle
│       ├── guard.ts             # Vérification côté serveur
│       ├── constants.ts         # Contenu, métiers, technologies, artothèque
│       └── types.ts             # Types partagés
migrations/
├── 0001_auth.sql
├── 0002_aime.sql                # Contenu vitrine + projets existants
└── 0003_aime_platform.sql       # technologies, pages, nav_links, sections
```

### 2.2 Données

- **PGLite** par défaut (embedded, persisté en memoire pendant la session) — la prévisualisation fonctionne sans aucune configuration.
- **Neon (pg)** si `DATABASE_URL` est défini (production).
- Les migrations `migrations/*.sql` s'appliquent automatiquement au démarrage (tracé dans `_migrations`).
- **Aucune donnée existante n'a été supprimée** : projets, contenu, IDs, liens préservés.

### 2.3 Authentification

- **Better Auth**. Email du propriétaire : `OWNER_EMAIL = matthieu.lecointre@gmail.com`.
- Passerelles `/login` et `/atelier`. Vérification **côté serveur** garantie (`guard.ts`, `verify.server.ts`).
- Auth désactivée par défaut (`VITE_AUTH_ENABLED=false` → fallback `dev-user`) pour la prévisualisation.
- `/auth/popup` géré par un middleware Vite (`authPopupPlugin`) avant TanStack Start.

### 2.4 Vite & prévisualisation

- Serveur sur `0.0.0.0:8080` (contrat de prévisualisation).
- Hôte de prévisualisation `*.e2b.app` autorisé via `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=.e2b.app` (dans le script `dev`), avec `server.allowedHosts: []` (tableau — **pas** `allowedHosts: true`).
- `startup.sh` est robuste aux chemins et relance `npm run dev`.

---

## 3. Inventaire des fonctionnalités et composants

### 3.1 Vitrine (site public)

| Fonctionnalité | Composant | Statut |
|---|---|---|
| Homepage imbriquée (héros + sections) | `landing.tsx`, `hero.tsx` | **Opérationnel** |
| Section AIME OS | `aime-os-page.tsx` | **Opérationnel** |
| Section Dossiers intelligents (démo animée) | `sections/dossiers.tsx` | **Opérationnel** |
| Section AI + ME (rosace) | `sections/ai-me.tsx` | **Opérationnel** |
| Section Technologies | `technologies-page.tsx` | **Opérationnel** |
| Section Artothèque | `artothèque-page.tsx` | **Opérationnel** |
| Section Métiers | `metiers-page.tsx` | **Opérationnel** |
| Section Manifeste (texte original préservé) | `manifeste.tsx` | **Opérationnel** |
| Mosaïque de créations | `creation-mosaic.tsx` | **Opérationnel** |
| Pages de création (Présentation/Fonctionnalités/Technologies/Évolution/Essayer) | `project-page.tsx` | **Opérationnel** |
| Pages Métiers dynamiques | `metiers.$slug.tsx` | **Opérationnel** |
| Pages dynamiques `/page/$slug` | `page.$slug.tsx` | **Opérationnel** |
| Navigation principale (méga-menus) | `chrome.tsx` → `SiteHeader` | **Opérationnel** |
| Barre de recherche / menu mobile | `chrome.tsx` | **Opérationnel** |
| Recherche ouverte | `recherche.tsx` | **Opérationnel** |
| Assistance | `assistance.tsx` | **Opérationnel** |
| Compte | `compte.tsx` | **Opérationnel** |

### 3.2 Atelier privé (administration universelle)

`atelier-studio.tsx` — **12 onglets** : Accueil, Navigation, Pages, Créations, Technologies, Métiers, Artothèque, Médias, Manifeste, Contributions, Messages, Réglages, Sauvegardes, Journal.

- CRUD complet côté serveur (`server.ts`) pour **toutes** les entités.
- **Édition directe en page** quand administrateur authentifié.
- Glisser-déposer de réorganisation (reorder), duplication de présentations.
- **Brouillons**, **publier/dépublier**, **restauration de versions**.
- Import/export des données.
- Prévisualisation desktop + mobile.
- Vérification côté serveur garantie ; données privées **jamais** exposées aux visiteurs.
- `/atelier` reste disponible indépendamment du bureau.

### 3.3 PRISME (+ universel)

| Élément | Composant | Statut |
|---|---|---|
| **+ flottant** (point zéro, fixe, respiration lumineuse) | `prism-gate.tsx` → `PrismGate` | **Opérationnel** |
| **Capsule AI + ME** (déploiement horizontal, saisie libre) | `prism-gate.tsx` → `Capsule` | **Opérationnel** |
| Reconnaissance d'intention (registre de modèles extensible) | `prism-gate.tsx` → `TEMPLATES` | **Opérationnel** |
| **Transformation PRISME** (séquence visuelle 6 étapes) | `prism-gate.tsx` → `TransformOverlay` | **Opérationnel** |
| **Bureau AIME OS** (dossiers, fenêtres translucides, dock, rosace) | `prism-gate.tsx` → `Bureau` | **Opérationnel** |
| Configuration locale persistée (localStorage) | `prism-gate.tsx` | **Opérationnel** |
| Dossier **Administration** (propriétaire authentifié) | `prism-gate.tsx` | **Opérationnel** |
| Bouton **« Je veux ce bureau ↗ »** | `aime-os-page.tsx` | **Opérationnel** |
| Animation inverse (Revenir au site) | `prism-gate.tsx` | **Opérationnel** |
| Passer la séquence / reduced-motion | `prism-gate.tsx` | **Opérationnel** |

---

## 4. Mécanismes de PRISME

### 4.1 Le + universel (§3)
- Bouton `+` flottant, discret, **fixe**, positionné au centre géométrique de la zone visible (`bottom-6 left-1/2`).
- Respiration lumineuse subtile (`prism-breathe`) — respecte reduced-motion.
- S'éclipse brièvement sur scroll pour ne pas masquer un contenu/interaction important.
- **Absent** de `/atelier` et `/login`.

### 4.2 Première clic — La capsule (§4)
- Le `+` se déploie horizontalement en capsule **AI + ME** (AI comprend, + crée, ME mémorise).
- Transformation fluide (`prism-expand`). Le site reste visible derrière.
- Question : « Quel monde souhaitez-vous organiser ? » + saisie libre.
- Exemples proposés. Option **bureau vide**. **Aucune inscription obligatoire.**
- **Reconnaissance d'intention** : registre extensible `TEMPLATES` (Mariage, Entreprise, Photographe, Musicien, Association, Vie personnelle). Quand un titre est reconnu, une rosace propose une organisation adaptée.
- Préparation d'une **configuration locale** à partir de l'intention saisie.

### 4.3 Deuxième clic — La transformation PRISME (§5)
Séquence visuelle (~4-6s), **6 étapes**, respectueuse de reduced-motion (passage direct au bureau si `prefers-reduced-motion`) :

1. La capsule se referme sur son `+` central ; la rosace tourne doucement ; le site se décompose en contours architecturaux.
2. Carré de quatre cases autour du `+` : **A** (haut-gauche), **I** (haut-droite), **M** (bas-gauche), **E** (bas-droite).
3. Les lettres se déplacent vers les coins ; axes horizontaux/verticaux depuis le point zéro ; grille architecturale responsive progressive.
4. Connexions lumineuses temporaires — suggestion des couches d'architecture AIME (**pas** d'exécution de moteurs non connectés).
5. Lumière blanche nacrée recouvre la grille depuis le centre.
6. Le bureau personnalisé apparaît ; la rosace revient au centre.

- **Bouton « Passer »** disponible. **Animation inverse** pour retrouver le site.
- Utilise des dimensions/structures graphiques au trait (SVG) — **aucune 3D**.

### 4.4 Le jumeau numérique (§6)
Correspondances entre représentations, avec **identifiants stables** et **pas de duplication** de contenu :

| Rubriques du site | → Dossiers |
|---|---|
| Pages | Environnements |
| Photographies | Fichiers |
| Vidéos | Médias |
| Créations | Applications / fiches |
| Technologies | Documentation |
| Navigation | Menu du bureau |
| Services | Actions disponibles |

- Contenus **personnels du visiteur isolés** des données originales du site.
- Une modification dans un bureau de démonstration **ne modifie jamais** la vitrine publique.

### 4.5 Le bureau AIME OS (§7–§8)
- Environnement de bureau web fonctionnel, élégant, minimaliste. Inspiration macOS avec identité AIME : fond clair nacré, Outfit, pictogrammes architecturaux, fenêtres translucides, dock dynamique, barre supérieure discrète, rosace officielle. **Aucune 3D.**
- Fonctions : créer, renommer, déplacer, ouvrir, fermer, réduire, agrandir, sous-dossiers, organiser librement, revenir au niveau précédent, **conserver la configuration locale**.
- Chaque dossier s'ouvre en fenêtre (panneau agrandi) ou plein écran.
- Composants réutilisables.
- **Configurations métiers** réutilisant les modèles de l'Atelier (Mariage / Entreprise / Photographe par défaut).
- Création libre de dossiers personnalisés.

### 4.6 Mon Atelier devient une application (§9)
- Atelier privé existant et son authentification **préservés**.
- Quand le **propriétaire authentifié** accède au bureau, un dossier **Administration** apparaît.
- Ouvre les véritables fonctionnalités de l'Atelier (lien vers `/atelier`).
- **Jamais** de données privées exposées aux visiteurs. Vérification côté serveur conservée.
- `/atelier` disponible indépendamment du bureau.

### 4.7 Je veux ce bureau (§10)
- Bouton discret **« Je veux ce bureau ↗ »** sur la page AIME OS.
- Découvrir la configuration composée, conserver localement, exporter, demander une personnalisation.
- **Aucun** compte ni paiement simulé.
- Évolution future vers comptes utilisateurs **sans compromettre** l'accès propriétaire actuel.

---

## 5. Fonctionnement de l'Atelier et des données

- **`getPublicSite()`** → contenu vitrine, navigation, sections, technologies, pages (publiques).
- **`getAtelierBundle()`** → l'ensemble administrable (blocs de présentation, technologies, artothèque, métiers, médias, manifeste, contributions, messages, sauvegardes).
- **`cleanBlocks` / `cleanMediaOptional`** : blocs vides **jamais** rendus publiquement.
- **Import/export** étendus pour sauvegarde/restauration.
- **Block types** rendus par `PageRenderer` : `heading`, `text`, `image`, `video`, `gallery`, `features`, `link` (tous optionnels, réordonnables, éditable ; vides → non rendus).
- **`IMAGE_KEYS`** reste un `Set<ContentKey>` (le serveur `cleanMedia` utilise `.has`).

---

## 6. Éléments réutilisables indépendamment

| Élément | Chemin | Réutilisable |
|---|---|---|
| **Rosace AIME** | `sections/ai-me.tsx` → `Rosace` | ✅ Oui |
| **Reveal** (IntersectionObserver) | `reveal.tsx` | ✅ Oui |
| **SiteHeader / SiteFooter / Frame / SubNav / PageShell** | `chrome.tsx` | ✅ Oui |
| **Capsule AI + ME** | `prism-gate.tsx` → `Capsule` | ✅ Oui |
| **Transformation PRISME** | `prism-gate.tsx` → `TransformOverlay` | ✅ Oui |
| **Bureau AIME OS** | `prism-gate.tsx` → `Bureau` | ✅ Oui |
| **+ universel** | `prism-gate.tsx` → `PrismGate` | ✅ Oui |
| **Modèles de métiers** | `constants.ts` → `MÉTIERS` | ✅ Oui |
| **Registre TEMPLATES (intentions)** | `prism-gate.tsx` → `TEMPLATES` | ✅ Oui |
| **Design tokens (palette, typographie)** | `styles.css` → `@theme` | ✅ Oui |
| **Composants d'édition Atelier** | `atelier-studio.tsx` | ✅ Oui |
| **CRUD serveur** | `lib/atelier/server.ts` | ✅ Oui |

---

## 7. Fonctionnalités opérationnelles, simulées et inachevées

### Opérationnelles (réelles)
- Toutes les routes publiques (vitrine complète + Atelier).
- CRUD Atelier côté serveur pour toutes les entités.
- Transformation PRISME complète (capsule → 6 étapes → bureau).
- Bureau fonctionnel (dossiers CRUD local, fenêtres, dock, persistence localStorage).
- Jumeau numérique (correspondances stables).
- Dossier Administration (propriétaire authentifié → /atelier).
- Authentification côté serveur, formulaires publics, propositions de collaboration.

### Simulées (suggestions visuelles, sans moteur réel)
- **Étapes 4–5 de la transformation** : connexions lumineuses et lumière nacrée sont des **suggestions visuelles** de couches d'architecture AIME. **Pas** d'exécution de moteurs agentiques non connectés.
- **Fichiers/Sous-dossiers/Notes/Médias** dans un dossier ouvert : étiquettes d'actions, pas encore des modèles persistés.
- **Export de configuration** : stockage localStorage (pas de téléchargement de fichier formel).
- **Demande de personnalisation** : aucune transmission réelle.

### Inachevées / axes de progression future
- **Comptes utilisateurs** : l'architecture est prête (`useCurrentUserState`, évolution sans compromettre l'accès propriétaire), mais aucun système de comptes visiteur n'est implémenté.
- **Synchronisation** entre vitrine et bureau reste manuelle (par conception — aucune sync automatique).
- **Plein écran / réduction** des fenêtres du bureau : agrandissement panneau, pas de gestion multi-fenêtres complète.
- **Moteurs agentiques** (AI+ME, PRISME, GENESIS, …) : présentés comme documentation, **pas** exécutés sur ce dépôt.
- **Export fichier** de configuration et **personnalisation** créative.

---

## 8. Recommandations d'intégration dans AIME OS (Astra)

Astra dispose déjà d'AIME OS avancé (design system maître, bureau intelligent, fenêtres, capsule AI + ME, moteurs agentiques). Ce dépôt fournit la **référence vitrine + transformation**. Recommandations :

1. **Réutiliser `PrismGate`** comme point d'entrée universel dans l'expérience continue : le `+` flottant, la capsule et la transformation PRISME peuvent être portés tels quels, en les couplant aux vrais moteurs agentiques d'Astra (au lieu des suggestions visuelles de ce dépôt).
2. **Aligner les couleurs fondatrices** et la rosace : `#61E9C8 / #50BFFF / #B5A2FF / #F68BC9` et la rosace officielle sont la signature visuelle — conserver la cohérence.
3. **Jumeau numérique** : reprendre les correspondances (§6) pour mapper les contenus publics de la vitrine aux dossiers du bureau, avec **identifiants stables** et **pas de duplication**.
4. **Atelier** : réutiliser `lib/atelier/server.ts` (CRUD) et `atelier-studio.tsx` (12 onglets) comme référence d'administration no-code ; les ouvrir dans le dossier Administration du bureau.
5. **Transformation** : remplacer les étapes 4–5 (suggestions visuelles) par les vrais moteurs agentiques d'Astra pour une véritable décomposition/recomposition.
6. **Reduced-motion** : conserver le chemin « passer / direct » déjà implémenté.
7. **Pas de copy d'assets Apple** : l'identité AIME originale est entièrement auto-construite (SVG, palette, Outfit).

---

## 9. Dépendances et instructions d'installation

### Dépendances clés
- **Runtime** : React 19, TanStack Start/Router, Tailwind CSS v4, Better Auth, Kysely, `@electric-sql/pglite`, `pg` (Neon), Radix UI, `lucide-react`, `cmdk`, `recharts`, `vaul`, `date-fns`, `zod`, `zustand`.
- **Build/Dev** : Vite 8, TypeScript 5, ESLint, Prettier, Playwright (tests), Nitro (préproduction).

### Installation & exécution
```bash
npm install
npm run dev      # serveur sur 0.0.0.0:8080
npm run build    # build de production + migrations
npm run typecheck # tsc --noEmit
npm run test      # tests
```

### Configuration
- **PGLite** par défaut (zéro configuration).
- **Neon** : définir `DATABASE_URL` pour le backend pg (production).
- **Auth** : `VITE_AUTH_ENABLED=true` pour l'authentification réelle (défaut `false` = fallback dev). Propriétaire : `matthieu.lecointre@gmail.com`.
- **Prévisualisation** : hôte `*.e2b.app` autorisé via `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS` (déjà configuré dans le script `dev`).

### Vérifications
```bash
./node_modules/.bin/tsc --noEmit   # compilation — verte
# Routes (SSR) : toutes à 200
```

### Données préservées
- Contenu vitrine original, manifeste, projets enregistrés, images/vidéos, Atelier privé, auth existante, formulaires publics, propositions de collaboration, sauvegardes, liens/IDs existants.

---

## 10. Statut de la transmission

- **Branche :** `arena/89fc2637-hazel-olive-yellow-tiger`
- **PR :** ouverte vers `main` (sans fusion)
- **Compilation :** verte
- **Migrations :** `0003_aime_platform.sql` appliquée correctement
- **Routes :** toutes fonctionnelles (SSR 200)
- **Résponsive :** mobile-first (~390px), adapté tablette/desktop
- **Réduction des animations :** respectée partout

**Aucune refonte graphique en cours.** L'objectif — réunir vitrine et AIME OS dans une expérience continue où chaque fonction présentée peut devenir une véritable fonctionnalité du bureau via le + universel — est atteint au niveau de la référence transmise.
