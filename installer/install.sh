#!/bin/bash
# ==============================================================================
# RENARDHOST PANEL - Installer / Updater / Manager (Pterodactyl v2)
# Installs this fork (thème RenardHost intégré) on Ubuntu 24.04 / Debian 12-13.
# Usage:
#   bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/install.sh)
#   sudo bash installer/install.sh install|update|backup|status
# ==============================================================================
set -eo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

PTERO_DIR="/var/www/pterodactyl"
REPO_URL="https://github.com/snlvivi/renardhost-panel.git"
PHP_VERSION="8.3"

print_banner() {
    echo -e "${CYAN}"
    echo "  ____                  _             _   _            _   "
    echo " |  _ \ ___ _ __   __ _| |__   ___ __| | | | ___  ___| |_ "
    echo " | |_) / _ \ '_ \ / _\` | '_ \ / _ \/ _\` | | |/ _ \/ __| __|"
    echo " |  _ <  __/ | | | (_| | |_) |  __/ (_| | | | (_) \__ \ |_ "
    echo " |_| \_\___|_|_|\__,_|_.__/ \___|\__,_|_|\___/|___/  (_)"
    echo -e "${NC}"
    echo -e "${YELLOW}=== RenardHost Panel (Pterodactyl v2) — Manager ===${NC}\n"
}

check_root() {
    if [ "$EUID" -ne 0 ]; then
        echo -e "${RED}[ERROR] Veuillez exécuter ce script en tant que root (sudo).${NC}"
        exit 1
    fi
}

ask_inputs() {
    echo -e "${CYAN}[*] Configuration${NC}"
    PANEL_DOMAIN=""
    while [ -z "$PANEL_DOMAIN" ]; do
        read -r -p "Nom de domaine du panel (ex: panel.renardhost.com): " PANEL_DOMAIN
    done
    read -r -p "Email admin / Let's Encrypt [admin@${PANEL_DOMAIN}]: " CERT_EMAIL
    CERT_EMAIL=${CERT_EMAIL:-admin@${PANEL_DOMAIN}}
    read -r -p "Fuseau horaire [Europe/Paris]: " TZ
    TZ=${TZ:-Europe/Paris}
    read -r -p "Nom de la base de données [panel]: " DB_NAME
    DB_NAME=${DB_NAME:-panel}
    read -r -p "Utilisateur de la base de données [renardhost]: " DB_USER
    DB_USER=${DB_USER:-renardhost}
    read -r -s -p "Mot de passe de la base de données (vide = généré automatiquement): " DB_PASS
    echo ""
    if [ -z "$DB_PASS" ]; then
        DB_PASS=$(openssl rand -base64 24 | tr -d '\n')
        echo -e "${YELLOW}[!] Mot de passe généré (CONSERVEZ-LE) : ${DB_PASS}${NC}"
    fi
    read -r -p "Installer le certificat SSL Let's Encrypt maintenant ? (o/n) [o]: " INSTALL_SSL
    INSTALL_SSL=${INSTALL_SSL:-o}
    APP_SCHEME="http"
    [ "$INSTALL_SSL" = "o" ] && APP_SCHEME="https"
}

install_dependencies() {
    echo -e "${CYAN}[1/9] Prérequis système (PHP ${PHP_VERSION}, MariaDB, Redis, NGINX, Node 22)...${NC}"
    apt-get update -y
    apt-get install -y curl wget git software-properties-common ca-certificates lsb-release gnupg tar unzip openssl cron

    # PHP 8.3 repository: Ubuntu 24.04 l'inclut déjà, les autres versions ont besoin d'un dépôt.
    # shellcheck disable=SC1091
    . /etc/os-release
    if [ "${ID:-}" = "ubuntu" ] && [ "${VERSION_ID:-}" != "24.04" ]; then
        add-apt-repository -y ppa:ondrej/php || true
        apt-get update -y
    elif [ "${ID:-}" = "debian" ]; then
        echo "deb https://packages.sury.org/php/ $(lsb_release -sc) main" | tee /etc/apt/sources.list.d/sury-php.list
        curl -fsSL https://packages.sury.org/php/apt.gpg | gpg --dearmor -o /etc/apt/trusted.gpg.d/sury-keyring.gpg
        apt-get update -y
    fi

    apt-get install -y \
        php${PHP_VERSION} php${PHP_VERSION}-common php${PHP_VERSION}-cli php${PHP_VERSION}-gd \
        php${PHP_VERSION}-mysql php${PHP_VERSION}-mbstring php${PHP_VERSION}-bcmath php${PHP_VERSION}-xml \
        php${PHP_VERSION}-fpm php${PHP_VERSION}-curl php${PHP_VERSION}-zip php${PHP_VERSION}-intl \
        mariadb-server redis-server nginx certbot python3-certbot-nginx

    if ! command -v composer &> /dev/null; then
        curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
    fi

    if ! command -v node &> /dev/null || [ "$(node -v | sed 's/v//;s/\..*//')" -lt 22 ]; then
        curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
        apt-get install -y nodejs
    fi

    systemctl enable --now mariadb redis-server nginx || true
}

