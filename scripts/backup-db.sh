#!/bin/bash
set -euo pipefail
umask 077
mkdir -p backups
archive="backups/waste2wealth-$(date -u +%Y%m%dT%H%M%SZ).archive.gz"
docker compose exec -T mongo sh -c 'exec mongodump --quiet --host localhost --port 27017 --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --db "$MONGODB_DB" --archive --gzip' > "$archive"
echo "Backup saved to $archive"
