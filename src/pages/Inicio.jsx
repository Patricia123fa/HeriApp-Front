import { useMemo, useState, useEffect } from "react";
// 🛠️ Unificamos todas las importaciones de Google Maps en una sola línea limpia
import { APIProvider, Map, Marker, InfoWindow, useMap } from "@vis.gl/react-google-maps";
import { puntoService } from "../services/puntoService";
import { calcularDistanciaKm } from "../utils/distancia"; 
import Login from "./Login";
import ValoracionComponente from "../components/ValoracionComponente";

const mapContainer = { width: "100%", height: "100vh" };
const API_KEY = "AIzaSyCYIKJhBAN3jSuLXcJG_uX8VO48JOzQG90";

// Una posición por si acaso el usuario no activa el GPS (Madrid en este caso)
const posicionEmergencia = { lat: 40.4167, lng: -3.7037 };

// 🧭 COMPONENTE INVISIBLE: Mueve la cámara SOLO la primera vez que te localiza, luego te suelta
function ActualizadorCamara({ posicion }) {
  const map = useMap(); 
  const [haViajado, setHaViajado] = useState(false); 

  useEffect(() => {
    if (map && posicion && !haViajado) {
      map.panTo(posicion); 
      setHaViajado(true); // Se cierra el cerrojo para darte libertad total de movimiento
    }
  }, [map, posicion, haViajado]);

  return null; 
}

