"use client";

import { useUi } from "@/lib/i18n";
import { Globe } from "./Icons";

const btn =
  "grid h-9 w-9 place-items-center rounded-lg border border-line text-muted transition hover:border-line-hi hover:text-fg";

export function LangToggle() {
  const { lang, toggleLang, t } = useUi();
  return (
    <button
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[13px] font-medium text-muted transition hover:border-line-hi hover:text-fg"
      onClick={toggleLang}
      title={t("lang.toggle")}
      aria-label={t("lang.toggle")}
    >
      <Globe className="h-[18px] w-[18px]" />
      {lang.toUpperCase()}
    </button>
  );
}
