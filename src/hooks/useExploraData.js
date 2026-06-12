import { useEffect, useMemo, useState } from "react";
import { puntoService } from "../services/puntoService";

function getSpotPopularityMetrics(spot) {
  // Métrica compartida para no duplicar criterios de popularidad entre vistas.
  const valoraciones = Array.isArray(spot?.valoraciones) ? spot.valoraciones : [];
  const totalValoraciones = valoraciones.length;

  if (totalValoraciones === 0) {
    return { notaMedia: 0, totalValoraciones: 0 };
  }

  const sumaPuntuaciones = valoraciones.reduce((acc, valoracion) => {
    const puntuacion = Number(valoracion?.puntuacion);
    return acc + (Number.isFinite(puntuacion) ? puntuacion : 0);
  }, 0);

  return {
    notaMedia: sumaPuntuaciones / totalValoraciones,
    totalValoraciones,
  };
}

export function useExploraData() {
  const [puntos, setPuntos] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const cargarPuntos = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await puntoService.getAll();
        // Evitamos setState si el componente ya se desmontó durante la carga.
        if (!cancelled) setPuntos(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) {
          setError(e?.message ?? "No se pudieron cargar los puntos.");
          setPuntos([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    cargarPuntos();
    return () => {
      cancelled = true;
    };
  }, []);

  const ciudadesTop = useMemo(() => {
    const map = new globalThis.Map();
    // Agrupación local para reutilizar los mismos datos en varias páginas de explora.
    puntos.forEach((p) => {
      const ciudad = p.ciudad?.trim();
      if (!ciudad) return;
      const key = ciudad.toLowerCase();
      const item = map.get(key) ?? { ciudad, total: 0, spots: [] };
      item.total += 1;
      item.spots.push(p);
      map.set(key, item);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total || a.ciudad.localeCompare(b.ciudad));
  }, [puntos]);

  const tagsTop = useMemo(() => {
    const map = new globalThis.Map();
    // Cada tag conserva además una lista de spots para que la página de Tags pueda enseñar preview sin otra consulta.
    puntos.forEach((p) => {
      const tags = Array.isArray(p.tags) ? p.tags : [];
      tags.forEach((tag) => {
        const cleanTag = String(tag || "").trim();
        if (!cleanTag) return;
        const key = cleanTag.toLowerCase();
        const item = map.get(key) ?? { nombre: cleanTag, total: 0, spots: [] };
        item.total += 1;
        item.spots.push(p);
        map.set(key, item);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre));
  }, [puntos]);

  const spotsPopulares = useMemo(() => {
    return [...puntos].sort((a, b) => {
      const metricasA = getSpotPopularityMetrics(a);
      const metricasB = getSpotPopularityMetrics(b);

      if (metricasA.notaMedia !== metricasB.notaMedia) {
        return metricasB.notaMedia - metricasA.notaMedia;
      }

      if (metricasA.totalValoraciones !== metricasB.totalValoraciones) {
        return metricasB.totalValoraciones - metricasA.totalValoraciones;
      }

      return String(a.nombre || "").localeCompare(String(b.nombre || ""));
    });
  }, [puntos]);

  return {
    puntos,
    error,
    loading,
    ciudadesTop,
    tagsTop,
    spotsPopulares,
  };
}
