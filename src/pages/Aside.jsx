import { useMemo, useRef, useState } from "react";
import CiudadesTop from "../components/inicio/CiudadesTop";
import SpotsList from "../components/inicio/SpotsList";

function PanelSection({ id, title, actionLabel, children }) {
  return (
    <section
      id={id}
      className="scroll-mt-28 rounded-3xl border border-slate-200/80 bg-white/92 p-4"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        {actionLabel ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {actionLabel}
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export default function Aside({
  nombreRutaActiva,
  onSalirRutaActiva,
  radioActivo,
  radioKm,
  onToggleRadio,
  onRadioChange,
  ciudadesTop,
  onSeleccionarCiudadTop,
  tagsTop,
  onSeleccionarTagTop,
  spotsPopulares,
  spots,
  selectedSpotId,
  onSpotClick,
  errorPuntos,
  mobileHidden = false,
}) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const touchStartYRef = useRef(0);
  const draggingRef = useRef(false);
  const collapsedOffset = useMemo(() => "calc(100% - 180px)", []);
  const tagsAside = useMemo(() => tagsTop.slice(0, 5), [tagsTop]);
  const spotsPopularesAside = useMemo(() => spotsPopulares.slice(0, 5), [spotsPopulares]);

  const handleTouchStart = (event) => {
    touchStartYRef.current = event.touches[0]?.clientY ?? 0;
    draggingRef.current = true;
  };

  const handleTouchMove = (event) => {
    if (!draggingRef.current) return;
    const currentY = event.touches[0]?.clientY ?? 0;
    const delta = currentY - touchStartYRef.current;
    const nextOffset = mobileExpanded ? Math.max(0, delta) : Math.min(0, delta);
    setDragOffset(nextOffset);
  };

  const handleTouchEnd = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    if (!mobileExpanded && dragOffset < -40) {
      setMobileExpanded(true);
    } else if (mobileExpanded && dragOffset > 40) {
      setMobileExpanded(false);
    }

    setDragOffset(0);
  };

  const mobileTranslate = mobileExpanded
    ? `translateY(${Math.max(0, dragOffset)}px)`
    : `translateY(calc(${collapsedOffset} + ${Math.min(0, dragOffset)}px))`;
  const mobilePanelTransform = mobileHidden ? "translateY(110%)" : mobileTranslate;

  const panelContent = (
    <div className="space-y-4">
      {/* Da contexto a la exploración aunque el mapa siga siendo el protagonista */}
      <section className="rounded-3xl bg-linear-to-br from-[#ffbdbd] via-[#ffb5a7] to-[#ffa78f] px-5 py-6 text-slate-950">
        <h1 className="mt-3 text-3xl font-black leading-tight">
          Explora arte urbano y patrimonio en el mapa.
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-800">
          Descubre puntos cercanos, ciudades con puntos de interés y rutas con tus preferencias.
        </p>
      </section>

      {/* Estado contextual: o mostramos la ruta activa o el bloque de filtro de distancia */}
      {nombreRutaActiva ? (
        <PanelSection title="Ruta activa" actionLabel="Modo guiado">
          <p className="text-sm text-slate-600">{nombreRutaActiva}</p>
          <button
            type="button"
            onClick={onSalirRutaActiva}
            className="mt-3 rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-2 text-sm font-semibold text-slate-950 transition hover:brightness-[0.98]"
          >
            Salir de la ruta
          </button>
        </PanelSection>
      ) : (
        <PanelSection title="Exploracion cercana" actionLabel={radioActivo ? `${radioKm} km` : "Global"}>
          <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[#ead7fb] bg-linear-to-r from-[#f9efff] via-white to-[#f5d9ff]/55 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Filtrar por distancia</p>
              <p className="text-xs text-slate-500">
                Activa el radio para centrar la exploracion en una zona.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onToggleRadio(!radioActivo)}
              className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full border px-0.75 transition ${
                radioActivo
                  ? "border-[#e7d4f7] bg-linear-to-r from-[#fbf3ff] to-[#ead8fb]"
                  : "border-slate-200 bg-white"
              }`}
              aria-pressed={radioActivo}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  radioActivo ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="mt-4 rounded-[22px] border border-[#efe4fb] bg-linear-to-b from-white to-[#faf5ff] px-3 py-3">
            <input
              type="range"
              min="1"
              max="20"
              value={radioKm}
              onChange={(e) => onRadioChange(Number(e.target.value))}
              disabled={!radioActivo}
              className="aside-range w-full"
              style={{ "--range-progress": `${((radioKm - 1) / 19) * 100}%` }}
            />
            <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>1 km</span>
              <span className="rounded-full bg-[#f5d9ff] px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                {radioActivo ? `${radioKm} km activos` : "Activa el filtro"}
              </span>
              <span>20 km</span>
            </div>
          </div>
        </PanelSection>
      )}

      <PanelSection id="inicio-ciudades" title="Ciudades destacadas" actionLabel={`${Math.min(ciudadesTop.length, 8)} visibles`}>
        <CiudadesTop ciudades={ciudadesTop} onSelect={onSeleccionarCiudadTop} />
      </PanelSection>

      <PanelSection id="inicio-tags" title="Busqueda por tags" actionLabel={`${tagsAside.length} tags`}>
        {tagsAside.length === 0 ? (
          <p className="text-sm text-slate-500">Todavia no hay tags disponibles para explorar.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tagsAside.map((tag) => (
              <button
                key={tag.nombre}
                type="button"
                onClick={() => onSeleccionarTagTop(tag.nombre)}
                className="rounded-full border border-emerald-200 bg-linear-to-r from-[#ebfcc8] to-[#dff4ba] px-3 py-2 text-xs font-semibold text-slate-950 transition hover:brightness-[0.98]"
              >
                #{tag.nombre} <span className="text-emerald-600">({tag.total})</span>
              </button>
            ))}
          </div>
        )}
      </PanelSection>

      <PanelSection id="inicio-populares" title="Mas populares" actionLabel={`${spotsPopularesAside.length} spots`}>
        <SpotsList
          spots={spotsPopularesAside}
          selectedSpotId={selectedSpotId}
          onSpotClick={onSpotClick}
        />
      </PanelSection>

      <PanelSection title="Puntos en pantalla" actionLabel={`${spots.length} resultados`}>
        <SpotsList spots={spots} selectedSpotId={selectedSpotId} onSpotClick={onSpotClick} />
        {errorPuntos ? <p className="mt-3 text-xs text-red-600">{errorPuntos}</p> : null}
      </PanelSection>
    </div>
  );

  return (
    <>
      {/* Aside fijo de escritorio: panel siempre visible junto al mapa */}
      <aside className="absolute left-5 top-29 z-50 hidden max-h-[calc(100vh-8rem)] w-97.5 overflow-hidden rounded-[30px] border border-white/70 bg-linear-to-b from-white/96 to-[#ebfcc8]/88 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.18)] backdrop-blur-xl sm:block">
        <div className="aside-panel max-h-[calc(100vh-10.5rem)] overflow-y-auto pr-2">
          {panelContent}
        </div>
      </aside>

      {/* Versión móvil: panel inferior arrastrable que convive con fichas y formularios del mapa */}
      <aside
        className={`fixed inset-x-0 bottom-0 z-55 rounded-t-[28px] border border-white/70 bg-linear-to-b from-white/98 to-[#ebfcc8]/92 p-3 shadow-[0_-18px_48px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-opacity sm:hidden ${mobileHidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
        style={{ transform: mobilePanelTransform, transition: draggingRef.current ? "none" : "transform 220ms ease, opacity 180ms ease" }}
      >
        <div
          className="mx-auto mb-3 flex w-full max-w-md cursor-grab flex-col items-center active:cursor-grabbing"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className="h-1.5 w-14 rounded-full bg-slate-300" />
          <div className="mt-2 flex w-full items-center justify-between px-1">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Explora en el mapa</p>
            <button
              type="button"
              onClick={() => setMobileExpanded((value) => !value)}
              className="rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-3 py-1.5 text-[11px] font-bold text-slate-950 shadow-sm"
            >
              {mobileExpanded ? "Cerrar panel" : "Abrir panel"}
            </button>
          </div>
        </div>

        <div className={`aside-panel overflow-y-auto pr-1 ${mobileExpanded ? "max-h-[72vh]" : "max-h-37.5"}`}>
          {panelContent}
        </div>
      </aside>
    </>
  );
}
