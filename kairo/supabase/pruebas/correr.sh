#!/usr/bin/env bash
# Pruebas de aislamiento entre cuentas sobre un PostgreSQL de PRUEBAS.
# Uso: PGHOST=/tmp PGPORT=54329 PGUSER=postgres bash supabase/pruebas/correr.sh
# Crea la base "kairo_pruebas" desde cero: nunca toca datos reales.
set -u
cd "$(dirname "$0")/.."
BD=kairo_pruebas
P="psql -X -q -v ON_ERROR_STOP=1"
psql -X -q -c "drop database if exists $BD" -c "create database $BD" >/dev/null
$P -d $BD -f pruebas/base.sql >/dev/null
for f in $(ls migrations/0*.sql | sort); do
  $P -d $BD -f "$f" >/dev/null 2>/tmp/migracion.err || { echo "❌ La migración $f falla:"; cat /tmp/migracion.err; exit 1; }
done
echo "Migraciones aplicadas: $(ls migrations/0*.sql | wc -l)"

salida=$(psql -X -d $BD -f pruebas/aislamiento.sql 2>&1)
echo "$salida" | grep -E "^(psql:.*)?NOTICE:  (OK|FALLO)\|" | sed -E 's/.*NOTICE:  OK\|/✅ /; s/.*NOTICE:  FALLO\|/❌ /'

# 5. Las dos cuentas a la vez: 200 mensajes cada una, en paralelo,
#    y cada una tiene que ver exactamente los suyos.
A=aaaaaaaa-0000-4000-8000-00000000000a; B=bbbbbbbb-0000-4000-8000-00000000000b
CA=a0000000-0000-4000-8000-0000000000c1; CB=b0000000-0000-4000-8000-0000000000c1
escribir() { # $1 usuario, $2 conversación, $3 marca
  psql -X -q -d $BD -c "set role authenticated; select set_config('request.jwt.claim.sub', '$1', false);
    do \$\$ begin for i in 1..200 loop
      insert into mensajes (conversacion_id, rol, contenido) values ('$2', 'user', '$3-' || i);
      perform count(*) from mensajes;  -- leer mientras el otro escribe
    end loop; end \$\$;" >/dev/null 2>&1
}
escribir $A $CA PARALELO-A & escribir $B $CB PARALELO-B & wait
cuenta() { printf "%s\n" "set role authenticated;" "select set_config('request.jwt.claim.sub', '$1', false);" \
  "select count(*) filter (where contenido like 'PARALELO-$2-%') || '/' || count(*) filter (where contenido like 'PARALELO-$3-%') from mensajes;" \
  | psql -X -q -A -t -d $BD | tail -1; }
ra=$(cuenta $A A B); rb=$(cuenta $B B A)
[ "$ra" = "200/0" ] && echo "✅ 5 A y B a la vez: A ve sus 200 y ninguno de B" || echo "❌ 5 A y B a la vez: A ve $ra (suyos/de B)"
[ "$rb" = "200/0" ] && echo "✅ 5 A y B a la vez: B ve sus 200 y ninguno de A" || echo "❌ 5 A y B a la vez: B ve $rb (suyos/de A)"

errores=$(echo "$salida" | grep -E "ERROR" | grep -v "pruebas\." | head -5)
[ -n "$errores" ] && { echo "⚠️  Errores al preparar las pruebas:"; echo "$errores"; }
total=$( { echo "$salida" | grep -cE "NOTICE:  (OK|FALLO)\|"; } ); fallos=$( { echo "$salida" | grep -cE "NOTICE:  FALLO\|"; } )
[ "$ra" = "200/0" ] && [ "$rb" = "200/0" ] || fallos=$((fallos+1))
echo; echo "Pruebas: $((total+2)) · Fallos: $fallos"
[ "$fallos" = 0 ] && [ -z "$errores" ]
