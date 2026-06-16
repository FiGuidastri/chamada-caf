# Notas da revisão — para o autor do app

Revisão feita em 16/06/2026 a pedido de quem vai **publicar** o app. Abaixo: o que
já foi corrigido (mudanças mínimas e seguras) e o que **fica para você decidir/fazer**,
por envolver o produto/regra de negócio.

---

## 🔴 CRÍTICO — banco de produção aberto (precisa de ação no Supabase)

A chave pública embutida no JS permite **ler todos os dados sem login**: 2.174
apontamentos e 309 colaboradores (PII) estavam acessíveis a qualquer um. O
`supabase-security.sql` **não está aplicado** em produção (ou foi revertido por um
re-run do `supabase-setup.sql`).

**Ação:** rodar `supabase-security.sql` no SQL Editor do Supabase. Passo a passo e
verificação em `deploy/DEPLOY.md` (Passo 0). Como `select` está aberto, é quase certo
que `insert/update/delete` também estejam — ou seja, dá para adulterar/apagar dados.

---

## ✅ Já corrigido nesta revisão (mudanças seguras)

| Arquivo | Mudança |
|---|---|
| `supabase-setup.sql` | Removida a linha órfã `with check(true)` (erro de sintaxe que fazia o script falhar). |
| `index.html` + `js/login.js` | Campo de senha agora começa **mascarado** (`type="password"`), em vez de texto puro visível. O olho de mostrar/ocultar continua funcionando. |
| `js/script.js` | `supabaseRequest` agora tem **timeout de 20s** e **interceptor de sessão**: em 401/403/`permission-denied`, limpa a sessão e volta ao login (acaba com a "sessão zumbi"). |
| `js/script.js` | Mensagens de erro **deixaram de vazar** detalhes internos (URL do Supabase, "Settings > API", "desative RLS", erro bruto). Agora são genéricas ao usuário. |
| `js/script.js` | Senha mínima subiu de **4 → 8** caracteres (troca de senha e criação de usuário). |

---

## ⚠️ Fica para você decidir (não mexi — é comportamento de produto)

1. **Logout forçado após CADA apontamento** — `js/script.js`, função
   `submitReviewedApontamento` (`await handleLogout();` logo após enviar).
   Se for kiosk de terminal compartilhado, faz sentido. Se o mesmo operador faz
   vários envios por turno, vira re-login a cada envio. **Confirme a intenção.**

2. **Terminal compartilhado vaza rascunhos** — o logout limpa só a sessão, não os
   `localStorage` `apontamento-drafts-v1` / `-history-v1` / `-last-snapshot-v1` /
   `-active-names-v1` (que contêm nomes de colaboradores). Em terminal compartilhado,
   o próximo usuário vê dados do anterior. Se o item 1 for kiosk, **limpe também esses
   no logout**.

3. **Login sem proteção contra força bruta** — `login_app_user` não tem rate limit
   nem CAPTCHA. Exposto na internet, vale adicionar (ex.: limitar tentativas por IP
   no proxy, ou um contador no banco).

4. **Validação de nome "fail-open"** — se a lista de colaboradores não carrega, o
   cliente aceita qualquer nome (`isExactActiveName` retorna `true`). O RLS de insert
   só checa a permissão `apontamento`, não valida o nome. Se a regra importa, valide
   no servidor.

5. **Limpeza de `console.*`** — ~32 chamadas de log/erro ainda no código. Não vazam
   nada crítico, mas convém um wrapper silenciável em produção.

6. **Duplicação de config** — URL+chave do Supabase estão hardcoded em `login.js` e
   `script.js`, e a CSP (em `firebase.json` e agora em `deploy/`). Trocar de projeto
   exige editar os 3 lugares.

---

## Pontos fortes (não precisam de mudança)

- O enforcement real é o RLS no servidor; as permissões no cliente são só UX. Correto.
- `escapeHtml` aplicado de forma consistente nos `innerHTML` — sem XSS óbvio.
- Senhas com bcrypt; tabela `app_users` **não** exposta ao anônimo (verificado).
