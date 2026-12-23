#!/bin/bash
# RenardHost Panel Installer Script for Ubuntu 22.04 / 24.04
# Automatically sets up dependencies, clones the RenardHost panel, and configures Nginx.

export DEBIAN_FRONTEND=noninteractive

echo "================================================="
echo "       Installing RenardHost Panel               "
echo "================================================="

# Check if root
if [ "$EUID" -ne 0 ]; then
  echo "Please run as root (sudo bash install.sh)"
  exit 1
fi

echo "[1/7] Updating system packages..."
apt update && apt upgrade -y
apt install -y curl wget git software-properties-common lsb-release ca-certificates apt-transport-https gnupg

echo "[2/7] Installing PHP and extensions..."
add-apt-repository ppa:ondrej/php -y
apt update
apt install -y php8.2 php8.2-cli php8.2-fpm php8.2-mysql php8.2-common php8.2-gd php8.2-mbstring php8.2-xml php8.2-curl php8.2-bcmath php8.2-zip php8.2-intl php8.2-readline php8.2-sqlite3

echo "[3/7] Installing Composer..."
curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

echo "[4/7] Installing Nginx, MariaDB, and Redis..."
apt install -y nginx mariadb-server redis-server
systemctl enable --now nginx mariadb redis-server

echo "[5/7] Cloning RenardHost Panel..."
mkdir -p /var/www/renardhost
cd /var/www/renardhost
git clone https://github.com/snlvivi/renardhost-panel.git .

echo "[6/7] Setting up permissions & environment..."
chmod -R 755 storage bootstrap/cache
chown -R www-data:www-data /var/www/renardhost

composer install --no-dev --optimize-autoloader

cp .env.example .env
php artisan key:generate --force

echo "================================================="
echo " Installation almost complete!                   "
echo " Please configure your database in /var/www/renardhost/.env "
echo " Then run:                                       "
echo "   php artisan migrate --seed --force            "
echo "   php artisan p:user:make                       "
echo "================================================="
