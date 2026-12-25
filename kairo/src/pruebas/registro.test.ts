import { test } from "node:test";
import assert from "node:assert/strict";
import { correoValido, trasRegistro } from "../lib/supabase/registro";

/* Lo que se enseña tras pulsar "Crear cuenta" (25-12). La regla: un
   correo que ya tenía cuenta se ve EXACTAMENTE igual que uno nuevo. */

test("alta nueva sin sesión → Revisa tu correo", () => {
  assert.deepEqual(trasRegistro(false, null), { paso: "revisa" });
});

test("alta con sesión (confirmación desactivada) → dentro", () => {
  assert.deepEqual(trasRegistro(true, null), { paso: "dentro" });
});

test("correo que ya existe → la misma pantalla que una cuenta nueva", () => {
  assert.deepEqual(trasRegistro(false, { message: "User already registered", code: "user_already_exists", status: 422 }), { paso: "revisa" });
  assert.deepEqual(trasRegistro(false, { message: "x", code: "email_exists", status: 422 }), { paso: "revisa" });
});

test("alta repetida al momento (doble clic, red cortada) → la misma pantalla", () => {
  const freno = { message: "For security purposes, you can only request this after 58 seconds.", code: "over_email_send_rate_limit", status: 429 };
  assert.deepEqual(trasRegistro(false, freno), { paso: "revisa" });
});

test("tope general de correos de todo Kairo → se avisa (no dice nada de nadie)", () => {
  const tope = { message: "email rate limit exceeded", code: "over_email_send_rate_limit", status: 429 };
  assert.deepEqual(trasRegistro(false, tope), { paso: "error", razon: "muchos_intentos" });
});

test("sin red → error de conexión, se puede reintentar", () => {
  assert.deepEqual(trasRegistro(false, { message: "Failed to fetch", status: 0 }), { paso: "error", razon: "sin_conexion" });
});

test("contraseña débil → se dice", () => {
  assert.deepEqual(trasRegistro(false, { message: "weak", code: "weak_password", status: 422 }), { paso: "error", razon: "clave_debil" });
});

test("correoValido", () => {
  assert.equal(correoValido("ana@gmail.com"), true);
  assert.equal(correoValido("  ana@gmail.com "), true);
  assert.equal(correoValido("ana@gmail"), false);
  assert.equal(correoValido("ana gmail.com"), false);
  assert.equal(correoValido(""), false);
});
