# Supabase de desarrollo (25-12)

Un Supabase **de mentira, en tu máquina**, para probar el registro y el
inicio de sesión con cuentas ficticias sin tocar producción.

| Pieza | Puerto | Qué es |
|---|---|---|
| PostgreSQL 16 | 54330 | con todas las migraciones de `supabase/migrations` |
| Supabase Auth (GoTrue v2.180) | 9999 | el de verdad, con **confirmación de correo activada** |
| PostgREST | 3001 | la API de datos |
| Mailpit | 1025 / **8025** | atrapa los correos: ábrelo en http://127.0.0.1:8025 |
| `router.mjs` | 54321 | hace de `https://xxx.supabase.co` |

Las claves (`claves.mjs`) son de juguete: firmadas con un secreto que solo
vale aquí. Ningún correo sale de tu máquina.

## Usarlo

Hace falta Docker y Node.

```bash
cd kairo
bash supabase/dev/arrancar.sh                       # 1. levanta todo
eval "$(node supabase/dev/claves.mjs | sed 's/^/export /')"
npx next dev -p 3000 > /tmp/next-dev.log 2>&1 &     # 2. Kairo contra este Supabase
LOG_APP=/tmp/next-dev.log node supabase/dev/probar-registro.mjs   # 3. las pruebas
bash supabase/dev/arrancar.sh parar                 # 4. lo quita todo
```

Las pruebas (`probar-registro.mjs`) usan un navegador de verdad (Playwright)
y comprueban, con cuentas `@prueba.dev`:

1. Registrarse crea **una** cuenta y **un** perfil vinculado; la contraseña solo la guarda Supabase Auth (cifrada).
2. Sin confirmar el correo no se entra, y la base de datos no da chats, archivos ni créditos.
3. Un correo que ya tiene cuenta ve **la misma pantalla** que uno nuevo (no se revela) y no se crea nada.
4. Doble clic en "Crear cuenta": una sola petición, una cuenta, un correo.
5. Reenviar el enlace: cuenta atrás, freno del servidor, y el enlace viejo deja de valer.
6. Se corta la red al registrarse: al reintentar no se duplica.
7. Correo mal escrito: se corrige en la misma cuenta; el enlace al correo malo deja de valer.
8. El enlace confirma la cuenta (también desde otro navegador).
9. Un enlace ya usado o manipulado no confirma nada.
10. Un enlace caducado (más de 1 hora) no confirma nada.
11. Cerrar sesión y volver a entrar: misma cuenta, mismos créditos, mismas conversaciones.
12. Contraseña mala: error claro y se puede reintentar.
13. Falla el perfil al registrarse: la cuenta se crea y el perfil se repone al entrar.
14. Sesión abierta con el correo sin confirmar: fuera, con el motivo, sin bucle.
15. Cambiar el correo y reenviar contestan igual exista o no la cuenta.
16. Ni las contraseñas aparecen en el registro de la app.

Y en `supabase/pruebas/aislamiento.sql`, el bloque 4 prueba lo mismo en SQL.
