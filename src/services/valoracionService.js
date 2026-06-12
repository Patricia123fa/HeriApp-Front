const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/valoraciones`;

// VALORACION: opinion de un usuario sobre un punto de interes con nota y comentario.
export const valoracionService = {
  getAll: async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener valoraciones");
    return res.json();
  },

  getById: async (id) => {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error(`Error al obtener valoracion ${id}`);
    return res.json();
  },

  getByPunto: async (puntoId) => {
    const res = await fetch(`${API}/punto/${puntoId}`);
    if (!res.ok) throw new Error(`Error al obtener valoraciones del punto ${puntoId}`);
    return res.json();
  },

  create: async ({ comentario = "", puntuacion }, usuarioId, puntoInteresId) => {
    const query = new URLSearchParams({
      usuarioId: String(usuarioId),
      puntoInteresId: String(puntoInteresId),
    });

    const res = await fetch(`${API}?${query.toString()}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        comentario: String(comentario ?? "").trim(),
        puntuacion,
      }),
    });

    if (!res.ok) throw new Error("Error al crear valoracion");
    return res.json();
  },

  update: async (id, valoracionDTO) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(valoracionDTO),
    });
    if (!res.ok) throw new Error(`Error al actualizar valoracion ${id}`);
    return res.json();
  },

  remove: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar valoracion ${id}`);
    return true;
  },
};
