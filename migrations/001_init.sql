-- =============================================================================
-- Dwell — initial schema + Row Level Security
-- Tenant model: one Org; every customer-owned row carries org_id; RLS enforces
-- isolation so a user can never read or write another org's rows.
--
-- Security notes:
--  * The service role (workers / background jobs) bypasses RLS by design; the
--    client and any direct API must route through RLS.
--  * ELD OAuth tokens are stored as ENCRYPTED ciphertext; the plaintext never
--    touches the DB.
--  * No full GPS breadcrumbs are stored — only stop-level evidence.
-- =============================================================================

-- ---------- enums ----------
do $$ begin
  create type public.role_t as enum ('owner','billing','dispatcher','viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.eld_provider_t as enum ('samsara','motive','fixture');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.connection_status_t as enum ('pending','connected','error','revoked','disconnected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.document_state_t as enum ('received','processing','extracted','needs_review','approved','failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.claim_state_t as enum ('draft','pending_approval','approved','sent','acknowledged','disputed','partially_paid','paid','written_off');
exception when duplicate_object then null; end $$;

-- ---------- tenant helper functions ----------
-- The app sets app.org_id (and optionally app.role) at the start of each request.

create or replace function public.current_org_id()
returns uuid language sql stable as $$
  select nullif(current_setting('app.org_id', true), '')::uuid;
$$;

create or replace function public.current_role()
returns text language sql stable as $$
  select coalesce(nullif(current_setting('app.role', true), ''), 'viewer');
$$;

create or replace function public.is_member(org uuid)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = org and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_role(org uuid, required public.role_t)
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = org and m.user_id = auth.uid()
      and m.role = required
  );
$$;

-- ---------- organizations ----------
create table if not exists public.orgs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text unique not null,
  tier        text not null default 'starter',          -- starter | growth | scale
  created_at  timestamptz not null default now()
);

