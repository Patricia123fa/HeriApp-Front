const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/usuarios`;
const API_FALLBACK = "/api/usuarios";
const AUTH_API = `${String(BASE).replace(/\/$/, "")}/api/auth`;
const AUTH_API_FALLBACK = "/api/auth";
const API_BASES = [API_FALLBACK, API];
const AUTH_BASES = [AUTH_API_FALLBACK, AUTH_API];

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

const postJsonWithFallback = async (path, body) => {
  const endpoints = API_BASES.map((base) => `${base}${path}`);
  let lastError = "";
  let networkErrorMsg = "";

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) return res;
      const fallback =
        res.status === 409
          ? "El email o el nombre de usuario ya estan en uso."
          : res.status === 403
            ? "La API ha rechazado la operacion. Revisa permisos o reglas del backend."
            : res.status === 400
              ? "La solicitud fue rechazada por la API. Revisa validaciones de datos o si el backend exige un formato concreto."
              : `Error HTTP ${res.status}`;
      lastError = await readErrorMessage(res, fallback);
    } catch (error) {
      const rawMsg = String(error?.message ?? "").toLowerCase();
      const isGenericFetchError = rawMsg.includes("failed to fetch") || rawMsg.includes("networkerror");
      networkErrorMsg = isGenericFetchError
        ? "No se pudo conectar con la API de registro. Verifica que el backend siga en http://localhost:8080."
        : (error?.message ?? "Error de red");
    }
  }

  throw new Error(lastError || networkErrorMsg || "No se pudo completar la solicitud.");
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
    const res = await postJsonWithFallback("/registro", usuario);
    return res.json();
  },

  login: async (identificador, contrasenia) => {
    const rawIdentificador = String(identificador ?? "").trim();
    const payload = JSON.stringify({
      identificador: rawIdentificador,
      contrasenia: String(contrasenia ?? ""),
    });
    let lastError = "";
    let networkErrorMsg = "";

    for (const base of AUTH_BASES) {
      try {
        const res = await fetch(`${base}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
        });

        if (res.ok) return res.json();

        const fallback =
          res.status === 401 || res.status === 403
            ? "Credenciales incorrectas. Revisa tu usuario o email y la contrasena."
            : `No se pudo iniciar sesion (HTTP ${res.status}).`;
        lastError = await readErrorMessage(res, fallback);
      } catch (error) {
        const rawMsg = String(error?.message ?? "").toLowerCase();
        const isGenericFetchError = rawMsg.includes("failed to fetch") || rawMsg.includes("networkerror");
        networkErrorMsg = isGenericFetchError
          ? "No se pudo conectar con la API de login. Reinicia el front, verifica que el backend siga en http://localhost:8080."
          : (error?.message ||
            "No se pudo conectar con la API. Revisa que el backend este activo y CORS permita http://localhost:5173.");
      }
    }

    throw new Error(lastError || networkErrorMsg || "No se pudo iniciar sesion.");
  },

  update: async (id, datosNuevos) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosNuevos),
    });
    if (!res.ok) {
      const detail = await readErrorMessage(res, `Error al actualizar usuario ${id}`);
      throw new Error(detail);
    }
    if (res.status === 204) return null;
    try {
      return await res.json();
    } catch {
      return null;
    }
  },

  remove: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar usuario ${id}`);
    return true;
  },
};
