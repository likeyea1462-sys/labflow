create type public.task_priority as enum ('high','normal','low');
create type public.personal_task_status as enum ('planned','in_progress','completed');

create table public.personal_tasks (
  id uuid primary key default gen_random_uuid(), lab_id uuid not null references public.labs on delete cascade,
  owner_id uuid not null references public.profiles on delete cascade, assigned_by uuid references public.profiles,
  project_id uuid references public.projects on delete set null, title text not null, description text,
  priority public.task_priority not null default 'normal', status public.personal_task_status not null default 'planned',
  starts_on date, due_on date, professor_feedback text, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(), lab_id uuid not null references public.labs on delete cascade,
  owner_id uuid not null references public.profiles on delete cascade, category text not null, title text not null,
  description text, starts_on date, ends_on date, skills text[] default '{}', featured boolean default false,
  is_public boolean default false, source_type text, source_id uuid, link text, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table public.portfolio_attachments (
  id uuid primary key default gen_random_uuid(), item_id uuid not null references public.portfolio_items on delete cascade,
  storage_path text not null, media_type text, created_at timestamptz default now()
);
alter table public.personal_tasks enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.portfolio_attachments enable row level security;
create policy "student owns personal tasks" on public.personal_tasks for select using (owner_id=auth.uid() or public.has_lab_role(lab_id,array['professor','admin']::public.lab_role[]));
create policy "student edits personal tasks" on public.personal_tasks for all using (owner_id=auth.uid()) with check (owner_id=auth.uid() and public.is_lab_member(lab_id));
create policy "professor assigns tasks" on public.personal_tasks for insert with check (assigned_by=auth.uid() and public.has_lab_role(lab_id,array['professor']::public.lab_role[]));
create policy "owner manages portfolio" on public.portfolio_items for all using (owner_id=auth.uid()) with check (owner_id=auth.uid() and public.is_lab_member(lab_id));
create policy "lab sees shared portfolio" on public.portfolio_items for select using (is_public and public.is_lab_member(lab_id));
create policy "owner manages attachments" on public.portfolio_attachments for all using (exists(select 1 from public.portfolio_items p where p.id=item_id and p.owner_id=auth.uid()));
