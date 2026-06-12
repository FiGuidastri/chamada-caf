# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Chamada Digital" — an internal production-pointing (*apontamento*) app for Grupo AMB. It is a **static, framework-less, no-build site** (plain HTML/CSS/vanilla JS) hosted on Firebase Hosting, backed by a **Supabase Postgres database accessed directly from the browser via PostgREST**. There is no application server and no bundler. All UI text and most identifiers are in Brazilian Portuguese (pt-BR), frequently written without accents — match that style.

## Commands

There is no package.json, build step, linter, or test suite. Editing a file and reloading the page is the entire dev loop.

- **Run locally:** serve the repo root with any static server, e.g. `firebase serve` or `npx serve .`, then open `index.html`. Opening the file directly via `file://` also mostly works since all dependencies are CDN/remote.
- **Deploy:** `firebase deploy` (Firebase project `contas-29607`, see `.firebaserc`; hosting `public` is the repo root `.`).
- **Provision/update the database:** run the SQL files in the Supabase SQL editor **in this order**:
  1. `supabase-setup.sql` — creates tables, seeds `metas_processos`, defines auth RPCs, and opens **development-mode** RLS (anon can do everything).
  2. `supabase-security.sql` — **must run after** setup; it replaces the open policies with permission-checked ones and adds `has_app_permission()` / `is_app_admin()`. Running setup without security leaves the database wide open.
  - Both scripts assume the `cadastros_colaboradores` and `importacoes_cadastros` tables already exist (they enable RLS / index them but never `create` them).

## Architecture

### Two entry points, one big script
- `index.html` → `js/login.js`: the login screen.
- `app.html` → `js/script.js`: the entire authenticated app. It's a ~5000-line monolith — DOM nodes are grabbed by `id` at the top, all logic lives in module-scoped functions, and everything is wired with `addEventListener` in a long block at the bottom (the page's "main" runs at the end of the file). There are no modules/exports.
- `app.html` is a single page with **five views** (`data-view`: `apontamento`, `cadastros`, `usuarios`, `relatorios`, `grafico`) toggled client-side by `setActiveView`; nav buttons use `data-view-target`. Which views a user sees is gated by `applyPermissionVisibility`.

### Custom auth (not Supabase Auth, not Firebase Auth)
This is the most important cross-file flow to understand:
1. `login.js` POSTs to the Postgres RPC `rpc/login_app_user` (defined in the SQL files). The RPC verifies a **bcrypt** password hash (`pgcrypto`), creates a row in `app_sessions`, and returns a `session_token`.
2. The token + user info is written to `localStorage` under `apontamento-auth-session-v1`, then the browser redirects to `app.html`.
3. Every Supabase call from `script.js` goes through `supabaseRequest()`, which attaches the Supabase publishable key **and** the session token as the `x-app-session-token` header.
4. Server-side, the RLS policies in `supabase-security.sql` call `has_app_permission(...)` / `is_app_admin()`, which look up that header's token in `app_sessions` and check the user's role/permissions. **Client-side permission checks are UX only; real enforcement is RLS.**
- `js/firebase-auth.js` is **legacy/unused** — no HTML page loads it (it only appears in the Firebase hosting cache). The live login path is the Supabase RPC above. Don't wire new logic into it.

### Roles & permissions (defined in two places — keep in sync)
- Roles: `admin`, `supervisor`, `lider` (legacy `gestor`→supervisor, `operador`→lider are normalized away).
- Permissions: `apontamento`, `atualizar_ativos`, `gestao_usuarios`, `relatorios`, `grafico`. `admin` implicitly has all.
- The role→permissions mapping is **duplicated**: `ROLE_PERMISSIONS` in `js/script.js` and `get_role_permissions()` in both SQL files. Change all of them together.

### Data model (Supabase tables)
- `apontamentos` — the production-pointing records. Note `data` is a **text** BR-format date (`dd/mm/yyyy`) and `data_iso` is the real `date` column used for all filtering/range queries; both are written on every insert. Graph/report code defensively re-derives the date from either column.
- `cadastros_colaboradores` — employee registry (active-names source, report matrícula lookup). The "Cadastros" import does a **destructive full replacement**: it `DELETE`s the whole table then bulk-inserts the parsed rows.
- `metas_processos` — per-process hourly/daily targets, seeded in setup.sql; drives the floating projection calculator.
- `graph_hidden_items` — admin-controlled graph config (hidden days/lines and "sem produção" cells), applied globally to all users.
- `app_users` / `app_sessions` — auth. `importacoes_cadastros` — import audit log.

### Client-side data flow notes
- The apontamento form is generated from JS templates at the top of `script.js` (`segmentTemplates`, `acessorioTemplates`, `revisaoDobraTemplate`, plus machine-built máquina-automática rows). Cell/segment selection picks a layout builder (`buildSegmentLayout` / `buildAcessorioLayout` / `buildRevisaoDobraLayout` / `buildMaquinaAutomaticaLayout`).
- Drafts/history/last-session/theme are persisted in `localStorage` (keys prefixed `apontamento-*`); auto-save is debounced via `scheduleAutoSave`.
- Name inputs validate against the live `cadastros_colaboradores` list; non-admins can only point names that are `ativo=true AND status=ATIVO`.
- Date rules: non-admins may point **today** only, except Acessório/Revisão-Dobra which also allow **yesterday before 09:00** (`YESTERDAY_CUTOFF_HOUR`). Admins are unrestricted. Enforced in `validateApontamentoDate` / `isAllowedApontamentoDate`.

## Gotchas

- **Supabase URL + publishable key are hardcoded and duplicated** in `js/login.js` and `js/script.js`. The keys are anon/publishable (meant to be public); security relies on RLS, not on hiding them.
- **CSP is pinned to the Supabase project.** `firebase.json` sets a strict Content-Security-Policy whose `connect-src` allowlists the exact Supabase URL. If you change the Supabase project, update the URL in *both* JS files **and** the CSP in `firebase.json`, or requests will be blocked.
- The CSP also forbids inline scripts (`script-src 'self'`) — keep JS in `.js` files, not inline `<script>`.
- `report` exports produce an `.xls` (HTML-table-as-Excel) blob, not a real CSV; the apontamento fallback export is a true CSV.
