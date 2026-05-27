import { useState } from "react";
import ApiTest from "./pages/ApiTest";
import Inicio from "./pages/Inicio";
import Perfil from "./pages/Perfil";
import PuntoInteres from "./pages/PuntoInteres";
import Rutas from "./pages/Rutas";

export default function App() {
  const [vista, setVista] = useState("inicio");

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: "8px",
          padding: "8px",
          background: "rgba(255,255,255,0.92)",
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 40,
          flexWrap: "wrap",
          border: "1px solid #e5e7eb",
          borderRadius: "999px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
        }}
      >
        <button onClick={() => setVista("inicio")} style={{ padding: "8px 12px", cursor: "pointer" }}>
          Inicio
        </button>
        <button onClick={() => setVista("perfil")} style={{ padding: "8px 12px", cursor: "pointer" }}>
          Perfil
        </button>
        <button onClick={() => setVista("puntos")} style={{ padding: "8px 12px", cursor: "pointer" }}>
          Puntos de interes
        </button>
        <button onClick={() => setVista("rutas")} style={{ padding: "8px 12px", cursor: "pointer" }}>
          Rutas
        </button>
        <button onClick={() => setVista("api")} style={{ padding: "8px 12px", cursor: "pointer" }}>
          API Test
        </button>
      </div>

      {vista === "inicio" && <Inicio />}
      {vista === "perfil" && <Perfil />}
      {vista === "puntos" && <PuntoInteres />}
      {vista === "rutas" && <Rutas />}
      {vista === "api" && <ApiTest />}
    </div>
  );
}
