import { test } from "node:test";
import assert from "node:assert/strict";
import { leerResultado } from "@/lib/ia/estudio";

const q = (n: number, extra = "") => `{"p":"Pregunta ${n}${extra}","opciones":["a${n}","b${n}","c${n}","d${n}"],"correcta":1,"explica":"Porque sí, con una llave } y un \\"escape\\"."}`;

test("un JSON entero se lee tal cual", () => {
  const r = leerResultado("test", `{"titulo":"T","preguntas":[${[1, 2, 3, 4].map((n) => q(n)).join(",")}]}`, { sinBarajar: true });
  assert.equal(r?.tipo === "test" && r.preguntas.length, 4);
});

test("cortado a mitad: se rescatan las preguntas enteras", () => {
  const texto = `\`\`\`json\n{"titulo":"Revolución francesa","preguntas":[${[1, 2, 3, 4].map((n) => q(n)).join(",")},{"p":"Pregunta 5","opciones":["a","b"`;
  const r = leerResultado("test", texto, { sinBarajar: true });
  assert.ok(r && r.tipo === "test");
  assert.equal(r.preguntas.length, 4);
  assert.equal(r.titulo, "Revolución francesa");
});

test("una pregunta con comillas sin escapar no tira las demás", () => {
  const rota = `{"p":"¿Qué eran los "Estados Generales"?","opciones":["a","b","c","d"],"correcta":0,"explica":"x"}`;
  const texto = `{"titulo":"T","preguntas":[${q(1)},${rota},${q(2)},${q(3)}]}`;
  const r = leerResultado("test", texto, { sinBarajar: true });
  assert.ok(r && r.tipo === "test");
  assert.deepEqual(r.preguntas.map((p) => p.p), ["Pregunta 1", "Pregunta 2", "Pregunta 3"]);
});

test("tarjetas cortadas también se rescatan", () => {
  const t = (n: number) => `{"frente":"F${n}","dorso":"D${n}"}`;
  const r = leerResultado("tarjetas", `{"titulo":"X","tarjetas":[${[1, 2, 3].map(t).join(",")},{"frente":"F4","dor`);
  assert.equal(r?.tipo === "tarjetas" && r.tarjetas.length, 3);
});

test("con menos de 3 rescatadas no vale", () => {
  assert.equal(leerResultado("test", `{"titulo":"T","preguntas":[${q(1)},${q(2)},{"p":"x`), null);
});

import { sinLetras } from "@/lib/ia/estudio";

test("la explicación no nombra letras (las opciones se barajan)", () => {
  assert.equal(
    sinLetras("La ecuación correcta es 6 CO2 + 6 H2O → C6H12O6 + 6 O2. La opción C corresponde a la respiración, y la A y la D intercambian reactivos."),
    "La ecuación correcta es 6 CO2 + 6 H2O → C6H12O6 + 6 O2.",
  );
  assert.equal(sinLetras("Falta la vitamina A en la dieta."), "Falta la vitamina A en la dieta.");
  assert.equal(sinLetras("Es la A) porque sí."), "");
  assert.equal(sinLetras("Se despeja x y se hace la raíz."), "Se despeja x y se hace la raíz.");
});
