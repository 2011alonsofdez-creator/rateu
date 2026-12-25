/* ENTORNO DE DESARROLLO (25-12). Hace de "Supabase" en tu máquina:
 *   /auth/v1/*   → el servidor de cuentas (GoTrue, puerto 9999)
 *   /rest/v1/*   → la API de datos (PostgREST, puerto 3001)
 *   /plantillas/ → los correos de supabase/correos, para que GoTrue use
 *                  la MISMA plantilla que producción.
 * Solo escucha en 127.0.0.1. Nunca se despliega. */
import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const DESTINOS = { "/auth/v1": 9999, "/rest/v1": 3001 };
const PUERTO = Number(process.env.PUERTO ?? 54321);

http
  .createServer(async (req, res) => {
    // Las cabeceras CORS que pone Supabase: el navegador llama desde :3000.
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin ?? "*");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", req.headers["access-control-request-headers"] ?? "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Expose-Headers", "*");
    if (req.method === "OPTIONS") return res.end();

    if (req.url.startsWith("/plantillas/")) {
      const nombre = path.basename(req.url.split("?")[0]);
      try {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        return res.end(await readFile(path.join(AQUI, "..", "correos", nombre)));
      } catch {
        res.statusCode = 404;
        return res.end();
      }
    }

    const prefijo = Object.keys(DESTINOS).find((p) => req.url.startsWith(p));
    if (!prefijo) {
      res.statusCode = 404;
      return res.end("{}");
    }
    const ida = http.request(
      { host: "127.0.0.1", port: DESTINOS[prefijo], path: req.url.slice(prefijo.length) || "/", method: req.method, headers: req.headers },
      (vuelta) => {
        for (const [k, v] of Object.entries(vuelta.headers)) if (!k.startsWith("access-control-")) res.setHeader(k, v);
        res.statusCode = vuelta.statusCode ?? 502;
        vuelta.pipe(res);
      },
    );
    ida.on("error", () => {
      res.statusCode = 502;
      res.end('{"message":"sin servicio"}');
    });
    req.pipe(ida);
  })
  .listen(PUERTO, "127.0.0.1", () => console.log(`Supabase de desarrollo en http://127.0.0.1:${PUERTO}`));
