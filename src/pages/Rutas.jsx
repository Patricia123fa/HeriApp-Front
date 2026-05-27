const rutasMock = [
  { id: 1, nombre: "Ruta Centro", tematica: "Murales historicos", km: 3.2, puntos: 8 },
  { id: 2, nombre: "Ruta Puerto", tematica: "Graffiti contemporaneo", km: 4.8, puntos: 11 },
  { id: 3, nombre: "Ruta Nocturna", tematica: "Street art iluminado", km: 2.6, puntos: 6 },
];

export default function Rutas() {
  return (
    <div style={{ minHeight: "100vh", padding: "24px", background: "linear-gradient(180deg, #eff6ff 0%, #ffffff 55%)", fontFamily: "Trebuchet MS, Segoe UI, sans-serif" }}>
      <h1 style={{ marginTop: 0 }}>Rutas</h1>
      <p style={{ color: "#475569" }}>Selecciona una ruta para explorar spots de arte urbano.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "12px" }}>
        {rutasMock.map((ruta) => (
          <article key={ruta.id} style={{ background: "#fff", border: "1px solid #dbeafe", borderRadius: "12px", padding: "14px" }}>
            <h3 style={{ margin: "0 0 6px" }}>{ruta.nombre}</h3>
            <p style={{ margin: "0 0 8px", color: "#4b5563" }}>{ruta.tematica}</p>
            <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>{ruta.km} km · {ruta.puntos} puntos</p>
          </article>
        ))}
      </div>
    </div>
  );
}
