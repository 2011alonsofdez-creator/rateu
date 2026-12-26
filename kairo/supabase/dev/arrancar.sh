#!/usr/bin/env bash
# =============================================================
# SUPABASE DE DESARROLLO, EN TU MÁQUINA (25-12)
#
# Levanta lo mismo que usa Kairo en producción, pero de mentira:
#   - PostgreSQL 16           (puerto 54330)  con TODAS las migraciones
#   - Supabase Auth (GoTrue)  (puerto 9999)   el de verdad, confirmación de correo ACTIVADA
#   - PostgREST               (puerto 3001)   la API de datos
#   - Mailpit                 (1025 / 8025)   recoge los correos: http://127.0.0.1:8025
#   - router.mjs              (puerto 54321)  hace de "https://xxx.supabase.co"
#
# Nada sale de tu máquina: ni los correos (los atrapa Mailpit) ni los
# datos. Las claves son de juguete (claves.mjs). NUNCA apunta a producción.
#
# Uso:
#   bash supabase/dev/arrancar.sh          # levanta todo
#   bash supabase/dev/arrancar.sh parar    # lo quita todo (y borra los datos de prueba)
#
# Y después, en otra terminal, Kairo contra este Supabase:
#   eval "$(node supabase/dev/claves.mjs | sed 's/^/export /')" && npx next dev -p 3000
# Y las pruebas:
#   LOG_APP=<registro de next dev> node supabase/dev/probar-registro.mjs
# =============================================================
set -euo pipefail
cd "$(dirname "$0")/../.."   # carpeta kairo/

RED=kairo-dev
SECRETO=$(node -e 'import("./supabase/dev/claves.mjs").then(m=>console.log(m.SECRETO_DEV))')

if [ "${1:-}" = "parar" ]; then
  docker rm -f kairo-pg kairo-auth kairo-rest kairo-mail >/dev/null 2>&1 || true
  pkill -f "supabase/dev/router.mjs" 2>/dev/null || true
  echo "Supabase de desarrollo parado."
  exit 0
fi

docker rm -f kairo-pg kairo-auth kairo-rest kairo-mail >/dev/null 2>&1 || true

echo "→ PostgreSQL"
docker run -d --name kairo-pg --network host \
  -e POSTGRES_PASSWORD=dev -e PGPORT=54330 \
  postgres:16-alpine -c listen_addresses=127.0.0.1 >/dev/null
for _ in $(seq 1 40); do
  docker exec kairo-pg pg_isready -h 127.0.0.1 -p 54330 -U postgres >/dev/null 2>&1 && break
  sleep 0.5
done
P="psql -h 127.0.0.1 -p 54330 -U postgres -X -q -v ON_ERROR_STOP=1"
export PGPASSWORD=dev
$P -f supabase/dev/roles.sql >/dev/null

echo "→ Mailpit"
docker run -d --name kairo-mail --network host axllent/mailpit:v1.21 >/dev/null

echo "→ Supabase Auth (GoTrue)"
docker run -d --name kairo-auth --network host \
  -e GOTRUE_API_HOST=127.0.0.1 -e PORT=9999 \
  -e API_EXTERNAL_URL=http://127.0.0.1:54321/auth/v1 \
  -e GOTRUE_DB_DRIVER=postgres \
  -e "GOTRUE_DB_DATABASE_URL=postgres://supabase_auth_admin:dev@127.0.0.1:54330/postgres?search_path=auth" \
  -e GOTRUE_SITE_URL=http://localhost:3000 \
  -e "GOTRUE_URI_ALLOW_LIST=http://localhost:3000/**" \
  -e GOTRUE_JWT_SECRET="$SECRETO" -e GOTRUE_JWT_EXP=3600 -e GOTRUE_JWT_AUD=authenticated \
  -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated -e GOTRUE_JWT_ADMIN_ROLES=service_role \
  -e GOTRUE_DISABLE_SIGNUP=false -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true \
  -e GOTRUE_MAILER_AUTOCONFIRM=false \
  -e GOTRUE_SMTP_HOST=127.0.0.1 -e GOTRUE_SMTP_PORT=1025 \
  -e GOTRUE_SMTP_ADMIN_EMAIL=kairo@dev.local -e GOTRUE_SMTP_SENDER_NAME=Kairo \
  -e GOTRUE_SMTP_MAX_FREQUENCY=60s -e GOTRUE_RATE_LIMIT_EMAIL_SENT=30 \
  -e GOTRUE_MAILER_OTP_EXP=3600 \
  -e GOTRUE_MAILER_URLPATHS_CONFIRMATION=/auth/v1/verify \
  -e GOTRUE_MAILER_TEMPLATES_CONFIRMATION=http://127.0.0.1:54321/plantillas/confirmar-registro.html \
  -e GOTRUE_MAILER_TEMPLATES_RECOVERY=http://127.0.0.1:54321/plantillas/entrar-kairo.html \
  -e GOTRUE_MAILER_SUBJECTS_RECOVERY="Entra en Kairo" \
  -e "GOTRUE_MAILER_SUBJECTS_CONFIRMATION=Te damos la bienvenida a Kairo · confirma tu correo" \
  supabase/gotrue:v2.180.0 >/dev/null
# GoTrue crea su esquema (auth.users...) al arrancar; las migraciones de Kairo van después.
for _ in $(seq 1 60); do
  [ "$($P -tAc "select to_regclass('auth.identities') is not null" 2>/dev/null)" = "t" ] && break
  sleep 1
done
sleep 2

echo "→ Migraciones de Kairo"
for f in $(ls supabase/migrations/0*.sql | sort); do
  $P -f "$f" >/dev/null 2>/tmp/kairo-dev-migracion.err || { echo "❌ $f"; cat /tmp/kairo-dev-migracion.err; exit 1; }
done
echo "   $(ls supabase/migrations/0*.sql | wc -l) aplicadas"

echo "→ PostgREST"
docker run -d --name kairo-rest --network host \
  -e PGRST_DB_URI=postgres://authenticator:dev@127.0.0.1:54330/postgres \
  -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon \
  -e PGRST_JWT_SECRET="$SECRETO" \
  -e PGRST_SERVER_PORT=3001 -e PGRST_SERVER_HOST=127.0.0.1 \
  postgrest/postgrest:v12.2.3 >/dev/null

echo "→ Router (54321)"
pkill -f "supabase/dev/router.mjs" 2>/dev/null || true
nohup node supabase/dev/router.mjs >/tmp/kairo-dev-router.log 2>&1 &
sleep 2
curl -sf http://127.0.0.1:54321/auth/v1/health >/dev/null && echo "✅ Listo. Correos en http://127.0.0.1:8025"
