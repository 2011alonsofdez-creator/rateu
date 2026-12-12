import { NextResponse, type NextRequest } from "next/server";
import { seccionDeRuta, seccionVisible } from "@/lib/version";
import { createServerClient } from "@supabase/ssr";
import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  esRutaPrivada,
  hasSupabase,
} from "@/lib/supabase/config";

/* En Next 16 este archivo se llama proxy.ts (antes middleware.ts).
   Hace dos cosas, y las dos son imprescindibles:

   1. Refrescar la sesión en cada petición y devolver las cookies nuevas.
      Si no se hace aquí, la sesión caduca sola y el usuario se encuentra
      deslogueado sin motivo aparente.
   2. Cortar el paso a las rutas privadas antes de renderizar nada. */

export async function proxy(request: NextRequest) {
  /* Secciones escondidas en esta versión (ver lib/version.ts): quien
     llegue por un enlace viejo va al chat en vez de a una pantalla que
     ya no está en el menú. */
  const seccion = seccionDeRuta(request.nextUrl.pathname);
  if (seccion && !seccionVisible(seccion)) {
    const url = request.nextUrl.clone();
    url.pathname = "/chat";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Modo demo: sin Supabase configurado, todo es público.
  if (!hasSupabase) return NextResponse.next();

  let response = NextResponse.next({ request });

  try {
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  /* getClaims() y no getUser() (8-12). Los dos comprueban de verdad que
     la sesión es buena —getSession() no, ese solo lee la cookie, que el
     usuario puede falsificar—, pero getUser() pregunta a Supabase por
     internet en CADA clic, y eso es lo que hacía que al pulsar "Code" se
     quedara pensando. getClaims() comprueba la firma del token aquí
     mismo con la clave pública de Supabase (que guarda en memoria), y
     solo si no puede pregunta por internet. Los datos siguen protegidos
     igual: el layout y cada API vuelven a comprobar la sesión, y la base
     de datos solo deja ver lo tuyo. Además, si el token ha caducado,
     getClaims lo renueva y deja las cookies nuevas, como antes. */
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims?.sub ? { id: data.claims.sub } : null;

  const path = request.nextUrl.pathname;

  /* Al redirigir hay que llevarse las cookies renovadas: si getClaims
     acaba de girar el token y se pierden, la siguiente petición usa uno
     ya gastado y te echa de la sesión. */
  const redirigir = (url: URL) => {
    const r = NextResponse.redirect(url);
    for (const c of response.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  if (!user && esRutaPrivada(path)) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.searchParams.set("volver", path);
    return redirigir(url);
  }

  // Ya dentro, las pantallas de entrar y registro sobran.
  if (user && (path === "/entrar" || path === "/registro")) {
    const url = request.nextUrl.clone();
    url.pathname = "/chat";
    url.search = "";
    return redirigir(url);
  }

  return response;
  } catch {
    // Supabase caído, cookie corrupta, lo que sea: la web sigue en pie.
    // Quien no tenga sesión se topará igualmente con la comprobación
    // del layout, que es la que de verdad protege los datos.
    return NextResponse.next();
  }
}

export const config = {
  matcher: [
    /* Todo menos los archivos estáticos, las imágenes y /api.
       Las rutas de API comprueban la sesión por su cuenta, así que
       pasarlas también por aquí era pedirle a Supabase lo mismo dos
       veces por mensaje. La sesión se mantiene fresca igualmente: el
       cliente del navegador renueva el token solo. */
    "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
