const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API_BASE = `${String(BASE).replace(/\/$/, "")}`;

async function uploadFile(path, file) {
  if (!file) return "";

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    let detail = "";
    try {
      detail = await res.text();
    } catch {
      detail = "";
    }
    throw new Error(`Error al subir archivo (${res.status})${detail ? `: ${detail}` : ""}`);
  }

  const data = await res.json();
  return data?.url || "";
}

export const uploadService = {
  uploadPuntoImage: async (file) => uploadFile("/api/uploads/puntos", file),
  uploadPerfilImage: async (file) => uploadFile("/api/uploads/perfiles", file),
};
