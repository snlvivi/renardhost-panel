# RenardHost Panel

![RenardHost Logo](public/renardhost/logo.svg)

RenardHost Panel est un panel d'hébergement de serveurs de jeux moderne, performant et élégant, basé sur **Pterodactyl v2**. Le thème sombre RenardHost (fond quasi noir, cartes inset, accent orange renard) est intégré directement dans les tokens du panel (`packages/sdk/panel.css`, schéma `.dark`), avec le logo et le nom **RenardHost** par défaut.

## 🚀 Caractéristiques

- **Design Premium** : interface sombre type Stark (fond `#070B14`, cartes `#0D1526`, accent `#FF6712`), responsive.
- **Identité RenardHost** : logo renard, favicon, nom de l'application et couleurs par défaut (`config/app.php`, `.env.example`).
- **Performance** : conserve toutes les fonctionnalités natives de Pterodactyl v2 (Wings inclus).
- **Installation Facile** : installeur automatique pour VPS (PHP 8.3, MariaDB, Redis, NGINX, Node 22, build du frontend).
- **Gestion Complète** : Minecraft, FiveM, Rust, Garry's Mod, Discord Bots, etc.

## 🛠 Structure du Projet

```text
renardhost-panel/   # fork complet de Pterodactyl v2 (thème intégré)
├── theme/          # palette RenardHost (config.json) + overlay CSS autonome
├── installer/      # installateur VPS (install / update / backup / status)
├── updater/        # raccourci de mise à jour
├── documentation/  # guides
├── public/renardhost/  # logo SVG servi par le panel
├── tests/server.js     # preview locale du thème (sans PHP)
└── install.sh      # bootstrap d'installation en une commande
```

## 📦 Installation sur VPS

Ubuntu 24.04 recommandé (Debian 12/13 compatibles), en root :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/install.sh)
```

L'installeur demande le domaine, l'email, le fuseau horaire et les accès MariaDB (mot de passe généré si laissé vide), puis installe les dépendances, clone ce dépôt dans `/var/www/pterodactyl`, compile le frontend, migre la base, crée l'admin, configure NGINX + SSL (Let's Encrypt), le cron et le worker de queue.

**Thème seul** (panel v2.0.0 déjà installé, par exemple via le tarball officiel) : cet installeur copie les fichiers du thème RenardHost, recompile le frontend, et ne touche ni à la base, ni aux comptes, ni à NGINX/Wings :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/installer/install-theme.sh)
```

Mise à jour ensuite :

```bash
sudo bash /var/www/pterodactyl/installer/install.sh update
```

## 💻 Installation Locale (Développement)

Ce dépôt **est** le panel : pas de dossier `theme/` à copier sur un panel stock.

Prérequis sur la machine : PHP 8.3+ (avec `intl`), Composer 2, MariaDB/MySQL, Redis, Node 22.

```bash
git clone https://github.com/snlvivi/renardhost-panel.git
cd renardhost-panel
cp .env.example .env
composer install
npm ci && npm run build
php artisan key:generate
php artisan p:environment:setup
php artisan p:environment:database
php artisan migrate --seed
php artisan serve
```

Sur Windows sans PHP/WSL/Docker, vous pouvez au moins prévisualiser le thème :

```bash
node tests/server.js   # puis http://localhost:3000/preview
```

## 📄 Licence

Ce projet est basé sur Pterodactyl (MIT License). Le thème et l'identité RenardHost sont la propriété de RenardHost.
