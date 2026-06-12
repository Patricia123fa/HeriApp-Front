export default function RutaModal({
  mostrarModal,
  modoEdicion,
  resetearFormulario,
  ciudadConfirmada,
  setCiudadConfirmada,
  setPuntosSeleccionados,
  ciudadEscrita,
  setCiudadEscrita,
  handleValidarCiudad,
  handleGuardarRuta,
  nombreRuta,
  setNombreRuta,
  tematicaRuta,
  setTematicaRuta,
  kmRuta,
  setKmRuta,
  kmRutaCalculados,
  puntosDeLaCiudad,
  puntosSeleccionados,
  handleTogglePunto,
  guardandoRuta,
}) {
  if (!mostrarModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-[30px] border border-[#eddcf7] bg-white p-6 shadow-[0_30px_90px_rgba(126,94,171,0.24)]">
        <div className="flex items-center justify-between border-b border-[#f0e6fb] pb-2">
          <h2 className="text-sm font-black tracking-[0.22em] text-slate-900 uppercase">
            {modoEdicion ? "Modificar Itinerario" : "Disenar Itinerario"}
          </h2>
          <button onClick={resetearFormulario} className="cursor-pointer text-sm font-bold text-slate-400 hover:text-slate-600">
            X
          </button>
        </div>

        {!ciudadConfirmada ? (
          <div className="space-y-4 py-2">
            <div className="rounded-[22px] border border-[#eadcf7] bg-linear-to-r from-[#fff1eb] to-[#faf5ff] p-3 text-xs font-medium text-slate-700">
              Para empezar, introduce la ciudad donde quieres crear la ruta. Te filtraremos unicamente los spots
              disponibles alli.
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Escribe la Ciudad *</label>
              <div className="flex gap-2">
                <input
                  value={ciudadEscrita}
                  onChange={(e) => setCiudadEscrita(e.target.value)}
                  placeholder="Ej: Gijon, Madrid..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleValidarCiudad}
                  className="cursor-pointer rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-[0.98]"
                >
                  Buscar Spots
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleGuardarRuta} className="flex flex-col gap-3.5">
            {!modoEdicion && (
              <div className="flex items-center justify-between rounded-[20px] border border-[#d8e8c4] bg-linear-to-r from-[#f4ffe5] to-[#ebfcc8] p-2.5 text-xs font-bold text-[#4d6b2c]">
                <span>Ubicacion: {ciudadConfirmada}</span>
                <button
                  type="button"
                  onClick={() => {
                    setCiudadConfirmada("");
                    setPuntosSeleccionados([]);
                  }}
                  className="text-[10px] text-[#8b62c2] underline hover:text-[#7144af]"
                >
                  Cambiar ciudad
                </button>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Nombre de la Ruta *</label>
              <input
                value={nombreRuta}
                onChange={(e) => setNombreRuta(e.target.value)}
                placeholder="Ej: Itinerario Cimadevilla"
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Tematica / Estilo *</label>
              <input
                value={tematicaRuta}
                onChange={(e) => setTematicaRuta(e.target.value)}
                placeholder="Ej: Muralismo Tradicional"
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Distancia Estimada (Km) *</label>
              <input
                type="number"
                step="0.1"
                value={modoEdicion ? kmRuta : kmRutaCalculados}
                onChange={(e) => setKmRuta(e.target.value)}
                placeholder={modoEdicion ? "Ej: 2.8" : "Se calcula automaticamente"}
                required
                readOnly={!modoEdicion}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 read-only:bg-slate-50 read-only:text-slate-500"
              />
              {!modoEdicion ? (
                <p className="text-[10px] font-medium text-slate-400">
                  La distancia se estima automaticamente segun el orden en que vas seleccionando los puntos.
                </p>
              ) : null}
            </div>

            {!modoEdicion && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Obras disponibles en {ciudadConfirmada} *
                </label>
                <div className="max-h-36 space-y-2 overflow-y-auto rounded-[22px] border border-[#efdfef] bg-[#fffafc] p-2.5">
                  {puntosDeLaCiudad.map((punto) => (
                    <label
                      key={punto.id}
                      className="flex cursor-pointer select-none items-start gap-2 text-xs font-semibold text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={puntosSeleccionados.includes(punto.id)}
                        onChange={() => handleTogglePunto(punto.id)}
                        className="mt-0.5 accent-blue-600"
                      />
                      <span>{punto.nombre}</span>
                    </label>
                  ))}
                </div>
                <p className="mt-0.5 text-[10px] font-medium text-slate-400">
                  Has seleccionado {puntosSeleccionados.length} obras locales.
                </p>
              </div>
            )}

            <div className="mt-1 flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={resetearFormulario}
                className="cursor-pointer rounded-full bg-linear-to-r from-white to-[#f3f4f6] px-4 py-2 text-xs font-bold text-slate-600 hover:brightness-[0.99]"
                disabled={guardandoRuta}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_14px_28px_rgba(181,152,226,0.24)] hover:brightness-[0.98]"
                disabled={guardandoRuta}
              >
                {guardandoRuta ? "Guardando..." : modoEdicion ? "Guardar Cambios" : "Guardar Ruta"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
