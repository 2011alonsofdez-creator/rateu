"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useCuentaAtras } from "@/lib/cuenta-atras";
import { useUi } from "@/lib/i18n";
import { clienteNavegador } from "@/lib/supabase/client";
import { razonDeAuth, textoDeRazon } from "@/lib/supabase/errores";
import { ESPERA_REENVIO, correoValido } from "@/lib/supabase/registro";
import { Aviso, BotonPrincipal, Campo } from "@/components/Campo";

/* "REVISA TU CORREO", CON SALIDA (25-12).
 *
 * Antes era un cartel verde y punto: si el correo no llegaba, o lo habías
 * escrito mal, no había nada que pulsar. Ahora:
 *   - reenviar el enlace, con una cuenta atrás visible (Supabase también
 *     frena por su lado: 60 s por cuenta y un tope por hora);
 *   - corregir el correo de ESTA cuenta, sin crear otra;
 *   - y una pista que vale para todos, porque esta pantalla sale igual
 *     tenga o no cuenta ese correo (así no se destapa quién está dado de
 *     alta).
 *
 * `clave` es la que se acaba de escribir en el formulario. Vive solo en la
 * memoria de esta pestaña, para demostrar al servidor que la cuenta es
 * tuya si cambias el correo; no se guarda en ningún sitio. */
export function RevisaCorreo({ email: inicial, clave }: { email: string; clave: string }) {
  const { t } = useUi();
  const [email, setEmail] = useState(inicial);
  const [espera, setEspera] = useCuentaAtras(ESPERA_REENVIO);
  const [aviso, setAviso] = useState("");
  const [hecho, setHecho] = useState("");
  const [cargando, setCargando] = useState(false);
  const [corrigiendo, setCorrigiendo] = useState(false);
  const [nuevo, setNuevo] = useState("");
  const enviando = useRef(false);

  const reenviar = async () => {
    if (enviando.current || espera > 0) return;
    const supabase = clienteNavegador();
    if (!supabase) return;
    enviando.current = true;
    setCargando(true);
    setAviso("");
    setHecho("");
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    enviando.current = false;
    setCargando(false);
    if (error) {
      setAviso(t(textoDeRazon(razonDeAuth(error))));
      setEspera(ESPERA_REENVIO);
      return;
    }
    setHecho(t("auth.resendDone"));
    setEspera(ESPERA_REENVIO);
  };

  const corregir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando.current) return;
    const destino = nuevo.trim().toLowerCase();
    if (!correoValido(destino)) {
      setAviso(t("auth.errEmail"));
      return;
    }
    enviando.current = true;
    setCargando(true);
    setAviso("");
    setHecho("");
    try {
      const r = await fetch("/api/cuenta/correo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, clave, nuevo: destino }),
      });
      const datos = (await r.json().catch(() => ({}))) as { error?: string; segundos?: number };
      if (r.ok) {
        setEmail(destino);
        setNuevo("");
        setCorrigiendo(false);
        setHecho(t("auth.fixEmailDone").replace("{email}", destino));
        setEspera(ESPERA_REENVIO);
      } else if (datos.error === "espera") {
        const s = Math.max(1, Math.ceil(datos.segundos ?? ESPERA_REENVIO));
        setEspera(s);
        setAviso(t("auth.fixEmailWait").replace("{s}", String(s)));
      } else if (datos.error === "correo_invalido") {
        setAviso(t("auth.errEmail"));
      } else if (datos.error === "muchos_intentos") {
        setAviso(t("auth.errTooMany"));
      } else {
        setAviso(t("auth.errGeneric"));
      }
    } catch {
      setAviso(t("auth.errOffline"));
    } finally {
      enviando.current = false;
      setCargando(false);
    }
  };

  return (
    <div className="space-y-4" data-prueba="revisa-correo">
      <div className="rounded-xl border border-green/30 bg-green/10 p-4">
        <p className="text-[15px] font-medium text-green">{t("auth.checkTitle")}</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{t("auth.checkTo")}</p>
        <p className="mt-1 break-all text-[16px] font-semibold text-fg" data-prueba="correo-enviado">
          {email}
        </p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{t("auth.checkWhy")}</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-faint">{t("auth.checkExpiry")}</p>
      </div>

      <p className="text-[12.5px] leading-relaxed text-faint">{t("auth.checkHint")}</p>

      {aviso && <Aviso>{aviso}</Aviso>}
      {hecho && (
        <p className="rounded-xl border border-green/30 bg-green/10 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-green">
          {hecho}
        </p>
      )}

      <button
        type="button"
        onClick={reenviar}
        disabled={cargando || espera > 0}
        className="w-full rounded-xl border border-line-hi px-4 py-2 text-[13.5px] font-medium transition enabled:hover:bg-panel-hi disabled:opacity-50"
      >
        {espera > 0 ? t("auth.resendIn").replace("{s}", String(espera)) : t("auth.resendCta")}
      </button>

      {corrigiendo ? (
        <form onSubmit={corregir} className="space-y-3">
          <Campo
            id="nuevo-correo"
            type="email"
            label={t("auth.fixEmailLabel")}
            autoComplete="email"
            required
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
          />
          <BotonPrincipal type="submit" cargando={cargando}>
            {cargando ? t("auth.working") : t("auth.fixEmailCta")}
          </BotonPrincipal>
          <button
            type="button"
            onClick={() => setCorrigiendo(false)}
            className="w-full text-center text-[13px] text-muted hover:text-fg"
          >
            {t("auth.cancel")}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setCorrigiendo(true);
            setAviso("");
          }}
          className="w-full text-center text-[13px] text-muted underline-offset-4 hover:text-fg hover:underline"
        >
          {t("auth.wrongEmail")}
        </button>
      )}

      <p className="text-center text-[13.5px]">
        <Link href="/entrar" className="font-medium text-fg underline-offset-4 hover:underline">
          {t("auth.goLoginShort")}
        </Link>
      </p>
    </div>
  );
}