create_database() {
    echo -e "${CYAN}[2/9] Base de données MariaDB...${NC}"
    mysql -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;"
    mysql -e "CREATE USER IF NOT EXISTS '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';"
    mysql -e "GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'127.0.0.1' WITH GRANT OPTION;"
    mysql -e "FLUSH PRIVILEGES;"
}

clone_panel() {
    echo -e "${CYAN}[3/9] Récupération du panel RenardHost...${NC}"
    mkdir -p /var/www
    if [ -f "$PTERO_DIR/artisan" ]; then
        echo -e "${YELLOW}[INFO] $PTERO_DIR existe déjà, installation par-dessus (comme une mise à jour).${NC}"
        cd "$PTERO_DIR"
        git pull --ff-only || true
    else
        git clone "$REPO_URL" "$PTERO_DIR"
        cd "$PTERO_DIR"
    fi
}

setup_panel() {
    echo -e "${CYAN}[4/9] Configuration de l'application (env, dépendances, clé)...${NC}"
    cd "$PTERO_DIR"
    [ -f .env ] || cp .env.example .env
    sed -i "s/^APP_NAME=.*/APP_NAME=RenardHost/" .env
    COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader
    grep -q '^APP_KEY=base64:' .env || php artisan key:generate --force

    php artisan p:environment:setup \
        --author="$CERT_EMAIL" \
        --url="${APP_SCHEME}://${PANEL_DOMAIN}" \
        --timezone="$TZ" \
        --cache=redis --session=redis --queue=redis \
        --redis-host=127.0.0.1 --redis-pass= --redis-port=6379 \
        --settings-ui=true --telemetry=false

    php artisan p:environment:database \
        --host=127.0.0.1 --port=3306 \
        --database="$DB_NAME" --username="$DB_USER" --password="$DB_PASS"

    echo -e "${CYAN}[5/9] Compilation du frontend (thème RenardHost)...${NC}"
    npm ci --no-audit --no-fund
    npm run build

    echo -e "${CYAN}[6/9] Migrations de la base de données...${NC}"
    php artisan migrate --seed --force
}

create_admin() {
    echo -e "${CYAN}[7/9] Création du compte administrateur...${NC}"
    php artisan p:user:make || echo -e "${YELLOW}[!] Aucun admin créé, relancez : php artisan p:user:make${NC}"
}

