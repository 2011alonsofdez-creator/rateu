"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useUi } from "@/lib/i18n";
import { CREDITOS_PLAN } from "@/lib/planes";
import { apuntar } from "@/lib/rastro";
import { clienteNavegador } from "@/lib/supabase/client";
import { hasSupabase } from "@/lib/supabase/config";
import { razonDeAuth, textoDeRazon } from "@/lib/supabase/errores";
import { trasRegistro } from "@/lib/supabase/registro";
import { RevisaCorreo } from "@/components/RevisaCorreo";
import { Aviso, BotonPrincipal, Campo } from "@/components/Campo";
import { ModoDemo } from "@/components/ModoDemo";
import { BotonGoogle } from "@/components/BotonGoogle";

/** Años cumplidos a día de hoy. */
export function edadEn(fecha: string): number | null {
  const d = new Date(`${fecha}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;

  const hoy = new Date();
  if (d > hoy || d.getFullYear() < 1900) return null;

  let anios = hoy.getFullYear() - d.getFullYear();
  const mes = hoy.getMonth() - d.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < d.getDate())) anios--;
  return anios;
}

function Formulario() {
  const { t } = useUi();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [fecha, setFecha] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [revisaCorreo, setRevisaCorreo] = useState(false);
  /* El botón se desactiva al pulsarlo, pero React tarda un instante en
     pintarlo: un doble clic rápido llegaba a mandar dos altas. Esto corta
     la segunda en seco. (Y aunque pasara, Supabase no deja dos cuentas
     con el mismo correo: la segunda acaba en la misma pantalla.) */
  const enviando = useRef(false);

  const registrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando.current) return;
    setError("");

    if (pass.length < 8) {
      setError(t("auth.errPass"));
      return;
    }

    const anios = edadEn(fecha);
    if (anios === null) {
      setError(t("auth.errBirth"));
      return;
    }

    /* Un menor de 13 años no puede abrirse cuenta: la ley exige el
       consentimiento de un adulto.
 
       Aquí ponía "así que entra como perfil hijo", y eso era describir
       una puerta que no existe. La columna `adulto_responsable_id` está
       en la base de datos desde la primera migración y la política de
       seguridad ya la respeta, pero NADIE la escribe nunca: no hay
       pantalla ni ruta que cree un perfil a cargo de otro.
 
       Mientras siga así, a los de menos de 13 se les dice que todavía
       no, y no se les manda a pedirle a un adulto algo que el adulto
       tampoco puede hacer. */
    if (anios < 13) {
      setError(t("auth.errTooYoung"));
      return;
    }

    enviando.current = true;
    setCargando(true);
    const supabase = clienteNavegador();
    if (!supabase) {
      setError(t("auth.errGeneric"));
      setCargando(false);
      enviando.current = false;
      return;
    }

    /* Si se corta la red a mitad, la cuenta puede haberse creado sin que
       llegue la respuesta. Volver a pulsar no crea otra: Supabase ve el
       mismo correo y contesta como a una cuenta que ya existe, que aquí
       acaba en la misma pantalla de "Revisa tu correo". */
    const { data, error: err } = await supabase.auth
      .signUp({
        email: email.trim(),
        password: pass,
        options: {
          // El disparador de la base de datos lee estos datos para crear
          // el perfil y calcular el modo de edad. La contraseña NO va aquí:
          // la guarda Supabase Auth, cifrada, y no pasa por el perfil.
          data: { nombre: nombre.trim(), fecha_nacimiento: fecha },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      .catch((e: Error) => ({ data: { session: null, user: null }, error: { message: e.message, status: 0 } }));

    /* (25-12) Ya no se mira si el correo tenía cuenta: trasRegistro manda
       a "Revisa tu correo" tanto si es nueva como si ya existía. */
    const paso = trasRegistro(Boolean(data?.session), err);

    if (paso.paso === "error") {
      setError(t(textoDeRazon(paso.razon)));
      setCargando(false);
      enviando.current = false;
      return;
    }

    apuntar("registro");

    if (paso.paso === "dentro") {
      window.location.assign("/chat"); // recarga entera: cuenta nueva, Kairo nuevo
      return;
    }

    /* (26-12) CORREO QUE YA TENÍA CUENTA: que llegue algo SIEMPRE.
       Supabase lo devuelve sin identidades (o con "ya existe") y no manda
       nada, así que quien se registraba con un correo ya dado de alta
       (con contraseña, con Google o sin confirmar) se quedaba esperando un
       correo que no llegaba nunca. Ahora se le manda el enlace de
       "entrar / cambiar la contraseña": abrirlo también confirma el
       correo si estaba sin confirmar. La pantalla es la misma que con una
       cuenta nueva, así que sigue sin revelarse quién está registrado. Si
       se pidió hace menos de un minuto, Supabase frena y no pasa nada. */
    const yaExistia = (data?.user && (data.user.identities?.length ?? 1) === 0) || (err && razonDeAuth(err) === "ya_existe");
    if (yaExistia) {
      await supabase.auth
        .resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth/callback?volver=/nueva-clave` })
        .catch(() => {});
    }

    // Confirmación por correo activada: no hay sesión todavía.
    setRevisaCorreo(true);
    setCargando(false);
    enviando.current = false;
  };

  if (revisaCorreo) return <RevisaCorreo email={email.trim()} clave={pass} />;

  return (
    <form onSubmit={registrar} className="space-y-4">
      {error && <Aviso>{error}</Aviso>}

      <Campo
        id="nombre"
        label={t("auth.nameLabel")}
        autoComplete="given-name"
        required
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />
      <Campo
        id="email"
        type="email"
        label={t("auth.emailLabel")}
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Campo
        id="pass"
        type="password"
        label={t("auth.passLabel")}
        autoComplete="new-password"
        minLength={8}
        required
        value={pass}
        onChange={(e) => setPass(e.target.value)}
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
        {cargando ? t("auth.working") : t("auth.registerCta")}
      </BotonPrincipal>

      {/* Si Google no está dado de alta en Supabase, un aviso en
          castellano en vez del error en crudo del servidor. */}
      <BotonGoogle onFallo={() => setError(t(textoDeRazon("otro")))} />

      <p className="text-center text-[12px] leading-relaxed text-faint">{t("auth.terms")}</p>

      <p className="text-center text-[13.5px] text-muted">
        {t("auth.haveAccount")}{" "}
        <Link href="/entrar" className="font-medium text-fg underline-offset-4 hover:underline">
          {t("auth.goLogin")}
        </Link>
      </p>
    </form>
  );
}

export default function RegistroPage() {
  const { t } = useUi();

  return (
    <div className="rounded-2xl border border-line bg-panel p-6 shadow-[var(--shadow)]">
      <h1 className="text-[22px] font-semibold tracking-tight">{t("auth.registerTitle")}</h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
        {t("auth.registerSub").replace("{n}", String(CREDITOS_PLAN.free))}
      </p>
      <div className="mt-6">{hasSupabase ? <Formulario /> : <ModoDemo />}</div>
    </div>
  );
}
