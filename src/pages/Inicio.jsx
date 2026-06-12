import { useMemo, useState, useEffect } from "react";
import { puntoService } from "../services/puntoService";
import { calcularDistanciaKm } from "../utils/distancia";
import Login from "./Login";
import InicioMap from "../components/inicio/InicioMap";
import NavBar from "../components/NavBar";
import Aside from "./Aside";

function getHashSearch() {
  const raw = window.location.hash || "";
  const idx = raw.indexOf("?");
  return idx >= 0 ? raw.slice(idx) : "";
}

function readStoredUser() {
  try {
    // Intentamos hidratar la sesión ligera del front desde localStorage para no depender del login modal en cada recarga.
    const guardado = localStorage.getItem("usuarioActual");
    if (!guardado || guardado === "undefined") return null;
    return JSON.parse(guardado);
  } catch {
    localStorage.removeItem("usuarioActual");
    return null;
  }
}

function getSpotPopularityMetrics(spot) {
  // El ranking de "más populares" se basa solo en valoraciones reales: primero media, luego volumen de votos.
  const valoraciones = Array.isArray(spot?.valoraciones) ? spot.valoraciones : [];
  const totalValoraciones = valoraciones.length;

  if (totalValoraciones === 0) {
    return { notaMedia: 0, totalValoraciones: 0 };
  }

  const sumaPuntuaciones = valoraciones.reduce((acc, valoracion) => {
    const puntuacion = Number(valoracion?.puntuacion);
    return acc + (Number.isFinite(puntuacion) ? puntuacion : 0);
  }, 0);

  return {
    notaMedia: sumaPuntuaciones / totalValoraciones,
    totalValoraciones,
  };
}

