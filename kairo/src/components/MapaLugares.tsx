"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Fuente } from "@/lib/tipos";
import { enlaceSeguro } from "@/lib/markdown";

/* TARJETAS Y MAPA DEL CONECTOR DE MAPAS (12-12).
 *
 * Como Gemini: cada sitio en su tarjeta y, al lado, un mapa con todos.
 * Sin fotos ni estrellas (eso es de la API de pago de Google Places):
 * nombre, dirección, distancia, horario, teléfono y web cuando
 * OpenStreetMap los tiene, y el botón para ir en Google Maps.
 *
 * El mapa es Leaflet con el estilo oscuro de CARTO, que se carga solo en
 * el navegador y solo cuando hay sitios que enseñar. */

type Lugar = NonNullable<Fuente["lugares"]>[number];

const ICONOS: [RegExp, string][] = [
  [/pharmacy|farmacia/i, "💊"],
  [/hospital|clinic|doctors|urgencias|centro.*salud/i, "🏥"],
  [/restaurant|fast_food|food/i, "🍽️"],
  [/cafe|bar|pub/i, "☕"],
  [/hotel|hostel|guest_house/i, "🏨"],
  [/fuel|gasolinera/i, "⛽"],
  [/supermarket|convenience|mall|shop|tienda/i, "🛒"],
  [/atm|bank|cajero/i, "🏧"],
  [/parking|aparcamiento/i, "🅿️"],
  [/museum|museo|gallery/i, "🏛️"],
  [/beach|playa/i, "🏖️"],
  [/park|garden|parque/i, "🌳"],
  [/fitness|gym|sports_centre|gimnasio/i, "🏋️"],
  [/cinema|cine/i, "🎬"],
  [/library|biblioteca/i, "📚"],
  [/station|halt|bus_stop|subway|railway|estaci/i, "🚉"],
  [/police|comisar/i, "🚓"],
  [/stadium|pitch/i, "🏟️"],
];

const iconoDe = (l: Lugar) => ICONOS.find(([r]) => r.test(`${l.tipo ?? ""} ${l.titulo}`))?.[1] ?? "📍";

