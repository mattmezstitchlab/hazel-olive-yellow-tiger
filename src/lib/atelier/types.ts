export type ProjectContent = {
  context?: string;
  process?: string;
  mechanism?: string;
  limits?: string;
  next?: string;
  skills?: string;
  link?: string;
  video?: string;
  gallery?: string[];
  submitted_by?: string;
  submitted_email?: string;
  // — enriched presentation blocks (§6), all optional —
  vision?: string;
  problématique?: string;
  fonctionnalités?: string;
  technologies?: string;
  évolution?: string;
  historique?: string;
  estimation?: string;
  objectif?: string;
  faq?: string;
  comparaison?: string;
  // — artothèque (§8) —
  modalité?: string;
  entrée?: string;
};

export type Project = {
  id: number;
  slug: string;
  title: string;
  category: string;
  year: string;
  status: string;
  image_url: string;
  description: string;
  content: ProjectContent;
  size: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

export type JournalEntry = {
  id: number;
  title: string;
  body: string;
  image_url: string;
  created_at: string;
  project_id: number | null;
  published: boolean;
};

export type Contribution = {
  id: number;
  name: string;
  email: string;
  skill: string;
  project: string;
  message: string;
  read: boolean;
  created_at: string;
};

// — Technologies AIME (§7) —
export type Technology = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  color: string;
  principle: string;
  utility: string;
  mechanism: string;
  applications: string[];
  limits: string;
  demo: string;
  development_state: string;
  sort_order: number;
  published: boolean;
};

// — Navigation (§3) —
export type NavLink = {
  id: number;
  label: string;
  href: string;
  group_name: string;
  mega_key: string | null;
  kind: string;
  external: boolean;
  enabled: boolean;
  sort_order: number;
};

// — Homepage sections (§4) — reorderable & toggleable —
export type Section = {
  id: number;
  key: string;
  title: string;
  enabled: boolean;
  sort_order: number;
};

// — Admin-managed pages (§6) — an ordered list of content blocks —
export type PageBlock = {
  type: string;
  title?: string;
  body?: string;
  image?: string;
  video?: string;
  items?: string[];
  link?: string;
};

export type Page = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  layout: string;
  blocks: PageBlock[];
  published: boolean;
  sort_order: number;
};

export type PublicSite = {
  projects: Project[];
  journal: JournalEntry[];
  content: Record<string, string>;
  technologies: Technology[];
  nav: NavLink[];
  sections: Section[];
};

export type AtelierBundle = PublicSite & {
  contributions: Contribution[];
  pages: Page[];
};
