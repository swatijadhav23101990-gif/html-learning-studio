-- Run in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles(
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 role text not null default 'student' check(role in ('student','teacher')),
 created_at timestamptz not null default now()
);
create table if not exists public.lesson_progress(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 lesson_index integer not null check(lesson_index between 0 and 7),
 completed boolean not null default false,
 updated_at timestamptz not null default now(),
 unique(user_id,lesson_index)
);
create table if not exists public.project_progress(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 task_index integer not null check(task_index between 0 and 5),
 completed boolean not null default false,
 updated_at timestamptz not null default now(),
 unique(user_id,task_index)
);
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.project_progress enable row level security;
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,full_name,role)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),'student')
 on conflict(id) do nothing;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
-- SECURITY DEFINER helper avoids recursive RLS checks when a teacher reads class data.
create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='teacher'); $$;
grant execute on function public.is_teacher() to authenticated;

drop policy if exists "profile read own or teacher" on public.profiles;
create policy "profile read own or teacher" on public.profiles for select to authenticated
using(id=(select auth.uid()) or public.is_teacher());
drop policy if exists "profile update own name" on public.profiles;
create policy "profile update own name" on public.profiles for update to authenticated
using(id=(select auth.uid())) with check(id=(select auth.uid()));
drop policy if exists "lesson read own or teacher" on public.lesson_progress;
create policy "lesson read own or teacher" on public.lesson_progress for select to authenticated
using(user_id=(select auth.uid()) or public.is_teacher());
drop policy if exists "lesson manage own" on public.lesson_progress;
create policy "lesson manage own" on public.lesson_progress for all to authenticated
using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
drop policy if exists "project read own or teacher" on public.project_progress;
create policy "project read own or teacher" on public.project_progress for select to authenticated
using(user_id=(select auth.uid()) or public.is_teacher());
drop policy if exists "project manage own" on public.project_progress;
create policy "project manage own" on public.project_progress for all to authenticated
using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant update(full_name) on public.profiles to authenticated;
grant select,insert,update,delete on public.lesson_progress to authenticated;
grant select,insert,update,delete on public.project_progress to authenticated;
-- After registering your teacher account, run separately (replace the email):
-- update public.profiles p set role='teacher'
-- from auth.users u where p.id=u.id and u.email='YOUR_TEACHER_EMAIL@example.com';
