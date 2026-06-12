create table if not exists apontamentos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  data text not null,
  data_iso date,
  celula text not null,
  setor text not null,
  nome text not null,
  meta_dia text,
  producao_dia text,
  observacao text,
  responsavel text,
  target_sheet text,
  target_sheet_gid text
);

alter table apontamentos add column if not exists data_iso date;
alter table apontamentos add column if not exists target_sheet text;
alter table apontamentos add column if not exists target_sheet_gid text;

update apontamentos
set data_iso = make_date(
  split_part(data, '/', 3)::int,
  split_part(data, '/', 2)::int,
  split_part(data, '/', 1)::int
)
where data_iso is null
  and data ~ '^\d{1,2}/\d{1,2}/\d{4}$';

create table if not exists metas_processos (
  id uuid primary key default gen_random_uuid(),
  setor text,
  processo text not null,
  meta_hora numeric not null,
  meta_dia numeric,
  created_at timestamp with time zone default now()
);

alter table metas_processos add column if not exists meta_dia numeric;

create table if not exists graph_hidden_items (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (item_type in ('date', 'line', 'no_production')),
  item_key text not null,
  label text,
  updated_by text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique (item_type, item_key)
);

alter table graph_hidden_items
drop constraint if exists graph_hidden_items_item_type_check;

alter table graph_hidden_items
add constraint graph_hidden_items_item_type_check
check (item_type in ('date', 'line', 'no_production'));

create index if not exists apontamentos_data_idx on apontamentos (data);
create index if not exists apontamentos_data_iso_idx on apontamentos (data_iso);
create index if not exists apontamentos_celula_idx on apontamentos (celula);
create index if not exists cadastros_colaboradores_colaborador_idx on cadastros_colaboradores (colaborador);
create index if not exists metas_processos_processo_idx on metas_processos (processo);
create index if not exists graph_hidden_items_type_key_idx on graph_hidden_items (item_type, item_key);

delete from metas_processos older
using metas_processos newer
where older.ctid < newer.ctid
  and older.setor is not distinct from newer.setor
  and older.processo = newer.processo;

create unique index if not exists metas_processos_setor_processo_uidx on metas_processos (setor, processo);

insert into metas_processos (setor, processo, meta_hora, meta_dia)
values
  ('AUT. ALCA', 'COSTURA DE 50 CM NA ALCA - AI7', 12, 105.6),
  ('AUT. ALCA', 'COSTURA DE 50 CM NA ALCA - CHINESA', 10, 88),
  ('AUT. ALCA', 'COSTURA DE 30 CM NA ALCA - AI7', 15, 132),
  ('AUT. ALCA', 'COSTURA DE 30 CM NA ALCA - CHINESA', 13, 114.4),
  ('AUT. ALCA', 'COSTURA DE 25 CM NA ALCA - AI7', 18, 158.4),
  ('AUT. ALCA', 'COSTURA DE 25 CM NA ALCA - CHINESA', 16, 140.8),
  ('AUT. ALCA', 'COSTURA DE PORTA DOCUMENTO NA LATERAL', 100, 880),
  ('AUT. TRAVA', 'COSTURA DE TRAVA', 7, 61.6),
  ('TRAVETE', 'COSTURA DE TRAVA', 10, 88),
  ('TRAVETE', 'COSTURA DE CHIP NA LATERAL', 130, 1144),
  ('TRAVETE', 'COSTURA DE FUNDO X - 1 BATIDA', 60, 528),
  ('TRAVETE', 'COSTURA DE FUNDO X - 2 BATIDA', 40, 352),
  ('SOBREALCA', 'COSTURA DE SOBREALCA - MAQ. ALCA', 120, 1056),
  ('SOBREALCA', 'COSTURA DE SOBREALCA - MAQ. PONTO CORRENTE', 150, 1320),
  ('ACESSORIOS', 'COSTURA DE VALVULA SUPERIOR', 250, 2200),
  ('ACESSORIOS', 'COSTURA DE VALVULA SUPERIOR COM CADARCO PARA DEN', 200, 1760),
  ('ACESSORIOS', 'COSTURA DE VALVULA INFERIOR DE 80', 100, 880),
  ('ACESSORIOS', 'COSTURA DE VALVULA INFERIOR DE 100', 50, 440),
  ('ACESSORIOS', 'COSTURA DE VALVULA DE ACUCAR', 70, 616),
  ('ACESSORIOS', 'COSTURA DE VALVULA AFUNILADA', 80, 704),
  ('ACESSORIOS', 'COSTURA DE FUNDO PADRAO', 140, 1232),
  ('ACESSORIOS', 'COSTURA DE FUNDO ACUCAR', 60, 528),
  ('ACESSORIOS', 'COSTURA DE TAMPA PADRAO', 130, 1144),
  ('ACESSORIOS', 'COSTURA DE TAMPA ACUCAR', 70, 616),
  ('ACESSORIOS', 'COSTURA DE SAIA', 120, 1056)
