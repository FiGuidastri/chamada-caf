# Publicação no VPS (Cenário A: frontend no VPS + Supabase gerenciado)

Guia para publicar o app estático "Chamada Digital" no seu VPS, mantendo o banco
no Supabase (cloud). O app é só HTML/CSS/JS — não precisa de Node, build nem
banco local. Servir os arquivos por HTTPS com os headers de segurança é tudo.

---

## ⛔ PASSO 0 (FAÇA ANTES DE QUALQUER COISA): blindar o banco

O banco de produção está **aberto**: a chave pública (que vai embutida no JS)
hoje permite **ler todos os dados sem login**. Verificado em 16/06/2026:

| Tabela | Linhas lidas por anônimo |
|---|---|
| apontamentos | 2.174 |
| cadastros_colaboradores (PII) | 309 |
| metas_processos | 25 |

Publicar num VPS bonito com HTTPS **não resolve isso** — o vazamento é no banco.
Feche antes de divulgar a URL.

**Como fechar:**
1. Abra o painel do Supabase → projeto → **SQL Editor**.
2. Cole e rode o conteúdo de `../supabase-security.sql` (já corrigido neste repo).
   Ele substitui as policies abertas por policies que exigem sessão + permissão.
   Não apaga dados; o app continua funcionando para usuários logados.
3. **Confirme que fechou** rodando isto na sua máquina (deve voltar `*/0` ou erro,
   não a contagem real):

   ```bash
   curl -s -D - -o /dev/null \
     "https://wsyhwirdldljqzrjyepn.supabase.co/rest/v1/apontamentos?limit=1" \
     -H "apikey: sb_publishable_qTCnjVYX5oE6oaKmcoedIA_isFhQiyg" \
     -H "Range-Unit: items" -H "Range: 0-0" -H "Prefer: count=exact" \
     | grep -i content-range
   ```
   - Antes (aberto): `Content-Range: 0-0/2174`
   - Depois (fechado): `Content-Range: */0`  ✅

> ⚠️ Footgun: **nunca re-rode `supabase-setup.sql` em produção** depois disso —
> ele reabre todas as policies. Para manutenção, rode só o `supabase-security.sql`.

---

## Passo 1 — Descobrir o que já roda no seu VPS

Você tem outras apps no VPS, então já existe um servidor web/proxy na porta 80/443.
Rode no VPS para descobrir qual é (e não conflitar com o que já está no ar):

```bash
# Quem escuta nas portas web?
sudo ss -tlnp | grep -E ':(80|443)\b'

# Serviços de web rodando?
systemctl list-units --type=service --state=running | grep -Ei 'nginx|apache|httpd|caddy|traefik'

# Binários instalados?
which nginx caddy apache2 httpd traefik 2>/dev/null

# Usa Docker? Veja containers e portas:
docker ps --format '{{.Names}}\t{{.Image}}\t{{.Ports}}' 2>/dev/null
```

Com base no resultado, use **um** dos arquivos de config deste diretório:
- `Caddyfile`   → se usa **Caddy** (mais simples, TLS automático). **Recomendado.**
- `nginx.conf`  → se usa **Nginx**.
- `apache.conf` → se usa **Apache/httpd**.
- Traefik/Docker → veja a seção no fim deste arquivo.

---

## Passo 2 — DNS

Crie um subdomínio (ex.: `chamada.suaempresa.com.br`) com um registro **A**
apontando para o IP do VPS. Espere propagar (`ping chamada.suaempresa.com.br`).

---

## Passo 3 — Copiar os arquivos estáticos para o VPS

Crie a pasta e copie **apenas o necessário**. Estes arquivos **NÃO** devem ir para
o servidor (são código de provisionamento/segredos de build/legado/junk):

- `*.sql`            (scripts do banco)
- `firebase.json`, `.firebaserc`, `.firebase/`  (config do Firebase)
- `js/firebase-auth.js`  (legado, não é usado por nenhuma página)
- `deploy/`, `CLAUDE.md`, `*.md`, `.git/`, `.gitignore`, `login-preview.png`, `cd`, `firebase`

Exemplo com `rsync` (rode da raiz do repo, na sua máquina):

```bash
rsync -av --delete \
  --exclude='.git' --exclude='.firebase' --exclude='deploy' \
  --exclude='*.sql' --exclude='*.md' --exclude='firebase.json' \
  --exclude='.firebaserc' --exclude='.gitignore' \
  --exclude='js/firebase-auth.js' --exclude='login-preview.png' \
  --exclude='cd' --exclude='firebase' \
  ./ usuario@SEU-VPS:/var/www/chamada/
```

