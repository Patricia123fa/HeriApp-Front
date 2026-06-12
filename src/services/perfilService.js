const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/perfiles`;

export const perfilService = { // PERFIL: conjunto de datos públicos de un usuario, como su biografía, su foto de perfil, sus rutas creadas, etc. No incluye datos sensibles como email o contraseña. Se asume que cada usuario tiene un perfil asociado con el mismo ID.
  getPerfiles: async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener perfiles");
    return res.json();
  },

  getPerfilById: async (id) => {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error(`Error al obtener perfil ${id}`);
    return res.json();
  },

  updateBio: async (id, bio) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "text/plain" },
      body: bio, 
    });
    if (!res.ok) throw new Error(`Error al actualizar bio del perfil ${id}`);
    return res.json();
  },

  deletePerfil: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar perfil ${id}`);
    return true;
  },
};