on conflict (setor, processo)
do update set
  meta_hora = excluded.meta_hora,
  meta_dia = excluded.meta_dia;

alter table cadastros_colaboradores enable row level security;
alter table importacoes_cadastros enable row level security;
alter table apontamentos enable row level security;
alter table metas_processos enable row level security;
alter table graph_hidden_items enable row level security;

drop policy if exists "cadastros_colaboradores_select_anon" on cadastros_colaboradores;
drop policy if exists "cadastros_colaboradores_insert_anon" on cadastros_colaboradores;
drop policy if exists "cadastros_colaboradores_update_anon" on cadastros_colaboradores;
drop policy if exists "cadastros_colaboradores_delete_anon" on cadastros_colaboradores;
drop policy if exists "importacoes_cadastros_insert_anon" on importacoes_cadastros;
drop policy if exists "apontamentos_insert_anon" on apontamentos;
drop policy if exists "apontamentos_update_anon" on apontamentos;
drop policy if exists "apontamentos_delete_anon" on apontamentos;
drop policy if exists "metas_processos_select_anon" on metas_processos;
drop policy if exists "metas_processos_insert_anon" on metas_processos;
drop policy if exists "metas_processos_update_anon" on metas_processos;
drop policy if exists "graph_hidden_items_select_anon" on graph_hidden_items;
drop policy if exists "graph_hidden_items_insert_anon" on graph_hidden_items;
drop policy if exists "graph_hidden_items_update_anon" on graph_hidden_items;
drop policy if exists "graph_hidden_items_delete_anon" on graph_hidden_items;

create policy "cadastros_colaboradores_select_anon"
on cadastros_colaboradores
for select
to anon
using (true);

create policy "cadastros_colaboradores_insert_anon"
on cadastros_colaboradores
for insert
to anon
with check (true);

create policy "cadastros_colaboradores_update_anon"
on cadastros_colaboradores
for update
to anon
using (true)
with check (true);

create policy "cadastros_colaboradores_delete_anon"
on cadastros_colaboradores
for delete
to anon
using (true);

create policy "importacoes_cadastros_insert_anon"
on importacoes_cadastros
for insert
to anon
with check (true);

drop policy if exists "apontamentos_select_anon" on apontamentos;

create policy "apontamentos_insert_anon"
on apontamentos
for insert
to anon
with check (true);

create policy "apontamentos_select_anon"
on apontamentos
for select
to anon
using (true);

create policy "apontamentos_update_anon"
on apontamentos
for update
to anon
using (true)
with check (true);
with check(true)


create policy "apontamentos_delete_anon"
on apontamentos
for delete
to anon
using (true);

create policy "metas_processos_select_anon"
on metas_processos
for select
to anon
using (true);

create policy "metas_processos_insert_anon"
on metas_processos
for insert
to anon
with check (true);

