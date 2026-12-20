# Fortuderatelecom deploy (local Git → GitHub → cPanel)

## Live layout

| App                    | Domain                           | Server path                                    |
| ---------------------- | -------------------------------- | ---------------------------------------------- |
| Laravel backend        | `Fortuderatelecom.com` (and www) | `/home/fortavdn/public_html`                   |
| CRA frontend           | `app.fortuderatelecom.com`       | `/home/fortavdn/app.fortuderatelecom.com`      |
| Git clone (not public) | —                                | `/home/fortavdn/repositories/fortuderatelecom` |

Repo: `git@github.com:professor-david/fortuderatelecom.git`
Branch: `main`

Deploy is driven by `.cpanel.yml` → `scripts/cpanel-deploy.sh`:

- `backend/` → `public_html` (server `.env` is never overwritten)
- `cra_TS/build/` → `app.fortuderatelecom.com`

The Laravel project is copied to `/home/fortavdn/public_html`. Its web document root is a separate setting and should point to `/home/fortavdn/public_html/public`.

---

## Part A — Local machine (build + push)

### 1. Build the frontend (required every release that changes CRA)

```bash
cd /Users/professor/Documents/CLIENTS/Fortuderatelecom/cra_TS
npm ci --legacy-peer-deps
npm run build
```

`cra_TS/build/` is tracked so cPanel can sync it without Node on the server.

### 2. Commit and push to GitHub

```bash
cd /Users/professor/Documents/CLIENTS/Fortuderatelecom
git status
git add -A
git status   # confirm .env files are NOT staged

git commit -m "Describe the change"

git push -u origin main
```

Remote:

```text
origin  https://github.com/professor-david/Fortuderatelecom.git
```

Never commit:

- `backend/.env`
- `cra_TS/.env`
- `node_modules/`, `backend/vendor/`

---

## Part B — One-time: GitHub deploy key (for private repo pull on cPanel)

cPanel must pull the private GitHub repo. Use a **read-only deploy key**.

### 1. On the cPanel server (SSH / Terminal)

```bash
# login as fortavdn, then:
mkdir -p ~/.ssh
chmod 700 ~/.ssh

ssh-keygen -t ed25519 -C "Fortuderatelecom-cpanel-deploy" -f ~/.ssh/Fortuderatelecom_deploy -N ""

# show the PUBLIC key (this goes to GitHub)
cat ~/.ssh/Fortuderatelecom_deploy.pub
```

Copy the full `ssh-ed25519 AAAA... Fortuderatelecom-cpanel-deploy` line.

### 2. Tell SSH to use that key for GitHub

```bash
cat >> ~/.ssh/config <<'EOF'
Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/Fortuderatelecom_deploy
  IdentitiesOnly yes
EOF

chmod 600 ~/.ssh/config ~/.ssh/Fortuderatelecom_deploy
chmod 644 ~/.ssh/Fortuderatelecom_deploy.pub

# first connect (accept host key)
ssh -T git@github.com
```

You should see something like: `Hi professor-david/Fortuderatelecom! You've successfully authenticated...`
(or a generic GitHub success message). That is normal.

### 3. Add the key on GitHub

1. Open `https://github.com/professor-david/Fortuderatelecom`
2. **Settings → Deploy keys → Add deploy key**
3. Title: `cPanel fortavdn`
4. Key: paste `~/.ssh/Fortuderatelecom_deploy.pub`
5. Leave **Allow write access** unchecked (read-only is enough)
6. Save

### 4. Optional path overrides on the server

```bash
cat > ~/Fortuderatelecom-deploy.env <<'EOF'
Fortuderatelecom_BACKEND_PATH=/home/fortavdn/public_html
Fortuderatelecom_FRONTEND_PATH=/home/fortavdn/app.fortuderatelecom.com
# Fortuderatelecom_BUILD_FRONTEND=1
EOF
```

Only set `Fortuderatelecom_BUILD_FRONTEND=1` if Node/npm exists on the account. Prefer pushing a local `cra_TS/build/`.

---

## Part C — One-time: cPanel Git clone + folders

### 1. Create live folders (if missing)

In cPanel Terminal:

```bash
mkdir -p ~/public_html
mkdir -p ~/app.fortuderatelecom.com
mkdir -p ~/repositories
```

In **cPanel → Domains**, point `fortuderatelecom.com`'s document root to `/home/fortavdn/public_html/public` (Laravel's web root, not the project root). Point `app.fortuderatelecom.com`'s document root to `/home/fortavdn/app.fortuderatelecom.com`.

### 2. Clone via cPanel UI (recommended)

