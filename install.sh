#!/bin/bash
# RenardHost Panel — bootstrap d'installation (Pterodactyl v2)
# Usage sur un VPS (Ubuntu 24.04 recommandé) :
#   bash <(curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/install.sh)
set -eo pipefail

if [ -f "installer/install.sh" ]; then
    exec bash installer/install.sh "${1:-install}"
fi

TMP_FILE="$(mktemp)"
trap 'rm -f "$TMP_FILE"' EXIT
curl -fsSL https://raw.githubusercontent.com/snlvivi/renardhost-panel/main/installer/install.sh -o "$TMP_FILE"
exec bash "$TMP_FILE" "${1:-install}"
