import { useEffect, useMemo, useRef, useState } from "react";
import { useExploraData } from "../hooks/useExploraData";
import asset10 from "../assets/10.svg";

function navigateToCity(ciudad) {
  window.location.hash = `/inicio?panel=ciudades&ciudad=${encodeURIComponent(ciudad)}`;
}

function getNumericCoordinate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getCityMapSnapshot(spots) {
  const apiKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey || !Array.isArray(spots) || spots.length === 0) return "";

  const coordinates = spots
    .map((spot) => {
      const lat = getNumericCoordinate(spot?.latitud);
      const lng = getNumericCoordinate(spot?.longitud);
      return lat !== null && lng !== null ? `${lat},${lng}` : null;
    })
    .filter(Boolean);

  if (coordinates.length === 0) return "";

  const params = new URLSearchParams({
    size: "1200x720",
    scale: "2",
    maptype: "roadmap",
    key: apiKey,
  });

  if (coordinates.length === 1) {
    params.set("center", coordinates[0]);
    params.set("zoom", "13");
  } else {
    coordinates.slice(0, 12).forEach((coordinate) => {
      params.append("visible", coordinate);
    });
  }

  params.append("style", "feature:all|element:labels|visibility:off");
  params.append("style", "feature:poi|visibility:off");
  params.append("style", "feature:transit|visibility:off");

  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}

export default function Ciudades() {
  const { ciudadesTop, loading, error } = useExploraData();
  const [busqueda, setBusqueda] = useState("");
  const [scrollY, setScrollY] = useState(0);
  const cardsRef = useRef([]);

  const ciudadesFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return ciudadesTop;
    return ciudadesTop.filter((item) => item.ciudad.toLowerCase().includes(q));
  }, [busqueda, ciudadesTop]);

  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    if (!cards.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [ciudadesFiltradas]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        setScrollY(window.scrollY || 0);
        ticking = false;
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const heroAssetStyle = {
    transform: `translate3d(0, ${Math.min(scrollY * 0.72, 1100)}px, 0) rotate(${Math.min(scrollY * 0.06, 22)}deg)`,
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(255,182,160,0.35),transparent_32%),linear-gradient(180deg,#fff7f2_0%,#ffffff_55%,#f8fafc_100%)] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      {/* Recurso gráfico flotante: acompaña el scroll para dar movimiento a la página */}
      <img
        src={asset10}
        alt=""
        aria-hidden="true"
        style={heroAssetStyle}
        className="pointer-events-none fixed right-[9%] top-36 z-10 w-30 origin-top-right opacity-90 transition-transform duration-150 ease-out sm:w-38"
      />
      <section className="mx-auto max-w-6xl">
        {/* Hero editorial con buscador local y contador de ciudades visibles */}
        <div className="relative mb-8 overflow-hidden rounded-4xl border border-[#ffd7ca] bg-white/85 p-6 shadow-[0_20px_60px_rgba(148,86,64,0.12)] backdrop-blur-xl sm:p-8">
          <p className="relative z-10 text-xs font-black uppercase tracking-[0.28em] text-[#c96f4f]">Explora ciudades</p>
          <h1 className="relative z-10 mt-3 max-w-2xl text-3xl font-black text-slate-900 sm:text-5xl">
            Descubre donde se encuentra el patrimonio urbano de HERI.
          </h1>
          <p className="relative z-10 mt-3 max-w-3xl text-sm text-slate-600 sm:text-base">
            Recorre las ciudades con mas puntos de interes, revisa una muestra visual y salta al mapa con un clic.
          </p>
          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar ciudad"
              className="min-w-60 flex-1 rounded-full border border-[#f2c3b3] bg-[#fff8f5] px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#dc8b6f]"
            />
            <div className="rounded-full bg-[#fff1eb] px-4 py-3 text-sm font-semibold text-[#a04f33]">
              {ciudadesFiltradas.length} {ciudadesFiltradas.length === 1 ? "ciudad" : "ciudades"}
            </div>
          </div>
        </div>

        {loading ? <p className="text-sm text-slate-500">Cargando ciudades...</p> : null}
        {error ? <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

        {/* Rejilla de cards: portada con snapshot del mapa y CTA directo al mapa interactivo */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {ciudadesFiltradas.map((item, index) => {
            const portada = getCityMapSnapshot(item.spots);
            return (
              <article
                key={item.ciudad}
                ref={(node) => {
                  cardsRef.current[index] = node;
                }}
                style={{ "--reveal-delay": `${Math.min(index, 5) * 70}ms` }}
                className="scroll-reveal flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)]"
              >
                {/* Cabecera visual: mapa estático sin ruido para situar rápidamente la ciudad */}
                <div className="relative h-48 bg-linear-to-br from-[#f8f2e7] via-[#dfe8d8] to-[#8ea48f]">
                  {portada ? <img src={portada} alt={`Mapa de ${item.ciudad}`} className="h-full w-full object-cover opacity-90" /> : null}
                  <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">Ciudad activa</p>
                    <h2 className="mt-1 text-2xl font-black">{item.ciudad}</h2>
                    <p className="mt-2 text-sm text-white/85">
                      {item.total} {item.total === 1 ? "punto disponible" : "puntos disponibles"}
                    </p>
                  </div>
                </div>

                {/* Cuerpo de la card: spots de muestra y botón uniforme anclado abajo */}
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Vista previa</p>
                    <div className="mt-3 space-y-2">
                      {item.spots.slice(0, 3).map((spot) => (
                        <div key={spot.id || `${item.ciudad}-${spot.nombre}`} className="rounded-2xl bg-slate-50 px-3 py-2">
                          <p className="text-sm font-semibold text-slate-900">{spot.nombre || "Spot sin nombre"}</p>
                          <p className="text-xs text-slate-500">{spot.tipo || "Punto de interes"}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateToCity(item.ciudad)}
                    className="mt-auto w-full rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] px-4 py-3 text-sm font-bold text-slate-950 transition hover:brightness-[0.98]"
                  >
                    Ver {item.ciudad} en el mapa
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
