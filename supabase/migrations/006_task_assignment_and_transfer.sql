-- Project task assignment and two-step transfer approval.
do $$ begin create type public.transfer_type as enum ('handover','swap'); exception when duplicate_object then null; end $$;
do $$ begin create type public.peer_response as enum ('pending','accepted','rejected'); exception when duplicate_object then null; end $$;
do $$ begin create type public.professor_decision as enum ('not_ready','pending','approved','rejected'); exception when duplicate_object then null; end $$;

alter table public.project_tasks add column if not exists room_id uuid references public.rooms on delete cascade;
alter table public.project_tasks add column if not exists description text;
alter table public.project_tasks add column if not exists priority text not null default 'normal';
alter table public.project_tasks add column if not exists estimated_workload numeric(8,2) not null default 1 check(estimated_workload>0);
alter table public.project_tasks add column if not exists created_by uuid references public.profiles;
alter table public.personal_tasks add column if not exists project_task_id uuid references public.project_tasks on delete set null;
create unique index if not exists personal_tasks_project_task_id_key on public.personal_tasks(project_task_id) where project_task_id is not null;
-- assignee_id is retained for backward compatibility; task_assignments is canonical.

create or replace function public.enforce_personal_task_link() returns trigger
language plpgsql security definer set search_path=public as $$
begin
 if ((tg_op='INSERT' and new.project_task_id is not null)
     or (tg_op='UPDATE' and new.project_task_id is distinct from old.project_task_id))
    and coalesce(current_setting('app.assignment_owner_change',true),'')<>'on' then
  raise exception 'project task link can only be changed by an assignment transaction';
 end if;
 return new;
end $$;
drop trigger if exists personal_task_link_guard on public.personal_tasks;
create trigger personal_task_link_guard before insert or update on public.personal_tasks for each row execute function public.enforce_personal_task_link();