(Se preferir, suba um `.zip` só com `index.html`, `app.html`, `assets/`, `css/`,
`js/login.js`, `js/script.js`.)

---

## Passo 4 — Configurar o servidor web + HTTPS

> **Este servidor é cPanel/WHM (Apache via EasyApache).** Verificado em 16/06/2026:
> o `httpd` atende 80/443 e o serviço é "managed by cPanel EasyApache". **NÃO** edite
> o vhost do Apache na mão (`/etc/apache2`, `httpd.conf`) — o cPanel regenera e
> sobrescreve. Use o caminho cPanel abaixo. Os arquivos `nginx.conf`/`apache.conf`/
> `Caddyfile` deste diretório são só para servidores **sem** painel.

### Caminho cPanel — destino: `caf.grupoamb.app.br/chamada` (subpasta)

**Investigado em 16/06/2026 (user `wwgrup`, docroot `/home/wwgrup/caf.grupoamb.app.br`):**
o host tem **reverse-proxy** — `proxy.conf` faz `ProxyPass / -> 127.0.0.1:8080` e cada
app (`/acabamento`, `/corte`, `/custo`, `/acabamento-gw`) é **excluída** do proxy com
`ProxyPass /app/ !`. **Logo, só subir os arquivos NÃO basta** — sem excluir `/chamada`
do proxy, o Apache mandaria as requisições pro backend `:8080` em vez de servir os
estáticos. Não há `.htaccess` no docroot pai e `/chamada` ainda não existe. ✅

> O app usa **caminhos relativos**, então roda em subpasta sem alterar o código.

1. **Subir os arquivos** para `/home/wwgrup/caf.grupoamb.app.br/chamada`:
   - cPanel (user `wwgrup`) → **File Manager** → entrar no docroot → criar `chamada`
     → **Upload** o `chamada-deploy.zip` deste diretório → **Extract** dentro de `chamada`; ou
   - `scp`/`rsync` como root para `/home/wwgrup/caf.grupoamb.app.br/chamada/`
     (depois ajuste o dono: `chown -R wwgrup:wwgrup /home/wwgrup/caf.grupoamb.app.br/chamada`).

2. **Excluir `/chamada` do proxy + aplicar headers** — copie `chamada.conf` deste
   diretório para os **DOIS** locais de userdata (porta 80 e 443):
   ```
   /etc/apache2/conf.d/userdata/std/2_4/wwgrup/caf.grupoamb.app.br/chamada.conf
   /etc/apache2/conf.d/userdata/ssl/2_4/wwgrup/caf.grupoamb.app.br/chamada.conf
   ```
   Ele faz `ProxyPass /chamada !` e seta os headers de segurança **escopados a /chamada**
   (não afeta as outras apps). É o mesmo padrão `.conf` que as outras apps já usam.

3. **Backup + aplicar com segurança** (como root):
   ```bash
   D=$(date +%F)
   cp -a /etc/apache2/conf.d/userdata/std/2_4/wwgrup/caf.grupoamb.app.br /root/bkp_std_$D
   cp -a /etc/apache2/conf.d/userdata/ssl/2_4/wwgrup/caf.grupoamb.app.br /root/bkp_ssl_$D
   /scripts/ensure_vhost_includes --user=wwgrup
   apachectl configtest      # PRECISA dizer "Syntax OK" — se der erro, NÃO recarregue
   apachectl graceful        # recarrega sem derrubar conexões das outras apps
   ```

4. **TLS** — `caf.grupoamb.app.br` já tem AutoSSL; a subpasta herda o cadeado. Nada a fazer.

> O `cpanel.htaccess` deste repo virou **opcional/redundante** — o `chamada.conf` já
> faz tudo (e de forma mais confiável, sem depender de AllowOverride). Pode ignorá-lo.

URL final: **https://caf.grupoamb.app.br/chamada/**

### Outros servidores (sem painel)

Abra o arquivo de config correspondente (`Caddyfile`/`nginx.conf`/`apache.conf`),
troque `chamada.SEU-DOMINIO.com.br` e o root, e siga as instruções no topo do arquivo.
**TLS:** Caddy faz sozinho; Nginx/Apache puro: `certbot --nginx` / `certbot --apache`.

---

## Passo 5 — Verificação pós-deploy

```bash
# 1) HTTP redireciona para HTTPS e a subpasta responde
curl -I  http://caf.grupoamb.app.br/chamada/      # deve dar 301 -> https
curl -I https://caf.grupoamb.app.br/chamada/      # deve dar 200
curl -I https://caf.grupoamb.app.br/chamada       # deve dar 301 -> /chamada/

# 2) Os headers de segurança estão presentes
curl -sI https://caf.grupoamb.app.br/chamada/ | grep -iE 'content-security-policy|x-content-type|referrer|permissions-policy'
```

