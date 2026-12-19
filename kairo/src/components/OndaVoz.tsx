"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/* LA ONDA DEL MICRO (19-12): mientras hablas, debajo de la caja, una fila
   de puntitos que se estiran en rayas con tu voz, como en las notas de
   voz. Sin hablar, puntitos quietos; hablando, rayas que suben y bajan.
 *
 * En el ordenador escucha el volumen de verdad del micro (Web Audio).
 * En el móvil NO se abre el micro dos veces: en Android, si la onda coge
 * el micro, el dictado se queda sordo. Allí se mueve con lo que va
 * entendiendo el dictado (cada vez que oye voz, un empujón).
 *
 * Se pinta en un canvas y fuera de React: 60 veces por segundo, sin
 * repintar la página. */

const BARRAS = 18;

export type OndaVozRef = { empujon: () => void };

/* El iPad dice ser un Mac en su "user agent": por eso también cuenta como
   móvil cualquier pantalla táctil sin ratón. */
const esMovil = () =>
  typeof navigator !== "undefined" &&
  (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    navigator.maxTouchPoints > 1 ||
    (typeof matchMedia === "function" && matchMedia("(hover: none)").matches));

export const OndaVoz = forwardRef<OndaVozRef, { activa: boolean; etiqueta: string }>(function OndaVoz(
  { activa, etiqueta },
  ref,
) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  // Lo que se oye ahora (0..1) y el historial de las barras, de izquierda a derecha.
  const nivel = useRef(0);
  const objetivo = useRef(0);
  const historia = useRef<number[]>(Array(BARRAS).fill(0));

  useImperativeHandle(ref, () => ({
    empujon: () => {
      objetivo.current = 0.55 + Math.random() * 0.45;
    },
  }));

  useEffect(() => {
    if (!activa) return;
    let vivo = true;
    let cuadro = 0;
    let analizador: AnalyserNode | null = null;
    let ctx: AudioContext | null = null;
    let flujo: MediaStream | null = null;
    const datos = new Uint8Array(512);

    // El volumen de verdad, solo en el ordenador.
    if (!esMovil() && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
        .then((s) => {
          if (!vivo) return s.getTracks().forEach((t) => t.stop());
          flujo = s;
          const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
          if (!Ctx) return;
          ctx = new Ctx();
          analizador = ctx.createAnalyser();
          analizador.fftSize = 512;
          ctx.createMediaStreamSource(s).connect(analizador);
        })
        .catch(() => {
          /* sin permiso para la onda: se mueve con el dictado */
        });
    }

    let ultimo = 0;
    const pintar = (ahora: number) => {
      if (!vivo) return;
      cuadro = requestAnimationFrame(pintar);
      const c = lienzo.current;
      const g = c?.getContext("2d");
      if (!c || !g) return;

      if (analizador) {
        analizador.getByteTimeDomainData(datos);
        let suma = 0;
        for (let i = 0; i < datos.length; i++) {
          const v = (datos[i] - 128) / 128;
          suma += v * v;
        }
        // La voz normal da un RMS de 0,02-0,2: se estira para que se vea.
        objetivo.current = Math.min(1, Math.sqrt(suma / datos.length) * 6);
      } else {
        // En el móvil, el empujón se va apagando solo.
        objetivo.current *= 0.93;
      }
      nivel.current += (objetivo.current - nivel.current) * 0.35;

      // Una barra nueva cada 70 ms, entrando por la derecha.
      if (ahora - ultimo > 70) {
        ultimo = ahora;
        const h = historia.current;
        h.shift();
        const vida = analizador ? nivel.current : nivel.current * (0.6 + Math.random() * 0.4);
        h.push(vida < 0.04 ? 0 : vida);
      }

      const dpr = window.devicePixelRatio || 1;
      const ancho = c.clientWidth;
      const alto = c.clientHeight;
      if (c.width !== Math.round(ancho * dpr) || c.height !== Math.round(alto * dpr)) {
        c.width = Math.round(ancho * dpr);
        c.height = Math.round(alto * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, ancho, alto);
      const color = getComputedStyle(c).color;
      g.fillStyle = color;
      const paso = ancho / BARRAS;
      const grueso = 2;
      historia.current.forEach((v, i) => {
        const hB = Math.max(grueso, v * alto);
        const x = i * paso + (paso - grueso) / 2;
        const y = (alto - hB) / 2;
        g.globalAlpha = v ? 1 : 0.45;
        if (typeof g.roundRect === "function") {
          g.beginPath();
          g.roundRect(x, y, grueso, hB, grueso / 2);
          g.fill();
        } else g.fillRect(x, y, grueso, hB);
      });
    };
    cuadro = requestAnimationFrame(pintar);

    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      flujo?.getTracks().forEach((t) => t.stop());
      void (ctx as AudioContext | null)?.close().catch(() => {});
      historia.current = Array(BARRAS).fill(0);
      nivel.current = 0;
      objetivo.current = 0;
    };
  }, [activa]);

  if (!activa) return null;
  return (
    // Pequeñita (19-12): una línea de rayitas de 90 px, sin texto debajo.
    <div className="mt-2 flex justify-center" role="status" aria-live="polite">
      <canvas ref={lienzo} aria-hidden className="h-3.5 w-[90px] text-acento" />
      <span className="sr-only">{etiqueta}</span>
    </div>
  );
});