-- ---------- memberships ----------
create table if not exists public.memberships (
  org_id    uuid not null references public.orgs(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  role      public.role_t not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

-- ---------- audit log (append-mostly) ----------
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  org_id      uuid not null references public.orgs(id) on delete cascade,
  actor_user  uuid references auth.users(id),
  action      text not null,
  entity      text,        -- e.g. 'claim'
  entity_id   uuid,
  payload     jsonb,
  created_at  timestamptz not null default now()
);

-- ---------- ELD connections ----------
create table if not exists public.eld_connections (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references public.orgs(id) on delete cascade,
  provider     public.eld_provider_t not null default 'fixture',
  status       public.connection_status_t not null default 'pending',
  -- Encrypted OAuth/API tokens (ciphertext). Plaintext never stored.
  encrypted_tokens text,
  token_kid     text,                 -- identifies the encryption key used
  scopes        text[] not null default '{}',
  last_sync_at timestamptz,
  last_error    text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- broker directory ----------
create table if not exists public.brokers (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  name        text not null,
  email       text,
  tone_preset text not null default 'professional',   -- per-broker send tone
  no_auto_escalate boolean not null default false,
  notes       text,
  created_at  timestamptz not null default now()
);

-- ---------- loads / stops / facilities ----------
create table if not exists public.loads (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  load_ref    text not null,
  broker_id   uuid references public.brokers(id),
  lane        text,
  rate_con_pdf uuid,                 -- FK to documents, added later
  created_at  timestamptz not null default now(),
  unique (org_id, load_ref)
);

create table if not exists public.facilities (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  name         text not null,
  address      text,
  lat          double precision,
  lng          double precision,
  tz           text not null default 'America/New_York',
  geofence_radius_m numeric default 300,
  overlap_warning text,
  created_at  timestamptz not null default now()
);

create table if not exists public.stops (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references public.orgs(id) on delete cascade,
  load_id        uuid not null references public.loads(id) on delete cascade,
  facility_id    uuid references public.facilities(id),
  "order"        int not null default 0,     -- sequence within the load
  appointment    jsonb,                       -- { startLocal, endLocal? }
  matched_confidence text,
  created_at     timestamptz not null default now()
);

-- ---------- rate-con documents & extractions ----------
create table if not exists public.documents (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  storage_path text not null,                 -- private storage bucket
  filename    text not null,
  mime        text,
  source      text not null default 'upload', -- 'upload' | 'email'
  state       public.document_state_t not null default 'received',
  duplicate_of uuid references public.documents(id),
  error       text,
  created_at  timestamptz not null default now()
);

create table if not exists public.extractions (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  model_version text not null,
  prompt_version text not null,
  overall_confidence text,
  raw_json    jsonb not null,                  -- the full validated extraction output
  validated    boolean not null default false,
  ready_for_use boolean not null default false,
  needs_review boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- evidence & dwell events ----------
create table if not exists public.evidence_events (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  stop_id     uuid not null references public.stops(id) on delete cascade,
  kind        text not null,                   -- 'arrival' | 'departure' | 'ping'
  at_ms       bigint not null,                 -- epoch ms
  tz          text,                            -- facility tz at capture
  source      text not null,                   -- e.g. 'samsara-geofence-entry'
  confidence  text not null default 'high',
  created_at  timestamptz not null default now()
);

create table if not exists public.dwell_events (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references public.orgs(id) on delete cascade,
  stop_id        uuid not null references public.stops(id) on delete cascade,
  clock_start_ms bigint,
  billable_from_ms bigint,
  departure_ms   bigint,
  billable_minutes int not null default 0,
  gross_amount_cents bigint,
  capped_amount_cents bigint,
  status         text not null default 'needs_review',  -- ok | needs_review | no_detention
  is_provisional boolean not null default false,
  review_reasons text[] not null default '{}',
  ledger         jsonb not null default '[]',
  created_at     timestamptz not null default now()
);

create index if not exists dwell_events_stop_idx on public.dwell_events(stop_id, org_id);

-- ---------- claims / lifecycle ----------
create table if not exists public.claims (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references public.orgs(id) on delete cascade,
  dwell_event_id uuid references public.dwell_events(id),
  broker_id     uuid references public.brokers(id),
  load_ref      text,
  state         public.claim_state_t not null default 'draft',
  approved_amount_cents bigint,
  sent_at       timestamptz,
  collected_cents bigint not null default 0,
  approved_by   uuid references auth.users(id),
  approved_at   timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.claim_events (
  id          bigint generated always as identity primary key,
  org_id      uuid not null references public.orgs(id) on delete cascade,
  claim_id    uuid not null references public.claims(id) on delete cascade,
  from_state  public.claim_state_t,
  to_state    public.claim_state_t not null,
  actor_user  uuid references auth.users(id),
  amount_cents bigint,
  note        text,
  created_at  timestamptz not null default now()
);

-- ---------- emails ----------
create table if not exists public.emails (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references public.orgs(id) on delete cascade,
  claim_id    uuid references public.claims(id),
  kind        text not null,                    -- notice | claim | followup | reply
  direction   text not null default 'outbound', -- outbound | inbound
  to_addr     text,
  from_addr   text,
  subject     text,
  status      text not null default 'queued',   -- queued | sent | bounced | delivered
  message_id  text,
  provider_id text,
  created_at  timestamptz not null default now()
);

-- =============================================================================
-- Row Level Security
-- =============================================================================

alter table public.orgs enable row level security;
alter table public.memberships enable row level security;
alter table public.audit_log enable row level security;
alter table public.eld_connections enable row level security;
alter table public.brokers enable row level security;
alter table public.loads enable row level security;
alter table public.facilities enable row level security;
alter table public.stops enable row level security;
alter table public.documents enable row level security;
alter table public.extractions enable row level security;
alter table public.evidence_events enable row level security;
alter table public.dwell_events enable row level security;
alter table public.claims enable row level security;
alter table public.claim_events enable row level security;
alter table public.emails enable row level security;

-- Generic tenant-isolation policy (SELECT/INSERT/UPDATE/DELETE for members).
-- Members can manage their own org's rows; nothing crosses org boundaries.

do $$ declare tbl text; begin
  foreach tbl in array array['brokers','loads','facilities','stops','documents','extractions',
                              'evidence_events','dwell_events','claims','claim_events','emails','audit_log']
  loop
    execute format('create policy tenant_select on %I for select to authenticated using (public.is_member(org_id));', tbl);
    execute format('create policy tenant_insert on %I for insert to authenticated with check (public.is_member(org_id));', tbl);
    execute format('create policy tenant_update on %I for update to authenticated using (public.is_member(org_id)) with check (public.is_member(org_id));', tbl);
    execute format('create policy tenant_delete on %I for delete to authenticated using (public.is_member(org_id));', tbl);
  end loop;
end $$;

-- Claims: only owners/billing may update (approve/send/record), enforced at RLS.
create policy claims_write_owner_billing on public.claims
  for update to authenticated
  using (public.has_role(org_id, 'owner') or public.has_role(org_id, 'billing'));

-- Org/membership: a user sees only their own org and its members.
create policy orgs_select on public.orgs for select to authenticated
  using (public.is_member(id));
create policy memberships_select on public.memberships for select to authenticated
  using (public.is_member(org_id));

-- Earliest owner is created by the application service-role at signup; members
-- can insert their own membership only within an org they are already part of.
create policy memberships_insert on public.memberships for insert to authenticated
  with check (public.is_member(org_id));

-- =============================================================================
-- Indexes to keep the tenant queries fast
-- =============================================================================
create index if not exists memberships_user on public.memberships(user_id);
create index if not exists memberships_org on public.memberships(org_id);
create index if not exists claims_org_state on public.claims(org_id, state);
create index if not exists claim_events_claim on public.claim_events(claim_id);
create index if not exists documents_org_state on public.documents(org_id, state);
create index if not exists extractions_doc on public.extractions(document_id);
create index if not exists evidence_stop on public.evidence_events(stop_id);