-- Captain student platform v2 schema (Supabase / Postgres + row level security).
-- Not yet run on a real project. No owner phone or any account is stored in this file.
-- Login idea: Supabase Auth email+password with email = <+20phone>@students.invalid (no SMS cost).
-- Roles: owner (one), admin, student. Status: pending -> code_verified -> active | rejected | blocked.

create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text not null unique check (phone ~ '^\+[0-9]{8,15}$'),
  full_name text not null check (char_length(full_name) between 2 and 80),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  avatar text check (avatar is null or (char_length(avatar) <= 60000 and avatar like 'data:image/%')),
  role text not null default 'student' check (role in ('owner','admin','student')),
  status text not null default 'pending' check (status in ('pending','code_verified','active','rejected','blocked')),
  approval_code text, code_expires_at timestamptz, code_attempts int not null default 0,
  on_roster boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.roster (phone text primary key check (phone ~ '^\+[0-9]{8,15}$'), full_name text not null, created_at timestamptz not null default now());

create table public.courses (
  id bigint generated always as identity primary key,
  title text not null, description text, published boolean not null default true,
  visibility text not null default 'all' check (visibility in ('all','selected')),
  created_at timestamptz not null default now()
);
create table public.student_courses (student_id uuid references public.profiles(id) on delete cascade, course_id bigint references public.courses(id) on delete cascade, primary key (student_id, course_id));
create table public.lessons (
  id bigint generated always as identity primary key,
  course_id bigint not null references public.courses(id) on delete cascade,
  title text not null, kind text not null check (kind in ('video','pdf')),
  url text not null check (url ~ '^https://'), position int not null default 0,
  created_at timestamptz not null default now()
);
-- links the owner sends to one specific student
create table public.student_items (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text not null, kind text not null check (kind in ('video','pdf','link')),
  url text not null check (url ~ '^https://'), note text, created_at timestamptz not null default now()
);
-- exams: questions are readable by students, correct answers are NOT (exam_keys is staff only)
create table public.exams (
  id bigint generated always as identity primary key,
  course_id bigint references public.courses(id) on delete set null,
  title text not null, description text,
  questions jsonb not null check (jsonb_typeof(questions)='array' and jsonb_array_length(questions) between 1 and 100),
  published boolean not null default false, created_at timestamptz not null default now()
);
create table public.exam_keys (exam_id bigint primary key references public.exams(id) on delete cascade, answers int[] not null);
create table public.results (
  id bigint generated always as identity primary key,
  student_id uuid references public.profiles(id) on delete set null,
  phone text not null check (phone ~ '^\+[0-9]{8,15}$'),
  exam_id bigint references public.exams(id) on delete set null,
  title text not null, score numeric not null, max numeric not null check (max > 0),
  note text, published boolean not null default true, created_at timestamptz not null default now()
);
create unique index results_one_per_exam on public.results(phone, exam_id) where exam_id is not null;
create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade, -- null = everyone
  title text not null, body text, created_at timestamptz not null default now()
);
create table public.support_tickets (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null, message text not null, reply text,
  status text not null default 'open' check (status in ('open','answered','closed')),
  created_at timestamptz not null default now()
);
create table public.site_settings (key text primary key, value text not null);

-- helpers
create function public.is_staff() returns boolean language sql stable security definer set search_path=public as
$$ select coalesce((select role in ('owner','admin') and status='active' from public.profiles where id=auth.uid()), false) $$;
create function public.is_active_student() returns boolean language sql stable security definer set search_path=public as
$$ select coalesce((select status='active' from public.profiles where id=auth.uid()), false) $$;
create function public.my_phone() returns text language sql stable security definer set search_path=public as
$$ select phone from public.profiles where id=auth.uid() $$;
create function public.can_see_course(cid bigint) returns boolean language sql stable security definer set search_path=public as
$$ select public.is_staff() or (public.is_active_student() and exists (
     select 1 from public.courses c where c.id=cid and c.published and
       (c.visibility='all' or exists (select 1 from public.student_courses s where s.course_id=c.id and s.student_id=auth.uid())))) $$;

