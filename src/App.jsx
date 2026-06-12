import { useEffect, useMemo, useState } from "react";
import NavBar from "./components/NavBar";
import Ciudades from "./pages/Ciudades";
import Contacto from "./pages/Contacto";
import AdminObras from "./pages/AdminObras";
import Inicio from "./pages/Inicio";
import Perfil from "./pages/Perfil";
import Populares from "./pages/Populares";
import PuntoInteres from "./pages/PuntoInteres";
import Rutas from "./pages/Rutas";
import SobreHeri from "./pages/SobreHeri";
import Tags from "./pages/Tags";

// Componente principal de la aplicación, que gestiona la navegación entre las diferentes vistas (Inicio, Perfil, Rutas, etc.) mediante el hash de la URL. También incluye un menú fijo en la parte inferior para cambiar de vista fácilmente.
export default function App() {
  const getPathFromHash = () => {
    const raw = window.location.hash || "#/inicio";
    const noHash = raw.startsWith("#") ? raw.slice(1) : raw;
    const path = noHash.split("?")[0] || "/inicio";
    return path.toLowerCase();
  };

  const [path, setPath] = useState(getPathFromHash);

  useEffect(() => {
    const onHashChange = () => setPath(getPathFromHash());
    if (!window.location.hash) window.location.hash = "/inicio";
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const vista = useMemo(() => {
    if (path === "/perfil") return "perfil";
    if (path === "/puntos") return "puntos";
    if (path === "/rutas") return "rutas";
    if (path === "/admin/obras") return "admin-obras";
    if (path === "/explora/ciudades") return "explora-ciudades";
    if (path === "/explora/tags") return "explora-tags";
    if (path === "/explora/mas-populares") return "explora-populares";
    if (path === "/about") return "about";
    if (path === "/contacto") return "contacto";
    return "inicio";
  }, [path]);

  const goTo = (target) => {
    window.location.hash = target;
  };

  return (
    <div>
      {vista !== "inicio" && (
        <NavBar
          currentPath={path}
          onNavigate={goTo}
          routeName={
            vista === "perfil"
              ? "Tu espacio personal"
              : vista === "rutas"
                ? "Recorridos disponibles"
                : vista === "explora-ciudades"
                  ? "Explora ciudades"
                  : vista === "explora-tags"
                    ? "Explora por tags"
                : vista === "explora-populares"
                  ? "Mas populares"
                  : vista === "admin-obras"
                    ? "Moderacion de obras"
                      : vista === "about"
                        ? "Conoce HERI"
                        : vista === "contacto"
                          ? "Hablemos"
                          : "Panel"
          }
        />
      )}

      {vista === "inicio" && <Inicio />}
      {vista === "perfil" && <Perfil />}
      {vista === "puntos" && <div className="pt-24"><PuntoInteres /></div>}
      {vista === "rutas" && <Rutas />}
      {vista === "admin-obras" && <AdminObras />}
      {vista === "explora-ciudades" && <Ciudades />}
      {vista === "explora-tags" && <Tags />}
      {vista === "explora-populares" && <Populares />}
      {vista === "about" && <div className="pt-24"><SobreHeri /></div>}
      {vista === "contacto" && <div className="pt-24"><Contacto /></div>}
    </div>
  );
}