create policy "metas_processos_update_anon"
on metas_processos
for update
to anon
using (true)
with check (true);

create policy "graph_hidden_items_select_anon"
on graph_hidden_items
for select
to anon
using (true);

create policy "graph_hidden_items_insert_anon"
on graph_hidden_items
for insert
to anon
with check (true);

create policy "graph_hidden_items_update_anon"
on graph_hidden_items
for update
to anon
using (true)
with check (true);

create policy "graph_hidden_items_delete_anon"
on graph_hidden_items
for delete
to anon
using (true);

create extension if not exists pgcrypto with schema extensions;

create table if not exists app_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  display_name text,
  password_hash text not null,
  role text not null default 'lider',
  permissions text[] not null default array['apontamento']::text[],
  active boolean not null default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists app_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamp with time zone default now(),
  expires_at timestamp with time zone default (now() + interval '12 hours'),
  revoked_at timestamp with time zone
);

create index if not exists app_sessions_token_hash_idx on app_sessions (token_hash);
create index if not exists app_sessions_user_id_idx on app_sessions (user_id);

alter table app_users add column if not exists role text not null default 'lider';
alter table app_users add column if not exists permissions text[] not null default array['apontamento']::text[];

alter table app_users enable row level security;
alter table app_sessions enable row level security;

create or replace function get_app_session_token()
returns text
language sql
stable
as $$
  select nullif(current_setting('request.headers', true)::json ->> 'x-app-session-token', '');
$$;

create or replace function get_role_permissions(p_role text)
returns text[]
language sql
immutable
as $$
  select case lower(coalesce(p_role, 'lider'))
    when 'admin' then array['apontamento', 'atualizar_ativos', 'gestao_usuarios', 'relatorios', 'grafico']::text[]
    when 'supervisor' then array['apontamento', 'relatorios', 'grafico']::text[]
    when 'gestor' then array['apontamento', 'relatorios', 'grafico']::text[]
    else array['apontamento']::text[]
  end;
$$;

update app_users
set role = case
    when lower(role) = 'gestor' then 'supervisor'
    when lower(role) = 'operador' then 'lider'
    else lower(role)
  end,
  permissions = get_role_permissions(case
    when lower(role) = 'gestor' then 'supervisor'
    when lower(role) = 'operador' then 'lider'
    else lower(role)
  end)
where lower(role) in ('admin', 'supervisor', 'lider', 'gestor', 'operador');

drop function if exists create_app_user(text, text, text);
drop function if exists create_app_user(text, text, text, text, text[]);
drop function if exists login_app_user(text, text);
drop function if exists list_app_users();
drop function if exists update_app_user(text, text, text, text[], boolean);

create or replace function create_app_user(
  p_username text,
  p_password text,
  p_display_name text default null,
  p_role text default 'lider',
  p_permissions text[] default array['apontamento']::text[]
)
returns uuid
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user_id uuid;
begin
  insert into app_users (username, display_name, password_hash, role, permissions, active)
  values (
    lower(trim(p_username)),
    nullif(trim(coalesce(p_display_name, p_username)), ''),
    extensions.crypt(p_password, extensions.gen_salt('bf')),
    coalesce(nullif(trim(p_role), ''), 'lider'),
    get_role_permissions(coalesce(nullif(trim(p_role), ''), 'lider')),
    true
  )
  on conflict (username)
  do update set
    display_name = excluded.display_name,
    password_hash = excluded.password_hash,
    role = excluded.role,
    permissions = excluded.permissions,
    active = true,
    updated_at = now()
  returning id into v_user_id;

  return v_user_id;
end;
$$;

