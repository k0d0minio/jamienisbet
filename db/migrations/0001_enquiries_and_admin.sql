-- The contact enquiries and the admin login (JAM-665).
-- A migration file never changes after it is on main: add a new file (scripts/check-migrations.ts).

create table enquiries (
  id         bigint generated always as identity primary key,
  name       text not null check (length(name) between 1 and 100),
  email      text not null check (length(email) between 3 and 320),
  message    text not null check (length(message) between 1 and 4000),
  service    text,
  language   text not null,
  status     text not null default 'new'
             check (status in ('new', 'read', 'answered', 'archived')),
  created_at timestamptz not null default now()
);

create index enquiries_created_at_idx on enquiries (created_at desc);

create table admin_users (
  id            bigint generated always as identity primary key,
  email         text not null unique check (email = lower(email)),
  password_hash text not null,
  role          text not null check (role in ('admin', 'viewer')),
  created_at    timestamptz not null default now()
);

-- The session cookie holds a random token. The table holds only its SHA-256 hash.
create table admin_sessions (
  token_hash text primary key,
  user_id    bigint not null references admin_users (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index admin_sessions_user_id_idx on admin_sessions (user_id);
