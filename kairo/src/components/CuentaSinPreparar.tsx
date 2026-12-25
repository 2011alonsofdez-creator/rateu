"use client";

import { useUi } from "@/lib/i18n";
import { cerrarSesion } from "@/app/(app)/actions";

/* Hay sesión pero el perfil no sale, y no es por falta de confirmar el
   correo: la base de datos no contesta, o algo falló al crearlo. En vez
   de un bucle de redirecciones o de echar a la persona, se le dice que
   no tiene que registrarse otra vez y se le deja reintentar (al
   reintentar, el perfil se repone solo). */
export function CuentaSinPreparar() {
  const { t } = useUi();
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-panel p-6 text-center shadow-[var(--shadow)]">
        <p className="text-[14.5px] leading-relaxed text-muted">{t("auth.errAccount")}</p>
        <a
          href="/chat"
          className="brand-grad block w-full rounded-xl px-4 py-2.5 text-[14.5px] font-semibold text-on-accent"
        >
          {t("auth.retry")}
        </a>
        <form action={cerrarSesion}>
          <button type="submit" className="text-[13px] text-muted underline-offset-4 hover:text-fg hover:underline">
            {t("auth.logout")}
          </button>
        </form>
      </div>
    </main>
  );
}
