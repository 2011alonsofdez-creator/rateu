"use client";

import { useEffect, useState } from "react";
import { clienteNavegador } from "@/lib/supabase/client";
import { useUi } from "@/lib/i18n";
import { completarPerfil } from "@/app/(app)/actions";
import { Aviso, BotonPrincipal, Campo } from "@/components/Campo";
import { edadEn } from "../registro/page";

/* A quien entra con Google no se le pregunta la edad en ningún momento,
   así que se la pedimos aquí. De esto depende la moderación, por eso no
   se deja pasar sin contestar. */
export default function BienvenidaPage() {
  const { t } = useUi();

  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  /* (23-12) El nombre ya viene puesto con el de la cuenta de Google:
     solo hay que confirmarlo (o cambiarlo) y poner la fecha. */
  useEffect(() => {
    const supabase = clienteNavegador();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      const m = data.user?.user_metadata ?? {};
      const deGoogle = String(m.given_name || m.full_name || m.name || "").trim().slice(0, 60);
      if (deGoogle) setNombre((ya) => ya || deGoogle);
    });
  }, []);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const anios = edadEn(fecha);
    if (anios === null) {
      setError(t("auth.errBirth"));
      return;
    }
    if (anios < 13) {
      setError(t("auth.errTooYoung"));
      return;
    }

    setCargando(true);
    const res = await completarPerfil(nombre.trim(), fecha);
    if (!res.ok) {
      setError(res.mensaje || t("auth.errGeneric"));
      setCargando(false);
      return;
    }

    window.location.assign("/chat");
  };

  return (
    <div className="rounded-2xl border border-line bg-panel p-6 shadow-[var(--shadow)]">
      <h1 className="text-[22px] font-semibold tracking-tight">{t("auth.welcomeTitle")}</h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{t("auth.welcomeSub")}</p>

      <form onSubmit={enviar} className="mt-6 space-y-4">
        {error && <Aviso>{error}</Aviso>}

        <Campo
          id="nombre"
          label={t("auth.nameLabel")}
          autoComplete="given-name"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <Campo
          id="fecha"
          type="date"
          label={t("auth.birthLabel")}
          ayuda={t("auth.birthHelp")}
          required
          max={new Date().toISOString().slice(0, 10)}
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
        />

        <BotonPrincipal type="submit" cargando={cargando}>
          {cargando ? t("auth.working") : t("auth.welcomeCta")}
        </BotonPrincipal>
      </form>
    </div>
  );
}
