const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/puntos-interes`;
const API_FALLBACK = "/api/puntos-interes";

function buildAdminQuery(adminIdentificador, adminPassword) {
  return `adminIdentificador=${encodeURIComponent(adminIdentificador)}&adminPassword=${encodeURIComponent(adminPassword)}`;
}

// PUNTO DE INTERÉS: lugar específico que forma parte de una ruta. Tiene atributos como nombre, descripción, ubicación (país, región, ciudad), fecha de creación, etc. Puede ser valorado por los usuarios con una puntuación y un comentario. Se asume que cada punto de interés tiene un ID único asignado por el backend.
export const puntoService = {
  getAll: async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`Error al obtener puntos (${res.status})`);
      return res.json();
    } catch {
      const resFallback = await fetch(API_FALLBACK);
      if (!resFallback.ok) throw new Error(`Error al obtener puntos (${resFallback.status})`);
      return resFallback.json();
    }
  },

  getById: async (id) => {
    const res = await fetch(`${API}/${id}`);
    if (!res.ok) throw new Error(`Error al obtener punto ${id}`);
    return res.json();
  },

  getByNombre: async (nombre) => {
    const res = await fetch(`${API}/buscar?nombre=${encodeURIComponent(nombre)}`);
    if (!res.ok) throw new Error(`No se encontró punto con nombre ${nombre}`);
    return res.json();
  },

  getByFecha: async (fecha) => {
    const res = await fetch(`${API}/fecha/${fecha}`);
    if (!res.ok) throw new Error(`Error al buscar por fecha ${fecha}`);
    return res.json();
  },

  getByPais: async (pais) => {
    const res = await fetch(`${API}/pais/${encodeURIComponent(pais)}`);
    if (!res.ok) throw new Error(`Error al buscar por país ${pais}`);
    return res.json();
  },

  getByRegion: async (region) => {
    const res = await fetch(`${API}/region/${encodeURIComponent(region)}`);
    if (!res.ok) throw new Error(`Error al buscar por región ${region}`);
    return res.json();
  },

  getByCiudad: async (ciudad) => {
    const res = await fetch(`${API}/ciudad/${encodeURIComponent(ciudad)}`);
    if (!res.ok) throw new Error(`Error al buscar por ciudad ${ciudad}`);
    return res.json();
  },

  getByUsuario: async (id) => {
    const res = await fetch(`${API}/usuario/${id}`);
    if (!res.ok) throw new Error(`Error al obtener puntos del usuario ${id}`);
    return res.json();
  },

  create: async (punto) => {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(punto),
    });

    if (!res.ok) {
      let detalle = "";
      try {
        detalle = await res.text();
      } catch {
        detalle = "";
      }
      if (res.status === 409) {
        throw new Error(
          detalle || "Ya existe una obra igual o hay otra pendiente de revision con esos mismos datos."
        );
      }
      throw new Error(`Error al crear punto (${res.status})${detalle ? `: ${detalle}` : ""}`);
    }

    return res.json();
  },

  update: async (id, puntoDTO) => {
    const res = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(puntoDTO),
    });
    if (!res.ok) throw new Error(`Error al actualizar punto ${id}`);
    return res.json();
  },

  remove: async (id) => {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error al eliminar punto ${id}`);
    return true;
  },

  getAllAdmin: async (adminIdentificador, adminPassword) => {
    const query = buildAdminQuery(adminIdentificador, adminPassword);
    const res = await fetch(`${API}/admin?${query}`);
    if (!res.ok) throw new Error(`Error al obtener puntos para moderacion (${res.status})`);
    return res.json();
  },

  approveAdmin: async (id, adminIdentificador, adminPassword) => {
    const query = buildAdminQuery(adminIdentificador, adminPassword);
    const res = await fetch(`${API}/admin/${id}/aprobar?${query}`, { method: "PUT" });
    if (!res.ok) throw new Error(`Error al aprobar punto ${id}`);
    return res.json();
  },

  hideAdmin: async (id, adminIdentificador, adminPassword) => {
    const query = buildAdminQuery(adminIdentificador, adminPassword);
    const res = await fetch(`${API}/admin/${id}/ocultar?${query}`, { method: "PUT" });
    if (!res.ok) throw new Error(`Error al ocultar punto ${id}`);
    return res.json();
  },

  updateAdmin: async (id, puntoDTO, adminIdentificador, adminPassword) => {
    const query = buildAdminQuery(adminIdentificador, adminPassword);
    const res = await fetch(`${API}/admin/${id}?${query}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(puntoDTO),
    });
    if (!res.ok) throw new Error(`Error al moderar punto ${id}`);
    return res.json();
  },
};
