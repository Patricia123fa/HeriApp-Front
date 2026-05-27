const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/usuarios`;

const readErrorMessage = async (res, fallback) => {
  try {
    const data = await res.json();
    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  } catch {
    // Ignore parsing errors and fallback below.
  }
  return fallback;
};

const tryLoginRequest = async (requestFactory) => {
  try {
    const res = await requestFactory();
    if (res.ok) return res;
    const msg = await readErrorMessage(res, "");
    return { res, msg };
  } catch (error) {
    return {
      networkError: true,
      msg:
        error?.message ||
        "No se pudo conectar con la API. Revisa que el backend esté activo y CORS permita http://localhost:5173.",
    };
  }
};

export const usuarioService = {
  getAll: async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener usuarios");
    return res.json();
  },

  getById: async (id) => {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error(`Error al obtener usuario ${id}`);
    return res.json();
  },

  register: async (usuario) => {
    const res = await fetch(`${API}/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuario),
    });
    if (!res.ok) throw new Error("Error al registrar usuario");
    return res.json();
  },

  login: async (identificador, contrasenia) => {
    const id = String(identificador ?? "").trim();
    const pass = String(contrasenia ?? "");
    const candidates = [
      () =>
        fetch(`${API}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identificador: id, contrasenia: pass }),
        }),
      () =>
        fetch(`${API}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identificador: id, password: pass }),
        }),
      () =>
        fetch(`${API}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: id, username: id, contrasenia: pass, password: pass }),
        }),
      () => {
        const query = `identificador=${encodeURIComponent(id)}&contrasenia=${encodeURIComponent(pass)}`;
        return fetch(`${API}/login?${query}`, { method: "POST" });
      },
    ];

    let lastStatus = null;
    let lastMsg = "";

    for (const candidate of candidates) {
      const result = await tryLoginRequest(candidate);
      if (result?.ok) return result.json();
      if (result?.networkError) throw new Error(result.msg);
      lastStatus = result?.res?.status ?? lastStatus;
      lastMsg = result?.msg || lastMsg;
      if (result?.res?.status === 401 || result?.res?.status === 403) break;
    }

    throw new Error(lastMsg || `No se pudo iniciar sesión (HTTP ${lastStatus ?? "?"}) en ${API}/login`);
  },

  update: async (id, datosNuevos) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosNuevos),
    });
    if (!res.ok) throw new Error(`Error al actualizar usuario ${id}`);
    return res.json();
  },

  remove: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar usuario ${id}`);
    return true;
  },
};
