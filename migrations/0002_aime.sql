create table if not exists site_content (
  key text primary key,
  value text not null default ''
);

create table if not exists projects (
  id serial primary key,
  slug text not null unique,
  title text not null,
  category text not null,
  year text not null,
  status text not null,
  image_url text not null default '',
  description text not null default '',
  content jsonb not null default '{}'::jsonb,
  size text not null default 'square',
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0
);

create table if not exists journal (
  id serial primary key,
  title text not null,
  body text not null default '',
  image_url text not null default '',
  created_at timestamptz not null default now(),
  project_id integer references projects (id) on delete set null,
  published boolean not null default false
);

create table if not exists contributions (
  id serial primary key,
  name text not null,
  email text not null,
  skill text not null default '',
  project text not null default '',
  message text not null,
  consent boolean not null default false,
  private boolean not null default true,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists projects_sort_idx on projects (sort_order, id);
create index if not exists journal_created_idx on journal (created_at desc);

insert into site_content (key, value) values
  ('hero_title', E'LE MONDE\nAIME'),
  ('hero_subtitle', 'Imaginer autrement. Construire ensemble.'),
  ('hero_role', 'Matthieu Lecointre — artiste, concepteur et directeur artistique'),
  ('hero_question', 'Et si le véritable progrès consistait à nous rendre du temps ?'),
  ('hero_image', ''),
  ('portrait_image', ''),
  ('manifesto_title', E'J''ai voulu changer les choses.\nEt ces choses m''ont changé.'),
  ('manifesto', $m$AIME est une recherche ouverte : Architecture Intelligente de la Mémoire Ensemble.

Je cherche des formes où l’art, le design et la technique rendent du temps, plutôt qu’ils n’en prennent. Moins d’interfaces qui commandent. Plus d’outils qui laissent vivre.

Rien ici n’est un catalogue de produits finis. Ce sont des hypothèses — mémoire, musique, événements, intermittence, orchestration du temps — publiées pour être questionnées.

Une plateforme. Plusieurs services. Une vision partagée.$m$),
  ('manifesto_quote', E'Moins de complexité.\nPlus de temps pour vivre.'),
  ('participation_title', E'La recherche\nse fait à plusieurs.'),
  ('participation_intro', 'Une problématique, un prototype à tester, une compétence, une collaboration. Le message reste privé : il ne paraît pas sur le site.')
on conflict (key) do nothing;

insert into projects (slug, title, category, year, status, description, content, size, featured, published, sort_order)
values
  (
    'aime',
    'AIME',
    'Architecture numérique',
    '2024',
    'Recherche',
    'Une plateforme, plusieurs services, une vision partagée.',
    $j${"context":"Tenir ensemble des services qui se parlent, sans les dissoudre dans une même interface.","process":"Partir des usages réels — mémoire, événement, création — et chercher la structure commune.","mechanism":"Un socle, des ateliers distincts, une langue visuelle partagée.","limits":"La plateforme reste une hypothèse tant que chaque service n’a pas trouvé sa juste place.","next":"Clarifier ce qui est commun et ce qui doit rester singulier.","skills":"Architecture, design d’interface, écriture."}$j$::jsonb,
    'wide', true, true, 1
  ),
  (
    'hors-loge',
    'HORS LOGE',
    'Expérimentations',
    '2025',
    'Prototype',
    'Un système pour orchestrer le temps, plutôt que le remplir.',
    $j${"context":"Le temps se fragmente entre outils qui ne se connaissent pas.","process":"Dessiner une loge hors les murs : ce qui compte, ce qui attend, ce qui peut se taire.","mechanism":"Une lecture du jour qui distingue l’urgence fabriquée du geste juste.","limits":"Un prototype n’est pas une méthode de vie.","next":"Le faire tenir sur la durée, sans ajouter de complexité.","skills":"Conception, rythme, interface."}$j$::jsonb,
    'portrait', true, true, 2
  ),
  (
    'aime-wedding',
    'AIME Wedding',
    'UX/UI',
    '2025',
    'Expérimentation',
    'Des mini-sites de mariage qui restent des objets éditoriaux, pas des formulaires.',
    $j${"context":"Un mariage est une mémoire en train de s’écrire, pas un tunnel de réservation.","process":"Réduire les écrans au geste utile : la date, les gens, le ton.","mechanism":"Une page partageable, un calendrier, une écriture à deux.","limits":"Chaque cérémonie demande sa voix. Le modèle ne doit pas l’écraser.","next":"Éprouver la forme avec de vrais usages.","skills":"Direction artistique, UX, édition."}$j$::jsonb,
    'square', false, true, 3
  ),
  (
    'aime-sax',
    'AIME SAX',
    'Musique',
    '2025',
    'Recherche',
    'L’agenda et la présence d’un saxophoniste, tenus comme une recherche, pas comme une vitrine.',
    $j${"context":"La musique circule mal dès qu’on la range dans un portfolio générique.","process":"Chercher une page qui donne le calendrier, le son, et le silence entre les deux.","mechanism":"Dates, lieux, extraits — rien qui ne serve pas l’écoute.","limits":"La forme est encore une hypothèse de scène.","next":"Relier l’agenda réel sans alourdir la page.","skills":"Musique, édition, interface."}$j$::jsonb,
    'square', false, true, 4
  ),
  (
    'aime-507',
    'AIME 507',
    'Société',
    '2025',
    'Recherche',
    'Accompagner le passage vers l’intermittence du spectacle, sans jargon administratif.',
    $j${"context":"Les démarches sont réelles. Le langage qui les décrit éloigne souvent celles et ceux qui en ont besoin.","process":"Traduire le cadre en étapes lisibles, sans prétendre remplacer le droit.","mechanism":"Un fil clair : ce qui est fait, ce qui manque, ce qui peut attendre.","limits":"Ce n’est pas un conseil juridique. C’est une aide à s’orienter.","next":"Vérifier chaque formulation avec les textes en vigueur.","skills":"Écriture, service public, design d’information."}$j$::jsonb,
    'small', false, true, 5
  ),
  (
    'aime-timeline',
    'AIME Timeline',
    'Mémoire',
    '2024',
    'Hypothèse',
    'Une ligne de temps pour déposer des traces sans les figer.',
    $j${"context":"La mémoire numérique se disperse ou se monumentalise. Entre les deux, peu d’outils.","process":"Imaginer une chronologie que l’on peut reprendre, annoter, laisser inachevée.","mechanism":"Des fragments datés, reliés sans hiérarchie forcée.","limits":"L’hypothèse n’a pas encore de prototype public.","next":"Un premier fil, court, avec de vraies archives.","skills":"Archives, narration, interface."}$j$::jsonb,
    'wide', false, true, 6
  )
on conflict (slug) do nothing;

insert into journal (title, body, published, created_at)
select
  'Ouvrir la recherche, fermer l’atelier',
  $j$Le site reste lisible par tout le monde. L’atelier, lui, n’appartient qu’à une adresse : c’est là que les textes, le hero, les projets et le journal se réécrivent. Rien de privé ne doit traverser la vitrine.$j$,
  true,
  timestamptz '2025-11-12 09:00:00+00'
where not exists (select 1 from journal where title = 'Ouvrir la recherche, fermer l’atelier');

insert into journal (title, body, published, created_at)
select
  'Le temps comme matière',
  $j$HORS LOGE part d’un constat simple : les outils de productivité remplissent la journée, ils ne la rendent pas. La recherche consiste à enlever, pas à ajouter un tableau de plus.$j$,
  true,
  timestamptz '2025-12-02 18:30:00+00'
where not exists (select 1 from journal where title = 'Le temps comme matière');
