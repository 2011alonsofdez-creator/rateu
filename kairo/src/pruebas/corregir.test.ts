import { test } from "node:test";
import assert from "node:assert/strict";
import { leerCorreccion } from "@/lib/ia/corregir";

test("corrección completa", () => {
  const c = leerCorreccion('{"titulo":"T","resumen":"R","ejercicios":[{"titulo":"1","veredicto":"bien","resumen":"ok","pasos":[],"pista":"","solucion":""}]}');
  assert.equal(c?.ejercicios.length, 1);
  assert.equal(c?.resumen, "R");
});

test("respuesta cortada: se rescatan los ejercicios completos", () => {
  const c = leerCorreccion('```json\n{"titulo":"T","ejercicios":[{"titulo":"1","veredicto":"mal","resumen":"a {b} \\"c\\"","pasos":[{"tuyo":"x","estado":"error","explica":"y"}],"pista":"p","solucion":"s"},{"titulo":"2","veredicto":"ca');
  assert.equal(c?.ejercicios.length, 1);
  assert.match(c!.resumen, /primer ejercicio/);
});

test("veredictos inventados no pasan", () => {
  assert.equal(leerCorreccion('{"ejercicios":[{"titulo":"1","veredicto":"perfecto","resumen":"x"}]}'), null);
  assert.equal(leerCorreccion("no es json"), null);
});
