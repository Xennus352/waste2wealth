#!/bin/bash
set -euo pipefail
docker compose up -d mongo
for attempt in {1..30}; do
  if docker compose exec -T mongo mongosh --quiet /opt/w2w/mongo-init.js >/dev/null 2>&1; then break; fi
  sleep 2
done
for attempt in {1..30}; do
  if docker compose exec -T mongo mongosh --quiet /opt/w2w/mongo-app-user.js >/dev/null 2>&1; then
    echo 'MongoDB replica set and application user ready.'
    exit 0
  fi
  sleep 2
done
echo 'MongoDB setup failed; check docker compose logs mongo.' >&2
exit 1
