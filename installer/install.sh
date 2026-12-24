#!/bin/bash
# ==============================================================================
# RENARDHOST PANEL - CLI MANAGEMENT TOOL (Installer / Updater / Manager)
# Author: RenardHost (snlvivi)
# ==============================================================================

RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

PTERO_DIR="/var/www/pterodactyl"
REPO_URL="https://github.com/snlvivi/renardhost-panel.git"

print_banner() {
    echo -e "${CYAN}"
    echo "  ____                  _             _   _            _     "
    echo " |  _ \ ___ _ __   __ _| |__   ___ __| | | | ___  ___songwriter "
    echo " | |_) / _ \ '_ \ / _\` | '_ \ / _ \/ _\` | | |/ _ \/ __| __/ _ \\"
    echo " |  _ <  __/ | | | (_| | |_) |  __/ (_| | | | (_) \__ \ ||  __/"
    echo " |_| \_\___|_| |_|\__,_|_.__/ \___|\__,_| |_|\___/|___/\__\___|"
    echo -e "${NC}"
    echo -e "${YELLOW}=== RenardHost Pterodactyl Custom Panel Manager ===${NC}\n"
}

check_root() {
    if [ "$EUID" -ne 0 ]; then
        echo -e "${RED}[ERROR] Veuillez exécuter ce script en tant que root (sudo).${NC}"
        exit 1
    fi
}

