-- LABFLOW 001-007 read-only verification. This file performs no writes.
with expected(table_name) as (values ('profiles'),('labs'),('lab_members'),('projects'),('project_members'),('project_tasks'),('personal_tasks'),('rooms'),('room_members'),('room_invitations'),('comments'),('progress_history'),('notifications'),('task_assignments'),('task_transfer_requests'),('task_transfer_history'))
select e.table_name,case when c.oid is null then 'MISSING' else 'EXISTS' end as state,coalesce(c.relrowsecurity,false) as rls_enabled from expected e left join pg_class c on c.relnamespace='public'::regnamespace and c.relname=e.table_name and c.relkind='r' order by e.table_name;

select tablename,policyname,permissive,roles,cmd,qual,with_check from pg_policies where schemaname='public' order by tablename,policyname;

with expected(signature) as (values ('public.redeem_room_invitation(text)'),('public.set_task_progress(uuid,smallint)'),('public.request_task_review(uuid)'),('public.review_task(uuid,public.task_review_status,text)'),('public.respond_task_transfer(uuid,boolean)'),('public.review_task_transfer(uuid,boolean,text)'),('public.create_project_with_members(text,text,uuid,date,date,uuid[])'),('public.confirm_task_assignments(uuid,jsonb)'),('public.create_task_transfer(uuid,uuid,public.transfer_type,text,uuid)'))
select e.signature,case when p.oid is null then 'MISSING' else 'EXISTS' end as state,p.prosecdef as security_definer,case when p.oid is null then null else has_function_privilege('anon',p.oid,'execute') end as anon_execute,case when p.oid is null then null else has_function_privilege('authenticated',p.oid,'execute') end as authenticated_execute from expected e left join pg_proc p on p.oid=to_regprocedure(e.signature) order by e.signature;

select table_name,grantee,string_agg(privilege_type,',' order by privilege_type) as privileges from information_schema.role_table_grants where table_schema='public' and grantee in ('anon','authenticated') group by table_name,grantee order by table_name,grantee;

select table_name,column_name,data_type,udt_name,is_nullable,column_default from information_schema.columns where table_schema='public' and (table_name in ('task_assignments','task_transfer_requests','task_transfer_history') or (table_name='personal_tasks' and column_name='project_task_id')) order by table_name,ordinal_position;

select tablename,indexname,indexdef from pg_indexes where schemaname='public' and indexname in ('personal_tasks_project_task_id_key','one_open_transfer_per_task','one_open_swap_per_task') order by indexname;

select c.relname as table_name,t.tgname,pg_get_triggerdef(t.oid) as definition from pg_trigger t join pg_class c on c.oid=t.tgrelid where not t.tgisinternal and t.tgname in ('personal_task_role_guard','personal_task_link_guard','project_task_scope_guard','personal_task_scope_guard') order by c.relname,t.tgname;

select schemaname,tablename from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename in ('projects','project_tasks','personal_tasks','comments','notifications','task_assignments','task_transfer_requests') order by tablename;

-- Every integrity query below should return zero rows.
select 'assignment_without_project_task' as issue,a.id::text as row_id from task_assignments a left join project_tasks t on t.id=a.task_id where t.id is null
union all select 'assignment_without_personal_task',a.id::text from task_assignments a left join personal_tasks pt on pt.project_task_id=a.task_id where pt.id is null
union all select 'assignment_owner_mismatch',a.id::text from task_assignments a join personal_tasks pt on pt.project_task_id=a.task_id where pt.owner_id<>a.student_id
union all select 'project_task_lab_mismatch',t.id::text from project_tasks t join projects p on p.id=t.project_id where t.lab_id<>p.lab_id
union all select 'personal_task_lab_mismatch',pt.id::text from personal_tasks pt join projects p on p.id=pt.project_id where pt.lab_id<>p.lab_id;

select (select count(*) from projects) as projects,(select count(*) from project_tasks) as project_tasks,(select count(*) from task_assignments) as assignments,(select count(*) from personal_tasks) as personal_tasks,(select count(*) from task_transfer_requests) as transfer_requests,(select count(*) from task_transfer_history) as transfer_history,(select count(*) from comments) as comments,(select count(*) from notifications) as notifications;