create table if not exists public.task_assignments(
 id uuid primary key default gen_random_uuid(), task_id uuid not null unique references public.project_tasks on delete cascade,
 student_id uuid not null references public.profiles, assigned_by uuid not null references public.profiles,
 version bigint not null default 1, assigned_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.task_transfer_requests(
 id uuid primary key default gen_random_uuid(), task_id uuid not null references public.project_tasks,
 swap_task_id uuid references public.project_tasks, requester_id uuid not null references public.profiles,
 recipient_id uuid not null references public.profiles, transfer_type public.transfer_type not null,
 reason text not null check(length(trim(reason))>0), peer_status public.peer_response not null default 'pending',
 professor_status public.professor_decision not null default 'not_ready', assignment_version bigint not null,
 swap_assignment_version bigint, approved_by uuid references public.profiles, professor_reason text,
 created_at timestamptz not null default now(), processed_at timestamptz,
 check(requester_id<>recipient_id), check((transfer_type='swap')=(swap_task_id is not null))
);
create unique index if not exists one_open_transfer_per_task on public.task_transfer_requests(task_id)
 where peer_status<>'rejected' and professor_status not in ('approved','rejected');
create unique index if not exists one_open_swap_per_task on public.task_transfer_requests(swap_task_id)
 where swap_task_id is not null and peer_status<>'rejected' and professor_status not in ('approved','rejected');
create table if not exists public.task_transfer_history(
 id uuid primary key default gen_random_uuid(), request_id uuid not null references public.task_transfer_requests,
 task_id uuid not null references public.project_tasks, swap_task_id uuid references public.project_tasks,
 from_student_id uuid not null references public.profiles, to_student_id uuid not null references public.profiles,
 approved_by uuid not null references public.profiles, created_at timestamptz not null default now()
);

alter table public.task_assignments enable row level security;
alter table public.task_transfer_requests enable row level security;
alter table public.task_transfer_history enable row level security;
create policy "project participants read assignments" on public.task_assignments for select using(exists(select 1 from project_tasks t where t.id=task_id and public.is_lab_member(t.lab_id)));
create policy "participants read transfers" on public.task_transfer_requests for select using(requester_id=auth.uid() or recipient_id=auth.uid() or exists(select 1 from project_tasks t where t.id=task_id and public.has_lab_role(t.lab_id,array['professor','admin']::public.lab_role[])));
create policy "requester creates transfer" on public.task_transfer_requests for insert with check(requester_id=auth.uid() and professor_status='not_ready' and peer_status='pending' and exists(select 1 from task_assignments a where a.task_id=task_id and a.student_id=auth.uid()));
create policy "participants read transfer history" on public.task_transfer_history for select using(from_student_id=auth.uid() or to_student_id=auth.uid() or exists(select 1 from project_tasks t where t.id=task_id and public.has_lab_role(t.lab_id,array['professor','admin']::public.lab_role[])));
create policy "own notifications insert" on public.notifications for insert with check(user_id=auth.uid());

create or replace function public.respond_task_transfer(request_id uuid, accept boolean) returns public.task_transfer_requests
language plpgsql security definer set search_path=public as $$ declare r task_transfer_requests; task_lab uuid; begin
 select * into r from task_transfer_requests where id=request_id for update;
 if r.id is null or r.recipient_id<>auth.uid() or r.peer_status<>'pending' then raise exception 'transfer cannot be answered'; end if;
 update task_transfer_requests set peer_status=case when accept then 'accepted'::peer_response else 'rejected'::peer_response end,
 professor_status=case when accept then 'pending'::professor_decision else 'not_ready'::professor_decision end,
 processed_at=case when accept then null else now() end where id=r.id returning * into r;
 select lab_id into task_lab from project_tasks where id=r.task_id;
 insert into notifications(lab_id,user_id,type,title,body,route,entity_type,entity_id) values(task_lab,r.requester_id,case when accept then 'transfer_accepted' else 'transfer_rejected' end,case when accept then '업무 토스 요청 수락' else '업무 토스 요청 거절' end,r.reason,'/transfers','task',r.task_id);
 return r; end $$;

create or replace function public.review_task_transfer(request_id uuid, approve boolean, rejection_reason text default null) returns public.task_transfer_requests
language plpgsql security definer set search_path=public as $$ declare r task_transfer_requests; a task_assignments; b task_assignments; task_lab uuid; affected integer; begin
 select * into r from task_transfer_requests where id=request_id for update;
 select lab_id into task_lab from project_tasks where id=r.task_id;
 if r.id is null or r.peer_status<>'accepted' or r.professor_status<>'pending' or not public.has_lab_role(task_lab,array['professor']::public.lab_role[]) then raise exception 'transfer cannot be reviewed'; end if;
 select * into a from task_assignments where task_id=r.task_id for update;
 if a.student_id<>r.requester_id or a.version<>r.assignment_version then raise exception 'assignment changed concurrently'; end if;
 if r.transfer_type='swap' then select * into b from task_assignments where task_id=r.swap_task_id for update; if b.student_id<>r.recipient_id or b.version<>r.swap_assignment_version then raise exception 'swap assignment changed concurrently'; end if; end if;
 if not approve then update task_transfer_requests set professor_status='rejected',approved_by=auth.uid(),professor_reason=rejection_reason,processed_at=now() where id=r.id returning * into r; insert into notifications(lab_id,user_id,type,title,body,route,entity_type,entity_id) values(task_lab,r.requester_id,'transfer_rejected','업무 토스 반려',coalesce(rejection_reason,r.reason),'/transfers','task',r.task_id),(task_lab,r.recipient_id,'transfer_rejected','업무 토스 반려',coalesce(rejection_reason,r.reason),'/transfers','task',r.task_id); return r; end if;
 perform set_config('app.assignment_owner_change','on',true);
 update task_assignments set student_id=r.recipient_id,version=version+1,updated_at=now() where id=a.id;
 update personal_tasks set owner_id=r.recipient_id,updated_at=now() where project_task_id=r.task_id;
 get diagnostics affected=row_count; if affected<>1 then raise exception 'linked personal task not found'; end if;
 if r.transfer_type='swap' then update task_assignments set student_id=r.requester_id,version=version+1,updated_at=now() where id=b.id; update personal_tasks set owner_id=r.requester_id,updated_at=now() where project_task_id=r.swap_task_id; get diagnostics affected=row_count; if affected<>1 then raise exception 'linked swap personal task not found'; end if; end if;
 insert into task_transfer_history(request_id,task_id,swap_task_id,from_student_id,to_student_id,approved_by) values(r.id,r.task_id,r.swap_task_id,r.requester_id,r.recipient_id,auth.uid());
 insert into notifications(lab_id,user_id,type,title,body) values(task_lab,r.requester_id,'transfer_approved','업무 토스 승인',r.reason),(task_lab,r.recipient_id,'transfer_approved','업무 토스 승인',r.reason);
 update task_transfer_requests set professor_status='approved',approved_by=auth.uid(),processed_at=now() where id=r.id returning * into r; return r; end $$;
revoke all on function public.respond_task_transfer(uuid,boolean) from public,anon,authenticated;
revoke all on function public.review_task_transfer(uuid,boolean,text) from public,anon,authenticated;
grant execute on function public.respond_task_transfer(uuid,boolean) to authenticated;
grant execute on function public.review_task_transfer(uuid,boolean,text) to authenticated;
