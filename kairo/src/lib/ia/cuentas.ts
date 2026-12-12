/* LAS CUENTAS, AL INSTANTE (6-12).
 *
 * "5x5" tardaba 8 segundos: se lo preguntaba a un modelo gratis y lento
 * para que contestara "25". Una cuenta no necesita una IA. Si lo que
 * llega es SOLO una cuenta ("5x5", "cuánto es 12*7", "15% de 240", "raíz
 * de 144", "2^10"), se resuelve aquí y se contesta en el acto.
 *
 * Sin eval ni Function: un analizador pequeño que solo entiende números,
 * + − × ÷ ^, paréntesis y porcentajes. Cualquier otra cosa → null, y la
 * pregunta sigue su camino normal hacia el modelo. */

const fmt = (n: number) =>
  new Intl.NumberFormat("es-ES", { maximumFractionDigits: 6, useGrouping: Math.abs(n) >= 10000 }).format(n);

/** Analizador de expresiones: expr = término (('+'|'-') término)* … */
function evaluar(entrada: string): number | null {
  const s = entrada.replace(/\s+/g, "");
  let i = 0;
  const ver = () => s[i];
  const numero = (): number | null => {
    const m = s.slice(i).match(/^\d+(?:\.\d+)?/);
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  };
  const factor = (): number | null => {
    if (ver() === "-") {
      i++;
      const f = factor();
      return f === null ? null : -f;
    }
    if (ver() === "(") {
      i++;
      const e = expr();
      if (ver() !== ")") return null;
      i++;
      return e;
    }
    if (s.startsWith("√", i)) {
      i++;
      const f = factor();
      return f === null || f < 0 ? null : Math.sqrt(f);
    }
    return numero();
  };
  const potencia = (): number | null => {
    const base = factor();
    if (base === null) return null;
    if (ver() === "^") {
      i++;
      const exp = potencia();
      if (exp === null || Math.abs(exp) > 100) return null;
      return base ** exp;
    }
    return base;
  };
  const termino = (): number | null => {
    let a = potencia();
    while (a !== null && (ver() === "*" || ver() === "/")) {
      const op = s[i++];
      const b = potencia();
      if (b === null) return null;
      if (op === "/" && b === 0) return null;
      a = op === "*" ? a * b : a / b;
    }
    return a;
  };
  const expr = (): number | null => {
    let a = termino();
    while (a !== null && (ver() === "+" || ver() === "-")) {
      const op = s[i++];
      const b = termino();
      if (b === null) return null;
      a = op === "+" ? a + b : a - b;
    }
    return a;
  };
  const r = expr();
  /* Por encima de 2^53 los números de JavaScript pierden cifras: daba
     99999999999999999999 × 9 = 900.000…, que es falso. Eso, al modelo. */
  const seguro = (x: number) => Math.abs(x) <= Number.MAX_SAFE_INTEGER;
  const grandes = (s.match(/\d+(?:\.\d+)?/g) ?? []).some((n) => !seguro(Number(n)));
  return r !== null && i === s.length && Number.isFinite(r) && seguro(r) && !grandes ? r : null;
}

/** "5 × 5 = **25**", o null si no es solo una cuenta. */
export function cuentaDirecta(pregunta: string): string | null {
  let t = pregunta
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[¿?¡!=]/g, " ")
    .trim()
    .replace(/^(y |vale |oye |dime |calcula(me)? |resuelve |cuanto (es|son|da|sale) |q |que (es|son) |el |la )+/, "")
    .trim();
  if (!t || t.length > 80) return null;

  // "15% de 240" / "15 por ciento de 240"
  const pct = t.match(/^(\d+(?:[.,]\d+)?)\s*(%|por ?ciento) (de|del) (\d+(?:[.,]\d+)?)$/);
  if (pct) {
    const p = Number(pct[1].replace(",", "."));
    const n = Number(pct[4].replace(",", "."));
    return `El ${fmt(p)} % de ${fmt(n)} es **${fmt((p * n) / 100)}**.`;
  }
  // "raiz de 144" / "raiz cuadrada de 2"
  const raiz = t.match(/^raiz (cuadrada )?de (\d+(?:[.,]\d+)?)$/);
  if (raiz) {
    const n = Number(raiz[2].replace(",", "."));
    return `La raíz cuadrada de ${fmt(n)} es **${fmt(Math.sqrt(n))}**.`;
  }

  // Una expresión: solo números y operadores.
  const expr = t
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\b(por|x)\b|×|·/g, "*")
    .replace(/(\d)\s*x\s*(\d)/g, "$1*$2")
    .replace(/\b(entre|dividido( entre| por)?)\b|÷|:/g, "/")
    .replace(/\bmas\b/g, "+")
    .replace(/\bmenos\b/g, "-")
    .replace(/\belevado a\b|\*\*/g, "^");
  if (!/^[\d\s.+\-*/^()√]+$/.test(expr) || !/\d\s*[+\-*/^]\s*[\d(√-]/.test(expr)) return null;
  const r = evaluar(expr);
  if (r === null) return null;
  const bonita = expr
    .replace(/\s+/g, "")
    .replace(/\*/g, " × ")
    .replace(/\//g, " ÷ ")
    .replace(/\+/g, " + ")
    .replace(/(?<=[\d)])-/g, " − ")
    .replace(/\./g, ",");
  return `${bonita} = **${fmt(r)}**`;
}
