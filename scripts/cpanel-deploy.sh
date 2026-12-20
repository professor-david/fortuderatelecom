#!/usr/bin/env bash
# Deploy Fortuderatelecom from the cPanel Git clone into live document roots.
# Triggered by .cpanel.yml when you click "Deploy HEAD Commit" in cPanel.
#
# Override paths if needed (create ~/Fortuderatelecom-deploy.env on the server):
#   Fortuderatelecom_BACKEND_PATH=/home/fortavdn/public_html
#   Fortuderatelecom_FRONTEND_PATH=/home/fortavdn/app.fortuderatelecom.com
#   Fortuderatelecom_BUILD_FRONTEND=1   # set to 1 if Node.js is available on the server

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CPUSER="${USER:-$(whoami)}"
CPANEL_HOME="${HOME:-/home/${CPUSER}}"

# Optional server-side overrides
if [[ -f "${CPANEL_HOME}/Fortuderatelecom-deploy.env" ]]; then
  # shellcheck disable=SC1090
  source "${CPANEL_HOME}/Fortuderatelecom-deploy.env"
fi

BACKEND_PATH="${Fortuderatelecom_BACKEND_PATH:-${CPANEL_HOME}/public_html}"
FRONTEND_PATH="${Fortuderatelecom_FRONTEND_PATH:-${CPANEL_HOME}/app.fortuderatelecom.com}"
BUILD_FRONTEND="${Fortuderatelecom_BUILD_FRONTEND:-0}"

echo "==> Repo:     ${REPO_ROOT}"
echo "==> Backend:  ${BACKEND_PATH}"
echo "==> Frontend: ${FRONTEND_PATH}"

mkdir -p "${BACKEND_PATH}" "${FRONTEND_PATH}"

# ---------- Backend (Laravel) → public_html ----------
echo "==> Syncing backend (preserving server .env)..."
rsync -a --delete \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude='vendor/' \
  --exclude='node_modules/' \
  --exclude='database/backups/' \
  --exclude='public/profile_image/' \
  --exclude='public/receipts/' \
  --exclude='public/upload/' \
  --exclude='storage/logs/*' \
  --exclude='storage/framework/cache/*' \
  --exclude='storage/framework/sessions/*' \
  --exclude='storage/framework/views/*' \
  --exclude='bootstrap/cache/*.php' \
  --exclude='.git/' \
  "${REPO_ROOT}/backend/" "${BACKEND_PATH}/"

# Keep Laravel writable dirs
mkdir -p \
  "${BACKEND_PATH}/storage/logs" \
  "${BACKEND_PATH}/storage/framework/cache" \
  "${BACKEND_PATH}/storage/framework/sessions" \
  "${BACKEND_PATH}/storage/framework/views" \
  "${BACKEND_PATH}/bootstrap/cache"

# Composer install if available and vendor missing
if [[ ! -d "${BACKEND_PATH}/vendor" ]] && command -v composer >/dev/null 2>&1; then
  echo "==> Running composer install on server..."
  (
    cd "${BACKEND_PATH}"
    composer install --no-dev --optimize-autoloader --no-interaction
  )
elif [[ ! -d "${BACKEND_PATH}/vendor" ]]; then
  echo "!! vendor/ missing and composer not found — upload vendor once or install composer."
fi

if [[ -f "${BACKEND_PATH}/artisan" ]] && command -v php >/dev/null 2>&1; then
  (
    cd "${BACKEND_PATH}"
    php artisan config:clear || true
    php artisan cache:clear || true
    php artisan route:clear || true
    php artisan view:clear || true
  )
fi

# ---------- Frontend (CRA) → app.fortuderatelecom.com ----------
FRONTEND_SRC="${REPO_ROOT}/cra_TS"
FRONTEND_BUILD="${FRONTEND_SRC}/build"

if [[ "${BUILD_FRONTEND}" == "1" ]]; then
  echo "==> Building CRA on server..."
  (
    cd "${FRONTEND_SRC}"
    if command -v npm >/dev/null 2>&1; then
      npm ci --legacy-peer-deps
      npm run build
    else
      echo "!! npm not found — skip build. Set Fortuderatelecom_BUILD_FRONTEND=0 and push a local build."
      exit 1
    fi
  )
fi

if [[ -d "${FRONTEND_BUILD}" ]]; then
  echo "==> Syncing frontend build → ${FRONTEND_PATH}"
  rsync -a --delete \
    --exclude='.htaccess' \
    "${FRONTEND_BUILD}/" "${FRONTEND_PATH}/"

  # SPA fallback if missing
  if [[ ! -f "${FRONTEND_PATH}/.htaccess" ]]; then
    cat > "${FRONTEND_PATH}/.htaccess" <<'EOF'
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^ index.html [QSA,L]
EOF
  fi
else
  echo "!! No cra_TS/build found."
  echo "   Build locally (cd cra_TS && npm run build), commit build/, then redeploy."
fi

echo "==> Deploy finished."
