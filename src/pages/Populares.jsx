import { useEffect, useMemo, useRef } from "react";
import { useExploraData } from "../hooks/useExploraData";
import { resolveMediaUrl } from "../utils/mediaUrl";
import pagodaTempleAsset from "../assets/pagoda, temple, building, shrine, synagogue, building, china, chinese.svg";

function navigateToSpot(spot) {
  if (!spot) return;
  const spotId = spot.id ?? "";
  window.location.hash = `/inicio?panel=populares&spotId=${encodeURIComponent(spotId)}`;
}

export default function Populares() {
  const { spotsPopulares, loading, error } = useExploraData();
  const destacados = useMemo(() => spotsPopulares.slice(0, 9), [spotsPopulares]);
  const cardsRef = useRef([]);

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
  }, [destacados]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(255,226,179,0.40),transparent_30%),linear-gradient(180deg,#fffdf6_0%,#ffffff_48%,#f8fafc_100%)] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <section className="mx-auto max-w-6xl">
        {/* Hero de ranking: explica el criterio y refuerza el tono editorial de la página */}
        <div className="relative mb-8 overflow-hidden rounded-4xl border border-[#f3dfb2] bg-white/88 p-6 shadow-[0_20px_60px_rgba(145,118,58,0.10)] backdrop-blur-xl sm:p-8">
          <img
            src={pagodaTempleAsset}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-14 z-0 w-28 opacity-90 brightness-0 sm:w-36"
          />
          <p className="relative z-10 text-xs font-black uppercase tracking-[0.28em] text-[#a67c21]">Más populares</p>
          <h1 className="relative z-10 mt-3 max-w-2xl text-3xl font-black text-slate-900 sm:text-5xl">
            Una selección de los spots mejor valorados por la comunidad.
          </h1>
          <p className="relative z-10 mt-3 max-w-3xl text-sm text-slate-600 sm:text-base">
            Puntos ordenados por nota media, priorizando las obras con más valoraciones.
          </p>
        </div>

        {loading ? <p className="text-sm text-slate-500">Cargando spots populares...</p> : null}
        {error ? <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

        {/* Ranking visual: cards homogéneas con imagen, meta básica y acceso al mapa */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {destacados.map((spot, index) => {
            const imagen = resolveMediaUrl(spot?.imagenUrl || spot?.imagen || spot?.fotoUrl || spot?.foto || "");
            return (
              <article
                key={spot.id || `${spot.nombre}-${index}`}
                ref={(node) => {
                  cardsRef.current[index] = node;
                }}
                style={{ "--reveal-delay": `${Math.min(index, 5) * 70}ms` }}
                className="scroll-reveal flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_18px_48px_rgba(15,23,42,0.08)]"
              >
                {/* Cabecera de la card: imagen de portada y posición dentro del top */}
                <div className="relative h-52 bg-linear-to-br from-[#33240a] via-[#7a5d22] to-[#d7b56b]">
                  {imagen ? <img src={imagen} alt={spot.nombre || "Spot popular"} className="h-full w-full object-cover opacity-80" /> : null}
                  <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black text-[#8b6510]">
                    #{index + 1}
                  </div>
                </div>

                {/* Cuerpo flexible para que el CTA quede alineado abajo en todas las cards */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex-1">
                    <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">{spot.ciudad || "Sin ciudad"}</p>
                    <h2 className="mt-2 text-2xl font-black text-slate-900">{spot.nombre || "Spot sin nombre"}</h2>
                    <p className="mt-2 text-sm text-slate-600">{spot.tipo || "Punto de inter&eacute;s"}</p>
                    {Array.isArray(spot.tags) && spot.tags.length > 0 ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {spot.tags.slice(0, 4).map((tag) => (
                          <span key={`${spot.id}-${tag}`} className="rounded-full bg-[#fff6df] px-3 py-1 text-xs font-semibold text-[#8b6510]">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToSpot(spot)}
                    className="mt-6 w-full rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] px-4 py-3 text-sm font-bold text-slate-950 shadow-[0_14px_28px_rgba(255,167,143,0.24)] transition hover:brightness-[0.98]"
                  >
                    Abrir en el mapa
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
