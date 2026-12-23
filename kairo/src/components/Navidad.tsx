"use client";

import { useEffect, useRef, useState } from "react";

/* DECORACIÓN DE NAVIDAD (23-12).
 *
 * Solo en la pantalla de inicio del chat y solo del 20 al 26 de
 * diciembre (fecha del aparato de cada uno): el 27 desaparece sola, sin
 * tocar nada. Va en un <canvas> por encima del fondo y por debajo de
 * todo lo demás, sin recibir clics, así que no estorba a la caja de
 * escribir. Quien tenga pedido "reducir movimiento" en su aparato ve
 * los copos quietos.
 *
 * Tres estilos para elegir. Se pueden ver cualquier día añadiendo
 * ?navidad=1, ?navidad=2 o ?navidad=3 a la dirección del chat. */

export type EstiloNavidad = 1 | 2 | 3;

/** El estilo que sale solo del 20 al 26 (elegido el 23-12: nieve ligera + gorro). */
export const ESTILO_NAVIDAD: EstiloNavidad | null = 3;

function enFechas(d = new Date()): boolean {
  return d.getMonth() === 11 && d.getDate() >= 20 && d.getDate() <= 26;
}

/** Qué estilo toca ahora (o null): el de la URL para probar, o el elegido en fechas. */
export function estiloDeHoy(): EstiloNavidad | null {
  if (typeof window === "undefined") return null;
  const pedido = Number(new URLSearchParams(window.location.search).get("navidad"));
  if (pedido === 1 || pedido === 2 || pedido === 3) return pedido;
  return ESTILO_NAVIDAD && enFechas() ? ESTILO_NAVIDAD : null;
}

export function useNavidad(): EstiloNavidad | null {
  const [estilo, ponEstilo] = useState<EstiloNavidad | null>(null);
  useEffect(() => ponEstilo(estiloDeHoy()), []);
  return estilo;
}

type Copo = { x: number; y: number; r: number; vy: number; fase: number; vfase: number; giro: number; vgiro: number; alfa: number };

/* Copo de seis brazos con ramitas, dibujado con líneas. */
function dibujarCristal(c: CanvasRenderingContext2D, r: number) {
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.moveTo(0, 0);
    c.lineTo(0, -r);
    c.moveTo(0, -r * 0.55);
    c.lineTo(-r * 0.28, -r * 0.78);
    c.moveTo(0, -r * 0.55);
    c.lineTo(r * 0.28, -r * 0.78);
  }
  c.stroke();
}

export function Nieve({ estilo }: { estilo: EstiloNavidad }) {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = lienzo.current;
    const c = cv?.getContext("2d");
    if (!cv || !c) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ancho = 0;
    let alto = 0;
    let copos: Copo[] = [];
    let marco = 0;

    const nuevo = (arriba: boolean): Copo => {
      const cristal = estilo === 2;
      const prof = Math.random(); // 0 lejos, 1 cerca
      const r = cristal ? 5 + prof * 9 : 1 + prof * (estilo === 3 ? 2.6 : 3.2);
      return {
        x: Math.random() * ancho,
        y: arriba ? -r * 2 - Math.random() * 40 : Math.random() * alto,
        r,
        vy: (cristal ? 0.25 : 0.3) + prof * (cristal ? 0.55 : 0.9),
        fase: Math.random() * Math.PI * 2,
        vfase: 0.004 + Math.random() * 0.01,
        giro: Math.random() * Math.PI,
        vgiro: (Math.random() - 0.5) * 0.012,
        alfa: 0.35 + prof * 0.6,
      };
    };

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = cv.clientWidth;
      alto = cv.clientHeight;
      cv.width = Math.round(ancho * dpr);
      cv.height = Math.round(alto * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Cuántos: según el tamaño de la pantalla, para que en el móvil no sea una ventisca.
      const base = estilo === 2 ? 26 : estilo === 3 ? 55 : 90;
      const cuantos = Math.round(base * Math.min(1.4, Math.max(0.45, (ancho * alto) / (1280 * 800))));
      copos = Array.from({ length: cuantos }, () => nuevo(false));
    };

    const pintar = () => {
      const claro = document.documentElement.getAttribute("data-theme") === "light";
      // En claro, el blanco no se vería: azul hielo.
      const color = claro ? "120, 150, 195" : "255, 255, 255";
      c.clearRect(0, 0, ancho, alto);
      for (const f of copos) {
        if (!quieto) {
          f.fase += f.vfase;
          f.y += f.vy;
          f.x += Math.sin(f.fase) * 0.35;
          f.giro += f.vgiro;
          if (f.y - f.r > alto) Object.assign(f, nuevo(true));
          if (f.x < -20) f.x = ancho + 10;
          if (f.x > ancho + 20) f.x = -10;
        }
        // Se desvanecen hacia abajo, para no pelearse con la caja de escribir.
        const abajo = Math.max(0, Math.min(1, (alto - f.y) / (alto * 0.35)));
        const a = f.alfa * (claro ? 0.85 : 1) * abajo;
        if (a <= 0.01) continue;
        if (estilo === 2) {
          c.save();
          c.translate(f.x, f.y);
          c.rotate(f.giro);
          c.strokeStyle = `rgba(${color}, ${a})`;
          c.lineWidth = Math.max(0.8, f.r / 9);
          c.lineCap = "round";
          dibujarCristal(c, f.r);
          c.restore();
        } else {
          const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.6);
          g.addColorStop(0, `rgba(${color}, ${a})`);
          g.addColorStop(0.55, `rgba(${color}, ${a * 0.6})`);
          g.addColorStop(1, `rgba(${color}, 0)`);
          c.fillStyle = g;
          c.beginPath();
          c.arc(f.x, f.y, f.r * 1.6, 0, Math.PI * 2);
          c.fill();
        }
      }
      if (!quieto) marco = requestAnimationFrame(pintar);
    };

    medir();
    pintar();
    const ro = new ResizeObserver(() => {
      medir();
      if (quieto) pintar();
    });
    ro.observe(cv);
    return () => {
      cancelAnimationFrame(marco);
      ro.disconnect();
    };
  }, [estilo]);

  return <canvas ref={lienzo} aria-hidden className="pointer-events-none absolute inset-0 -z-10 h-full w-full" />;
}

/* Gorro de Papá Noel, para ponerlo encima del saludo (estilo 3). */
export function Gorro({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 52" aria-hidden className={className}>
      <path d="M8 40 C 14 18, 30 4, 46 8 C 54 10, 58 18, 60 28 C 54 22, 46 20, 40 24 C 34 28, 30 36, 28 40 Z" fill="#e0262b" />
      <path d="M40 24 C 46 20, 54 22, 60 28 C 56 24, 50 22, 44 24 Z" fill="#b51b20" />
      <rect x="2" y="37" width="36" height="11" rx="5.5" fill="#f4f4f6" />
      <circle cx="60" cy="31" r="5" fill="#f4f4f6" />
    </svg>
  );
}