1. **cPanel → Files → Git™ Version Control → Create**
2. Clone URL (SSH, with deploy key):

   ```text
   git@github.com:professor-david/fortuderatelecom.git
   ```

3. Repository Path: `repositories/fortuderatelecom`
   Full path becomes: `/home/fortavdn/repositories/fortuderatelecom`
4. Branch: `main`
5. Create

Do **not** clone into `public_html`. Clone into `repositories/fortuderatelecom`, then Deploy copies files out.

### 3. Or clone from Terminal

```bash
cd ~/repositories
git clone -b main git@github.com:professor-david/fortuderatelecom.git fortuderatelecom
cd ~/repositories/fortuderatelecom
git status
ls -la .cpanel.yml scripts/cpanel-deploy.sh
```

### 4. First backend secrets (server only)

```bash
# if you already have a live .env, leave it
# otherwise copy once, then edit DB / APP_URL / keys:
# nano ~/public_html/.env
```

Confirm `.env` exists **only** on the server under `public_html/.env`. Deploy never overwrites it.

First time `vendor/` is missing:

```bash
cd ~/public_html
composer install --no-dev --optimize-autoloader --no-interaction
# or upload vendor once from a machine that ran composer
```

---

## Part D — Every update (after you push from local)

### Option 1 — cPanel UI

1. Push `main` from your laptop (Part A)
2. cPanel → **Git Version Control** → Manage `Fortuderatelecom`
3. **Pull or Deploy**:
   - **Update from Remote**
   - **Deploy HEAD Commit**

That runs `.cpanel.yml` → `scripts/cpanel-deploy.sh`.

### Option 2 — cPanel Terminal

```bash
cd ~/repositories/fortuderatelecom

# pull latest
git fetch origin
git reset --hard origin/main

# deploy (same script cPanel UI runs)
bash scripts/cpanel-deploy.sh
```

Expected log lines:

```text
==> Backend:  /home/fortavdn/public_html
==> Frontend: /home/fortavdn/app.fortuderatelecom.com
==> Syncing backend (preserving server .env)...
==> Syncing frontend build → /home/fortavdn/app.fortuderatelecom.com
==> Deploy finished.
```

### After deploy (Laravel)

```bash
cd ~/public_html
php artisan config:clear
php artisan cache:clear
php artisan route:clear
php artisan view:clear
# optional:
# php artisan migrate --force
```

---

## Part E — Quick checklist

**Local**

- [ ] `npm run build` in `cra_TS`
- [ ] No `.env` in `git status` staged files
- [ ] `git push origin main`

**Server (first time)**

- [ ] Deploy key on GitHub + `~/.ssh/Fortuderatelecom_deploy`
- [ ] Clone at `~/repositories/fortuderatelecom`
- [ ] `app.fortuderatelecom.com` docroot = `~/app.fortuderatelecom.com`
- [ ] `~/public_html/.env` present
- [ ] `vendor/` installed once

**Server (every release)**

- [ ] Update from Remote + Deploy HEAD
      **or** `git reset --hard origin/main && bash scripts/cpanel-deploy.sh`
- [ ] Open `https://app.fortuderatelecom.com` and `https://fortuderatelecom.com` and smoke-test

---

## Troubleshooting

| Problem                                 | Fix                                                                                                                                                        |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Permission denied (publickey)` on pull | Redeploy key: check `ssh -T git@github.com`, GitHub Deploy keys, `~/.ssh/config`                                                                           |
| Deploy says dirty working tree          | `cd ~/repositories/fortuderatelecom && git status` then `git reset --hard origin/main` and deploy again                                                    |
| Frontend 404 / blank                    | Confirm `cra_TS/build/` was committed/pushed; check `~/app.fortuderatelecom.com/index.html` exists; SPA `.htaccess` is created by deploy script if missing |
| Backend 500 after deploy                | Check `~/public_html/.env`, `storage/` + `bootstrap/cache` writable, `php artisan` clear commands above                                                    |
| Old AyoPay assets                       | They were removed; live assets for the blade homepage are under `public/Fortuderatelecom/`                                                                 |

---

## Useful paths (this account)

```text
SSH user:     fortavdn
Home:         /home/fortavdn
Backend:      /home/fortavdn/public_html
Frontend:     /home/fortavdn/app.fortuderatelecom.com
Git clone:    /home/fortavdn/repositories/fortuderatelecom
Deploy env:   /home/fortavdn/Fortuderatelecom-deploy.env
Deploy key:   /home/fortavdn/.ssh/Fortuderatelecom_deploy
GitHub:       git@github.com:professor-david/fortuderatelecom.git
```
