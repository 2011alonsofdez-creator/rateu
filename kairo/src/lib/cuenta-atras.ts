"use client";

import { useCallback, useEffect, useState } from "react";

/** Segundos que faltan hasta poder volver a pedir algo (un enlace por
 *  correo, por ejemplo). Se cuenta desde una hora límite y no restando de
 *  uno en uno: así no se desajusta si la pestaña se duerme o va lenta. */
export function useCuentaAtras(inicial = 0): [number, (segundos: number) => void] {
  const [hasta, setHasta] = useState(() => (inicial > 0 ? Date.now() + inicial * 1000 : 0));
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (hasta <= Date.now()) return;
    const id = setInterval(() => {
      const t = Date.now();
      setAhora(t);
      if (t >= hasta) clearInterval(id);
    }, 1000);
    return () => clearInterval(id);
  }, [hasta]);

  const empezar = useCallback((segundos: number) => {
    const t = Date.now();
    setAhora(t);
    setHasta(t + segundos * 1000);
  }, []);

  return [Math.max(0, Math.ceil((hasta - ahora) / 1000)), empezar];
}
