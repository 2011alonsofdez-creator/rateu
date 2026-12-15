import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/config";
import { Markdown } from "@/components/Markdown";
import { Marca } from "@/components/Logo";

/* UNA CONVERSACIÓN COMPARTIDA, DE SOLO LECTURA (15-12).
 *
 * La ve cualquiera con el enlace, sin cuenta. Se lee con la función
 * leer_compartida() (migración 0029), que solo devuelve el título y los
 * mensajes hasta el momento de compartir: nada de la cuenta de quien la
 * compartió. No usa la clave de administrador. No sale en Google. */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Conversación compartida · Kairo",
  description: "Una conversación con Kairo, tu asistente de IA hecho en España.",
  robots: { index: false, follow: false },
};

type Fila = { titulo: string; rol: "user" | "kairo"; contenido: string; creado_el: string };

async function leer(token: string): Promise<Fila[] | null> {
  if (!hasSupabase || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await sb.rpc("leer_compartida", { p_token: token });
  if (error || !Array.isArray(data) || !data.length) return null;
  return data as Fila[];
}

export default async function Compartida({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const filas = await leer(token);

  const cabecera = (
    <header className="sticky top-0 z-10 border-b border-line bg-bg/90 backdrop-blur">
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
  );

  if (!filas) {
    return (
      <div className="min-h-screen bg-bg text-fg">
        {cabecera}
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-[24px] font-bold">Este enlace ya no funciona</h1>
          <p className="mt-3 text-muted">Puede que quien lo compartió haya dejado de compartir la conversación, o que el enlace esté mal copiado.</p>
          <Link href="/" className="mt-8 inline-block rounded-xl bg-acento px-5 py-3 font-semibold text-on-accent">Conoce Kairo</Link>
        </main>
      </div>
    );
  }

  const titulo = filas[0].titulo?.trim() || "Conversación con Kairo";
  return (
    <div className="min-h-screen bg-bg text-fg">
      {cabecera}
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-8">
        <p className="text-[12.5px] font-medium uppercase tracking-wide text-faint">Conversación compartida</p>
        <h1 className="mt-1 text-[24px] font-bold leading-tight sm:text-[28px]">{titulo}</h1>
        <p className="mt-2 text-[13px] text-faint">
          Del {new Date(filas[0].creado_el).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })} · solo lectura
        </p>

        <div className="mt-8 space-y-6">
          {filas.map((f, i) =>
            f.rol === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-panel-hi px-4 py-2.5 text-[15px] leading-relaxed">
                  {f.contenido}
                </p>
              </div>
            ) : (
              <div key={i} className="flex gap-3">
                <Marca className="mt-1 h-6 w-6 shrink-0" />
                <div className="min-w-0 flex-1 text-[15px] leading-relaxed">
                  <Markdown text={f.contenido} />
                </div>
              </div>
            ),
          )}
        </div>

        <div className="mt-14 rounded-2xl border border-acento/40 bg-[color-mix(in_oklab,var(--acento)_8%,transparent)] p-6 text-center">
          <p className="text-[20px] font-bold">Pregúntale tú a Kairo</p>
          <p className="mx-auto mt-2 max-w-md text-[14.5px] text-muted">
            Tu asistente de IA hecho en España: contesta con fuentes, lee tus fotos, PDF y papeles, y es gratis para empezar.
          </p>
          <Link href="/registro" className="mt-5 inline-block rounded-xl bg-acento px-6 py-3 font-semibold text-on-accent transition hover:opacity-90">
            Prueba Kairo gratis
          </Link>
        </div>
      </main>
    </div>
  );
}
