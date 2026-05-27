import { useEffect, useState } from "react";
import { perfilService } from "../services/perfilService";
import { puntoService } from "../services/puntoService";
import { rutaService } from "../services/rutaService";
import { usuarioService } from "../services/usuarioService";
import { valoracionService } from "../services/valoracionService";

const sources = [
  { key: "perfiles", label: "Perfiles", load: () => perfilService.getPerfiles() },
  { key: "puntos", label: "Puntos de interés", load: () => puntoService.getAll() },
  { key: "rutas", label: "Rutas", load: () => rutaService.getAll() },
  { key: "usuarios", label: "Usuarios", load: () => usuarioService.getAll() },
  { key: "valoraciones", label: "Valoraciones", load: () => valoracionService.getAll() },
];

export default function ApiTest() {
  const [resultados, setResultados] = useState({});
  const [cargando, setCargando] = useState(false);

  const cargarTodo = async () => {
    setCargando(true);
    const settled = await Promise.allSettled(sources.map((source) => source.load()));

    const next = {};
    settled.forEach((item, index) => {
      const source = sources[index];
      if (item.status === "fulfilled") {
        const data = item.value;
        next[source.key] = {
          ok: true,
          total: Array.isArray(data) ? data.length : data ? 1 : 0,
          muestra: Array.isArray(data) ? data.slice(0, 2) : data,
        };
      } else {
        next[source.key] = {
          ok: false,
          error: item.reason?.message ?? "Error desconocido",
        };
      }
    });

    setResultados(next);
    setCargando(false);
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  return (
    <div style={{ minHeight: "100vh", padding: "24px", fontFamily: "sans-serif", background: "#f5f7fb" }}>
      <h1 style={{ marginBottom: "6px" }}>Prueba de conexión API</h1>
      <p style={{ marginTop: 0, color: "#555" }}>Backend base URL: {import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080"}</p>
      <button onClick={cargarTodo} disabled={cargando} style={{ marginBottom: "16px", padding: "8px 12px", cursor: "pointer" }}>
        {cargando ? "Cargando..." : "Recargar datos"}
      </button>

      {sources.map((source) => {
        const item = resultados[source.key];
        return (
          <section key={source.key} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "12px", marginBottom: "12px" }}>
            <h2 style={{ margin: "0 0 8px 0", fontSize: "18px" }}>{source.label}</h2>
            {!item && <p style={{ margin: 0 }}>Sin cargar todavía.</p>}
            {item?.ok && (
              <>
                <p style={{ margin: "0 0 8px 0" }}>Estado: ✅ OK | Total: {item.total}</p>
                <pre style={{ margin: 0, background: "#0f172a", color: "#e2e8f0", padding: "10px", borderRadius: "6px", overflowX: "auto", fontSize: "12px" }}>
                  {JSON.stringify(item.muestra, null, 2)}
                </pre>
              </>
            )}
            {item && !item.ok && (
              <p style={{ margin: 0, color: "#b00020" }}>Estado: ❌ Error | {item.error}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
