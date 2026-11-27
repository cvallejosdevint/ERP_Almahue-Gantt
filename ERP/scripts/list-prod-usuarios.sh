#!/usr/bin/env bash
set -euo pipefail
cd /opt/almahue_erp
docker compose -f docker-compose.prod.yml --env-file .env exec -T db \
  psql -U "${POSTGRES_USER:-almahue}" -d "${POSTGRES_DB:-almahue}" -c \
  "SELECT id, email, nombre, activo, \"empresaId\", \"jefeId\", \"rolId\" FROM erp.\"Usuario\" ORDER BY nombre;"
