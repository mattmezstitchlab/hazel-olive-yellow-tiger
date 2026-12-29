-- AIME Wedding — additive schema. Existing AIME content and auth are untouched.
-- Wedding data is scoped by wedding_id and verified membership on the server.

create table if not exists wedding_templates (
  slug text primary key,
  name text not null,
  tagline text not null default '',
  description text not null default '',
  config jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists weddings (
  id text primary key,
  owner_id text not null,
  slug text unique,
  template_slug text not null default 'eternite',
  status text not null default 'draft' check (status in ('draft', 'published')),
  data jsonb not null default '{}'::jsonb,
  revision integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table if not exists wedding_members (
  wedding_id text not null references weddings(id) on delete cascade,
  user_id text not null,
  email text not null default '',
  role text not null check (role in ('couple', 'vendor', 'witness', 'organizer', 'admin')),
  vendor_id text,
  status text not null default 'active' check (status in ('active', 'revoked')),
  invited_by text,
  created_at timestamptz not null default now(),
  primary key (wedding_id, user_id)
);

create table if not exists wedding_invitations (
  id text primary key,
  wedding_id text not null references weddings(id) on delete cascade,
  email text not null default '',
  role text not null check (role in ('guest', 'vendor', 'witness', 'organizer', 'admin')),
  guest_id text,
  vendor_id text,
  token_hash text not null unique,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  expires_at timestamptz,
  invited_by text,
  created_at timestamptz not null default now()
);

create table if not exists wedding_versions (
  id bigserial primary key,
  wedding_id text not null references weddings(id) on delete cascade,
  revision integer not null,
  data jsonb not null,
  created_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists wedding_activity (
  id bigserial primary key,
  wedding_id text not null references weddings(id) on delete cascade,
  actor_id text not null,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists weddings_owner_idx on weddings(owner_id, updated_at desc);
create index if not exists weddings_slug_idx on weddings(slug) where slug is not null;
create index if not exists wedding_members_user_idx on wedding_members(user_id, status);
create index if not exists wedding_invitations_token_idx on wedding_invitations(token_hash);
create index if not exists wedding_invitations_wedding_idx on wedding_invitations(wedding_id, status);
create index if not exists wedding_versions_wedding_idx on wedding_versions(wedding_id, revision desc);
create unique index if not exists wedding_versions_revision_idx on wedding_versions(wedding_id, revision);
create index if not exists wedding_activity_wedding_idx on wedding_activity(wedding_id, created_at desc);