create or replace function login_app_user(
  p_username text,
  p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user app_users;
  v_token text;
begin
  select *
    into v_user
    from app_users
   where username = lower(trim(p_username))
     and active = true
   limit 1;

  if v_user.id is null or v_user.password_hash <> extensions.crypt(p_password, v_user.password_hash) then
    raise exception 'invalid-login';
  end if;

  v_token := replace(extensions.gen_random_uuid()::text, '-', '') || replace(extensions.gen_random_uuid()::text, '-', '');

  insert into app_sessions (user_id, token_hash)
  values (v_user.id, encode(extensions.digest(v_token, 'sha256'), 'hex'));

  return jsonb_build_object(
    'id', v_user.id,
    'username', v_user.username,
    'display_name', coalesce(v_user.display_name, v_user.username),
    'role', v_user.role,
    'permissions', get_role_permissions(v_user.role),
    'session_token', v_token
  );
end;
$$;

grant execute on function login_app_user(text, text) to anon;

create or replace function revoke_app_session()
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_token text;
begin
  v_token := get_app_session_token();

  if v_token is null then
    return;
  end if;

  update app_sessions
     set revoked_at = now()
   where token_hash = encode(extensions.digest(v_token, 'sha256'), 'hex')
     and revoked_at is null;
end;
$$;

grant execute on function revoke_app_session() to anon;

create or replace function list_app_users()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', id,
      'username', username,
      'display_name', coalesce(display_name, username),
      'role', role,
      'permissions', get_role_permissions(role),
      'active', active
    )
    order by username
  ), '[]'::jsonb)
  from app_users;
$$;

create or replace function update_app_user(
  p_username text,
  p_password text default null,
  p_role text default 'lider',
  p_permissions text[] default array['apontamento']::text[],
  p_active boolean default true
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  update app_users
     set password_hash = case
           when nullif(p_password, '') is null then password_hash
           else extensions.crypt(p_password, extensions.gen_salt('bf'))
         end,
         role = coalesce(nullif(trim(p_role), ''), role),
         permissions = get_role_permissions(coalesce(nullif(trim(p_role), ''), role)),
         active = coalesce(p_active, active),
         updated_at = now()
   where username = lower(trim(p_username));
end;
$$;

grant execute on function list_app_users() to anon;
grant execute on function create_app_user(text, text, text, text, text[]) to anon;
grant execute on function update_app_user(text, text, text, text[], boolean) to anon;

create or replace function change_own_app_password(
  p_current_password text,
  p_new_password text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user app_users;
begin
  select u.*
    into v_user
    from app_sessions s
    join app_users u on u.id = s.user_id
   where s.token_hash = encode(extensions.digest(get_app_session_token(), 'sha256'), 'hex')
     and s.revoked_at is null
     and s.expires_at > now()
     and u.active = true
   limit 1;

  if v_user.id is null then
    raise exception 'permission-denied';
  end if;

  if nullif(p_new_password, '') is null then
    raise exception 'invalid-new-password';
  end if;

  if v_user.password_hash <> extensions.crypt(p_current_password, v_user.password_hash) then
    raise exception 'invalid-current-password';
  end if;

  update app_users
     set password_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf')),
         updated_at = now()
   where id = v_user.id;
end;
$$;

grant execute on function change_own_app_password(text, text) to anon;

create or replace function change_app_user_password(
  p_username text,
  p_current_password text,
  p_new_password text
)
returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_user app_users;
begin
  select *
    into v_user
    from app_users
   where username = lower(trim(p_username))
     and active = true
   limit 1;

  if v_user.id is null then
    raise exception 'permission-denied';
  end if;

  if nullif(p_new_password, '') is null then
    raise exception 'invalid-new-password';
  end if;

  if v_user.password_hash <> extensions.crypt(p_current_password, v_user.password_hash) then
    raise exception 'invalid-current-password';
  end if;

  update app_users
     set password_hash = extensions.crypt(p_new_password, extensions.gen_salt('bf')),
         updated_at = now()
   where id = v_user.id;
end;
$$;

grant execute on function change_app_user_password(text, text, text) to anon;
