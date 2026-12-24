# 🦊 Documentation Officielle - RenardHost Panel

Bienvenue dans la documentation officielle de **RenardHost Panel**, un panel d'hébergement de serveurs de jeux moderne, performant et élégant, basé sur Pterodactyl et inspiré par l'excellence visuelle du thème Stark.

---

## 🌟 Sommaire
1. [Introduction & Identité Visuelle](#introduction--identité-visuelle)
2. [Fonctionnalités Principales](#fonctionnalités-principales)
3. [Installation sur VPS Linux](#installation-sur-vps-linux)
4. [Gestion & Commandes CLI](#gestion--commandes-cli)
5. [Mises à Jour & Sauvegardes](#mises-à-jour--sauvegardes)
6. [Structure du Projet](#structure-du-projet)

---

## 1. Introduction & Identité Visuelle

RenardHost est conçu pour offrir une expérience utilisateur haut de gamme (UI/UX) pour les administrateurs et les joueurs.
- **Palette de couleurs** : Basée sur notre logo officiel (Orange Renard `#FF6712`, fond `#070B14`, cartes `#0D1526`, bordures `#1C2942`). Le thème est intégré aux tokens dark du panel (`packages/sdk/panel.css`).
- **Typographie** : IBM Plex Sans (servie par le panel) ; JetBrains Mono / Fira Code pour la console.
- **Responsive Design** : Parfaitement adapté sur PC, tablette et mobile.

---

## 2. Fonctionnalités Principales

- **Compatibilité Wings** : Communication sécurisée avec les nœuds de jeux.
- **Jeux supportés** : Minecraft, FiveM, Rust, Garry's Mod, Discord Bots, etc.
- **Console Temps Réel** : Logs en direct via WebSockets.
- **Gestionnaire de Fichiers** : Éditeur intégré, upload/download rapide.
- **Sécurité** : Protection des sessions, authentification forte, rôles et permissions granulaire.

---

## 3. Installation sur VPS Linux

L'installation est automatisée via notre script d'installation universel. Connectez-vous en tant que `root` sur votre VPS (Ubuntu 24.04 recommandé, Debian 12/13 compatibles) et exécutez :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/install.sh)
```

Le script s'occupe de :
1. Installer les prérequis (PHP 8.3, MariaDB, Redis, NGINX, Node 22).
2. Cloner ce fork dans `/var/www/pterodactyl` (le thème RenardHost est intégré au panel).
3. Configurer l'environnement (`p:environment:setup` / `p:environment:database` en mode non-interactif), compiler le frontend et migrer la base.
4. Créer un compte administrateur.
5. Configurer Nginx et le certificat SSL Let's Encrypt.
6. Configurer les tâches cron et les services de queue systemd.

---

## 4. Gestion & Commandes CLI

Le gestionnaire RenardHost intègre plusieurs commandes utiles :

- **Installation** : `sudo bash installer/install.sh install`
- **Mise à jour** : `sudo bash installer/install.sh update`
- **Sauvegarde** : `sudo bash installer/install.sh backup`
- **Vérification d'état** : `sudo bash installer/install.sh status`

---

## 5. Mises à Jour & Sauvegardes

Le système de mise à jour crée automatiquement une archive de sauvegarde dans `/root/` avant d'appliquer les nouveaux fichiers de style ou du panel, garantissant zéro perte de données.

---

## 6. Structure du Projet

```text
renardhost-panel/
├── theme/                 # Styles CSS et configurations visuelles
├── installer/             # Script d'installation & gestion VPS
├── updater/               # Scripts de mise à jour automatique
├── scripts/               # Scripts utilitaires additionnels
├── documentation/         # Guides et manuels utilisateur
├── public/renardhost/     # Logo RenardHost servi par le panel (SVG)
├── public/favicons/       # Favicon renard
├── README.md              # Présentation du projet
└── LICENSE.md             # Licence
```

© 2026 RenardHost. Tous droits réservés.
