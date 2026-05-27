const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API = `${String(BASE).replace(/\/$/, "")}/api/puntos-interes`;

export const puntoService = {
  getAll: async () => {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener puntos");
    return res.json();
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

  create: async (punto) => {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(punto),
    });
    if (!res.ok) throw new Error("Error al crear punto");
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
};