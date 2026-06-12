const BASE = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
const API_BASE = `${String(BASE).replace(/\/$/, "")}`;

export function resolveMediaUrl(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith("/")) return `${API_BASE}${value}`;
  return `${API_BASE}/${value.replace(/^\/+/, "")}`;
}
