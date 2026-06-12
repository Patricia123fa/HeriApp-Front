import { useEffect, useMemo, useState } from "react";
import RutaModal from "../components/rutas/RutaModal";
import { puntoService } from "../services/puntoService";
import { rutaService } from "../services/rutaService";
import { usuarioService } from "../services/usuarioService";

function calcularDistanciaKm(lat1, lng1, lat2, lng2) {
  // Haversine simple: nos vale como estimación ligera sin depender de APIs externas.
  const toRad = (grados) => (grados * Math.PI) / 180;
  const radioTierraKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return radioTierraKm * c;
}

function RutaCard({
  ruta,
  handleAbrirEditar,
  puedeEditar,
  isGuardada,
  onToggleGuardada,
  guardandoFavoritaId,
  mostrarAccionGuardado,
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = document.getElementById(`ruta-card-${ruta.id}`);
    if (!element) return undefined;

    // Las cards se revelan al entrar en viewport para que la lista tenga
    // un ritmo visual similar al resto de páginas de explora.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.18 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ruta.id]);

  return (
    <article
      id={`ruta-card-${ruta.id}`}
      className={`flex min-h-85 flex-col justify-between gap-5 overflow-hidden rounded-[30px] border border-[#eadcf7] bg-white/96 p-5 shadow-[0_20px_55px_rgba(126,94,171,0.10)] transition-all duration-700 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      } hover:-translate-y-1 hover:border-[#d8bdf0] hover:shadow-[0_26px_70px_rgba(126,94,171,0.18)]`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-black leading-snug tracking-tight text-slate-900">{ruta.nombre}</h3>
          <span className="rounded-full border border-[#e6d8f8] bg-[#faf5ff] px-2.5 py-1 text-[9px] font-black whitespace-nowrap uppercase text-[#8b62c2]">
            {ruta.tematica ?? "Urbana"}
          </span>
        </div>

        {ruta.creadorUsername ? (
          <p className="text-[11px] font-semibold text-slate-500">Creada por @{ruta.creadorUsername}</p>
        ) : null}

        <div>
          <span className="mb-1 block text-[10px] font-bold tracking-[0.22em] text-slate-400 uppercase">Paradas incluidas</span>
          <p className="min-h-24 rounded-[22px] border border-[#f1e8fb] bg-linear-to-br from-[#fffaff] to-[#faf7ff] p-3 text-xs leading-5 font-medium text-slate-600">
            {ruta.nombresPuntos && ruta.nombresPuntos.length > 0
              ? ruta.nombresPuntos.join(", ")
              : "Esta ruta no tiene obras asociadas todavia."}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between border-t border-[#f0e7fa] pt-3 text-xs font-bold text-slate-400">
          <span className="flex items-center gap-1 rounded-full border border-[#efe4fb] bg-[#faf5ff] px-3 py-1.5 text-slate-700">
            {ruta.longitudKm ?? 0} km
          </span>

          {puedeEditar ? (
            <button
              onClick={() => handleAbrirEditar(ruta)}
              className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-black text-[#8b62c2] transition-colors hover:bg-[#faf5ff]"
            >
              Editar datos
            </button>
          ) : (
            <span className="text-[#8b62c2]">{ruta.nombresPuntos?.length ?? 0} spots</span>
          )}
        </div>

        {mostrarAccionGuardado ? (
          <button
            type="button"
            onClick={() => onToggleGuardada(ruta)}
            disabled={guardandoFavoritaId === ruta.id}
            className={`w-full cursor-pointer rounded-xl border px-4 py-2 text-center text-xs font-black transition ${
              isGuardada
                ? "border-[#ffcccf] bg-white text-[#cc5f71] hover:bg-[#fff5f6]"
                : "border-transparent bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] text-slate-950 shadow-[0_14px_30px_rgba(255,167,143,0.22)] hover:brightness-[0.98]"
            } disabled:cursor-wait disabled:opacity-70`}
          >
            {guardandoFavoritaId === ruta.id ? "Guardando..." : isGuardada ? "Quitar de guardadas" : "Guardar ruta"}
          </button>
        ) : null}

        <button
          onClick={() => {
            window.location.hash = `/inicio?rutaId=${ruta.id}`;
          }}
          className="w-full cursor-pointer rounded-xl bg-linear-to-r from-[#f5d9ff] to-[#b598e2] py-2.5 text-center text-xs font-black text-slate-950 shadow-[0_14px_28px_rgba(181,152,226,0.24)] transition hover:brightness-[0.98]"
        >
          Trazar en el mapa
        </button>
      </div>
    </article>
  );
}

export default function Rutas() {
  const [todasLasRutas, setTodasLasRutas] = useState([]);
  const [todosLosPuntos, setTodosLosPuntos] = useState([]);
  const [datosUsuario, setDatosUsuario] = useState(null);
  const [rutasCreadas, setRutasCreadas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardandoFavoritaId, setGuardandoFavoritaId] = useState(null);

  const [pestanaActiva, setPestanaActiva] = useState("explorar");
  const [busqueda, setBusqueda] = useState("");
  const [filtroTematica, setFiltroTematica] = useState("");
  const [filtroDistanciaActivo, setFiltroDistanciaActivo] = useState(false);
  const [filtroDistanciaMax, setFiltroDistanciaMax] = useState(25);

  const [mostrarModal, setMostrarModal] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [rutaIdAEditar, setRutaIdAEditar] = useState(null);

  const [ciudadEscrita, setCiudadEscrita] = useState("");
  const [ciudadConfirmada, setCiudadConfirmada] = useState("");
  const [nombreRuta, setNombreRuta] = useState("");
  const [tematicaRuta, setTematicaRuta] = useState("");
  const [kmRuta, setKmRuta] = useState("");
  const [puntosSeleccionados, setPuntosSeleccionados] = useState([]);
  const [guardandoRuta, setGuardandoRuta] = useState(false);

  const usuarioId = String(localStorage.getItem("usuarioId") || "").trim();

  const cargarDatosUsuario = async (id) => {
    if (!id) {
      setDatosUsuario(null);
      setRutasCreadas([]);
      return;
    }

    // El perfil del usuario y sus rutas creadas se necesitan juntos para las pestañas "mis rutas" y "guardadas".
    const [usuario, creadas] = await Promise.all([
      usuarioService.getById(id),
      rutaService.getByUsuario(id),
    ]);

    setDatosUsuario(usuario);
    setRutasCreadas(Array.isArray(creadas) ? creadas : []);
  };

  const cargarDatosRutas = async () => {
    try {
      setCargando(true);

      const [rutas, puntos] = await Promise.all([
        rutaService.getAll(),
        puntoService.getAll(),
      ]);

      setTodasLasRutas(Array.isArray(rutas) ? rutas : []);
      setTodosLosPuntos(Array.isArray(puntos) ? puntos : []);

      await cargarDatosUsuario(usuarioId);
    } catch (error) {
      console.error("Error cargando el modulo de rutas:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatosRutas();
  }, []);

  const ciudadesConPuntos = useMemo(() => {
    const lista = todosLosPuntos.map((p) => p.ciudad?.trim().toLowerCase()).filter(Boolean);
    return [...new Set(lista)];
  }, [todosLosPuntos]);

  const puntosDeLaCiudad = useMemo(() => {
    if (!ciudadConfirmada) return [];
    // El alta de rutas trabaja siempre sobre una ciudad validada para reducir la selección y mantener un flujo guiado.
    return todosLosPuntos.filter((p) => p.ciudad?.toLowerCase().trim() === ciudadConfirmada.toLowerCase().trim());
  }, [todosLosPuntos, ciudadConfirmada]);

  const kmRutaCalculados = useMemo(() => {
    if (modoEdicion || puntosSeleccionados.length < 2) return puntosSeleccionados.length === 1 ? "0.0" : "";

    // Conservamos el orden de selección porque la longitud depende del orden narrativo del recorrido, no solo del conjunto de puntos.
    const puntosOrdenados = puntosSeleccionados
      .map((puntoId) => todosLosPuntos.find((punto) => String(punto.id) === String(puntoId)))
      .filter(Boolean);

    if (puntosOrdenados.length < 2) return puntosOrdenados.length === 1 ? "0.0" : "";

    const distanciaTotal = puntosOrdenados.slice(1).reduce((acumulado, puntoActual, index) => {
      const puntoAnterior = puntosOrdenados[index];
      const lat1 = Number(puntoAnterior?.latitud);
      const lng1 = Number(puntoAnterior?.longitud);
      const lat2 = Number(puntoActual?.latitud);
      const lng2 = Number(puntoActual?.longitud);

      if ([lat1, lng1, lat2, lng2].some((valor) => Number.isNaN(valor))) {
        return acumulado;
      }

      return acumulado + calcularDistanciaKm(lat1, lng1, lat2, lng2);
    }, 0);

    return distanciaTotal.toFixed(1);
  }, [modoEdicion, puntosSeleccionados, todosLosPuntos]);

  const rutasGuardadas = useMemo(() => {
    return Array.isArray(datosUsuario?.rutasGuardadas) ? datosUsuario.rutasGuardadas : [];
  }, [datosUsuario]);

  const rutasGuardadasIds = useMemo(() => {
    return rutasGuardadas.map((ruta) => ruta?.id).filter(Boolean);
  }, [rutasGuardadas]);

  const tabs = [
    { key: "explorar", label: "Explorar Rutas", count: null, activeClass: "bg-linear-to-r from-[#ffede7] to-[#ffd7cb] text-[#a04f33] shadow-sm" },
    { key: "mis-rutas", label: "Mis Rutas", count: rutasCreadas.length, activeClass: "bg-linear-to-r from-[#f5eaff] to-[#e7d4fb] text-[#8b62c2] shadow-sm" },
    { key: "guardadas", label: "Guardadas", count: rutasGuardadas.length, activeClass: "bg-linear-to-r from-[#ebfcc8] to-[#d4edb1] text-[#4d6b2c] shadow-sm" },
  ];

  const handleGuardarRuta = async (e) => {
    e.preventDefault();
    const longitudRutaFinal = modoEdicion ? Number(kmRuta) : Number(kmRutaCalculados || 0);

    if (!modoEdicion && !usuarioId) {
      alert("Debes iniciar sesion para crear rutas.");
      return;
    }

    if (!modoEdicion && puntosSeleccionados.length === 0) {
      alert(`Debes seleccionar al menos 1 punto de interes de ${ciudadConfirmada}`);
      return;
    }

    setGuardandoRuta(true);
    try {
      if (modoEdicion) {
        // En edición mantenemos la longitud editable por si el backend ya tiene rutas heredadas con un dato manual.
        await rutaService.update(rutaIdAEditar, {
          nombre: nombreRuta,
          tematica: tematicaRuta,
          longitudKm: longitudRutaFinal,
        });

        alert("Itinerario actualizado correctamente");
      } else {
        // En creación siempre enviamos también el creador y los ids de puntos para que el backend pueda reconstruir la autoría y el recorrido.
        await rutaService.create(
          {
            nombre: nombreRuta,
            tematica: tematicaRuta,
            longitudKm: longitudRutaFinal,
          },
          puntosSeleccionados,
          usuarioId
        );

        alert("Ruta guardada perfectamente");
      }

      resetearFormulario();
      await cargarDatosRutas();
    } catch (error) {
      console.error("Error procesando ruta:", error);
      alert(error?.message || "No se pudo guardar la ruta.");
    } finally {
      setGuardandoRuta(false);
    }
  };

  const handleToggleRutaGuardada = async (ruta) => {
    if (!usuarioId || !ruta?.id) {
      alert("Debes iniciar sesion para guardar rutas.");
      return;
    }

    setGuardandoFavoritaId(ruta.id);
    try {
      // Usamos el listado local de guardadas para decidir si hacemos POST o DELETE.
      if (rutasGuardadasIds.includes(ruta.id)) {
        await rutaService.quitarRutaGuardada(ruta.id, usuarioId);
      } else {
        await rutaService.guardarRuta(ruta.id, usuarioId);
      }

      await cargarDatosUsuario(usuarioId);
    } catch (error) {
      alert(error?.message || "No se pudo actualizar la ruta guardada.");
    } finally {
      setGuardandoFavoritaId(null);
    }
  };

  const handleAbrirEditar = (ruta) => {
    // El modal se reutiliza también para edición, pero en ese caso ya no rehacemos la selección de ciudad/puntos.
    setModoEdicion(true);
    setRutaIdAEditar(ruta.id);
    setNombreRuta(ruta.nombre ?? "");
    setTematicaRuta(ruta.tematica ?? "");
    setKmRuta(ruta.longitudKm ?? "");
    setCiudadConfirmada("Fijada por edicion");
    setMostrarModal(true);
  };

  const resetearFormulario = () => {
    setCiudadEscrita("");
    setCiudadConfirmada("");
    setNombreRuta("");
    setTematicaRuta("");
    setKmRuta("");
    setPuntosSeleccionados([]);
    setModoEdicion(false);
    setRutaIdAEditar(null);
    setMostrarModal(false);
  };

  const handleValidarCiudad = () => {
    const ciudadLimpia = ciudadEscrita.trim().toLowerCase();
    if (!ciudadLimpia) return;

    // Validamos contra ciudades existentes en puntos para evitar crear rutas vacías.
    if (ciudadesConPuntos.includes(ciudadLimpia)) {
      const puntoEncontrado = todosLosPuntos.find((p) => p.ciudad?.toLowerCase().trim() === ciudadLimpia);
      setCiudadConfirmada(puntoEncontrado.ciudad);
    } else {
      alert(`En la ciudad "${ciudadEscrita}" aun no hay spots registrados. Introduce una ciudad valida.`);
    }
  };

  const handleTogglePunto = (id) => {
    // La selección es acumulativa y su orden importa para el cálculo de km.
    setPuntosSeleccionados((actuales) => (
      actuales.includes(id)
        ? actuales.filter((pId) => pId !== id)
        : [...actuales, id]
    ));
  };

  const rutasFiltradas = useMemo(() => {
    let listaBase = [];
    if (pestanaActiva === "explorar") listaBase = todasLasRutas;
    else if (pestanaActiva === "mis-rutas") listaBase = rutasCreadas;
    else if (pestanaActiva === "guardadas") listaBase = rutasGuardadas;

    // Todos los filtros son acumulativos: pestaña -> temática/distancia -> texto.
    return listaBase.filter((ruta) => {
      if (!ruta) return false;
      const q = busqueda.toLowerCase().trim();
      const distanciaRuta = Number(ruta.longitudKm ?? 0);
      if (filtroTematica && ruta.tematica !== filtroTematica) return false;
      if (filtroDistanciaActivo && distanciaRuta > filtroDistanciaMax) return false;
      if (!q) return true;
      return ruta.nombre?.toLowerCase().includes(q) || ruta.tematica?.toLowerCase().includes(q);
    });
  }, [
    todasLasRutas,
    rutasCreadas,
    rutasGuardadas,
    pestanaActiva,
    busqueda,
    filtroTematica,
    filtroDistanciaActivo,
    filtroDistanciaMax,
  ]);

  const tematicasDisponibles = useMemo(() => {
    const lista = todasLasRutas.map((r) => r.tematica).filter(Boolean);
    return [...new Set(lista)];
  }, [todasLasRutas]);

  if (cargando) {
    return <div className="p-6 text-center text-xs font-bold text-slate-500">Cargando itinerarios de HERI...</div>;
  }

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(245,217,255,0.52),transparent_28%),radial-gradient(circle_at_top_right,rgba(255,189,189,0.34),transparent_24%),linear-gradient(180deg,#fffdfd_0%,#ffffff_52%,#f8fafc_100%)] px-4 pb-10 pt-30 sm:px-6">
      {/* Heri principal: introduce el módulo de rutas y coloca el CTA de creación */}
      <header className="mx-auto mb-6 max-w-6xl rounded-[34px] border border-[#eddcf7] bg-white/88 p-6 shadow-[0_24px_70px_rgba(126,94,171,0.10)] backdrop-blur-xl sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#8b62c2]">Explora rutas</p>
            <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Diseña recorridos con tu propia personalidad.
            </h1>
            <p className="mt-3 max-w-3xl text-sm font-medium text-slate-600 sm:text-base">
              Explora itinerarios, guarda favoritos y crea rutas propias conectando obras, ciudades y estilos en un solo mapa.
            </p>
          </div>
        {usuarioId && (
          <button
            onClick={() => setMostrarModal(true)}
            className="cursor-pointer self-start rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-5 py-3 text-xs font-bold text-slate-950 shadow-[0_16px_36px_rgba(181,152,226,0.28)] transition hover:brightness-[0.98] lg:self-auto"
          >
            Crear Nueva Ruta
          </button>
        )}
        </div>
      </header>

      {/* Selector de vistas: explorar, creadas por el usuario y guardadas */}
      <div className="mx-auto mb-6 flex max-w-6xl rounded-full border border-[#eadcf7] bg-white/92 p-1.5 shadow-[0_14px_34px_rgba(126,94,171,0.08)]">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setPestanaActiva(tab.key);
              setBusqueda("");
            }}
            className={`flex-1 cursor-pointer rounded-full py-2.5 text-center text-xs font-bold transition-all ${
              pestanaActiva === tab.key ? tab.activeClass : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
            {tab.count !== null ? ` (${tab.count})` : ""}
          </button>
        ))}
      </div>

      {/* Banda de filtros: búsqueda, temática y filtro opcional por distancia */}
      <section className="mx-auto mb-6 flex max-w-6xl flex-col gap-4 rounded-[30px] border border-[#eddcf7] bg-white/88 p-4 shadow-[0_20px_55px_rgba(126,94,171,0.08)] backdrop-blur-xl sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Buscar por titulo de ruta o tematica..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full rounded-full border border-[#efdfef] bg-[#fffafc] px-4 py-3 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#d5b6ef]"
            />
          </div>
          <div className="w-full sm:w-48">
            <select
              value={filtroTematica}
              onChange={(e) => setFiltroTematica(e.target.value)}
              className="w-full rounded-full border border-[#efdfef] bg-[#fffafc] px-4 py-3 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#d5b6ef]"
            >
              <option value="">Todas las tematicas</option>
              {tematicasDisponibles.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-[26px] border border-[#efdfef] bg-linear-to-r from-[#fffafc] via-white to-[#faf5ff] px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[0.24em] text-slate-400 uppercase">Filtro de distancia</p>
              <p className="text-xs font-medium text-slate-600">
                {filtroDistanciaActivo ? `Ver rutas de hasta ${filtroDistanciaMax} km` : "Mostrar todas las distancias"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-[#efdfef] bg-white px-3 py-1 text-xs font-black text-slate-700">
                {filtroDistanciaMax} km
              </span>
              <button
                type="button"
                onClick={() => setFiltroDistanciaActivo((activo) => !activo)}
                className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full border px-0.75 transition ${
                  filtroDistanciaActivo
                    ? "border-[#e7d4f7] bg-linear-to-r from-[#fbf3ff] to-[#ead8fb]"
                    : "border-slate-200 bg-white"
                }`}
                aria-pressed={filtroDistanciaActivo}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    filtroDistanciaActivo ? "translate-x-7" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
          <input
            type="range"
            min="1"
            max="25"
            step="1"
            value={filtroDistanciaMax}
            onChange={(e) => setFiltroDistanciaMax(Number(e.target.value))}
            disabled={!filtroDistanciaActivo}
            className="aside-range mt-3 w-full disabled:opacity-45"
            style={{ "--range-progress": `${((filtroDistanciaMax - 1) / 24) * 100}%` }}
          />
          <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
            <span>1 km</span>
            <span>25 km</span>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl">
        {rutasFiltradas.length === 0 ? (
          <>
            {/* Estado vacío según la pestaña activa */}
            <div className="rounded-[28px] border border-dashed border-[#eadcf7] bg-white/88 p-12 text-center shadow-[0_16px_34px_rgba(126,94,171,0.08)]">
            <p className="text-sm font-semibold italic text-slate-400">
              {pestanaActiva === "mis-rutas"
                ? "Todavia no has creado ninguna ruta."
                : pestanaActiva === "guardadas"
                  ? "Todavia no has guardado ninguna ruta."
                  : "No se han encontrado rutas en esta categoria."}
            </p>
            </div>
          </>
        ) : (
          <>
            {/* Rejilla principal de cards de rutas */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rutasFiltradas.map((ruta) => (
              <RutaCard
                key={ruta.id}
                ruta={ruta}
                handleAbrirEditar={handleAbrirEditar}
                puedeEditar={pestanaActiva === "mis-rutas"}
                isGuardada={rutasGuardadasIds.includes(ruta.id)}
                onToggleGuardada={handleToggleRutaGuardada}
                guardandoFavoritaId={guardandoFavoritaId}
                mostrarAccionGuardado={Boolean(usuarioId) && pestanaActiva !== "mis-rutas"}
              />
            ))}
            </div>
          </>
        )}
      </main>

      <RutaModal
        mostrarModal={mostrarModal}
        modoEdicion={modoEdicion}
        resetearFormulario={resetearFormulario}
        ciudadConfirmada={ciudadConfirmada}
        setCiudadConfirmada={setCiudadConfirmada}
        setPuntosSeleccionados={setPuntosSeleccionados}
        ciudadEscrita={ciudadEscrita}
        setCiudadEscrita={setCiudadEscrita}
        handleValidarCiudad={handleValidarCiudad}
        handleGuardarRuta={handleGuardarRuta}
        nombreRuta={nombreRuta}
        setNombreRuta={setNombreRuta}
        tematicaRuta={tematicaRuta}
        setTematicaRuta={setTematicaRuta}
        kmRuta={kmRuta}
        setKmRuta={setKmRuta}
        kmRutaCalculados={kmRutaCalculados}
        puntosDeLaCiudad={puntosDeLaCiudad}
        puntosSeleccionados={puntosSeleccionados}
        handleTogglePunto={handleTogglePunto}
        guardandoRuta={guardandoRuta}
      />
    </div>
  );
}
