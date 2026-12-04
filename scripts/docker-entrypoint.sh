#!/bin/sh
set -eu
# A newly mounted persistent disk can initially be owned by root.
mkdir -p /data/storage
chown agrinova:agrinova /data /data/storage
exec runuser -u agrinova -- uvicorn main:app --host 0.0.0.0 --port "${PORT:-8000}"
