-- Chạy toàn bộ file này một lần trong Supabase → SQL Editor → New query → Run.
-- Tạo bảng hồ sơ, bản đồ hành hương và nhà thờ đã lưu; mỗi người chỉ đọc/ghi được dữ liệu của mình.

-- 1) Hồ sơ người dùng (tên thánh, họ tên)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  ten_thanh text,
  ho_ten text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Tự tạo hồ sơ khi có người đăng ký, lấy tên thánh và họ tên từ form đăng ký
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, ten_thanh, ho_ten)
  values (new.id, new.raw_user_meta_data ->> 'ten_thanh', new.raw_user_meta_data ->> 'ho_ten')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2) Bản đồ hành hương: 1 = đã hành hương, 2 = đã ghé qua
create table if not exists public.pilgrim_visits (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  province text not null,
  state smallint not null check (state in (1, 2)),
  updated_at timestamptz not null default now(),
  primary key (user_id, province)
);
alter table public.pilgrim_visits enable row level security;
drop policy if exists "visits_own" on public.pilgrim_visits;
create policy "visits_own" on public.pilgrim_visits for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3) Nhà thờ đã lưu (id lấy từ cột id trong Google Sheet)
create table if not exists public.saved_churches (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  church_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, church_id)
);
alter table public.saved_churches enable row level security;
drop policy if exists "saved_own" on public.saved_churches;
create policy "saved_own" on public.saved_churches for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) Cho phép người dùng tự xóa tài khoản (xóa luôn hồ sơ, bản đồ, nhà thờ đã lưu)
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
