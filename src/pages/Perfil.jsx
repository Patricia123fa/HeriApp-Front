import { useState, useEffect } from "react";
import { usuarioService } from "../services/usuarioService";

export default function Perfil() {
  // 1. Datos de respaldo inmediatos (lo que guardó el Login)
  const [usuarioSesion, setUsuarioSesion] = useState(() => {
    const datos = localStorage.getItem("usuarioActual");
    return datos ? JSON.parse(datos) : null;
  });

  // 2. Estados para los inputs del formulario
  const [nombre, setNombre] = useState(usuarioSesion?.nombre || "");
  const [apellido, setApellido] = useState(usuarioSesion?.apellido || "");
  const [username, setUsername] = useState(usuarioSesion?.username || "");
  const [nuevaBio, setNuevaBio] = useState(usuarioSesion?.bio || "");
  
  const [error, setError] = useState(null);
  const [mensajeOK, setMensajeOK] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const usuarioId = localStorage.getItem("usuarioId");

  // 3. EFECTO: Trae los datos de la BD y los mapea correctamente según tu backend
  useEffect(() => {
    if (!usuarioId || usuarioId === "undefined" || usuarioId === "null") {
      setError("No se detectó un ID de usuario válido.");
      setCargando(false);
      return;
    }

    const cargarDatosFrescos = async () => {
      try {
        setError(null);
        const data = await usuarioService.getById(usuarioId);
        
        if (data) {
          // Si el backend devuelve nombre/apellido los usamos, si no, dejamos los de la sesión
          if (data.nombre) setNombre(data.nombre);
          if (data.apellido) setApellido(data.apellido);
          if (data.username) setUsername(data.username);
          
          // 🔍 AQUÍ ESTÁ EL TRUCO DE LA BIO:
          // Tu backend puede devolver la bio directa o dentro del objeto 'perfil'
          if (data.bio) {
            setNuevaBio(data.bio);
          } else if (data.perfil?.bio) {
            setNuevaBio(data.perfil.bio);
          }
        }
      } catch (err) {
        console.error("Error cargando datos frescos:", err);
        // No bloqueamos la pantalla si falla la red, dejamos que use los datos de la sesión
      } finally {
        setCargando(false);
      }
    };

    cargarDatosFrescos();
  }, [usuarioId]);

  // 4. Función para cerrar sesión directamente desde aquí
  const handleLogout = () => {
    localStorage.removeItem("usuarioActual");
    localStorage.removeItem("usuarioId");
    setUsuarioSesion(null);
  };

  // 5. Guardar cambios en la Base de Datos
  const handleGuardar = async (e) => {
    e.preventDefault();
    setError(null);
    setMensajeOK(null);
    setGuardando(true);

    try {
      // Enviamos el JSON con la estructura exacta que espera tu UsuarioController.java
      const usuarioEditadoDTO = await usuarioService.update(usuarioId, {
        nombre: nombre,
        apellido: apellido,
        username: username,
        contrasenia: "", 
        perfil: { 
          bio: nuevaBio // Se envía anidado dentro de 'perfil' para tu backend
        }
      });

      // Sincronizamos el localStorage para futuros accesos
      const extraeBio = usuarioEditadoDTO?.bio || usuarioEditadoDTO?.perfil?.bio || nuevaBio;
      const usuarioActualizado = { 
        ...usuarioSesion, 
        nombre: usuarioEditadoDTO?.nombre || nombre,
        apellido: usuarioEditadoDTO?.apellido || apellido,
        username: usuarioEditadoDTO?.username || username,
        bio: extraeBio
      };
      
      setUsuarioSesion(usuarioActualizado);
      localStorage.setItem("usuarioActual", JSON.stringify(usuarioActualizado));

      setMensajeOK("¡Perfil guardado y sincronizado con la base de datos!");
    } catch (err) {
      setError(err?.message || "Error al intentar guardar los cambios.");
    } finally {
      setGuardando(false);
    }
  };

  if (!usuarioSesion) {
    return (
      <div className="min-h-screen bg-[#f5f7fb] flex items-center justify-center p-4">
        <div className="p-5 max-w-sm w-full bg-white border border-slate-200 rounded-2xl shadow-sm text-center">
          <p className="text-sm font-bold text-red-600 mb-1">🔒 Sesión Cerrada</p>
          <p className="text-xs text-slate-500 mb-4">Inicia sesión de nuevo para acceder.</p>
          <button 
            onClick={() => window.location.href = "/"} 
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-4 rounded-xl transition-colors cursor-pointer"
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative">
        
        <button
          type="button"
          onClick={handleLogout}
          className="absolute top-4 right-4 text-[11px] font-bold bg-red-50 text-red-600 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
        >
          Cerrar sesión
        </button>

        <header className="text-center mb-6 mt-2">
          <div className="w-16 h-16 bg-blue-600 text-white font-black text-2xl rounded-full flex items-center justify-center mx-auto mb-2 shadow-md shadow-blue-100">
            {username ? username.charAt(0).toUpperCase() : "H"}
          </div>
          <h1 className="text-xl font-black text-slate-800">@{username || "usuario"}</h1>
          <p className="text-xs text-slate-400 font-medium">Editor de Perfil HERI</p>
        </header>

        {error && <div className="p-3 mb-4 text-xs bg-red-50 text-red-600 rounded-xl border border-red-100 font-semibold">⚠️ {error}</div>}
        {mensajeOK && <div className="p-3 mb-4 text-xs bg-emerald-50 text-emerald-600 rounded-xl border border-red-100 font-semibold">✅ {mensajeOK}</div>}

        <form onSubmit={handleGuardar} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nombre</label>
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700" />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Apellido</label>
              <input type="text" value={apellido} onChange={(e) => setApellido(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700" />
            </div>
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700" />
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Biografía</label>
            <textarea value={nuevaBio} onChange={(e) => setNuevaBio(e.target.value)} rows="3" className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-700" maxLength="255" />
          </div>

          <button type="submit" disabled={guardando} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-sm">
            {guardando ? "Guardando cambios..." : "Guardar Perfil"}
          </button>
        </form>
      </div>
    </div>
  );
}