configure_services() {
    echo -e "${CYAN}[8/9] Permissions, cron et queue worker...${NC}"
    cd "$PTERO_DIR"
    chmod -R 755 storage/* bootstrap/cache
    chown -R www-data:www-data "$PTERO_DIR"/*

    CRON_JOB="* * * * * php /var/www/pterodactyl/artisan schedule:run >> /dev/null 2>&1"
    (crontab -l 2>/dev/null | grep -F -q "$CRON_JOB") || (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -

    cat > /etc/systemd/system/pteroq.service << 'EOF'
[Unit]
Description=Pterodactyl Queue Worker
After=redis-server.service

[Service]
User=www-data
Group=www-data
Restart=always
ExecStart=/usr/bin/php /var/www/pterodactyl/artisan queue:work --queue=high,standard,low --sleep=3 --tries=3
StartLimitInterval=180
StartLimitBurst=30
RestartSec=5s

[Install]
WantedBy=multi-user.target
EOF
    systemctl daemon-reload
    systemctl enable --now pteroq.service
}

configure_nginx() {
    echo -e "${CYAN}[9/9] NGINX + SSL...${NC}"
    cat > /etc/nginx/sites-available/pterodactyl.conf << EOF
server {
    listen 80;
    server_name ${PANEL_DOMAIN};
    root ${PTERO_DIR}/public;

    index index.php;

    access_log /var/log/nginx/pterodactyl.app-access.log;
    error_log /var/log/nginx/pterodactyl.app-error.log;

    client_max_body_size 100m;
    client_body_buffer_size 100m;

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php${PHP_VERSION}-fpm.sock;
        fastcgi_param SCRIPT_FILENAME \$document_root\$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.ht {
        deny all;
    }
}
EOF
    ln -sf /etc/nginx/sites-available/pterodactyl.conf /etc/nginx/sites-enabled/pterodactyl.conf
    rm -f /etc/nginx/sites-enabled/default
    nginx -t && systemctl restart nginx

    if [ "$INSTALL_SSL" = "o" ]; then
        certbot --nginx -d "${PANEL_DOMAIN}" --non-interactive --agree-tos -m "${CERT_EMAIL}" --redirect \
            || echo -e "${YELLOW}[!] Certbot a échoué (le DNS pointe-t-il vers ce serveur ?). Relancez : certbot --nginx -d ${PANEL_DOMAIN}${NC}"
    fi
}

do_install() {
    print_banner
    ask_inputs
    install_dependencies
    create_database
    clone_panel
    setup_panel
    create_admin
    configure_services
    configure_nginx

    echo -e "\n${GREEN}============================================================${NC}"
    echo -e "${GREEN} RenardHost Panel installé !${NC}"
    echo -e "${GREEN} URL : ${APP_SCHEME}://${PANEL_DOMAIN}${NC}"
    echo -e "${YELLOW} Sauvegardez votre APP_KEY (irremplaçable) : grep APP_KEY ${PTERO_DIR}/.env${NC}"
    echo -e "${GREEN}============================================================${NC}"
}

do_update() {
    print_banner
    if [ ! -d "$PTERO_DIR/.git" ]; then
        echo -e "${RED}[ERROR] $PTERO_DIR n'est pas un clone git. Réinstallez avec : $0 install${NC}"
        exit 1
    fi
    echo -e "${YELLOW}[+] Sauvegarde avant mise à jour...${NC}"
    tar --exclude=node_modules --exclude=public/assets -czf "/root/renardhost_backup_$(date +%F_%H-%M-%S).tar.gz" -C / var/www/pterodactyl

    cd "$PTERO_DIR"
    git pull --ff-only
    COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader
    npm ci --no-audit --no-fund
    npm run build
    php artisan migrate --force
    php artisan view:clear
    php artisan cache:clear
    php artisan config:clear
    chmod -R 755 storage/* bootstrap/cache
    chown -R www-data:www-data "$PTERO_DIR"/*
    echo -e "${GREEN}[+] Mise à jour terminée avec succès !${NC}"
}

do_backup() {
    print_banner
    BACKUP_FILE="/root/renardhost_full_backup_$(date +%F_%H-%M-%S).tar.gz"
    tar --exclude=node_modules --exclude=public/assets -czf "$BACKUP_FILE" -C / var/www/pterodactyl
    echo -e "${GREEN}[+] Sauvegarde enregistrée dans : $BACKUP_FILE${NC}"
    echo -e "${YELLOW}[!] Pensez aussi à sauvegarder la base MariaDB (mysqldump).${NC}"
}

do_status() {
    print_banner
    php -v | head -n 1
    systemctl status nginx mariadb redis-server pteroq.service --no-pager || true
    df -h "$PTERO_DIR" | tail -n 1
}

case "${1:-install}" in
    install) check_root; do_install ;;
    update)  check_root; do_update ;;
    backup)  check_root; do_backup ;;
    status)  check_root; do_status ;;
    *)
        print_banner
        echo "Usage: $0 {install|update|backup|status}"
        exit 1
        ;;
esac
