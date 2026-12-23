-- Service-mode RPCs. All multi-table writes are atomic and derive the actor from auth.uid().
begin;

alter table public.project_members enable row level security;
create policy "project members read membership" on public.project_members for select using(
 exists(select 1 from projects p where p.id=project_id and public.is_lab_member(p.lab_id))
);
create policy "own notifications update" on public.notifications for update using(user_id=auth.uid()) with check(user_id=auth.uid());

create or replace function public.create_project_with_members(
 project_title text, project_description text, target_room uuid, starts_on date, ends_on date, member_ids uuid[]
) returns uuid language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid(); target rooms; new_id uuid;
begin
 select * into target from rooms where id=target_room and archived_at is null;
 if actor is null or target.id is null or not public.has_lab_role(target.lab_id,array['professor']::public.lab_role[]) then raise exception 'permission denied'; end if;
 if length(trim(project_title))=0 or $5<$4 then raise exception 'invalid project'; end if;
 if coalesce(cardinality(member_ids),0)=0 then raise exception 'at least one project member is required'; end if;
 if exists(select 1 from unnest(member_ids) u(user_id) where not exists(select 1 from room_members rm where rm.room_id=target_room and rm.user_id=u.user_id and rm.status='active')) then raise exception 'all project members must be active room members'; end if;
 insert into projects(lab_id,room_id,title,description,lead_id,starts_on,ends_on,status) values(target.lab_id,target_room,project_title,project_description,actor,$4,$5,'계획') returning id into new_id;
 insert into project_members(project_id,user_id) select new_id,user_id from unnest(member_ids) u(user_id);
 return new_id;
end $$;

create or replace function public.confirm_task_assignments(target_project uuid,assignment_rows jsonb)
returns void language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid(); p projects; row jsonb; t project_tasks; student uuid;
begin
 select * into p from projects where id=target_project for update;
 if p.id is null or not public.has_lab_role(p.lab_id,array['professor']::public.lab_role[]) then raise exception 'permission denied'; end if;
 if jsonb_array_length(assignment_rows)=0 then raise exception 'empty assignments'; end if;
 perform set_config('app.assignment_owner_change','on',true);
 for row in select * from jsonb_array_elements(assignment_rows) loop
  select * into t from project_tasks where id=(row->>'taskId')::uuid and project_id=p.id for update;
  student:=(row->>'studentId')::uuid;
  if t.id is null or not exists(select 1 from project_members where project_id=p.id and user_id=student) then raise exception 'invalid task or project member'; end if;
  insert into task_assignments(task_id,student_id,assigned_by) values(t.id,student,actor)
   on conflict(task_id) do update set student_id=excluded.student_id,assigned_by=actor,version=task_assignments.version+1,updated_at=now();
  insert into personal_tasks(id,project_task_id,lab_id,room_id,owner_id,assigned_by,project_id,title,description,priority,status,starts_on,due_on,progress,review_status,shared_with_professor)
   values(t.id,t.id,p.lab_id,t.room_id,student,actor,p.id,t.title,t.description,case t.priority when 'high' then 'high'::task_priority when 'low' then 'low'::task_priority else 'normal'::task_priority end,'planned',p.starts_on,t.due_on,0,'pending',true)
   on conflict(id) do update set project_task_id=excluded.project_task_id,owner_id=excluded.owner_id,assigned_by=actor,updated_at=now();
  insert into notifications(lab_id,user_id,type,title,body,route,entity_type,entity_id) values(p.lab_id,student,'task_assigned','새 업무가 배정되었습니다.',t.title,'/task/edit?id='||t.id,'task',t.id);
 end loop;
end $$;

