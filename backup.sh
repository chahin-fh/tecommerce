#!/usr/bin/env bash
# Saves the database and the product photos in ./backups, and keeps 14 days.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir -p backups
stamp=$(date +%Y%m%d-%H%M%S)

docker compose exec -T postgres pg_dump -U medusa -d medusa -Fc > "backups/db-$stamp.dump.part"
mv "backups/db-$stamp.dump.part" "backups/db-$stamp.dump"
docker compose exec -T backend tar -C /app -czf - static > "backups/photos-$stamp.tar.gz.part"
mv "backups/photos-$stamp.tar.gz.part" "backups/photos-$stamp.tar.gz"

find backups -maxdepth 1 -type f \( -name 'db-*' -o -name 'photos-*' \) -mtime +14 -delete
ls -lh backups/*"$stamp"*
