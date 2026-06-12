-- Rode este arquivo DEPOIS do supabase-setup.sql.
-- Ele fecha as policies abertas de desenvolvimento e passa a exigir token de sessao + permissao.

create extension if not exists pgcrypto with schema extensions;

create table if not exists app_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_users(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamp with time zone not null default now(),
  expires_at timestamp with time zone not null default (now() + interval '12 hours'),
  revoked_at timestamp with time zone
);

create index if not exists app_sessions_token_hash_idx on app_sessions (token_hash);
create index if not exists app_sessions_user_id_idx on app_sessions (user_id);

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

create index if not exists graph_hidden_items_type_key_idx on graph_hidden_items (item_type, item_key);

alter table app_sessions enable row level security;
alter table graph_hidden_items enable row level security;

create or replace function get_app_session_token()
returns text
language sql
stable
as $$
  select nullif(
    coalesce(
      current_setting('request.headers', true)::json ->> 'x-app-session-token',
      current_setting('request.headers', true)::json ->> 'X-App-Session-Token'
    ),
    ''
  );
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

create or replace function has_app_permission(p_permission text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from app_sessions s
    join app_users u on u.id = s.user_id
    where s.token_hash = encode(extensions.digest(get_app_session_token(), 'sha256'), 'hex')
      and s.revoked_at is null
      and s.expires_at > now()
      and u.active = true
      and (
        u.role = 'admin'
        or p_permission = any(get_role_permissions(u.role))
      )
  );
$$;

create or replace function is_app_admin()
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from app_sessions s
    join app_users u on u.id = s.user_id
    where s.token_hash = encode(extensions.digest(get_app_session_token(), 'sha256'), 'hex')
      and s.revoked_at is null
      and s.expires_at > now()
      and u.active = true
      and u.role = 'admin'
  );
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

create or replace function list_app_users()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not has_app_permission('gestao_usuarios') then
    raise exception 'permission-denied';
  end if;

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
  into v_result
  from app_users;

  return v_result;
end;
$$;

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
  if not has_app_permission('gestao_usuarios') then
    raise exception 'permission-denied';
  end if;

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
  if not has_app_permission('gestao_usuarios') then
    raise exception 'permission-denied';
  end if;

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

grant execute on function login_app_user(text, text) to anon;
grant execute on function revoke_app_session() to anon;
grant execute on function list_app_users() to anon;
grant execute on function create_app_user(text, text, text, text, text[]) to anon;
grant execute on function update_app_user(text, text, text, text[], boolean) to anon;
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

drop policy if exists "cadastros_colaboradores_select_anon" on cadastros_colaboradores;
drop policy if exists "cadastros_colaboradores_insert_anon" on cadastros_colaboradores;
drop policy if exists "cadastros_colaboradores_update_anon" on cadastros_colaboradores;
drop policy if exists "cadastros_colaboradores_delete_anon" on cadastros_colaboradores;
drop policy if exists "importacoes_cadastros_insert_anon" on importacoes_cadastros;
drop policy if exists "apontamentos_insert_anon" on apontamentos;
drop policy if exists "apontamentos_select_anon" on apontamentos;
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
using (has_app_permission('apontamento') or has_app_permission('atualizar_ativos'));

create policy "cadastros_colaboradores_insert_anon"
on cadastros_colaboradores
for insert
to anon
with check (has_app_permission('atualizar_ativos'));

create policy "cadastros_colaboradores_update_anon"
on cadastros_colaboradores
for update
to anon
using (has_app_permission('atualizar_ativos'))
with check (has_app_permission('atualizar_ativos'));

create policy "cadastros_colaboradores_delete_anon"
on cadastros_colaboradores
for delete
to anon
using (has_app_permission('atualizar_ativos'));

create policy "importacoes_cadastros_insert_anon"
on importacoes_cadastros
for insert
to anon
with check (has_app_permission('atualizar_ativos'));

create policy "apontamentos_insert_anon"
on apontamentos
for insert
to anon
with check (has_app_permission('apontamento'));

create policy "apontamentos_select_anon"
on apontamentos
for select
to anon
using (has_app_permission('relatorios') or has_app_permission('grafico'));

create policy "apontamentos_update_anon"
on apontamentos
for update
to anon
using (is_app_admin())
with check (is_app_admin());

create policy "apontamentos_delete_anon"
on apontamentos
for delete
to anon
using (is_app_admin());

create policy "metas_processos_select_anon"
on metas_processos
for select
to anon
using (has_app_permission('apontamento') or has_app_permission('atualizar_ativos'));

create policy "metas_processos_insert_anon"
on metas_processos
for insert
to anon
with check (has_app_permission('atualizar_ativos'));

create policy "metas_processos_update_anon"
on metas_processos
for update
to anon
using (has_app_permission('atualizar_ativos'))
with check (has_app_permission('atualizar_ativos'));

create policy "graph_hidden_items_select_anon"
on graph_hidden_items
for select
to anon
using (has_app_permission('grafico'));

create policy "graph_hidden_items_insert_anon"
on graph_hidden_items
for insert
to anon
with check (is_app_admin());

create policy "graph_hidden_items_update_anon"
on graph_hidden_items
for update
to anon
using (is_app_admin())
with check (is_app_admin());

create policy "graph_hidden_items_delete_anon"
on graph_hidden_items
for delete
to anon
using (is_app_admin());
