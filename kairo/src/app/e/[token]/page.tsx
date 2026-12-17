import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/config";
import { leerResultado, type Resultado, type Tipo } from "@/lib/ia/estudio";
import { Marca } from "@/components/Logo";
import { EstudioPublico } from "@/components/estudio/Publico";

/* UN TEST, UNAS TARJETAS O UN ESQUEMA COMPARTIDO (17-12).
 *
 * Lo abre cualquiera con el enlace, sin cuenta, y puede hacer el test o
 * repasar las tarjetas. Se lee con leer_estudio_compartido() (migración
 * 0032), que solo devuelve ese estudio: nada de la cuenta de quien lo
 * compartió. No usa la clave de administrador. No sale en Google. */

export const dynamic = "force-dynamic";

type Fila = { tipo: Tipo; titulo: string; contenido: unknown; creada_el: string };

async function leer(token: string): Promise<Resultado | null> {
  if (!hasSupabase || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.rpc("leer_estudio_compartido", { p_token: token });
  const fila = (Array.isArray(data) ? data[0] : null) as Fila | null;
  if (error || !fila) return null;
  /* Se vuelve a comprobar el contenido como si viniera del modelo: así la
     página pública solo pinta lo que tiene la forma de un test de verdad. */
  const c = fila.contenido as Record<string, unknown>;
  if (fila.tipo === "esquema") return typeof c?.esquema === "string" ? leerResultado("esquema", c.esquema) : null;
  return leerResultado(fila.tipo, JSON.stringify(c), { sinBarajar: true });
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const r = await leer(token);
  const que = r?.tipo === "test" ? "Test" : r?.tipo === "tarjetas" ? "Tarjetas" : "Esquema";
  const titulo = r ? `${que}: ${r.titulo} · Kairo Estudio` : "Kairo Estudio";
  return {
    title: titulo,
    description: r?.tipo === "test" ? "¿Cuántas aciertas? Hazlo gratis, sin cuenta." : "Estudia con Kairo, gratis y sin cuenta.",
    robots: { index: false, follow: false },
    openGraph: { title: titulo, description: "Hecho con Kairo Estudio: tus apuntes convertidos en tests y tarjetas." },
  };
}

export default async function EstudioCompartido({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const r = await leer(token);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <Marca className="h-6 w-6" />
            Kairo
          </Link>
          <Link href="/registro" className="rounded-xl bg-acento px-3.5 py-2 text-[13.5px] font-semibold text-on-accent transition hover:opacity-90">
            Prueba Kairo gratis
          </Link>
        </div>
      </header>
      {r ? (
        <EstudioPublico resultado={r} />
      ) : (
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-[24px] font-bold">Este enlace ya no funciona</h1>
          <p className="mt-3 text-muted">Puede que quien lo compartió haya dejado de compartirlo, o que el enlace esté mal copiado.</p>
          <Link href="/" className="mt-8 inline-block rounded-xl bg-acento px-5 py-3 font-semibold text-on-accent">
            Conoce Kairo
          </Link>
        </main>
      )}
    </div>
  );
}
