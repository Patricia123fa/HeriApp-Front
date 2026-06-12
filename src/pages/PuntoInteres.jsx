import { useMemo, useState, useEffect } from "react";
import { APIProvider, Map, Marker, InfoWindow } from "@vis.gl/react-google-maps";
import { puntoService } from "../services/puntoService";
import { resolveMediaUrl } from "../utils/mediaUrl";

const mapContainer = { width: "100%", height: "100vh" };
const gijon = { lat: 43.5452, lng: -5.6619 };
const API_KEY = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY ?? "";

export default function PuntoInteres() {
  const [puntos, setPuntos] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState(null);
  const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setError(null);
        const data = await puntoService.getAll();
        setPuntos(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e?.message ?? "Error cargando puntos");
        setPuntos([]);
      }
    };
    load();
  }, []);

  const puntosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return puntos;
    return puntos.filter((p) =>
      `${p.nombre || ""} ${p.ciudad || ""} ${p.autor || ""}`.toLowerCase().includes(q)
    );
  }, [puntos, query]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#f5f7fb]">
      <aside className="absolute top-0 left-0 z-50 h-full w-full overflow-y-auto border-r border-slate-200 bg-white/95 p-6 shadow-xl backdrop-blur-sm transition-all duration-300 sm:w-105">
        <header className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-lg font-black text-white shadow-md shadow-blue-200">H</div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">HERI</h1>
          </div>
          <p className="text-sm font-semibold tracking-wide text-slate-500 uppercase">Human Routes, Real Culture</p>
        </header>

        <section className="mb-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
          <input
            type="text"
            placeholder="Buscar obra, autor, ciudad..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </section>

        <p className="text-xs font-bold text-slate-500 uppercase">Spots en pantalla ({puntosFiltrados.length})</p>
        {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      </aside>

      <main className="absolute inset-0 z-10 h-full w-full">
        <APIProvider apiKey={API_KEY}>
          <Map style={mapContainer} defaultCenter={gijon} defaultZoom={13} gestureHandling="greedy">
            {puntosFiltrados.map((p) => {
              const lat = Number(p.latitud);
              const lng = Number(p.longitud);
              if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

              return (
                <Marker
                  key={p.id}
                  position={{ lat, lng }}
                  title={p.nombre || "Spot"}
                  onClick={() => setPuntoSeleccionado(p)}
                />
              );
            })}

            {puntoSeleccionado ? (
              <InfoWindow
                position={{ lat: Number(puntoSeleccionado.latitud), lng: Number(puntoSeleccionado.longitud) }}
                onCloseClick={() => setPuntoSeleccionado(null)}
              >
                <div className="max-w-60 p-2 text-slate-800">
                  {resolveMediaUrl(puntoSeleccionado.imagenUrl) ? (
                    <img
                      src={resolveMediaUrl(puntoSeleccionado.imagenUrl)}
                      alt={puntoSeleccionado.nombre || "Spot"}
                      className="mb-2 h-28 w-full rounded-xl object-cover"
                    />
                  ) : null}
                  <span className="mb-1.5 inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider text-blue-600 uppercase">
                    {puntoSeleccionado.tipo || "Arte Urbano"}
                  </span>
                  <h3 className="mb-1 text-sm font-bold leading-tight text-slate-900">{puntoSeleccionado.nombre || "Sin nombre"}</h3>
                  <p className="mb-2 line-clamp-3 text-xs font-medium text-slate-500">
                    {puntoSeleccionado.descripcion || "Sin descripcion disponible."}
                  </p>
                  {Array.isArray(puntoSeleccionado.tags) && puntoSeleccionado.tags.length > 0 ? (
                    <div className="mb-2 flex flex-wrap gap-1">
                      {puntoSeleccionado.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-1.5 text-[10px] font-semibold text-slate-400">
                    <span>Ciudad: {puntoSeleccionado.ciudad}</span>
                    <span>{puntoSeleccionado.fecha ? `Ano ${puntoSeleccionado.fecha}` : ""}</span>
                  </div>
                </div>
              </InfoWindow>
            ) : null}
          </Map>
        </APIProvider>
      </main>
    </div>
  );
}
