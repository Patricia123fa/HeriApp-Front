import { useState } from "react";
import { usuarioService } from "../services/usuarioService";

export default function Login({ onLoginSuccess, onCerrar }) {
  const [esLogin, setEsLogin] = useState(true);
  const [form, setForm] = useState({
    identificador: "",
    contrasenia: "",
    nombre: "",
    apellido: "",
    username: "",
    email: ""
  });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setCargando(true);

    try {
      if (esLogin) {
        const usuario = await usuarioService.login(form.identificador, form.contrasenia);
        
        // 🛠️ DETECTAMOS EL ID REAL DE FORMA SEGURA:
        // Buscamos usuario.id, o si viene dentro de su perfil (usuario.perfil.id), o un fallback.
        const idReal = usuario?.id || (usuario?.perfil && usuario?.perfil.id);

        if (!idReal) {
          console.warn("Advertencia: El backend no devolvió un ID numérico en el UsuarioDTO.");
        }

        // Guardamos estrictamente el identificador numérico o el username como último recurso
        localStorage.setItem("usuarioId", String(idReal || usuario?.username || ""));
        localStorage.setItem("usuarioActual", JSON.stringify(usuario));
        
        onLoginSuccess?.(usuario);
      } else {
        await usuarioService.register({
          nombre: form.nombre,
          apellido: form.apellido,
          username: form.username,
          email: form.email,
          contrasenia: form.contrasenia
        });
        alert("¡Usuario creado con éxito! Ya puedes iniciar sesión en HERI.");
        setEsLogin(true);
      }
    } catch (e) {
      setError(e?.message || "Ocurrió un error en la autenticación");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-9999 p-4 backdrop-blur-xs">
      <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl border border-slate-200 font-sans">
        
        {/* Cabecera */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-black text-slate-800">
            {esLogin ? "Iniciar sesión" : "Crear cuenta"}
          </h2>
          {onCerrar && (
            <button 
              type="button" 
              onClick={onCerrar} 
              className="text-slate-400 hover:text-slate-600 text-sm font-bold transition-colors cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Tabs Selector */}
        <div className="flex border-b border-slate-100 mb-5">
          <button
            type="button"
            onClick={() => setEsLogin(true)}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              esLogin ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setEsLogin(false)}
            className={`flex-1 pb-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              !esLogin ? "text-blue-600 border-b-2 border-blue-600" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Registro
          </button>
        </div>

        {/* Formulario Dinámico */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {!esLogin && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="nombre"
                  placeholder="Nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-700"
                />
                <input
                  name="apellido"
                  placeholder="Apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-700"
                />
              </div>
              <input
                name="username"
                placeholder="Nombre de usuario (Username)"
                value={form.username}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-700"
              />
              <input
                name="email"
                type="email"
                placeholder="Correo electrónico"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-700"
              />
            </>
          )}

          {esLogin && (
            <input
              name="identificador"
              placeholder="Email o Username"
              value={form.identificador}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-700"
            />
          )}

          <input
            name="contrasenia"
            type="password"
            placeholder="Contraseña"
            value={form.contrasenia}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs font-medium text-slate-700"
          />

          {error && (
            <div className="p-2.5 text-[11px] bg-red-50 text-red-600 font-semibold rounded-lg border border-red-100">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-xl transition-colors text-xs disabled:bg-slate-300 disabled:cursor-not-allowed shadow-sm cursor-pointer"
          >
            {cargando ? "Procesando..." : esLogin ? "Entrar en HERI" : "Completar Registro"}
          </button>
        </form>
      </div>
    </div>
  );
}