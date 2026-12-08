#!/bin/bash
set -e
if [ ! -s /data/configdb/replica.key ]; then
  openssl rand -base64 756 > /data/configdb/replica.key
fi
chown mongodb:mongodb /data/configdb/replica.key
chmod 400 /data/configdb/replica.key
exec /usr/local/bin/docker-entrypoint.sh mongod --replSet rs0 --keyFile /data/configdb/replica.key --bind_ip_all
