-- ════════════════════════════════════════════════════════════════
-- Lemmacorp CRM — schéma Supabase (Postgres)
-- Objets : profils, entreprises, personnes, produits, opportunités,
-- tâches, activités, coûts, vues enregistrées.
-- Sécurité : RLS par rôle (associe / commercial).
-- ════════════════════════════════════════════════════════════════

-- ── Types ────────────────────────────────────────────────────────
create type user_role     as enum ('associe', 'commercial');
create type deal_stage    as enum ('lead', 'contact', 'demo', 'propal', 'won', 'lost');
create type deal_priority as enum ('urgent', 'high', 'normal', 'low');
create type activity_kind as enum ('note', 'stage_change', 'call', 'email', 'meeting', 'system');

-- ── Profils (1 par utilisateur auth) ─────────────────────────────
create table profiles (
  id          uuid primary key references auth.users on delete cascade,
  full_name   text not null,
  role        user_role not null default 'commercial',
  avatar_color text not null default '#4763d6',
  created_at  timestamptz not null default now()
);

create or replace function is_associe() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'associe');
$$;

-- ── Référentiels ─────────────────────────────────────────────────
create table products (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  position   int  not null default 0,
  archived   boolean not null default false
);

-- Probabilités de closing par étape (modifiables par les associés)
create table stage_settings (
  stage       deal_stage primary key,
  label       text not null,
  color       text not null,
  probability numeric(3,2) not null check (probability between 0 and 1),
  position    int not null
);
insert into stage_settings values
  ('lead',    'Nouveau lead', '#8f97a6', 0.10, 0),
  ('contact', 'Contacté',     '#0ea5e9', 0.20, 1),
  ('demo',    'Démo',         '#8b5cf6', 0.40, 2),
  ('propal',  'Proposition',  '#f97316', 0.60, 3),
  ('won',     'Gagné',        '#22c55e', 1.00, 4),
  ('lost',    'Perdu',        '#ef4444', 0.00, 5);