function Mapa({ lugares, centro }: { lugares: Lugar[]; centro?: { lat: number; lon: number } }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mapa: import("leaflet").Map | null = null;
    let vivo = true;
    void import("leaflet").then((L) => {
      if (!vivo || !caja.current) return;
      mapa = L.map(caja.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: false });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · © CARTO',
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(mapa);

      const puntos: [number, number][] = [];
      lugares.forEach((l, i) => {
        const marca = L.divIcon({
          className: "",
          html: `<div style="display:grid;place-items:center;width:28px;height:28px;border-radius:9999px;background:#ff4a1c;color:#fff;font:700 12px system-ui;box-shadow:0 2px 8px rgba(0,0,0,.5);border:2px solid #fff">${i + 1}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        L.marker([l.lat, l.lon], { icon: marca, title: l.titulo }).addTo(mapa!);
        puntos.push([l.lat, l.lon]);
      });
      if (centro) {
        L.circleMarker([centro.lat, centro.lon], {
          radius: 7,
          color: "#fff",
          weight: 2,
          fillColor: "#3b82f6",
          fillOpacity: 1,
        })
          .bindTooltip("Tú")
          .addTo(mapa);
        puntos.push([centro.lat, centro.lon]);
      }
      if (puntos.length === 1) mapa.setView(puntos[0], 15);
      else if (puntos.length) mapa.fitBounds(L.latLngBounds(puntos), { padding: [30, 30], maxZoom: 16 });
    });
    return () => {
      vivo = false;
      mapa?.remove();
    };
  }, [lugares, centro]);

  return <div ref={caja} className="h-64 w-full overflow-hidden rounded-2xl border border-line bg-panel sm:h-80" />;
}

/* Con Google: la imagen del mapa de verdad (por /api/mapa, que pone la
   clave en el servidor). Al pulsarla se abre en Google Maps. */
function MapaGoogle({ lugares, centro }: { lugares: Lugar[]; centro?: { lat: number; lon: number } }) {
  const m = lugares.map((l) => `${l.lat.toFixed(6)},${l.lon.toFixed(6)}`).join("|");
  const yo = centro ? `&yo=${centro.lat},${centro.lon}` : "";
  const abrir =
    lugares.length === 1
      ? lugares[0].enlace
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugares[0]?.titulo ?? "")}`;
  return (
    <a href={enlaceSeguro(abrir) ?? "#"} target="_blank" rel="noopener noreferrer" className="block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/mapa?m=${encodeURIComponent(m)}${yo}`}
        alt="Mapa de Google con los sitios"
        className="h-64 w-full rounded-2xl border border-line bg-panel object-cover sm:h-80"
        loading="lazy"
      />
    </a>
  );
}

/* Sin clave: el mapa de Google insertado, gratis. Se ve y se mueve como
   el de siempre; para abrirlo entero está el botón de cada tarjeta. */
function MapaGoogleLibre({ src }: { src: string }) {
  return (
    <iframe
      src={src}
      title="Mapa de Google"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="h-64 w-full rounded-2xl border border-line bg-panel sm:h-80"
    />
  );
}

function Foto({ l }: { l: Lugar }) {
  const [mal, setMal] = useState(false);
  if (!l.foto || mal) return <>{iconoDe(l)}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={l.foto} alt={l.titulo} loading="lazy" onError={() => setMal(true)} className="h-full w-full rounded-xl object-cover" />
  );
}

export function MapaLugares({ fuentes }: { fuentes?: Fuente[] }) {
  const datos = fuentes?.find((f) => Array.isArray(f.lugares) || f.centro || f.embed);
  if (!datos) return null;
  const lugares = (datos.lugares ?? []).filter((l) => Number.isFinite(l.lat) && Number.isFinite(l.lon)).slice(0, 8);
  const embed = datos.embed && /^https:\/\/maps\.google\.com\/maps\?/.test(datos.embed) ? datos.embed : null;
  if (!lugares.length && !datos.centro && !embed) return null;

  return (
    <div className="mt-4 space-y-3">
      {datos.google && lugares.length ? (
        <MapaGoogle lugares={lugares} centro={datos.centro} />
      ) : embed ? (
        <MapaGoogleLibre src={embed} />
      ) : (
        <Mapa lugares={lugares} centro={datos.centro} />
      )}
      {lugares.length > 0 && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {lugares.map((l, i) => {
            const ir = enlaceSeguro(l.enlace);
            const web = l.web ? enlaceSeguro(l.web) : null;
            return (
              <div key={`${l.lat},${l.lon},${i}`} className="flex gap-3 rounded-2xl border border-line bg-panel p-3">
                <span className={`relative grid shrink-0 place-items-center rounded-xl bg-panel-hi text-[24px] ${l.foto ? "h-20 w-20" : "h-14 w-14"}`}>
                  <Foto l={l} />
                  <span className="absolute -left-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-acento text-[11px] font-bold text-white">
                    {i + 1}
                  </span>
                </span>
                <div className="min-w-0 flex-1 text-[13px] leading-snug">
                  <p className="truncate text-[14px] font-semibold text-fg">{l.titulo}</p>
                  {(l.valoracion || l.tipo) && (
                    <p className="flex flex-wrap items-center gap-x-1.5 text-muted">
                      {l.valoracion ? (
                        <span className="text-fg">
                          {l.valoracion.toFixed(1).replace(".", ",")} <span className="text-gold">★</span>
                          {l.opiniones ? <span className="text-faint"> ({l.opiniones})</span> : null}
                        </span>
                      ) : null}
                      {l.tipo && <span className="truncate">{l.tipo}</span>}
                    </p>
                  )}
                  {l.abierto !== undefined && (
                    <p className={l.abierto ? "text-green" : "text-[#ef4444]"}>{l.abierto ? "Abierto ahora" : "Cerrado ahora"}</p>
                  )}
                  {l.direccion && <p className="truncate text-muted">{l.direccion}</p>}
                  <p className="mt-0.5 flex flex-wrap gap-x-2 text-faint">
                    {l.distancia && <span className="text-green">a {l.distancia}</span>}
                    {l.horario && <span className="truncate">🕒 {l.horario}</span>}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {ir?.startsWith("http") && (
                      <a
                        href={ir}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-acento px-2 py-0.5 text-[12px] font-semibold text-on-accent hover:opacity-90"
                      >
                        Google Maps
                      </a>
                    )}
                    {l.telefono && (
                      <a
                        href={`tel:${l.telefono.replace(/[^\d+]/g, "")}`}
                        className="rounded-lg border border-line px-2 py-0.5 text-[12px] text-muted hover:text-fg"
                      >
                        {l.telefono}
                      </a>
                    )}
                    {web?.startsWith("http") && (
                      <a
                        href={web}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-line px-2 py-0.5 text-[12px] text-muted hover:text-fg"
                      >
                        Web
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