export default function Inicio() {
  const [puntos, setPuntos] = useState([]);
  const [errorPuntos, setErrorPuntos] = useState("");
  const [query, setQuery] = useState("");
  const [recargarPuntos, setRecargarPuntos] = useState(0);
  const [miPosicionReal, setMiPosicionReal] = useState(null);
  const [radioKm, setRadioKm] = useState(5);
  const [radioActivo, setRadioActivo] = useState(false);
  const [puntosDeLaRutaActiva, setPuntosDeLaRutaActiva] = useState([]);
  const [nombreRutaActiva, setNombreRutaActiva] = useState("");
  const [hashSearch, setHashSearch] = useState(getHashSearch);
  const [puntoFocoMapa, setPuntoFocoMapa] = useState(null);
  const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);
  const [coordenadasNuevaObra, setCoordenadasNuevaObra] = useState(null);
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [accionPendiente, setAccionPendiente] = useState(null);
  const [usuario, setUsuario] = useState(readStoredUser);
  const [recenterToUserSignal, setRecenterToUserSignal] = useState(0);
  const [boundsMapa, setBoundsMapa] = useState(null);

  const baseAPI = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (posicion) =>
        setMiPosicionReal({
          lat: posicion.coords.latitude,
          lng: posicion.coords.longitude,
        }),
      () => {}
    );
  }, []);

  useEffect(() => {
    const cargarPuntos = async () => {
      try {
        setErrorPuntos("");
        const data = await puntoService.getAll();
        setPuntos(Array.isArray(data) ? data : []);
      } catch (e) {
        setErrorPuntos(e?.message ?? "No se pudieron cargar los puntos.");
        setPuntos([]);
      }
    };
    cargarPuntos();
  }, [recargarPuntos]);

  useEffect(() => {
    const onHashChange = () => setHashSearch(getHashSearch());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const queryParams = new URLSearchParams(hashSearch);
    const panel = queryParams.get("panel");
    const ciudad = queryParams.get("ciudad");
    const tag = queryParams.get("tag");
    const spotId = queryParams.get("spotId");

    // Si la URL viene con ciudad/tag/spot, sincronizamos el estado del mapa y de la búsqueda para que Inicio actúe también como destino profundo.
    if (ciudad) {
      setQuery(ciudad);
      setRadioActivo(false);
      const puntoDeCiudad = puntos.find((p) => p.ciudad?.toLowerCase().trim() === ciudad.toLowerCase().trim());
      if (puntoDeCiudad) {
        setCoordenadasNuevaObra(null);
        setPuntoFocoMapa(puntoDeCiudad);
        setPuntoSeleccionado(null);
      }
    }

    if (tag) {
      setQuery(tag);
      setRadioActivo(false);
      document.getElementById("navbar-search-input")?.focus();
    }

    if (spotId) {
      const spot = puntos.find((p) => String(p.id) === String(spotId));
      if (spot) {
        setQuery("");
        setRadioActivo(false);
        setCoordenadasNuevaObra(null);
        setPuntoFocoMapa(spot);
        setPuntoSeleccionado(spot);
      }
    }

    if (!panel) return;

    if (panel === "tags") {
      document.getElementById("navbar-search-input")?.focus();
    }

    const targetByPanel = {
      ciudades: "inicio-ciudades",
      tags: "inicio-tags",
      populares: "inicio-populares",
      about: "inicio-about",
      contacto: "inicio-contacto",
    };

    const targetId = targetByPanel[panel];
    if (!targetId) return;

    // Esperamos al siguiente frame para que el panel exista y pueda scrollearse con suavidad cuando se entra por hash.
    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [hashSearch, puntos]);

  useEffect(() => {
    const queryParams = new URLSearchParams(hashSearch);
    const rutaId = queryParams.get("rutaId");
    if (!rutaId || puntos.length === 0) {
      setPuntosDeLaRutaActiva([]);
      setNombreRutaActiva("");
      return;
    }

    const cargarRuta = async () => {
      try {
        const res = await fetch(`${baseAPI}/api/rutas/${rutaId}`);
        if (!res.ok) return;
        const rutaDTO = await res.json();
        setNombreRutaActiva(rutaDTO.nombre || "");
        setRadioActivo(false);
        // El backend devuelve nombres de puntos; aquí los reconciliamos con los puntos cargados para poder trazar y enfocar la ruta sobre el mapa.
        const coords = (rutaDTO.nombresPuntos || [])
          .map((nombre) => puntos.find((p) => p.nombre?.toLowerCase().trim() === nombre?.toLowerCase().trim()))
          .filter(Boolean);
        setPuntosDeLaRutaActiva(coords);
      } catch {}
    };
    cargarRuta();
  }, [hashSearch, puntos, baseAPI]);

  const puntosFiltrados = useMemo(() => {
    // Una ruta activa tiene prioridad total sobre el resto de filtros:cuando está trazándose, solo enseñamos sus puntos.
    if (puntosDeLaRutaActiva.length > 0) return puntosDeLaRutaActiva;
    return puntos.filter((p) => {
      const lat = Number(p.latitud);
      const lng = Number(p.longitud);
      if (radioActivo && miPosicionReal) {
        const d = calcularDistanciaKm(miPosicionReal.lat, miPosicionReal.lng, lat, lng);
        if (d > radioKm) return false;
      }
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return `${p.nombre || ""} ${p.ciudad || ""} ${p.autor || ""} ${p.tipo || ""} ${(Array.isArray(p.tags) ? p.tags.join(" ") : "")}`
        .toLowerCase()
        .includes(q);
    });
  }, [puntos, query, miPosicionReal, radioKm, radioActivo, puntosDeLaRutaActiva]);

  const puntosEnPantalla = useMemo(() => {
    if (!boundsMapa) return puntosFiltrados;

    const north = Number(boundsMapa.north);
    const south = Number(boundsMapa.south);
    const east = Number(boundsMapa.east);
    const west = Number(boundsMapa.west);

    if ([north, south, east, west].some((value) => Number.isNaN(value))) {
      return puntosFiltrados;
    }

    const cruzaAntimeridiano = west > east;

    return puntosFiltrados.filter((punto) => {
      const lat = Number(punto.latitud);
      const lng = Number(punto.longitud);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return false;

      const dentroLat = lat >= south && lat <= north;
      const dentroLng = cruzaAntimeridiano
        ? lng >= west || lng <= east
        : lng >= west && lng <= east;

      return dentroLat && dentroLng;
    });
  }, [puntosFiltrados, boundsMapa]);

  const ciudadesTop = useMemo(() => {
    const map = new globalThis.Map();
    // Agrupamos por ciudad para alimentar cards y accesos rápidos sin otra llamada al backend.
    puntos.forEach((p) => {
      const ciudad = p.ciudad?.trim();
      if (!ciudad) return;
      const key = ciudad.toLowerCase();
      const item = map.get(key) ?? { ciudad, total: 0, spots: [] };
      item.total += 1;
      item.spots.push(p);
      map.set(key, item);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [puntos]);

  const tagsTop = useMemo(() => {
    const map = new globalThis.Map();
    // Contamos tags en cliente porque ya vienen embebidos en cada punto.
    puntos.forEach((p) => {
      const tags = Array.isArray(p.tags) ? p.tags : [];
      tags.forEach((tag) => {
        const cleanTag = String(tag || "").trim();
        if (!cleanTag) return;
        const key = cleanTag.toLowerCase();
        const item = map.get(key) ?? { nombre: cleanTag, total: 0 };
        item.total += 1;
        map.set(key, item);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [puntos]);

  const spotsPopulares = useMemo(() => {
    return [...puntos]
      .sort((a, b) => {
        const metricasA = getSpotPopularityMetrics(a);
        const metricasB = getSpotPopularityMetrics(b);

        if (metricasA.notaMedia !== metricasB.notaMedia) {
          return metricasB.notaMedia - metricasA.notaMedia;
        }

        if (metricasA.totalValoraciones !== metricasB.totalValoraciones) {
          return metricasB.totalValoraciones - metricasA.totalValoraciones;
        }

        return String(a.nombre || "").localeCompare(String(b.nombre || ""));
      })
      .slice(0, 6);
  }, [puntos]);

  const ejecutarAccionProtegida = (accion) => {
    // Conservamos la acción intentada para reanudarla tras login sin obligar al usuario a repetir el gesto.
    if (!usuario) {
      setAccionPendiente(() => accion);
      setMostrarLogin(true);
      return;
    }
    accion();
  };

  const handleMapClickVacio = (e) => {
    const lat = e.detail.latLng?.lat;
    const lng = e.detail.latLng?.lng;
    if (!lat || !lng) return;
    ejecutarAccionProtegida(() => {
      setPuntoSeleccionado(null);
      setCoordenadasNuevaObra({ lat, lng });
    });
  };

  const handleSalirRutaActiva = () => {
    const ciudadRuta = puntosDeLaRutaActiva[0]?.ciudad?.trim?.() || "";
    const puntoReferencia = puntosDeLaRutaActiva[0] || null;
    // Al salir de la ruta mantenemos el contexto de ciudad en vez de volver a la ubicación real del usuario.
    setPuntosDeLaRutaActiva([]);
    setNombreRutaActiva("");
    setRadioActivo(false);
    setQuery(ciudadRuta);
    setPuntoSeleccionado(null);
    setCoordenadasNuevaObra(null);
    window.location.hash = ciudadRuta
      ? `/inicio?panel=ciudades&ciudad=${encodeURIComponent(ciudadRuta)}`
      : "/inicio";
    window.requestAnimationFrame(() => {
      setPuntoFocoMapa(puntoReferencia ? { ...puntoReferencia } : null);
    });
  };

  const handleToggleRadio = (activo) => {
    setRadioActivo(activo);
    if (activo) {
      setQuery("");
      setPuntoFocoMapa(null);
      setPuntoSeleccionado(null);
    }
  };

  const handleSeleccionarCiudadTop = (ciudad) => {
    setQuery(ciudad);
    setRadioActivo(false);
    const puntoDeCiudad = puntos.find((p) => p.ciudad?.toLowerCase().trim() === ciudad?.toLowerCase().trim());
    if (puntoDeCiudad) {
      setCoordenadasNuevaObra(null);
      setPuntoFocoMapa(puntoDeCiudad);
      setPuntoSeleccionado(null);
    }
  };

  const handleSeleccionarTagTop = (tag) => {
    setQuery(tag);
    setRadioActivo(false);
  };

  const handleSeleccionarSpotLista = (spot) => {
    setCoordenadasNuevaObra(null);
    setPuntoFocoMapa(spot);
    setPuntoSeleccionado(spot);
  };

  const handleSeleccionarSpotMapa = (spot) => {
    setCoordenadasNuevaObra(null);
    setPuntoFocoMapa(null);
    setPuntoSeleccionado(spot);
  };

  const handleVolverAMiUbicacion = () => {
    if (!miPosicionReal) return;
    // Este botón sí reinicia el modo ruta y fuerza recentrado explícito.
    setPuntosDeLaRutaActiva([]);
    setNombreRutaActiva("");
    setPuntoFocoMapa(null);
    setPuntoSeleccionado(null);
    setCoordenadasNuevaObra(null);
    setRecenterToUserSignal((value) => value + 1);
    window.location.hash = "/inicio";
  };

  const handleLoginSuccess = (usuarioLogueado) => {
    // El modal de login puede devolver una sesión admin o user y cada una tiene un destino distinto dentro del front.
    if (usuarioLogueado?.role === "admin") {
      setMostrarLogin(false);
      setAccionPendiente(null);
      window.location.hash = "/admin/obras";
      return;
    }
    setUsuario(usuarioLogueado);
    setMostrarLogin(false);
    if (accionPendiente) {
      accionPendiente();
      setAccionPendiente(null);
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-100">
      {/* Cabecera flotante: navegación principal, búsqueda y accesos rápidos */}
      <NavBar
        currentPath="/inicio"
        onNavigate={(target) => {
          window.location.hash = target;
        }}
        query={query}
        onQueryChange={setQuery}
        routeName={nombreRutaActiva}
        usuario={usuario}
      />

      {/* Panel lateral/escritorio y bottom sheet móvil con filtros, listas y destacados */}
      <Aside
        nombreRutaActiva={nombreRutaActiva}
        onSalirRutaActiva={handleSalirRutaActiva}
        radioActivo={radioActivo}
        radioKm={radioKm}
        onToggleRadio={handleToggleRadio}
        onRadioChange={setRadioKm}
        ciudadesTop={ciudadesTop}
        onSeleccionarCiudadTop={handleSeleccionarCiudadTop}
        tagsTop={tagsTop}
        onSeleccionarTagTop={handleSeleccionarTagTop}
        spotsPopulares={spotsPopulares}
        spots={puntosEnPantalla}
        selectedSpotId={puntoSeleccionado?.id}
        onSpotClick={handleSeleccionarSpotLista}
        errorPuntos={errorPuntos}
        mobileHidden={Boolean(puntoSeleccionado || coordenadasNuevaObra)}
      />

      {/* Lienzo principal: mapa, puntos, rutas trazadas y formularios contextuales */}
      <InicioMap
        miPosicionReal={miPosicionReal}
        recenterToUserSignal={recenterToUserSignal}
        radioActivo={radioActivo}
        puntosFiltrados={puntosFiltrados}
        puntosDeLaRutaActiva={puntosDeLaRutaActiva}
        puntoFocoMapa={puntoFocoMapa}
        puntoSeleccionado={puntoSeleccionado}
        setPuntoSeleccionado={setPuntoSeleccionado}
        coordenadasNuevaObra={coordenadasNuevaObra}
        setCoordenadasNuevaObra={setCoordenadasNuevaObra}
        usuario={usuario}
        setMostrarLogin={setMostrarLogin}
        onNuevoPuntoGuardado={() => setRecargarPuntos((v) => v + 1)}
        onSpotEnMapaClick={handleSeleccionarSpotMapa}
        onMapClickVacio={handleMapClickVacio}
        onBoundsChange={setBoundsMapa}
      />

      {miPosicionReal ? (
        <>
          {/* Botón flotante para recuperar el foco en la ubicación real del usuario */}
          <button
          type="button"
          onClick={handleVolverAMiUbicacion}
          className="absolute bottom-52 right-11 z-58 rounded-full border border-white/80 bg-linear-to-r from-[#ebfcc8]/95 to-white/96 px-4 py-2 text-xs font-bold text-slate-800 shadow-[0_16px_34px_rgba(15,23,42,0.18)] backdrop-blur-xl transition hover:brightness-[0.99] sm:bottom-6 sm:right-13"
        >
          Mi ubicacion
          </button>
        </>
      ) : null}

      {mostrarLogin && (
        <>
          {/* Modal de autenticación cuando una acción del mapa requiere sesión */}
          <Login
          onLoginSuccess={handleLoginSuccess}
          onCerrar={() => {
            setMostrarLogin(false);
            setAccionPendiente(null);
          }}
        />
        </>
      )}
    </div>
  );
}