-- ── Entreprises & personnes ──────────────────────────────────────
create table companies (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  sector     text,
  city       text,
  website    text,
  owner_id   uuid references profiles on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on companies (lower(name));

create table people (
  id         uuid primary key default gen_random_uuid(),
  company_id uuid references companies on delete set null,
  full_name  text not null,
  job_title  text,
  email      text,
  phone      text,
  created_at timestamptz not null default now()
);
create index on people (company_id);

-- ── Opportunités ─────────────────────────────────────────────────
create table deals (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references companies on delete cascade,
  contact_id   uuid references people on delete set null,
  product_id   uuid references products on delete set null,
  owner_id     uuid references profiles on delete set null,     -- null = lead non attribué
  stage        deal_stage not null default 'lead',
  priority     deal_priority not null default 'normal',
  value        numeric(12,2) not null default 0,                -- € par an
  source       text,
  next_action  text,
  due_date     date,
  lost_reason  text,
  closed_at    date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on deals (stage);
create index on deals (owner_id);
create index on deals (due_date);

-- ── Tâches ───────────────────────────────────────────────────────
create table tasks (
  id          uuid primary key default gen_random_uuid(),
  deal_id     uuid references deals on delete cascade,
  company_id  uuid references companies on delete cascade,
  assignee_id uuid references profiles on delete set null,
  title       text not null,
  due_date    date,
  priority    deal_priority not null default 'normal',
  done        boolean not null default false,
  done_at     timestamptz,
  position    int not null default 0,
  created_at  timestamptz not null default now()
);
create index on tasks (assignee_id, done, due_date);

-- ── Activités (fil) ──────────────────────────────────────────────
create table activities (
  id         uuid primary key default gen_random_uuid(),
  deal_id    uuid references deals on delete cascade,
  company_id uuid references companies on delete cascade,
  author_id  uuid references profiles on delete set null,
  kind       activity_kind not null default 'note',
  body       text not null,
  meta       jsonb,                                            -- ex. {"from":"contact","to":"demo"}
  created_at timestamptz not null default now()
);
create index on activities (deal_id, created_at desc);

-- ── Coûts (associés uniquement) ──────────────────────────────────
create table costs (
  id       uuid primary key default gen_random_uuid(),
  label    text not null,
  amount   numeric(12,2) not null,
  month    date not null,                                      -- 1er du mois
  category text not null default 'Autre'
);

-- ── Vues enregistrées ────────────────────────────────────────────
create table saved_views (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references profiles on delete cascade,
  name      text not null,
  view_type text not null check (view_type in ('liste','tableau','calendrier','table')),
  config    jsonb not null default '{}'                       -- filtres, tri, regroupement, colonnes
);

-- ════════════════════════════════════════════════════════════════
-- Automatisations
-- ════════════════════════════════════════════════════════════════

-- updated_at automatique
create or replace function touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger deals_touch     before update on deals     for each row execute function touch();
create trigger companies_touch before update on companies for each row execute function touch();

-- Journal de changement de statut + date de signature + tâches auto
create or replace function on_stage_change() returns trigger language plpgsql security definer as $$
declare l_from text; l_to text;
begin
  if new.stage is distinct from old.stage then
    select label into l_from from stage_settings where stage = old.stage;
    select label into l_to   from stage_settings where stage = new.stage;
    insert into activities (deal_id, author_id, kind, body, meta)
    values (new.id, auth.uid(), 'stage_change', 'Statut : ' || l_from || ' → ' || l_to,
            jsonb_build_object('from', old.stage, 'to', new.stage));

    if new.stage = 'won' then new.closed_at = current_date; end if;

    if new.stage = 'demo' then
      insert into tasks (deal_id, assignee_id, title, due_date)
      values (new.id, new.owner_id, 'Préparer la démo', coalesce(new.due_date - 1, current_date + 1));
    elsif new.stage = 'propal' then
      insert into tasks (deal_id, assignee_id, title, due_date)
      values (new.id, new.owner_id, 'Relancer la proposition', current_date + 3);
    end if;
  end if;
  return new;
end $$;
create trigger deals_stage before update of stage on deals for each row execute function on_stage_change();

-- Date de fin de tâche
create or replace function on_task_done() returns trigger language plpgsql as $$
begin new.done_at = case when new.done then coalesce(old.done_at, now()) else null end; return new; end $$;
create trigger tasks_done before update of done on tasks for each row execute function on_task_done();

-- ════════════════════════════════════════════════════════════════
-- Indicateurs (associés uniquement)
-- ════════════════════════════════════════════════════════════════
create or replace view kpi_global with (security_invoker = true) as
select
  coalesce(sum(d.value) filter (where d.stage = 'won'), 0)                               as ca_signe,
  coalesce(sum(d.value * s.probability) filter (where d.stage not in ('won','lost')), 0)  as pipeline_pondere,
  count(*) filter (where d.stage = 'won')::numeric
    / nullif(count(*) filter (where d.stage in ('won','lost')), 0)                        as taux_closing,
  (select coalesce(sum(amount), 0) from costs)                                           as couts
from deals d join stage_settings s on s.stage = d.stage
where is_associe();

-- ════════════════════════════════════════════════════════════════
-- Row Level Security
-- ════════════════════════════════════════════════════════════════
alter table profiles       enable row level security;
alter table products       enable row level security;
alter table stage_settings enable row level security;
alter table companies      enable row level security;
alter table people         enable row level security;
alter table deals          enable row level security;
alter table tasks          enable row level security;
alter table activities     enable row level security;
alter table costs          enable row level security;
alter table saved_views    enable row level security;

-- Profils : tout le monde lit l'équipe ; chacun modifie son nom ; les associés gèrent les rôles
create policy profiles_read   on profiles for select to authenticated using (true);
create policy profiles_self   on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin  on profiles for all    to authenticated using (is_associe()) with check (is_associe());

-- Un commercial ne peut pas changer son propre rôle
create or replace function guard_role() returns trigger language plpgsql as $$
begin
  if new.role is distinct from old.role and not is_associe() then
    raise exception 'Seul un associé peut changer un rôle';
  end if;
  return new;
end $$;
create trigger profiles_guard_role before update of role on profiles for each row execute function guard_role();

-- Référentiels : lecture pour tous, écriture associés
create policy products_read  on products for select to authenticated using (true);
create policy products_write on products for all    to authenticated using (is_associe()) with check (is_associe());
create policy stages_read    on stage_settings for select to authenticated using (true);
create policy stages_write   on stage_settings for all    to authenticated using (is_associe()) with check (is_associe());

-- Entreprises & personnes : lecture et création pour tous ; suppression associés
create policy companies_read   on companies for select to authenticated using (true);
create policy companies_insert on companies for insert to authenticated with check (true);
create policy companies_update on companies for update to authenticated using (is_associe() or owner_id = auth.uid() or owner_id is null);
create policy companies_delete on companies for delete to authenticated using (is_associe());
create policy people_read   on people for select to authenticated using (true);
create policy people_write  on people for insert to authenticated with check (true);
create policy people_update on people for update to authenticated using (true);
create policy people_delete on people for delete to authenticated using (is_associe());

-- Opportunités : associés tout ; commercial = les siennes + leads non attribués
create policy deals_read on deals for select to authenticated
  using (is_associe() or owner_id = auth.uid() or owner_id is null);
create policy deals_insert on deals for insert to authenticated
  with check (is_associe() or owner_id = auth.uid() or owner_id is null);
create policy deals_update on deals for update to authenticated
  using (is_associe() or owner_id = auth.uid() or owner_id is null)
  with check (is_associe() or owner_id = auth.uid());
create policy deals_delete on deals for delete to authenticated using (is_associe());

-- Tâches : associés tout ; commercial = assignées à lui ou liées à ses deals
create policy tasks_rw on tasks for all to authenticated
  using (is_associe() or assignee_id = auth.uid()
         or exists (select 1 from deals d where d.id = tasks.deal_id and d.owner_id = auth.uid()))
  with check (is_associe() or assignee_id = auth.uid()
         or exists (select 1 from deals d where d.id = tasks.deal_id and d.owner_id = auth.uid()));

-- Activités : lecture selon le deal ; on écrit en son nom
create policy activities_read on activities for select to authenticated
  using (is_associe() or exists (select 1 from deals d where d.id = activities.deal_id and (d.owner_id = auth.uid() or d.owner_id is null)));
create policy activities_insert on activities for insert to authenticated
  with check (author_id = auth.uid());

-- Coûts : associés uniquement
create policy costs_associes on costs for all to authenticated using (is_associe()) with check (is_associe());

-- Vues enregistrées : chacun les siennes
create policy views_own on saved_views for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Temps réel
alter publication supabase_realtime add table deals, tasks, activities;
