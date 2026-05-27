const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/valoraciones`;

export const valoracionService = {
  getAll: async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener valoraciones");
    return res.json();
  },

  getById: async (id) => {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error(`Error al obtener valoración ${id}`);
    return res.json();
  },

  getByPunto: async (puntoId) => {
    const res = await fetch(`${API}/punto/${puntoId}`);
    if (!res.ok) throw new Error(`Error al obtener valoraciones del punto ${puntoId}`);
    return res.json();
  },

  create: async (valoracion) => {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(valoracion),
    });
    if (!res.ok) throw new Error("Error al crear valoración");
    return res.json();
  },

  update: async (id, valoracionDTO) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(valoracionDTO),
    });
    if (!res.ok) throw new Error(`Error al actualizar valoración ${id}`);
    return res.json();
  },

  remove: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar valoración ${id}`);
    return true;
  },
};