create or replace function public.create_task_transfer(target_task uuid,target_recipient uuid,requested_type transfer_type,request_reason text,target_swap_task uuid default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare actor uuid:=auth.uid(); a task_assignments; b task_assignments; t project_tasks; result uuid;
begin
 -- Lock every involved assignment in UUID order so overlapping requests are
 -- serialized without opposite-direction deadlocks.
 perform 1 from task_assignments where task_id in (target_task,target_swap_task) order by task_id for update;
 select * into a from task_assignments where task_id=target_task;
 select * into t from project_tasks where id=target_task;
 if a.id is null or a.student_id<>actor or length(trim(request_reason))=0 or actor=target_recipient then raise exception 'invalid transfer request'; end if;
 if not exists(select 1 from project_members where project_id=t.project_id and user_id=target_recipient) then raise exception 'recipient is not a project member'; end if;
 if requested_type='swap' then select * into b from task_assignments where task_id=target_swap_task; if b.id is null or b.student_id<>target_recipient or not exists(select 1 from project_tasks where id=b.task_id and project_id=t.project_id) then raise exception 'invalid swap task'; end if; elsif target_swap_task is not null then raise exception 'handover cannot include swap task'; end if;
 if exists(select 1 from task_transfer_requests r where r.peer_status<>'rejected' and r.professor_status not in ('approved','rejected') and (r.task_id in (target_task,target_swap_task) or r.swap_task_id in (target_task,target_swap_task))) then raise exception 'an involved task already has an open transfer request'; end if;
 insert into task_transfer_requests(task_id,swap_task_id,requester_id,recipient_id,transfer_type,reason,assignment_version,swap_assignment_version)
 values(target_task,target_swap_task,actor,target_recipient,requested_type,request_reason,a.version,case when requested_type='swap' then b.version else null end) returning id into result;
 insert into notifications(lab_id,user_id,type,title,body,route,entity_type,entity_id) values(t.lab_id,target_recipient,'transfer_request','업무 토스 요청이 도착했습니다.',t.title,'/transfers','task',t.id);
 return result;
end $$;

drop policy if exists "requester creates transfer" on public.task_transfer_requests;
drop policy if exists "own notifications insert" on public.notifications;
-- Status and assignee mutations are RPC-only. No client update policies are granted.
revoke all on function public.create_project_with_members(text,text,uuid,date,date,uuid[]) from public,anon,authenticated;
revoke all on function public.confirm_task_assignments(uuid,jsonb) from public,anon,authenticated;
revoke all on function public.create_task_transfer(uuid,uuid,transfer_type,text,uuid) from public,anon,authenticated;
grant execute on function public.create_project_with_members(text,text,uuid,date,date,uuid[]) to authenticated;
grant execute on function public.confirm_task_assignments(uuid,jsonb) to authenticated;
grant execute on function public.create_task_transfer(uuid,uuid,transfer_type,text,uuid) to authenticated;

do $$ begin alter publication supabase_realtime add table public.projects; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.project_tasks; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.task_assignments; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.task_transfer_requests; exception when duplicate_object then null; end $$;

-- Cross-lab integrity guards. A caller cannot pair a lab A row with a project
-- or room from lab B even when they know the other UUID.
create or replace function public.enforce_task_scope() returns trigger
language plpgsql security definer set search_path=public as $$
declare project_lab uuid; project_room uuid; room_lab uuid;
begin
 if new.project_id is not null then
  select lab_id,room_id into project_lab,project_room from projects where id=new.project_id;
  if project_lab is null or new.lab_id<>project_lab then raise exception 'project and task lab mismatch'; end if;
  if new.room_id is not null and project_room is distinct from new.room_id then raise exception 'project and task room mismatch'; end if;
 end if;
 if new.room_id is not null then select lab_id into room_lab from rooms where id=new.room_id; if room_lab is null or room_lab<>new.lab_id then raise exception 'room and task lab mismatch'; end if; end if;
 return new;
end $$;
drop trigger if exists project_task_scope_guard on public.project_tasks;
create trigger project_task_scope_guard before insert or update on public.project_tasks for each row execute function public.enforce_task_scope();
drop trigger if exists personal_task_scope_guard on public.personal_tasks;
create trigger personal_task_scope_guard before insert or update on public.personal_tasks for each row execute function public.enforce_task_scope();

create or replace function public.shares_lab_with(target_user uuid) returns boolean
language sql stable security definer set search_path=public as $$
 select exists(select 1 from lab_members mine join lab_members theirs using(lab_id)
  where mine.user_id=auth.uid() and mine.approved_at is not null and theirs.user_id=target_user and theirs.approved_at is not null)
$$;

alter table public.profiles enable row level security;
alter table public.labs enable row level security;
alter table public.lab_invitations enable row level security;
create policy "users read same lab profiles" on public.profiles for select using(id=auth.uid() or public.shares_lab_with(id));
create policy "users update own profile" on public.profiles for update using(id=auth.uid()) with check(id=auth.uid());
create policy "members read labs" on public.labs for select using(public.is_lab_member(id));
create policy "users read own lab memberships" on public.lab_members for select using(user_id=auth.uid() or public.has_lab_role(lab_id,array['professor','admin']::public.lab_role[]));
drop policy if exists "members read tasks" on public.project_tasks;
create policy "project participants read tasks" on public.project_tasks for select using(
 public.has_lab_role(lab_id,array['professor','admin']::public.lab_role[])
 or exists(select 1 from project_members pm where pm.project_id=project_tasks.project_id and pm.user_id=auth.uid())
 or (project_id is null and public.is_lab_member(lab_id))
);
drop policy if exists "project participants read assignments" on public.task_assignments;
create policy "project participants read assignments" on public.task_assignments for select using(
 exists(select 1 from project_tasks t where t.id=task_id and (
  public.has_lab_role(t.lab_id,array['professor','admin']::public.lab_role[])
  or exists(select 1 from project_members pm where pm.project_id=t.project_id and pm.user_id=auth.uid())
 ))
);

-- Explicit API privileges for projects with automatic table grants disabled.
-- RLS remains the final authorization boundary; anon receives no data access.
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
grant usage on schema public to authenticated;
grant select on public.profiles,public.labs,public.lab_members,public.projects,public.project_members,
 public.project_tasks,public.personal_tasks,public.rooms,public.room_members,public.announcements,
 public.announcement_reads,public.feedback,public.research_notes,public.reports,public.research_outputs,
 public.academic_events,public.equipment,public.equipment_reservations,public.portfolio_items,
 public.portfolio_attachments,public.comments,public.progress_history,public.notifications,
 public.task_assignments,public.task_transfer_requests,public.task_transfer_history to authenticated;
grant insert,update,delete on public.project_tasks to authenticated;
grant insert,update on public.projects to authenticated;
grant insert,update on public.research_notes to authenticated;
grant insert on public.reports to authenticated;
grant insert,update,delete on public.personal_tasks,public.portfolio_items,public.portfolio_attachments to authenticated;
grant insert,update on public.rooms,public.room_members to authenticated;
grant select,insert,update,delete on public.room_invitations,public.announcements,public.announcement_reads to authenticated;
grant insert on public.feedback to authenticated;
grant insert,update on public.comments to authenticated;
grant update on public.notifications to authenticated;
grant usage,select on all sequences in schema public to authenticated;

revoke execute on function public.is_lab_member(uuid) from public,anon;
revoke execute on function public.has_lab_role(uuid,public.lab_role[]) from public,anon;
revoke execute on function public.is_room_member(uuid) from public,anon;
revoke execute on function public.manages_room(uuid) from public,anon;
revoke execute on function public.can_access_entity(text,uuid) from public,anon;
revoke execute on function public.enforce_personal_task_roles() from public,anon,authenticated;
revoke execute on function public.enforce_personal_task_link() from public,anon,authenticated;
revoke execute on function public.enforce_task_scope() from public,anon,authenticated;
grant execute on function public.is_lab_member(uuid) to authenticated;
grant execute on function public.has_lab_role(uuid,public.lab_role[]) to authenticated;
grant execute on function public.is_room_member(uuid) to authenticated;
grant execute on function public.manages_room(uuid) to authenticated;
grant execute on function public.can_access_entity(text,uuid) to authenticated;
revoke all on function public.shares_lab_with(uuid) from public,anon,authenticated;
grant execute on function public.shares_lab_with(uuid) to authenticated;

commit;
