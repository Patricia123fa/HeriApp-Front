import { useMemo, useState } from "react";
import { useExploraData } from "../hooks/useExploraData";

function navigateToTag(tag) {
  window.location.hash = `/inicio?panel=tags&tag=${encodeURIComponent(tag)}`;
}

export default function Tags() {
  const { tagsTop, loading, error } = useExploraData();
  const [busqueda, setBusqueda] = useState("");
  const [tagActivo, setTagActivo] = useState("");

  const tagsFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return tagsTop;
    return tagsTop.filter((item) => item.nombre.toLowerCase().includes(q));
  }, [busqueda, tagsTop]);

  const detalleActivo = useMemo(
    () => tagsTop.find((item) => item.nombre.toLowerCase() === tagActivo.toLowerCase()) ?? tagsFiltrados[0] ?? null,
    [tagActivo, tagsFiltrados, tagsTop]
  );

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_right,rgba(184,230,255,0.42),transparent_30%),linear-gradient(180deg,#f5fbff_0%,#ffffff_52%,#f8fafc_100%)] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <section className="mx-auto max-w-6xl">
        {/* Hero de entrada: búsqueda directa y métrica rápida del universo de tags */}
        <div className="mb-8 rounded-4xl border border-[#cce7f8] bg-white/88 p-6 shadow-[0_20px_60px_rgba(70,116,146,0.10)] backdrop-blur-xl sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#3e7ca5]">Explora por tags</p>
          <h1 className="mt-3 max-w-2xl text-3xl font-black text-slate-900 sm:text-5xl">
            Encuentra estilos, temas y recorridos a partir de sus etiquetas.
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar tag"
              className="min-w-60 flex-1 rounded-full border border-[#c8dfef] bg-[#f7fcff] px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#74a9cc]"
            />
            <div className="rounded-full bg-[#eef8ff] px-4 py-3 text-sm font-semibold text-[#3e7ca5]">
              {tagsFiltrados.length} {tagsFiltrados.length === 1 ? "tag" : "tags"}
            </div>
          </div>
        </div>

        {loading ? <p className="text-sm text-slate-500">Cargando tags...</p> : null}
        {error ? <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

        {/* Composición en dos columnas: nube de tags a la izquierda y detalle activo a la derecha */}
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.08)]">
            <div className="flex flex-wrap gap-3">
              {tagsFiltrados.map((item) => (
                <button
                  key={item.nombre}
                  type="button"
                  onClick={() => setTagActivo(item.nombre)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    detalleActivo?.nombre === item.nombre
                      ? "bg-linear-to-r from-[#a4cccc] to-[#62a7a7] text-slate-950 shadow-sm"
                      : "bg-linear-to-r from-white to-[#eef8ff] text-slate-700 hover:brightness-[0.98]"
                  }`}
                >
                  #{item.nombre} <span className="ml-1 opacity-70">({item.total})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Panel de detalle: resume el tag activo y ofrece salida directa al mapa */}
          <aside className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_18px_48px_rgba(15,23,42,0.08)]">
            {detalleActivo ? (
              <>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-400">Tag destacado</p>
                <h2 className="mt-2 text-3xl font-black text-slate-900">#{detalleActivo.nombre}</h2>
                <p className="mt-3 text-sm text-slate-600">
                  Presente en {detalleActivo.total} {detalleActivo.total === 1 ? "obra" : "obras"}.
                </p>
                <div className="mt-5 space-y-2">
                  {detalleActivo.spots.slice(0, 4).map((spot) => (
                    <div key={spot.id || `${detalleActivo.nombre}-${spot.nombre}`} className="rounded-2xl bg-slate-50 px-3 py-3">
                      <p className="text-sm font-semibold text-slate-900">{spot.nombre || "Spot sin nombre"}</p>
                      <p className="text-xs text-slate-500">{spot.ciudad || "Ciudad sin definir"}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigateToTag(detalleActivo.nombre)}
                  className="mt-6 w-full rounded-full bg-linear-to-r from-[#a4cccc] to-[#62a7a7] px-4 py-3 text-sm font-bold text-slate-950 shadow-[0_14px_28px_rgba(98,167,167,0.22)] transition hover:brightness-[0.98]"
                >
                  Ver #{detalleActivo.nombre} en explora
                </button>
              </>
            ) : (
              <p className="text-sm text-slate-500">No hay tags que coincidan con la búsqueda.</p>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
