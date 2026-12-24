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
- **Palette de couleurs** : Basée sur notre logo officiel (Orange Renard `#FF6B1B`, Noir Profond `#0B0F19`, Bleu Nuit `#131B2E`).
- **Typographie** : Inter / JetBrains Mono pour un rendu épuré et professionnel.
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

L'installation est automatisée via notre script d'installation universel. Connectez-vous en tant que `root` sur votre VPS (Ubuntu 22.04 / 24.04 recommandé) et exécutez :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/installer/install.sh) install
```

Le script s'occupe de :
1. Installer les prérequis (PHP 8.2+, MariaDB, Redis, Nginx).
2. Télécharger et configurer Pterodactyl Panel.
3. Appliquer le thème et les assets visuels RenardHost.
4. Configurer la base de données et créer un compte administrateur.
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
├── assets/                # Logos, bannières et favicons
├── public/renardhost/     # Assets publics (Logo SVG)
├── README.md              # Présentation du projet
└── LICENSE.md             # Licence
```

© 2026 RenardHost. Tous droits réservés.
