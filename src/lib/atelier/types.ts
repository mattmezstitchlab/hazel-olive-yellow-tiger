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

export type PublicSite = {
  projects: Project[];
  journal: JournalEntry[];
  content: Record<string, string>;
};

export type AtelierBundle = PublicSite & {
  contributions: Contribution[];
};
