#!/bin/bash
# ==============================================================================
# RENARDHOST - Installeur du thème SEUL, pour un Panel Pterodactyl v2 existant.
# Ne modifie ni la base de données, ni les comptes, ni NGINX/Wings :
# le frontend est compilé dans un clone propre du dépôt (jamais dans le
# dossier du panel, qui peut contenir des restes d'une ancienne v1), puis
# les assets compilés sont déployés dans le panel.
#
# Usage (root, sur le VPS) :
#   bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/installer/install-theme.sh)
#
# Pour une installation neuve complète, utilisez plutôt install.sh à la racine.
# ==============================================================================
set -eo pipefail

PTERO_DIR="/var/www/pterodactyl"
REPO_URL="https://github.com/snlvivi/renardhost-panel.git"
THEME_TMP="/tmp/renardhost-theme"

echo "=== RenardHost — installation du thème sur Pterodactyl v2 ==="

if [ "$EUID" -ne 0 ]; then
    echo "[ERROR] Exécutez ce script en tant que root (sudo)." >&2
    exit 1
fi

if [ ! -f "$PTERO_DIR/artisan" ]; then
    echo "[ERROR] Panel introuvable dans $PTERO_DIR." >&2
    echo "Pour une installation neuve complète : https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/install.sh" >&2
    exit 1
fi

# 1. Sauvegarde : fichiers remplacés, .env, et l'arbre frontend actuel
#    (une migration v1 -> v2 par tarball laisse des fichiers v1 dans
#    resources/scripts/, inclus dans cette sauvegarde avant nettoyage).
BACKUP="/root/renardhost-theme-backup_$(date +%F_%H-%M-%S).tar.gz"
echo "[1/6] Sauvegarde : $BACKUP"
(cd "$PTERO_DIR" && tar -czf "$BACKUP" \
    packages/sdk/panel.css \
    resources/views/templates/wrapper.blade.php \
    public/favicons/favicon.svg \
    public/favicons/manifest.json \
    resources/scripts \
    .env)

# 2. Récupération du thème depuis GitHub (clone propre, mis à jour si présent)
echo "[2/6] Récupération du thème RenardHost..."
if [ -d "$THEME_TMP/.git" ]; then
    git -C "$THEME_TMP" pull --ff-only
else
    rm -rf "$THEME_TMP"
    git clone --depth 1 "$REPO_URL" "$THEME_TMP"
fi

# 3. Node 22 si besoin (pour compiler dans le clone)
echo "[3/6] Vérification de Node..."
if command -v node &> /dev/null; then
    NODE_MAJOR=$(node -v | cut -d. -f1 | tr -d 'v')
else
    NODE_MAJOR=0
fi
if [ "$NODE_MAJOR" -lt 22 ]; then
    echo "[INFO] Node 22 manquant (actuel: ${NODE_MAJOR}), installation..."
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    apt-get install -y nodejs
fi

# 4. Compilation dans le clone propre (pas dans le dossier du panel)
echo "[4/6] Compilation du frontend (quelques minutes)..."
cd "$THEME_TMP"
npm ci --no-audit --no-fund
npm run build

# 5. Déploiement dans le panel
echo "[5/6] Déploiement du thème dans $PTERO_DIR..."
cp "$THEME_TMP/packages/sdk/panel.css" "$PTERO_DIR/packages/sdk/panel.css"
cp "$THEME_TMP/resources/views/templates/wrapper.blade.php" "$PTERO_DIR/resources/views/templates/wrapper.blade.php"
mkdir -p "$PTERO_DIR/public/renardhost"
cp -r "$THEME_TMP/public/renardhost/." "$PTERO_DIR/public/renardhost/"
cp "$THEME_TMP/public/favicons/favicon.svg" "$PTERO_DIR/public/favicons/favicon.svg"
cp "$THEME_TMP/public/favicons/manifest.json" "$PTERO_DIR/public/favicons/manifest.json"
# Fusion des assets compilés : ne jamais vider public/assets (polices/legacy y vivent).
cp -r "$THEME_TMP/public/assets/." "$PTERO_DIR/public/assets/"
# Arbre frontend propre : supprime les restes v1 qui cassent les futurs builds.
rm -rf "$PTERO_DIR/resources/scripts"
cp -r "$THEME_TMP/resources/scripts" "$PTERO_DIR/resources/scripts"
if grep -q '^APP_NAME=' "$PTERO_DIR/.env"; then
    sed -i 's/^APP_NAME=.*/APP_NAME=RenardHost/' "$PTERO_DIR/.env"
else
    echo 'APP_NAME=RenardHost' >> "$PTERO_DIR/.env"
fi
chown -R www-data:www-data "$PTERO_DIR/public/assets" "$PTERO_DIR/public/renardhost" "$PTERO_DIR/public/favicons" 2>/dev/null || true

# 6. Caches Laravel + vérification (l'accent orange doit être dans le CSS du panel)
echo "[6/6] Nettoyage des caches et vérification..."
cd "$PTERO_DIR"
php artisan view:clear
php artisan cache:clear
php artisan config:clear
if grep -rqi 'ff6712' "$PTERO_DIR/public/assets" --include='*.css'; then
    echo "OK : thème RenardHost présent dans le CSS compilé."
else
    echo "[WARN] Accent introuvable dans le CSS du panel, vérifiez le build ci-dessus." >&2
fi

echo ""
echo "=== Terminé ! Rechargez le panel (Ctrl+F5) : $(grep '^APP_URL=' "$PTERO_DIR/.env" | cut -d= -f2-)"
echo "Sauvegarde pré-thème : $BACKUP"
