import { test } from "node:test";
import assert from "node:assert/strict";
import { saludarA } from "@/lib/saludos";

test("días de fiesta: saludo de fiesta, y al día siguiente el normal", () => {
  for (let i = 0; i < 20; i++) {
    assert.match(saludarA("Ana", true, "es", new Date("2026-12-24T10:00")), /Nochebuena/);
    assert.match(saludarA("Ana", true, "es", new Date("2026-12-25T11:00")), /Navidad|Papá Noel/);
    assert.doesNotMatch(saludarA("Ana", true, "es", new Date("2026-12-26T11:00")), /Navidad|Nochebuena|Papá Noel/);
  }
  // Sin nombre no queda "¡Feliz Navidad, !".
  assert.doesNotMatch(saludarA("", false, "es", new Date("2026-12-25T11:00")), /,\s*[!?.]/);
});