3) Abra https://caf.grupoamb.app.br/chamada/ no navegador, faça login com um usuário real e confirme que carrega nomes,
   grava um apontamento e os relatórios/gráfico aparecem conforme a permissão.
4) Confirme de novo que o banco está **fechado** (o `curl` do Passo 0).

---

## Deploy contínuo via GitHub Actions (opcional, recomendado)

O workflow `.github/workflows/deploy.yml` sincroniza **só os arquivos do app** para
`/chamada` via rsync/SSH a cada push. **Ele NÃO mexe no Apache** — a config
`chamada.conf` + reload é um passo manual de root, feito **uma vez** (Passo 4).

**Pré-requisitos (uma vez):**

1. **Subir o repo para um GitHub privado** (app interno):
   ```bash
   git add -A && git commit -m "Deploy setup"
   gh repo create grupoamb/chamada-caf --private --source=. --push   # ou via site
   ```

2. **Habilitar SSH para o user `wwgrup`**: WHM → **Manage Shell Access** → `wwgrup`
   → *Jailed Shell*.

3. **Criar uma chave de deploy dedicada** e autorizá-la (no VPS, como root):
   ```bash
   ssh-keygen -t ed25519 -f /root/chamada_deploy -N "" -C "gh-actions-chamada"
   install -d -m 700 -o wwgrup -g wwgrup /home/wwgrup/.ssh
   # opção simples (chave com acesso total ao wwgrup):
   cat /root/chamada_deploy.pub >> /home/wwgrup/.ssh/authorized_keys
   # 🔒 opção endurecida (recomendada): restringe a chave a rsync só em /chamada —
   #    se vazar, não toca nas outras apps. Requer o rrsync (which rrsync):
   #    KEY=$(cat /root/chamada_deploy.pub)
   #    echo "command=\"rrsync /home/wwgrup/caf.grupoamb.app.br/chamada\",restrict $KEY" >> /home/wwgrup/.ssh/authorized_keys
   chown wwgrup:wwgrup /home/wwgrup/.ssh/authorized_keys
   chmod 600 /home/wwgrup/.ssh/authorized_keys
   ```

4. **Capturar o host key** (para o secret `SSH_KNOWN_HOSTS`):
   ```bash
   ssh-keyscan -p <PORTA_SSH> 162.240.96.161
   ```

5. **Secrets no GitHub** (repo → Settings → Secrets and variables → Actions):
   | Secret | Valor |
   |---|---|
   | `SSH_HOST` | `162.240.96.161` |
   | `SSH_PORT` | porta SSH do servidor (ex.: `22`) |
   | `SSH_USER` | `wwgrup` |
   | `SSH_PRIVATE_KEY` | conteúdo de `/root/chamada_deploy` (a chave privada) |
   | `SSH_KNOWN_HOSTS` | saída do `ssh-keyscan` do passo 4 |
   | `DEPLOY_PATH` | `/home/wwgrup/caf.grupoamb.app.br/chamada` (ou `.` se usar rrsync) |

Daí em diante: **`git push` na branch `main` = deploy**. O `chamada.conf`
e o `supabase-security.sql` continuam sendo passos manuais únicos.

---

## (Opcional) Traefik / Docker

Se o seu proxy é o Traefik, sirva os estáticos com um container nginx e use labels:

```yaml
services:
  chamada:
    image: nginx:alpine
    volumes:
      - /var/www/chamada:/usr/share/nginx/html:ro
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.chamada.rule=Host(`chamada.SEU-DOMINIO.com.br`)"
      - "traefik.http.routers.chamada.entrypoints=websecure"
      - "traefik.http.routers.chamada.tls.certresolver=letsencrypt"
      - "traefik.http.middlewares.chamada-sec.headers.contentSecurityPolicy=default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https://wsyhwirdldljqzrjyepn.supabase.co; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
      - "traefik.http.middlewares.chamada-sec.headers.contentTypeNosniff=true"
      - "traefik.http.middlewares.chamada-sec.headers.referrerPolicy=strict-origin-when-cross-origin"
      - "traefik.http.middlewares.chamada-sec.headers.stsSeconds=31536000"
      - "traefik.http.routers.chamada.middlewares=chamada-sec"
```

---

## Se você trocar de projeto Supabase

A URL e a chave estão **hardcoded e duplicadas**. Para trocar, atualize em 3 lugares:
1. `js/login.js` (topo)
2. `js/script.js` (topo)
3. O `connect-src` da CSP — nos arquivos de `deploy/` **e** no `firebase.json`.
Senão o navegador bloqueia as chamadas ao banco.