do_install() {
    print_banner
    echo -e "${GREEN}[+] Début de l'installation de RenardHost Panel...${NC}"
    
    # 1. Update system & dependencies
    echo -e "${CYAN}[1/8] Installation des prérequis système (PHP, MariaDB, Redis, Nginx)...${NC}"
    apt-get update -y
    apt-get install -y curl wget git software-properties-common ca-certificates lsb-release apt-transport-https

    # Add PHP repository if needed
    if ! command -v php &> /dev/null; then
        add-apt-repository ppa:ondrej/php -y
        apt-get update -y
    fi

    # Install PHP 8.2/8.3 and extensions
    apt-get install -y php8.2 php8.2-cli php8.2-common php8.2-gd php8.2-mysql php8.2-mbstring php8.2-bcmath php8.2-xml php8.2-curl php8.2-zip php8.2-intl php8.2-readline php8.2-sqlite3 php8.2-imap

    # Install Composer
    if ! command -v composer &> /dev/null; then
        curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
    fi

    # Install MariaDB & Redis & Nginx
    apt-get install -y mariadb-server redis-server nginx certbot python3-certbot-nginx

    # Start and enable services
    systemctl enable --now mariadb redis-server nginx

    # 2. Pterodactyl official download / installation check
    echo -e "${CYAN}[2/8] Installation du cœur de Pterodactyl...${NC}"
    mkdir -p $PTERO_DIR
    if [ ! -f "$PTERO_DIR/artisan" ]; then
        cd $PTERO_DIR
        curl -Lo panel.tar.gz https://github.com/pterodactyl/panel/releases/latest/download/panel.tar.gz
        tar -xzvf panel.tar.gz
        chmod -R 755 storage bootstrap/cache
        cp .env.example .env
        composer install --no-dev --optimize-autoloader
        php artisan key:generate --force
    else
        echo -e "${YELLOW}[INFO] Pterodactyl est déjà présent dans $PTERO_DIR.${NC}"
    fi

    # 3. Apply RenardHost Theme & Assets
    echo -e "${CYAN}[3/8] Application du thème et de l'identité visuelle RenardHost...${NC}"
    mkdir -p /tmp/renardhost-clone
    git clone $REPO_URL /tmp/renardhost-clone || (cd /tmp/renardhost-clone && git pull)
    
    # Copy assets & CSS overrides
    cp -rf /tmp/renardhost-clone/public/renardhost $PTERO_DIR/public/
    cp -f /tmp/renardhost-clone/theme/renardhost.css $PTERO_DIR/public/css/
    
    # Inject CSS import into Pterodactyl layout if not present
    LAYOUT_FILE="$PTERO_DIR/resources/views/templates/wrapper.blade.php"
    if [ -f "$LAYOUT_FILE" ]; then
        if ! grep -q "renardhost.css" "$LAYOUT_FILE"; then
            sed -i '/<\/head>/i \    <link rel="stylesheet" href="/css/renardhost.css">' "$LAYOUT_FILE"
        fi
    fi

    # 4. Database configuration interactive
    echo -e "${CYAN}[4/8] Configuration de la base de données MariaDB...${NC}"
    read -p "Nom de la base de données [pterodactyl]: " DB_NAME
    DB_NAME=${DB_NAME:-pterodactyl}
    read -p "Utilisateur de la base de données [pterodactyl]: " DB_USER
    DB_USER=${DB_USER:-pterodactyl}
    read -s -p "Mot de passe de la base de données: " DB_PASS
    echo ""

    mysql -e "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;"
    mysql -e "CREATE USER IF NOT EXISTS '${DB_USER}'@'127.0.0.1' IDENTIFIED BY '${DB_PASS}';"
    mysql -e "GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'127.0.0.1';"
    mysql -e "FLUSH PRIVILEGES;"

    # Update .env
    cd $PTERO_DIR
    sed -i "s/DB_DATABASE=.*/DB_DATABASE=${DB_NAME}/" .env
    sed -i "s/DB_USERNAME=.*/DB_USERNAME=${DB_USER}/" .env
    sed -i "s/DB_PASSWORD=.*/DB_PASSWORD=${DB_PASS}/" .env
    sed -i "s/DB_HOST=.*/DB_HOST=127.0.0.1/" .env

    # Run migrations
    php artisan migrate --force --seed

    # 5. Admin user creation
    echo -e "${CYAN}[5/8] Création du compte administrateur RenardHost...${NC}"
    php artisan p:user:make --admin=1

    # 6. Permissions & Cron
    echo -e "${CYAN}[6/8] Configuration des permissions et des tâches Cron...${NC}"
    chown -R www-data:www-data $PTERO_DIR/*
    
    CRON_JOB="* * * * * php /var/www/pterodactyl/artisan schedule:run >> /dev/null 2>&1"
    (crontab -l 2>/dev/null | grep -F -q "$CRON_JOB") || (crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -

    # Queue worker systemd service
    cat << 'EOF' > /etc/systemd/system/pteroq.service
[Unit]
Description=Pterodactyl Queue Worker
After=redis-server.service

[Service]
User=www-data
Group=www-data
Restart=always
ExecStart=/usr/bin/php /var/www/pterodactyl/artisan queue:work --queue=high,standard,low --sleep=3 --tries=3

[Install]
WantedBy=multi-user.target
EOF
    systemctl daemon-reload
    systemctl enable --now pteroq.service

    # 7. Nginx & Domain Configuration
    echo -e "${CYAN}[7/8] Configuration de Nginx...${NC}"
    read -p "Entrez votre nom de domaine pour le panel (ex: panel.renardhost.com): " PANEL_DOMAIN
    
    cat << EOF > /etc/nginx/sites-available/pterodactyl.conf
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
        fastcgi_pass unix:/run/php/php8.2-fpm.sock;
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
    systemctl restart nginx

    # 8. SSL Certificate (Certbot)
    echo -e "${CYAN}[8/8] Configuration du certificat SSL (HTTPS)...${NC}"
    read -p "Souhaitez-vous installer un certificat SSL Let's Encrypt ? (o/n) [o]: " INSTALL_SSL
    INSTALL_SSL=${INSTALL_SSL:-o}
    if [ "$INSTALL_SSL" = "o" ] || [ "$INSTALL_SSL" = "O" ]; then
        read -p "Entrez votre email pour Let's Encrypt: " CERT_EMAIL
        certbot --nginx -d ${PANEL_DOMAIN} --non-interactive --agree-tos -m ${CERT_EMAIL} --redirect
    fi

    echo -e "\n${GREEN}============================================================${NC}"
    echo -e "${GREEN} Félicitations ! RenardHost Panel a été installé avec succès.${NC}"
    echo -e "${GREEN} Accédez à votre panel via : https://${PANEL_DOMAIN}${NC}"
    echo -e "${GREEN}============================================================${NC}"
}

do_update() {
    print_banner
    echo -e "${YELLOW}[+] Mise à jour de RenardHost Panel...${NC}"
    if [ ! -d "$PTERO_DIR" ]; then
        echo -e "${RED}[ERROR] Pterodactyl n'est pas installé dans $PTERO_DIR.${NC}"
        exit 1
    fi
    
    cd $PTERO_DIR
    echo "Sauvegarde pré-mise à jour..."
    tar -czvf /root/renardhost_backup_$(date +%F_%H-%M-%S).tar.gz .

    echo "Récupération des dernières modifications du thème..."
    mkdir -p /tmp/renardhost-update
    git clone $REPO_URL /tmp/renardhost-update || (cd /tmp/renardhost-update && git pull)
    
    cp -rf /tmp/renardhost-update/public/renardhost $PTERO_DIR/public/
    cp -f /tmp/renardhost-update/theme/renardhost.css $PTERO_DIR/public/css/
    
    php artisan view:clear
    php artisan cache:clear
    chown -R www-data:www-data $PTERO_DIR/*
    
    echo -e "${GREEN}[+] Mise à jour terminée avec succès !${NC}"
}

do_backup() {
    print_banner
    echo -e "${CYAN}[+] Création d'une sauvegarde de RenardHost Panel...${NC}"
    BACKUP_FILE="/root/renardhost_full_backup_$(date +%F_%H-%M-%S).tar.gz"
    tar -czvf $BACKUP_FILE $PTERO_DIR
    echo -e "${GREEN}[+] Sauvegarde enregistrée dans : $BACKUP_FILE${NC}"
}

do_status() {
    print_banner
    echo -e "${CYAN}[+] Vérification de l'état des services RenardHost...${NC}"
    systemctl status nginx --no-pager
    systemctl status mariadb --no-pager
    systemctl status redis-server --no-pager
    systemctl status pteroq.service --no-pager
}

case "$1" in
    install)
        check_root
        do_install
        ;;
    update)
        check_root
        do_update
        ;;
    backup)
        check_root
        do_backup
        ;;
    status)
        check_root
        do_status
        ;;
    *)
        print_banner
        echo "Usage: $0 {install|update|backup|status}"
        exit 1
        ;;
esac
