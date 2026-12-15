"use client";

import { useEffect } from "react";
import { clienteNavegador } from "@/lib/supabase/client";

/* QUE NO SE CIERRE LA SESIÓN CON LA PESTAÑA EN SEGUNDO PLANO (15-12).
 *
 * El pase de la sesión dura una hora. Lo renovaba el proxy al cambiar de
 * pantalla, pero si dejabas Kairo abierto en otra pestaña más de una
 * hora y volvías, el siguiente mensaje iba con el pase caducado y salía
 * "tu sesión ha terminado". Las API no pasan por el proxy, y el cliente
 * del navegador que renueva solo no se creaba dentro de la app (solo en
 * entrar/registro).
 *
 * Esto lo crea mientras estás dentro: renueva antes de que caduque y, al
 * volver a la pestaña o al ordenador, comprueba y renueva en el acto,
 * antes de que te dé tiempo a escribir. No pinta nada. */
export function MantenerSesion() {
  useEffect(() => {
    const sb = clienteNavegador();
    if (!sb) return;
    const despertar = () => {
      if (document.visibilityState !== "visible") return;
      // getSession renueva por su cuenta si el pase ha caducado o está a punto.
      void sb.auth.getSession().catch(() => {});
    };
    void sb.auth.startAutoRefresh().catch(() => {});
    despertar();
    document.addEventListener("visibilitychange", despertar);
    window.addEventListener("focus", despertar);
    window.addEventListener("online", despertar);
    return () => {
      document.removeEventListener("visibilitychange", despertar);
      window.removeEventListener("focus", despertar);
      window.removeEventListener("online", despertar);
    };
  }, []);
  return null;
}
