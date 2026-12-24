# RenardHost Panel

![RenardHost Logo](assets/logo.png)

RenardHost Panel est un panel d'hébergement de serveurs de jeux moderne, performant et élégant, basé sur Pterodactyl. Il offre une interface utilisateur personnalisée inspirée du thème Stark, avec une identité visuelle unique propre à RenardHost.

## 🚀 Caractéristiques

- **Design Premium** : Interface sombre, moderne et responsive.
- **Identité RenardHost** : Logo, couleurs et typographie personnalisés.
- **Performance** : Optimisé pour une navigation fluide.
- **Compatibilité** : Conserve toutes les fonctionnalités natives de Pterodactyl.
- **Installation Facile** : Installeur automatique pour VPS.
- **Gestion Complète** : Minecraft, FiveM, Rust, Garry's Mod, Discord Bots, etc.

## 🛠 Structure du Projet

```text
renardhost-panel/
├── theme/          # Fichiers CSS et overrides graphiques
├── installer/      # Scripts d'installation automatique pour VPS
├── updater/        # Système de mise à jour
├── scripts/        # Outils de maintenance
├── documentation/  # Guides et manuels
├── assets/         # Logos et images
└── README.md
```

## 📦 Installation sur VPS

Pour installer RenardHost sur votre serveur Linux, exécutez la commande suivante :

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/installer/install.sh)
```

## 💻 Installation Locale (Développement)

1. Clonez le dépôt Pterodactyl officiel.
2. Appliquez les fichiers du dossier `theme/` de RenardHost.
3. Compilez les assets avec Webpack/Vite.
4. Configurez votre environnement `.env`.

## 📄 Licence

Ce projet est basé sur Pterodactyl (MIT License). Le design RenardHost est propriétaire.
