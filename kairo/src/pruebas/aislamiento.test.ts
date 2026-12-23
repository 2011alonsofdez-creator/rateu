import { test } from "node:test";
import assert from "node:assert/strict";
import { claveDe } from "@/lib/ia/buscar";

/* Aislamiento entre cuentas en lo que guarda el servidor (23-12).
   Las pruebas de la base de datos están en supabase/pruebas/. */

test("caché de búsquedas: la conversación de una persona no le llega a otra", () => {
  const pregunta = "¿y qué tratamiento tiene?";
  const deA = "Persona: mi hermano Juan García tiene diabetes\nKairo: …";
  const deB = "Persona: mi hermano Juan García tiene diabetes\nKairo: …\nPersona: vive en Ceuta";
  // Misma pregunta y misma última frase, pero conversaciones distintas: claves distintas.
  assert.notEqual(claveDe(pregunta, deA, "adulto"), claveDe(pregunta, deB, "adulto"));
  // Y la clave no lleva el texto de la conversación en claro.
  assert.ok(!claveDe(pregunta, deA, "adulto").includes("Juan"));
});

test("caché de búsquedas: sin conversación detrás, sí se comparte", () => {
  assert.equal(claveDe("quién ganó anoche", "", "adulto"), claveDe("Quién ganó anoche?", "", "adulto"));
  // Pero no entre edades distintas (el filtro de contenido cambia).
  assert.notEqual(claveDe("quién ganó anoche", "", "adulto"), claveDe("quién ganó anoche", "", "nino"));
});

/* Un localStorage/sessionStorage de mentira, para probar sin navegador. */
class Almacen implements Storage {
  private d = new Map<string, string>();
  get length() { return this.d.size; }
  clear() { this.d.clear(); }
  getItem(k: string) { return this.d.has(k) ? this.d.get(k)! : null; }
  key(i: number) { return [...this.d.keys()][i] ?? null; }
  removeItem(k: string) { this.d.delete(k); }
  setItem(k: string, v: string) { this.d.set(k, String(v)); }
}

test("mismo navegador, otra cuenta: no queda nada de la anterior", async () => {
  const g = globalThis as unknown as { localStorage: Storage; sessionStorage: Storage };
  g.localStorage = new Almacen();
  g.sessionStorage = new Almacen();
  const { comprobarCuentaLocal, olvidarCuentaLocal } = await import("@/lib/cuenta-local");

  // A entra y deja cosas suyas en el navegador.
  comprobarCuentaLocal("cuenta-A");
  localStorage.setItem("kairo.estudio.seguir", '{"titulo":"SECRETO-A"}');
  localStorage.setItem("kairo-voto-123", "buena");
  sessionStorage.setItem("kairo.borrador", "SECRETO-A borrador");
  sessionStorage.setItem("kairo.estudio", '{"texto":"SECRETO-A apuntes"}');
  localStorage.setItem("kairo.tema.v8", "light");
  localStorage.setItem("kairo.lang", "es");

  // B entra en el mismo navegador SIN que A haya cerrado sesión.
  comprobarCuentaLocal("cuenta-B");
  const todo = (s: Storage) => Array.from({ length: s.length }, (_, i) => `${s.key(i)}=${s.getItem(s.key(i)!)}`).join(" ");
  assert.ok(!/SECRETO-A|kairo-voto/.test(todo(localStorage) + todo(sessionStorage)), "quedan restos de A");
  // Lo del aparato (tema e idioma) se queda.
  assert.equal(localStorage.getItem("kairo.tema.v8"), "light");
  assert.equal(localStorage.getItem("kairo.lang"), "es");

  // Y al cerrar sesión, se vacía aunque no entre nadie después.
  sessionStorage.setItem("kairo.borrador", "SECRETO-B");
  olvidarCuentaLocal();
  assert.equal(sessionStorage.getItem("kairo.borrador"), null);
});
