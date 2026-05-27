import { useMemo, useState, useEffect } from "react";
import { APIProvider, Map, Marker, InfoWindow } from "@vis.gl/react-google-maps"; // 👈 Importamos InfoWindow
import { puntoService } from "../services/puntoService";
import Login from "./Login";

const mapContainer = { width: "100%", height: "100vh" };
const gijon = { lat: 43.5452, lng: -5.6619 };
const API_KEY = "AIzaSyCYIKJhBAN3jSuLXcJG_uX8VO48JOzQG90";

export default function Inicio() {
  const [puntos, setPuntos] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 980);

  // --- NUEVO ESTADO: Guarda el pin en el que se ha hecho clic ---
  const [puntoSeleccionado, setPuntoSeleccionado] = useState(null);

  // --- ESTADOS DE AUTENTICACIÓN ---
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem("usuarioActual");
    return guardado ? JSON.parse(guardado) : null;
  });
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [accionPendiente, setAccionPendiente] = useState(null); 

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
  }, []);

  const puntosFiltrados = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return puntos;
    return puntos.filter((p) =>
      `${p.nombre || ""} ${p.ciudad || ""} ${p.autor || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [puntos, query]);

  const ciudades = useMemo(() => {
    const set = new Set();
    puntos.forEach((p) => {
      if (p.ciudad?.trim()) set.add(p.ciudad.trim());
    });
    return Array.from(set);
  }, [puntos]);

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

  const handleLogout = () => {
    localStorage.removeItem("usuarioActual");
    localStorage.removeItem("usuarioId");
    setUsuario(null);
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

        {/* ... (El resto del buscador y carrusel que modificamos antes queda igual) ... */}
        <section className="mb-6 bg-slate-50/50 border border-slate-200 p-4 rounded-2xl">
          <input
            type="text"
            placeholder="Buscar obra, autor, ciudad..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm shadow-sm placeholder:text-slate-400"
          />
        </section>
      </aside>

      {/* CONTENEDOR DEL MAPA */}
      <main className="w-full h-full absolute inset-0 z-10">
        <APIProvider apiKey={API_KEY}>
          <Map style={mapContainer} defaultCenter={gijon} defaultZoom={13} gestureHandling="greedy">
            
            {/* RENDERIZADO DE LOS MARCADORES */}
            {puntosFiltrados.map((p) => {
              const lat = Number(p.latitud);
              const lng = Number(p.longitud);
              if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
              
              return (
                <Marker
                  key={p.id}
                  position={{ lat, lng }}
                  title={p.nombre || "Spot"}
                  onClick={() => {
                    // Protegemos la visualización detallada: exige login
                    ejecutarAccionProtegida(() => {
                      setPuntoSeleccionado(p); // Al hacer clic, guardamos la obra activa
                    });
                  }}
                />
              );
            })}

            {/* --- VENTANA DE INFORMACIÓN (INFOWINDOW) --- */}
            {puntoSeleccionado && (
              <InfoWindow
                position={{
                  lat: Number(puntoSeleccionado.latitud),
                  lng: Number(puntoSeleccionado.longitud),
                }}
                onCloseClick={() => setPuntoSeleccionado(null)} // Cierra la ventana
              >
                {/* Tarjeta de información estilada con Tailwind */}
                <div className="p-2 max-w-60 font-sans text-slate-800">
                  <span className="inline-block text-[9px] font-extrabold uppercase tracking-wider bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded mb-1.5">
                    {puntoSeleccionado.tipo || "Arte Urbano"}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 leading-tight mb-1">
                    {puntoSeleccionado.nombre || "Sin nombre"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium line-clamp-3 mb-2">
                    {puntoSeleccionado.descripcion || "Sin descripción disponible."}
                  </p>
                  <div className="border-t border-slate-100 pt-1.5 flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                    <span>📍 {puntoSeleccionado.ciudad}</span>
                    <span>{puntoSeleccionado.fecha ? `Año ${puntoSeleccionado.fecha}` : ""}</span>
                  </div>
                </div>
              </InfoWindow>
            )}

          </Map>
        </APIProvider>
      </main>

      {/* MODAL DE LOGIN */}
      {mostrarLogin && (
        <Login 
          onLoginSuccess={handleLoginExitoso} 
          onCerrar={() => {
            setMostrarLogin(false);
            setAccionPendiente(null);
          }} 
        />
      )}

    </div>
  );
}
