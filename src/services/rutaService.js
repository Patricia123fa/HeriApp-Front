const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/rutas`;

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
    if (!res.ok) throw new Error(`Error al buscar por temática ${tematica}`);
    return res.json();
  },

  getByLongitudMax: async (maxKm) => {
    const res = await fetch(`${API}/longitud?max=${encodeURIComponent(maxKm)}`);
    if (!res.ok) throw new Error(`Error al buscar rutas con max ${maxKm} km`);
    return res.json();
  },

  create: async (ruta, puntosIds = []) => {
    const query = puntosIds.map((id) => `puntosIds=${encodeURIComponent(id)}`).join("&");
    const res = await fetch(`${API}?${query}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ruta),
    });
    if (!res.ok) throw new Error("Error al crear ruta");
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
};