export default function Inicio() { 
  const [puntos, setPuntos] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 980);
  const [recargarPuntos, setRecargarPuntos] = useState(0);

  const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);
  const [coordenadasNuevaObra, setCoordenadasNuevaObra] = useState(null);

  // --- ESTADOS PARA TU UBICACIÓN Y EL FILTRO DE KM ---
  const [miPosicionReal, setMiPosicionReal] = useState(null); 
  const [radioKm, setRadioKm] = useState(5); 

  // --- ESTADOS DE AUTENTICACIÓN ---
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuarioActual");
    return guardado ? JSON.parse(guardado) : null;
  });
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [accionPendiente, setAccionPendiente] = useState(null); 

  // --- 📍 Pide permiso al navegador para usar tu GPS real ---
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (posicion) => {
          const misCoordenadas = {
            lat: posicion.coords.latitude,
            lng: posicion.coords.longitude,
          };
          setMiPosicionReal(misCoordenadas); // Guardamos tus coordenadas para medir distancias
        },
        () => {
          console.warn("No se pudo acceder al GPS. Usando ubicación por defecto.");
        }
      );
    }
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 980);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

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
  }, [recargarPuntos]);

  // --- 🔍 FILTRADO INTELIGENTE POR DISTANCIA Y TEXTO ---
  const puntosFiltrados = useMemo(() => {
    return puntos.filter((p) => {
      const latPunto = Number(p.latitud);
      const lngPunto = Number(p.longitud);
      
      if (miPosicionReal) {
        const distanciaAPunto = calcularDistanciaKm(
          miPosicionReal.lat,
          miPosicionReal.lng,
          latPunto,
          lngPunto
        );
        if (distanciaAPunto > radioKm) return false;
      }

      const q = query.trim().toLowerCase();
      if (!q) return true;
      return `${p.nombre || ""} ${p.ciudad || ""} ${p.autor || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [puntos, query, miPosicionReal, radioKm]);

  const ejecutarAccionProtegida = (callback) => {
    if (!usuario) {
      setAccionPendiente(() => callback);
      setMostrarLogin(true);
    } else {
      callback();
    }
  };

  const handleLoginExitoso = (usuarioLogueado) => {
    setUsuario(usuarioLogueado);
    setMostrarLogin(false);
    if (accionPendiente) {
      accionPendiente();
      setAccionPendiente(null);
    }
  };

  const handleMapClick = (e) => {
    const lat = e.detail.latLng?.lat;
    const lng = e.detail.latLng?.lng;

    if (!lat || !lng) return;

    ejecutarAccionProtegida(() => {
      setPuntoSeleccionado(null);
      setCoordenadasNuevaObra({ lat, lng });
    });
  };

  return (
    <div className="relative w-full h-screen font-sans overflow-hidden bg-[#f5f7fb]">
      
      {/* MENÚ LATERAL ASIDE (HERI) */}
      <aside 
        className={`absolute top-0 left-0 h-full bg-white/95 backdrop-blur-sm border-r border-slate-200 p-6 overflow-y-auto transition-all duration-300 z-50 shadow-xl ${
          isMobile ? "w-full" : "w-115"
        }`}
      >
        <header className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-md shadow-blue-200">
              H
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900">
              HERI
            </h1>
          </div>
          <p className="text-sm text-slate-500 font-semibold tracking-wide uppercase">
            Human Routes, Real Culture
          </p>
        </header>

        {/* SELECTOR DE KILÓMETROS */}
        <section className="mb-4 bg-blue-50/50 border border-blue-100 p-4 rounded-2xl">
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs font-bold text-blue-900 uppercase tracking-wider">
              📍 Radio de exploración
            </label>
            <span className="text-xs font-black bg-blue-600 text-white px-2 py-0.5 rounded-lg shadow-sm">
              {radioKm} km
            </span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="20" 
            value={radioKm} 
            onChange={(e) => setRadioKm(Number(e.target.value))}
            className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer mt-2"
          />
          <p className="text-[11px] text-slate-500 mt-1 font-medium">
            {miPosicionReal 
              ? `Mostrando spots de arte urbano hasta a ${radioKm} km de ti.` 
              : "Buscando tu ubicación GPS para filtrar por cercanía..."}
          </p>
        </section>

        {usuario && (
          <div className="mb-4 p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-semibold animate-pulse">
            💡 Consejo HERI: Haz clic en cualquier parte vacía del mapa para registrar una nueva obra en tu posición.
          </div>
        )}

        <section className="mb-6 bg-slate-50/50 border border-slate-200 p-4 rounded-2xl">
          <input
            type="text"
            placeholder="Buscar obra, autor, ciudad..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm placeholder:text-slate-400"
          />
        </section>

        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
          Spots encontrados ({puntosFiltrados.length})
        </div>
      </aside>

      {/* CONTENEDOR DEL MAPA */}
      <main className="w-full h-full absolute inset-0 z-10">
        <APIProvider apiKey={API_KEY}>
          <Map 
            style={mapContainer} 
            defaultCenter={posicionEmergencia} // 👈 CORREGIDO: Usamos defaultCenter para liberar las esposas de React
            defaultZoom={13} 
            gestureHandling="greedy"
            onClick={handleMapClick}
          >
            
            {/* 🧭 Mueve la cámara una sola vez al cargar la ubicación real, luego te deja moverte */}
            {miPosicionReal && <ActualizadorCamara posicion={miPosicionReal} />}

            {puntosFiltrados.map((p) => {
              const lat = Number(p.latitud);
              const lng = Number(p.longitud);
              if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
              
              return (
                <Marker
                  key={p.id}
                  position={{ lat, lng }}
                  title={p.nombre || "Spot"}
                  onClick={(e) => {
                    e.stop(); 
                    setCoordenadasNuevaObra(null);
                    setPuntoSeleccionado(p); 
                  }}
                />
              );
            })}

            {puntoSeleccionado && (
              <InfoWindow
                position={{
                  lat: Number(puntoSeleccionado.latitud),
                  lng: Number(puntoSeleccionado.longitud),
                }}
                onCloseClick={() => setPuntoSeleccionado(null)}
              >
                <div className="p-2 max-w-60 font-sans text-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{puntoSeleccionado.nombre}</h3>
                  <p className="text-xs text-slate-500 line-clamp-3 mb-2">{puntoSeleccionado.descripcion}</p>

                  {usuario ? (
                    <ValoracionComponente 
                      puntoId={puntoSeleccionado.id} 
                      onValoracionOk={() => setPuntoSeleccionado(null)}
                    />
                  ) : (
                    <p className="text-[11px] text-slate-400 italic text-center border-t border-slate-100 pt-2 mt-2">
                      🔑 <span className="underline cursor-pointer text-blue-600 font-semibold" onClick={() => setMostrarLogin(true)}>Inicia sesión</span> para valorar esta obra.
                    </p>
                  )}
                </div>
              </InfoWindow>
            )}

            {coordenadasNuevaObra && (
              <InfoWindow
                position={coordenadasNuevaObra}
                onCloseClick={() => setCoordenadasNuevaObra(null)}
              >
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const nombreObra = e.target.nombreObra.value;
                    const ciudadObra = e.target.ciudadObra.value;
                    
                    try {
                      await puntoService.create({
                        nombre: nombreObra,
                        ciudad: ciudadObra,
                        pais: "España",
                        latitud: coordenadasNuevaObra.lat,
                        longitud: coordenadasNuevaObra.lng
                      });
                      
                      alert("¡Obra añadida con éxito al catálogo de HERI!");
                      setCoordenadasNuevaObra(null);
                      setRecargarPuntos(prev => prev + 1);
                    } catch (err) {
                      alert("Error al guardar la obra");
                    }
                  }}
                  className="p-2 w-56 font-sans text-slate-800 flex flex-col gap-2"
                >
                  <h3 className="text-xs font-bold text-slate-900 border-b pb-1">
                    ➕ Registrar obra en HERI
                  </h3>
                  <input name="nombreObra" placeholder="Nombre del mural/obra" required className="w-full px-2 py-1 text-xs border border-slate-300 rounded" />
                  <input name="ciudadObra" placeholder="Ciudad" required className="w-full px-2 py-1 text-xs border border-slate-300 rounded" />
                  <button type="submit" className="w-full bg-blue-600 text-white text-xs py-1.5 rounded font-bold hover:bg-blue-700">
                    Guardar Punto
                  </button>
                </form>
              </InfoWindow>
            )}

          </Map>
        </APIProvider>
      </main>

      {mostrarLogin && (
        <Login onLoginSuccess={handleLoginExitoso} onCerrar={() => { setMostrarLogin(false); setAccionPendiente(null); }} />
      )}

    </div>
  );
}