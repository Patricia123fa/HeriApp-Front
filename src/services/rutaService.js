const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/rutas`;

const readErrorMessage = async (res, fallback) => {
  try {
    const data = await res.json();
    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  } catch {
  
  }
  return fallback;
};

export const rutaService = {
  getAll: async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener rutas");
    return res.json();
  },

  getById: async (id) => {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error(`Error al obtener ruta ${id}`);
    return res.json();
  },

  getByTematica: async (tematica) => {
    const res = await fetch(`${API}/tematica/${encodeURIComponent(tematica)}`);
    if (!res.ok) throw new Error(`Error al buscar por tematica ${tematica}`);
    return res.json();
  },

  getByLongitudMax: async (maxKm) => {
    const res = await fetch(`${API}/longitud?max=${encodeURIComponent(maxKm)}`);
    if (!res.ok) throw new Error(`Error al buscar rutas con max ${maxKm} km`);
    return res.json();
  },

  getByUsuario: async (id) => {
    const res = await fetch(`${API}/usuario/${id}`);
    if (!res.ok) throw new Error(`Error al obtener las rutas del usuario ${id}`);
    return res.json();
  },

  create: async (ruta, puntosIds = [], creadorId) => {
    const params = new URLSearchParams();
    puntosIds.forEach((id) => params.append("puntosIds", id));
    if (creadorId !== undefined && creadorId !== null && creadorId !== "") {
      params.append("creadorId", creadorId);
    }

    const res = await fetch(`${API}?${params.toString()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ruta),
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, "Error al crear ruta"));
    }
    return res.json();
  },

  update: async (id, rutaDTO) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rutaDTO),
    });
    if (!res.ok) throw new Error(`Error al actualizar ruta ${id}`);
    return res.json();
  },

  remove: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar ruta ${id}`);
    return true;
  },

  guardarRuta: async (rutaId, usuarioId) => {
    const res = await fetch(`${API}/${rutaId}/guardar?usuarioId=${encodeURIComponent(usuarioId)}`, {
      method: "POST",
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, `No se pudo guardar la ruta ${rutaId}`));
    }
    return true;
  },

  quitarRutaGuardada: async (rutaId, usuarioId) => {
    const res = await fetch(`${API}/${rutaId}/guardar?usuarioId=${encodeURIComponent(usuarioId)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(await readErrorMessage(res, `No se pudo quitar la ruta ${rutaId} de guardadas`));
    }
    return true;
  },
};