-- long, hard-to-guess code: 12 chars from 31 unambiguous symbols (about 59 bits), formatted XXXX-XXXX-XXXX
create function public.gen_code() returns text language plpgsql as $$
declare a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea := extensions.gen_random_bytes(12); s text := ''; i int;
begin
  for i in 0..11 loop s := s || substr(a, (get_byte(b,i) % 31) + 1, 1); if i in (3,7) then s := s || '-'; end if; end loop;
  return s;
end $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare ph text := split_part(new.email,'@',1);
begin
  insert into public.profiles(id, phone, full_name, approval_code, code_expires_at, on_roster)
  values (new.id, ph, left(coalesce(new.raw_user_meta_data->>'full_name','student'),80), public.gen_code(),
          now() + interval '3 days', exists (select 1 from public.roster r where r.phone=ph));
  update public.results set student_id=new.id where phone=ph and student_id is null;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.verify_code(p_code text) returns text language plpgsql security definer set search_path=public as $$
declare r public.profiles; given text := upper(regexp_replace(coalesce(p_code,''),'[^A-Za-z0-9]','','g'));
begin
  select * into r from public.profiles where id=auth.uid() for update;
  if r.status <> 'pending' then return r.status; end if;
  if r.code_attempts >= 5 or r.code_expires_at < now() then raise exception 'code locked or expired'; end if;
  if given = regexp_replace(r.approval_code,'-','','g') then
    update public.profiles set status='code_verified' where id=r.id; return 'code_verified';
  end if;
  update public.profiles set code_attempts = code_attempts + 1 where id=r.id;
  raise exception 'wrong code';
end $$;

