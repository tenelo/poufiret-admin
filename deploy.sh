#!/bin/bash
set -e
echo "→ Build..."
ng build --configuration production
echo "→ Envoi vers le VPS..."
ssh root@191.45.2.184 "rm -rf /var/www/tchilmin-admin/*"
scp -r dist/poufiret-admin/browser/* root@191.45.2.184:/var/www/tchilmin-admin/
echo "✅ Déployé sur https://businesscenter.tchilminservices.com"
