-- LE MONDE AIME® — évolution vers une plateforme institutionnelle,
-- artistique et technologique.
--
-- ADDITIVE: nothing here drops or renames an existing table or column.
-- The original AIME schema (site_content, projects, journal, contributions)
-- and the Better Auth identity tables stay exactly as they are. These tables
-- add the new surfaces: AIME OS / Technologies, admin-managed pages,
-- a reorderable navigation and reorderable homepage sections.

-- ---------------------------------------------------------------------------
-- Technologies — the AIME moteurs et recherches. Each has its own identity
-- colour, principle / utility / mechanism, applications, limits, an optional
-- demonstration and a real development state. Never invents performance.
-- ---------------------------------------------------------------------------
create table if not exists technologies (
  id serial primary key,
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  category text not null default 'Moteur',
  color text not null default '#61E9C8',
  principle text not null default '',
  utility text not null default '',
  mechanism text not null default '',
  applications jsonb not null default '[]'::jsonb,
  limits text not null default '',
  demo text not null default '',
  development_state text not null default 'Recherche',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Pages — admin-managed presentation pages (duplicable, reorderable blocks).
-- A page is a title + an ordered list of content blocks stored as JSON, so the
-- atelier can reorder / add / remove blocks without code. Empty blocks never
-- render publicly.
-- ---------------------------------------------------------------------------
create table if not exists pages (
  id serial primary key,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  layout text not null default 'standard',
  blocks jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Navigation links — the top-level bar and the mega-menu columns. Every entry
-- is admin-managed from the atelier (label, destination, group, enabled, order).
-- ---------------------------------------------------------------------------
create table if not exists nav_links (
  id serial primary key,
  label text not null,
  href text not null,
  group_name text not null default 'Principal',
  mega_key text,
  kind text not null default 'link',
  external boolean not null default false,
  enabled boolean not null default true,
  sort_order integer not null default 0
);

-- ---------------------------------------------------------------------------
-- Homepage sections — reorderable and individually toggleable. A section with
-- enabled = false never renders on the public site.
-- ---------------------------------------------------------------------------
create table if not exists sections (
  id serial primary key,
  key text not null unique,
  title text not null default '',
  enabled boolean not null default true,
  sort_order integer not null default 0
);

create index if not exists technologies_sort_idx on technologies (sort_order, id);
create index if not exists pages_sort_idx on pages (sort_order, id);
create index if not exists nav_links_sort_idx on nav_links (group_name, sort_order, id);
create index if not exists sections_sort_idx on sections (sort_order, id);

-- ---------------------------------------------------------------------------
-- Seed: homepage sections (ordered), navigation, and the AIME technologies.
-- Existing site_content / projects / journal rows are untouched.
-- ---------------------------------------------------------------------------
insert into sections (key, title, sort_order) values
  ('aime-os', 'AIME OS', 1),
  ('dossiers', 'Dossiers intelligents', 2),
  ('ai-me', 'AI + ME', 3),
  ('technologies', 'Technologies', 4),
  ('artothèque', 'Artothèque', 5),
  ('manifesto', 'Manifeste', 6),
  ('participation', 'Participation', 7)
on conflict (key) do nothing;

insert into nav_links (label, href, group_name, mega_key, kind, external, sort_order) values
  ('AIME®', '/', 'Principal', NULL, 'link', false, 1),
  ('AIME OS', '/aime-os', 'Principal', 'aime-os', 'link', false, 2),
  ('Applications', '/applications', 'Principal', 'applications', 'link', false, 3),
  ('Métiers', '/metiers', 'Principal', 'metiers', 'link', false, 4),
  ('Technologies', '/technologies', 'Principal', 'technologies', 'link', false, 5),
  ('Artothèque', '/artothèque', 'Principal', 'artothèque', 'link', false, 6),
  ('Manifeste', '/#manifeste', 'Principal', NULL, 'link', false, 7),
  ('Participer', '/#participer', 'Principal', NULL, 'link', false, 8),
  ('Assistance', '/assistance', 'Principal', NULL, 'link', false, 9),
  ('Recherche', '/recherche', 'Principal', NULL, 'link', false, 10),
  ('Compte', '/compte', 'Principal', NULL, 'link', false, 11)
on conflict do nothing;

-- AIME moteurs et recherches — présentés comme technologies avec une identité
-- visuelle propre. Les textes restent des descriptions, pas des promesses.
insert into technologies (slug, name, tagline, category, color, principle, utility, mechanism, applications, limits, demo, development_state, sort_order) values
  (
    'ai-me', 'AI + ME', 'Comprendre. Créer. Mémoriser.', 'Moteur', '#61E9C8',
    'Une articulation entre une intelligence qui comprend et une mémoire qui conserve.',
    'Proposer une boucle courte : lire, créer, retenir — sans perdre le fil.',
    'AI interprète une intention ; + crée une forme ; ME conserve la trace pour la relire.',
    '["AIME OS","Dossiers intelligents","Applications"]'::jsonb,
    'Le mémorising reste une hypothèse tant qu’il ne repose pas sur des usages réels.',
    '', 'Recherche', 1
  ),
  (
    'prisme', 'PRISME', 'Rendre un même geste sous plusieurs angles.', 'Moteur', '#50BFFF',
    'Un prisme décompose une intention en facettes, chacune orientée vers un usage.',
    'Voir un projet sous ses dimensions sans les dissoudre dans une interface unique.',
    'Une intention en entrée, des facettes en sortie, une lecture qui peut se recentrer.',
    '["Applications","Artothèque"]'::jsonb,
    'Le découpage est une métaphore de travail, pas une garantie de résultat.',
    '', 'Recherche', 2
  ),
  (
    'genesis', 'GENESIS', 'Donner naissance à une forme avant qu’elle soit utile.', 'Recherche', '#B5A2FF',
    'Une recherche sur la genèse des objets numériques, avant leur fonction.',
    'Explorer comment une forme émerge avant qu’on ne lui assigne un usage.',
    'Générations de formes, explorations, retours sur ce qui emerge.',
    '["Artothèque","Prototypes"]'::jsonb,
    'Phase de recherche : aucune promesse de production.',
    '', 'Recherche', 3
  ),
  (
    'autopilot', 'AUTOPILOT', 'Gardez le cap, sans piloter à votre place.', 'Moteur', '#F68BC9',
    'Un pilotage qui maintient une trajectoire sans imposer chaque geste.',
    'Réduire la charge de pilotage sur les tâches répétitives.',
    'Une trajectoire entretenue, une supervision humaine restée possible.',
    '["AIME OS","Dossiers intelligents"]'::jsonb,
    'Ne remplace pas une décision ; il n’a pas encore été éprouvé sur la durée.',
    '', 'Hypothèse', 4
  ),
  (
    'convergence', 'CONVERGENCE', 'Faire se parler des services qui restent distincts.', 'Architecture', '#61E9C8',
    'Une convergence qui fait parler des ateliers distincts sans les fondre.',
    'Garder des services séparés tout en partageant une langue.',
    'Un socle commun, des ateliers spécifiques, une intégration mesurée.',
    '["AIME OS","Technologies"]'::jsonb,
    'La convergence reste une direction ; chaque service garde son autonomie.',
    '', 'Recherche', 5
  ),
  (
    'memoire', 'MÉMOIRE', 'Déposer des traces sans les figer.', 'Moteur', '#B5A2FF',
    'Une mémoire qui conserve sans monumentaliser.',
    'Garder le fil d’un projet, d’un événement, d’une création.',
    'Des traces datées, reliables, reprisables et laissées inachevées si besoin.',
    '["AIME OS","Dossiers intelligents","Artothèque"]'::jsonb,
    'Une trace n’est pas une archive pérenne ; la durée n’est pas garantie.',
    '', 'En développement', 6
  ),
  (
    'formules', 'FORMULES', 'Des formules courtes pour des gestes justes.', 'Moteur', '#50BFFF',
    'Encapsuler une intention récurrente dans une formule lisible.',
    'Réduire la surface d’un geste à l’essentiel.',
    'Une formule en entrée, une action en sortie, une lisibilité maintenue.',
    '["Applications","AIME OS"]'::jsonb,
    'Une formule est un raccourci ; elle ne couvre pas tous les usages.',
    '', 'Recherche', 7
  ),
  (
    'agentic-design-system', 'AGENTIC DESIGN SYSTEM', 'Une langue partagée entre intelligence et interface.', 'Architecture', '#F68BC9',
    'Un système de design agentique : des règles partagées entre les agents et l’interface.',
    'Garder une cohérence visuelle et sémantique quand une intelligence compose.',
    'Des règles explicites, une interface qui les reçoit, une cohérence vérifiable.',
    '["AIME OS","Applications"]'::jsonb,
    'Le système est un cadre ; sa mise en œuvre reste en développement.',
    '', 'En développement', 8
  ),
  (
    'cadran-radial', 'CADRAN RADIAL', 'Un cadran pour voir l’ensemble d’un geste.', 'Moteur', '#50BFFF',
    'Une vue radiale qui donne la vision d’ensemble d’une intention.',
    'Se repérer dans la multiplicité d’un projet en un seul regard.',
    'Un centre, des branches, une lecture qui peut se détailler.',
    '["AIME OS","Dossiers intelligents"]'::jsonb,
    'Le cadran est une représentation ; il n’épuise pas un projet.',
    '', 'Hypothèse', 9
  )
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Seed: editable section copy for the new homepage (§4). Original manifeste /
-- hero / participation content is untouched.
-- ---------------------------------------------------------------------------
insert into site_content (key, value) values
  ('aime_os_title', E'L\'ordinateur que vous auriez aimé avoir.'),
  ('aime_os_description', 'Un environnement numérique qui s''adapte à votre quotidien, à vos projets et à votre manière de travailler.'),
  ('aime_os_visual', ''),
  ('aime_os_discover', 'Découvrir'),
  ('aime_os_compose', 'Composer mon bureau'),
  ('dossiers_title', E'Donnez-lui un nom.\nIl vous propose la suite.'),
  ('dossiers_description', 'Renommer un dossier fait apparaître, progressivement, les dossiers qui lui sont liés : invités, prestataires, budget, planning, musique et mini-site.'),
  ('dossiers_visual', ''),
  ('ai_me_title', 'Trois gestes. Une infinité de possibilités.'),
  ('ai_me_description', 'AI comprend. + crée. ME mémorise.'),
  ('ai_me_visual', ''),
  ('technologies_title', 'Toute cette intelligence. En toute simplicité.'),
  ('technologies_description', 'Les moteurs et recherches AIME, présentés avec leur principe, leur utilité, leur fonctionnement et leur état réel.'),
  ('artothèque_title', 'Des créations qui évoluent avec vous.'),
  ('artothèque_description', 'Créations, applications, expérimentations, prototypes et possibilités de participation.'),
  ('artothèque_visual', ''),
  ('metiers_title', 'Retrouvez votre quotidien.'),
  ('metiers_description', 'Chaque métier reconnaît ses besoins et les outils AIME qui y répondent, réellement disponibles ou envisagés.')
on conflict (key) do nothing;