create function public.decide_student(p_id uuid, p_decision text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  if p_decision not in ('active','rejected','blocked') then raise exception 'bad decision'; end if;
  update public.profiles set status=p_decision, approval_code=null where id=p_id and role='student';
end $$;
create function public.regen_code(p_id uuid) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  update public.profiles set approval_code=public.gen_code(), code_expires_at=now()+interval '3 days', code_attempts=0, status='pending' where id=p_id and role='student';
end $$;

-- a user edits only his own name, email and photo
create function public.update_profile(p_name text, p_email text, p_avatar text) returns void language plpgsql security definer set search_path=public as $$
begin
  update public.profiles set full_name=left(coalesce(nullif(trim(p_name),''),full_name),80),
         email=nullif(trim(p_email),''), avatar=nullif(p_avatar,'') where id=auth.uid();
end $$;

create function public.set_role(p_phone text, p_role text) returns void language plpgsql security definer set search_path=public as $$
begin
  if (select role from public.profiles where id=auth.uid()) is distinct from 'owner' then raise exception 'owner only'; end if;
  if p_role not in ('admin','student') then raise exception 'bad role'; end if;
  update public.profiles set role=p_role where phone=p_phone and role <> 'owner' and status='active';
end $$;
create function public.staff_list() returns table(id uuid, phone text, full_name text, role text) language sql stable security definer set search_path=public as
$$ select id, phone, full_name, role from public.profiles where role in ('owner','admin') and public.is_staff() $$;

-- grading happens on the server; students never receive the answers
create function public.submit_exam(p_exam bigint, p_answers int[]) returns table(score int, max int) language plpgsql security definer set search_path=public as $$
declare k int[]; n int; s int := 0; i int; ph text; t text; ex public.exams;
begin
  if not public.is_active_student() then raise exception 'not allowed'; end if;
  select * into ex from public.exams where id=p_exam and published;
  if not found or (ex.course_id is not null and not public.can_see_course(ex.course_id)) then raise exception 'exam not available'; end if;
  select answers into k from public.exam_keys where exam_id=p_exam;
  n := coalesce(array_length(k,1),0); ph := public.my_phone();
  if exists (select 1 from public.results where phone=ph and exam_id=p_exam) then raise exception 'already submitted'; end if;
  for i in 1..n loop if p_answers[i] is not null and p_answers[i] = k[i] then s := s + 1; end if; end loop;
  insert into public.results(student_id, phone, exam_id, title, score, max) values (auth.uid(), ph, p_exam, ex.title, s, n);
  return query select s, n;
end $$;

-- row level security
alter table public.profiles enable row level security;       alter table public.roster enable row level security;
alter table public.courses enable row level security;        alter table public.student_courses enable row level security;
alter table public.lessons enable row level security;        alter table public.student_items enable row level security;
alter table public.exams enable row level security;          alter table public.exam_keys enable row level security;
alter table public.results enable row level security;        alter table public.notifications enable row level security;
alter table public.support_tickets enable row level security; alter table public.site_settings enable row level security;

revoke select on public.profiles from anon, authenticated;
grant select (id, phone, full_name, email, avatar, role, status, on_roster, created_at) on public.profiles to authenticated;
create policy prof_self on public.profiles for select using (id = auth.uid());
create policy prof_staff on public.profiles for select using (public.is_staff());
create view public.pending_students with (security_invoker=false) as
  select id, phone, full_name, status, approval_code, code_expires_at, on_roster, created_at
  from public.profiles where role='student' and status in ('pending','code_verified') and public.is_staff();
grant select on public.pending_students to authenticated;

create policy roster_staff on public.roster for all using (public.is_staff()) with check (public.is_staff());
create policy courses_read on public.courses for select using (public.can_see_course(id));
create policy courses_write on public.courses for all using (public.is_staff()) with check (public.is_staff());
create policy sc_read on public.student_courses for select using (student_id = auth.uid() or public.is_staff());
create policy sc_write on public.student_courses for all using (public.is_staff()) with check (public.is_staff());
create policy lessons_read on public.lessons for select using (public.can_see_course(course_id));
create policy lessons_write on public.lessons for all using (public.is_staff()) with check (public.is_staff());
create policy items_read on public.student_items for select using ((student_id = auth.uid() and public.is_active_student()) or public.is_staff());
create policy items_write on public.student_items for all using (public.is_staff()) with check (public.is_staff());
create policy exams_read on public.exams for select using ((published and public.is_active_student() and (course_id is null or public.can_see_course(course_id))) or public.is_staff());
create policy exams_write on public.exams for all using (public.is_staff()) with check (public.is_staff());
create policy keys_staff on public.exam_keys for all using (public.is_staff()) with check (public.is_staff());
create policy results_read on public.results for select using ((published and (student_id = auth.uid() or phone = public.my_phone()) and public.is_active_student()) or public.is_staff());
create policy results_write on public.results for all using (public.is_staff()) with check (public.is_staff());
create policy notif_read on public.notifications for select using ((public.is_active_student() and (user_id = auth.uid() or user_id is null)) or public.is_staff());
create policy notif_write on public.notifications for all using (public.is_staff()) with check (public.is_staff());
create policy tick_own on public.support_tickets for select using (user_id = auth.uid() or public.is_staff());
create policy tick_ins on public.support_tickets for insert with check (user_id = auth.uid() and public.is_active_student());
create policy tick_staff on public.support_tickets for update using (public.is_staff());
create policy set_read on public.site_settings for select using (true);
create policy set_write on public.site_settings for all using (public.is_staff()) with check (public.is_staff());
grant select on public.site_settings to anon;

-- OWNER SETUP (outside the code, once): after the owner signs up on the live site, run this in the
-- Supabase SQL editor with his real number in +20 format. Nothing else in the project names him.
--   update public.profiles set role='owner', status='active', approval_code=null where phone='+20XXXXXXXXXX';
-- Admins are added later by the owner from the admin panel (set_role).

-- ---- extras ----
create function public.change_my_phone(p_phone text) returns void language plpgsql security definer set search_path=public, auth as $$
begin
  if p_phone !~ '^\+[0-9]{8,15}$' then raise exception 'bad phone'; end if;
  if (select role from public.profiles where id=auth.uid()) is distinct from 'owner' then raise exception 'owner only'; end if;
  update auth.users set email = p_phone || '@students.invalid', email_confirmed_at = coalesce(email_confirmed_at, now()) where id=auth.uid();
  update public.profiles set phone=p_phone where id=auth.uid();
end $$;
create function public.link_result_student() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.student_id is null then select id into new.student_id from public.profiles where phone=new.phone; end if;
  return new;
end $$;
create trigger results_link before insert on public.results for each row execute function public.link_result_student();
create function public.roster_flag() returns trigger language plpgsql security definer set search_path=public as $$
begin update public.profiles set on_roster=true where phone=new.phone; return new; end $$;
create trigger roster_after after insert or update on public.roster for each row execute function public.roster_flag();
-- Important Supabase setting: Authentication > Providers > Email > turn OFF "Confirm email" (addresses are not real).
