import { useState } from "react";
import { usuarioService } from "../services/usuarioService";
import handCelebratesBottomRight from "../assets/hand-celebrates-bottom-right.png";
import handCelebratesTopLeft from "../assets/hand-celebrates-top-left.png";

export default function Login({ onLoginSuccess, onCerrar }) {
  const [esLogin, setEsLogin] = useState(true);
  const [form, setForm] = useState({
    identificador: "",
    contrasenia: "",
    nombre: "",
    apellido: "",
    username: "",
    email: "",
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
        const authResult = await usuarioService.login(form.identificador, form.contrasenia);

        if (!authResult || typeof authResult !== "object") {
          throw new Error("La API devolvio una respuesta de login no valida.");
        }
        const role = String(authResult?.role || "").toLowerCase();
        localStorage.setItem("authRole", role || "user");

        if (role === "admin") {
          // La sesión admin se guarda solo por pestaña para no persistir credenciales sensibles más allá de la sesión actual.
          localStorage.removeItem("usuarioActual");
          localStorage.removeItem("usuarioId");
          localStorage.removeItem("adminIdentificador");
          localStorage.removeItem("adminPassword");
          sessionStorage.setItem("adminIdentificador", form.identificador);
          sessionStorage.setItem("adminPassword", form.contrasenia);
          onLoginSuccess?.({
            role: "admin",
            usuario: null,
          });
          return;
        }

        const usuario = authResult?.usuario ?? authResult;
        const idReal = usuario?.id;
        if (!idReal) {
          throw new Error("El backend no devolvio un id de usuario valido.");
        }

        // El front depende de usuarioId numérico para perfil, valoraciones y rutas.
        localStorage.removeItem("adminIdentificador");
        localStorage.removeItem("adminPassword");
        sessionStorage.removeItem("adminIdentificador");
        sessionStorage.removeItem("adminPassword");
        localStorage.setItem("usuarioId", String(idReal));
        localStorage.setItem("usuarioActual", JSON.stringify(usuario));
        localStorage.setItem("authRole", "user");
        onLoginSuccess?.(usuario);
      } else {
        // Registro simple: al completarlo devolvemos al modo login sin autenticar automáticamente al usuario.
        await usuarioService.register({
          nombre: form.nombre,
          apellido: form.apellido,
          username: form.username,
          email: form.email,
          contrasenia: form.contrasenia,
        });
        alert("Usuario creado con exito. Ya puedes iniciar sesion.");
        setEsLogin(true);
      }
    } catch (e) {
      setError(e?.message || "Ocurrio un error en la autenticacion");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      {/* Caja modal: pieza central de auth con fondo limpio y decoración superior */}
      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 pt-24 shadow-2xl">
        <img
          src={esLogin ? handCelebratesBottomRight : handCelebratesTopLeft}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 z-0 opacity-100 ${
            esLogin ? "left-1/2 w-44 -translate-x-1/2" : "left-1/2 w-32 -translate-x-1/2"
          }`}
        />

        <div className="relative z-10 mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-800">
            {esLogin ? "Iniciar sesion" : "Crear cuenta"}
          </h2>
          {onCerrar && (
            <button
              type="button"
              onClick={onCerrar}
              className="cursor-pointer text-sm font-bold text-slate-400 transition-colors hover:text-slate-600"
            >
              x
            </button>
          )}
        </div>

        {/* Pestañas visuales para alternar entre login y registro sin salir del modal */}
        <div className="relative z-10 mb-5 flex border-b border-slate-100">
          <button
            type="button"
            onClick={() => setEsLogin(true)}
            className={`flex-1 cursor-pointer pb-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              esLogin ? "border-b-2 border-blue-600 text-blue-600" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setEsLogin(false)}
            className={`flex-1 cursor-pointer pb-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              !esLogin ? "border-b-2 border-blue-600 text-blue-600" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Registro
          </button>
        </div>

        {/* Formulario único: cambia los campos visibles según el modo activo */}
        <form onSubmit={handleSubmit} className="relative z-10 space-y-3">
          {!esLogin && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="nombre"
                  placeholder="Nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  name="apellido"
                  placeholder="Apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <input
                name="username"
                placeholder="Nombre de usuario (Username)"
                value={form.username}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                name="email"
                type="email"
                placeholder="Correo electronico"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          )}

          <input
            name="contrasenia"
            type="password"
            placeholder="Contrasena"
            value={form.contrasenia}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {error && (
            <div className="rounded-lg border border-red-100 bg-red-50 p-2.5 text-[11px] font-semibold text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="mt-4 w-full cursor-pointer rounded-xl bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_14px_28px_rgba(181,152,226,0.24)] transition hover:brightness-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cargando ? "Procesando..." : esLogin ? "Entrar en HERI" : "Completar Registro"}
          </button>
        </form>
      </div>
    </div>
  );
}
