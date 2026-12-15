"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "./config";

/* Cliente para el navegador. Devuelve null en modo demo para que quien
   lo use tenga que decidir explícitamente qué hacer sin Supabase. */
export function clienteNavegador() {
  if (!hasSupabase) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

/** Renueva la sesión a la fuerza. Para cuando una petición vuelve con 401
 *  porque el pase caducó con la pestaña en segundo plano (15-12). */
export async function renovarSesion(): Promise<boolean> {
  const sb = clienteNavegador();
  if (!sb) return false;
  try {
    const { data, error } = await sb.auth.refreshSession();
    return !error && Boolean(data.session);
  } catch {
    return false;
  }
}
