import { useEffect, useState } from "react";
import { APIProvider, InfoWindow, Map, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import { puntoService } from "../../services/puntoService";
import { uploadService } from "../../services/uploadService";
import { TIPOS_OBRA, TIPO_OBRA_LABELS, normalizeTagsInput } from "../../types/contracts";
import { resolveMediaUrl } from "../../utils/mediaUrl";
import ValoracionComponente from "../ValoracionComponente";

const mapContainer = { width: "100%", height: "100vh" };
const API_KEY = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY ?? "";
const posicionEmergencia = { lat: 40.4167, lng: -3.7037 };

function getSpotImageUrl(spot) {
  // Unificamos la resolución de imágenes porque el backend y datos legacy no siempre usan el mismo nombre de campo.
  return resolveMediaUrl(
    spot?.imagenUrl ||
    spot?.imagen ||
    spot?.fotoUrl ||
    spot?.foto ||
    spot?.thumbnailUrl ||
    spot?.thumbnail ||
    spot?.imageUrl ||
    spot?.image ||
    ""
  );
}

function getSpotInitials(spot) {
  // Fallback visual para marcadores sin foto.
  return (spot?.nombre || "H")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((piece) => piece[0]?.toUpperCase() || "")
    .join("");
}

function getSpotTags(spot) {
  return Array.isArray(spot?.tags) ? spot.tags.filter(Boolean) : [];
}

function SpotDetailContent({ spot, usuario, setMostrarLogin, onValoracionOk }) {
  if (!spot) return null;

  return (
    <>
      {/* Ficha compacta del punto: imagen, tags, descripción y módulo de valoración */}
    <div className="space-y-2 bg-linear-to-b from-white to-[#ebfcc8]/65 p-1 text-slate-800">
      {getSpotImageUrl(spot) ? (
        <img
          src={getSpotImageUrl(spot)}
          alt={spot.nombre}
          className="h-32 w-full rounded-[18px] object-cover"
        />
      ) : (
        <div className="flex h-32 w-full items-center justify-center rounded-[18px] border border-dashed border-[#d9efc2] bg-white/80 text-[11px] font-semibold text-slate-400">
          Imagen de la obra
        </div>
      )}
      <div className="space-y-2 rounded-[20px] border border-[#d9efc2] bg-white/72 p-3 shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
        <h3 className="text-sm font-bold text-slate-900">{spot.nombre}</h3>
        {getSpotTags(spot).length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {getSpotTags(spot).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#ebfcc8] px-2 py-1 text-[10px] font-semibold text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        ) : null}
        <p className="rounded-2xl border border-slate-100 bg-white/80 p-2 text-xs text-slate-600">
          {spot.descripcion || "Sin descripcion."}
        </p>
        {usuario ? (
          <ValoracionComponente puntoId={spot.id} onValoracionOk={onValoracionOk} />
        ) : (
          <p className="border-t border-[#d9efc2] pt-2 text-[11px] italic text-slate-400">
            <span className="cursor-pointer font-semibold text-blue-600 underline" onClick={() => setMostrarLogin(true)}>
              Inicia sesion
            </span>{" "}
            para valorar.
          </p>
        )}
      </div>
    </div>
    </>
  );
}

function CreateSpotFormContent({
  coordenadasNuevaObra,
  setCoordenadasNuevaObra,
  usuarioIdActual,
  onNuevoPuntoGuardado,
}) {
  const [guardando, setGuardando] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (guardando) return;
        const form = e.currentTarget;
        try {
          setGuardando(true);
          // Si hay imagen la subimos primero y luego persistimos el punto con la URL final ya resuelta.
          const imageFile = form.imagenObra.files?.[0];
          const imagenUrl = imageFile ? await uploadService.uploadPuntoImage(imageFile) : "";
          await puntoService.create({
            nombre: form.nombreObra.value.trim(),
            ciudad: form.ciudadObra.value.trim(),
            pais: "Espana",
            latitud: coordenadasNuevaObra.lat,
            longitud: coordenadasNuevaObra.lng,
            tipo: form.tipoObra.value,
            fecha: Number(form.fechaObra.value),
            descripcion: form.descripcionObra.value.trim(),
            imagenUrl: imagenUrl || undefined,
            creadorId: Number.isNaN(usuarioIdActual) ? undefined : usuarioIdActual,
            tags: normalizeTagsInput(form.tagsObra.value),
            visible: false,
          });
          setCoordenadasNuevaObra(null);
          onNuevoPuntoGuardado();
        } catch (error) {
          alert(`Error al guardar: ${error?.message || "revisa los datos del formulario"}`);
        } finally {
          setGuardando(false);
        }
      }}
      className="flex flex-col gap-2 bg-linear-to-b from-white to-[#ebfcc8]/65 p-1 text-slate-800"
    >
      {/* Mini formulario incrustado en el mapa para registrar una nueva obra in situ */}
      <h3 className="border-b border-[#d9efc2] pb-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-900">Registrar obra</h3>
      <input
        name="nombreObra"
        placeholder="Nombre"
        required
        className="rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-[#9bb586]"
      />
      <input
        name="ciudadObra"
        placeholder="Ciudad"
        required
        className="rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-[#9bb586]"
      />
      <select
        name="tipoObra"
        required
        defaultValue=""
        className="rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm outline-none focus:border-[#9bb586]"
      >
        <option value="" disabled>Selecciona tipo</option>
        {TIPOS_OBRA.map((tipo) => (
          <option key={tipo} value={tipo}>
            {TIPO_OBRA_LABELS[tipo]}
          </option>
        ))}
      </select>
      <input
        type="number"
        name="fechaObra"
        placeholder="Ano (ej. 2024)"
        min="1900"
        max="2100"
        required
        className="rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-[#9bb586]"
      />
      <input
        type="file"
        name="imagenObra"
        accept="image/*"
        className="rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm file:mr-2 file:rounded-full file:border-0 file:bg-[#ebfcc8] file:px-2.5 file:py-1 file:font-semibold file:text-slate-700"
      />
      <input
        name="tagsObra"
        placeholder="Tags separados por comas"
        className="rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-[#9bb586]"
      />
      <textarea
        name="descripcionObra"
        rows={2}
        placeholder="Descripcion"
        className="resize-none rounded-xl border border-slate-300/80 bg-white/92 px-3 py-2 text-xs shadow-sm outline-none placeholder:text-slate-400 focus:border-[#9bb586]"
      />
      <button
        type="submit"
        disabled={guardando}
        className="rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:brightness-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {guardando ? "Guardando..." : "Guardar"}
      </button>
    </form>
  );
}

function buildPhotoMarkerNode(spot) {
  // Los markers se construyen en DOM nativo para pasarlos a AdvancedMarkerElement.
  const wrapper = document.createElement("div");
  wrapper.style.position = "relative";
  wrapper.style.width = "48px";
  wrapper.style.height = "60px";
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "flex-start";
  wrapper.style.justifyContent = "center";

  const card = document.createElement("div");
  card.style.width = "42px";
  card.style.height = "42px";
  card.style.borderRadius = "999px";
  card.style.border = "1.5px solid rgba(255,255,255,0.92)";
  card.style.boxShadow = "0 10px 24px rgba(15,23,42,0.18)";
  card.style.overflow = "hidden";
  card.style.background = "linear-gradient(135deg, #f5d9ff 0%, #ffbdbd 50%, #b598e2 100%)";
  card.style.display = "flex";
  card.style.alignItems = "center";
  card.style.justifyContent = "center";
  card.style.color = "#ffffff";
  card.style.fontSize = "13px";
  card.style.fontWeight = "800";
  card.style.letterSpacing = "0.04em";

  const imageUrl = getSpotImageUrl(spot);
  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = spot?.nombre || "Spot";
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.objectFit = "cover";
    card.appendChild(image);
  } else {
    card.textContent = getSpotInitials(spot);
  }

  const pointer = document.createElement("div");
  pointer.style.position = "absolute";
  pointer.style.bottom = "7px";
  pointer.style.left = "50%";
  pointer.style.width = "0";
  pointer.style.height = "0";
  pointer.style.transform = "translateX(-50%)";
  pointer.style.borderLeft = "6px solid transparent";
  pointer.style.borderRight = "6px solid transparent";
  pointer.style.borderTop = "10px solid #caaeea";

  wrapper.appendChild(card);
  wrapper.appendChild(pointer);

  return wrapper;
}

function createClusterRenderer() {
  return {
    render({ count, position }) {
      const markerNode = document.createElement("div");
      markerNode.style.width = "46px";
      markerNode.style.height = "46px";
      markerNode.style.borderRadius = "999px";
      markerNode.style.display = "flex";
      markerNode.style.alignItems = "center";
      markerNode.style.justifyContent = "center";
      markerNode.style.background = "linear-gradient(135deg, #c8facc 0%, #ffbdbd 52%, #b598e2 100%)";
      markerNode.style.border = "1.5px solid rgba(255,255,255,0.92)";
      markerNode.style.boxShadow = "0 12px 28px rgba(15,23,42,0.2)";
      markerNode.style.color = "#0f172a";
      markerNode.style.fontWeight = "800";
      markerNode.style.fontSize = "14px";
      markerNode.textContent = String(count);

      return new window.google.maps.marker.AdvancedMarkerElement({
        position,
        content: markerNode,
        zIndex: Number(window.google.maps.Marker.MAX_ZINDEX) + count,
      });
    },
  };
}

function Recentrador({ miPosicionReal, recenterToUserSignal }) {
  const map = useMap();
  const [centradoInicial, setCentradoInicial] = useState(false);

  useEffect(() => {
    if (!map || !miPosicionReal || centradoInicial) return;
    // Solo hacemos un recentrado automático inicial
    map.panTo(miPosicionReal);
    map.setZoom(13);
    setCentradoInicial(true);
  }, [map, miPosicionReal, centradoInicial]);

  useEffect(() => {
    if (!map || !miPosicionReal || !recenterToUserSignal) return;
    map.panTo(miPosicionReal);
    map.setZoom(13);
  }, [map, miPosicionReal, recenterToUserSignal]);

  return null;
}

function FocoEnSpot({ spot }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !spot) return;
    const lat = Number(spot.latitud);
    const lng = Number(spot.longitud);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    const destino = { lat, lng };
    const zoomActual = map.getZoom() ?? 13;

    // Al seleccionar un punto hacemos pan siempre y subimos zoom solo si está demasiado lejos.
    map.panTo(destino);

    if (zoomActual < 15) {
      window.setTimeout(() => {
        map.setZoom(15);
      }, 220);
    }
  }, [map, spot]);

  return null;
}

function TrazadorDeLineas({ puntosRuta }) {
  const map = useMap();
  const [lineasGradiente, setLineasGradiente] = useState([]);

  const limpiarLineasGradiente = () => {
    setLineasGradiente((actuales) => {
      actuales.forEach((linea) => linea.setMap(null));
      return [];
    });
  };

  useEffect(() => {
    if (!map || !puntosRuta || puntosRuta.length < 2) {
      limpiarLineasGradiente();
      return;
    }

    let cancelled = false;

    const origen = {
      lat: Number(puntosRuta[0].latitud),
      lng: Number(puntosRuta[0].longitud),
    };
    const destino = {
      lat: Number(puntosRuta[puntosRuta.length - 1].latitud),
      lng: Number(puntosRuta[puntosRuta.length - 1].longitud),
    };
    const intermediates = puntosRuta.slice(1, -1).map((p) => ({
      lat: Number(p.latitud),
      lng: Number(p.longitud),
    }));

    const colorStops = ["#c8facc", "#ffbdbd", "#b598e2"];
    const interpolarColor = (inicio, fin, progreso) => {
      const start = parseInt(inicio.slice(1), 16);
      const end = parseInt(fin.slice(1), 16);
      const sr = (start >> 16) & 255;
      const sg = (start >> 8) & 255;
      const sb = start & 255;
      const er = (end >> 16) & 255;
      const eg = (end >> 8) & 255;
      const eb = end & 255;

      const r = Math.round(sr + (er - sr) * progreso);
      const g = Math.round(sg + (eg - sg) * progreso);
      const b = Math.round(sb + (eb - sb) * progreso);

      return `#${[r, g, b]
        .map((value) => value.toString(16).padStart(2, "0"))
        .join("")}`;
    };

    const getGradientColor = (ratio) => {
      if (ratio <= 0.5) {
        return interpolarColor(colorStops[0], colorStops[1], ratio / 0.5);
      }
      return interpolarColor(colorStops[1], colorStops[2], (ratio - 0.5) / 0.5);
    };

    // La ruta se calcula con la nueva API de routes y luego se pinta a mano como polilíneas.
    const dibujarRuta = async () => {
      try {
        const { Route } = await window.google.maps.importLibrary("routes");
        const request = {
          origin: origen,
          destination: destino,
          travelMode: "WALKING",
          fields: ["path"],
          ...(intermediates.length > 0 ? { intermediates } : {}),
        };
        const { routes } = await Route.computeRoutes(request);
        const path = routes?.[0]?.path ?? [];
        if (cancelled) return;

        limpiarLineasGradiente();
        if (path.length < 2) return;

        const bounds = new window.google.maps.LatLngBounds();
        path.forEach((point) => bounds.extend(point));
        map.fitBounds(bounds);

        const nuevasLineas = [];
        for (let i = 0; i < path.length - 1; i += 1) {
          const ratio = i / Math.max(path.length - 2, 1);
          const linea = new window.google.maps.Polyline({
            path: [path[i], path[i + 1]],
            geodesic: true,
            strokeColor: getGradientColor(ratio),
            strokeOpacity: 0.95,
            strokeWeight: 7,
            map,
          });
          nuevasLineas.push(linea);
        }

        if (!cancelled) {
          setLineasGradiente(nuevasLineas);
        } else {
          nuevasLineas.forEach((linea) => linea.setMap(null));
        }
      } catch (error) {
        if (!cancelled) {
          console.error("No se pudo calcular la ruta con la API nueva de Google Maps:", error);
          limpiarLineasGradiente();
        }
      }
    };

    dibujarRuta();

    return () => {
      cancelled = true;
    };
  }, [map, puntosRuta]);

  useEffect(() => () => limpiarLineasGradiente(), []);

  return null;
}

function ClusteredPhotoMarkers({ puntos, onSpotClick }) {
  const map = useMap();
  const markerLibrary = useMapsLibrary("marker");

  useEffect(() => {
    if (!map || !markerLibrary || !window.google?.maps?.marker) return undefined;

    // Creamos markers avanzados para cada punto visible y los agrupamos
    const markers = puntos
      .map((spot) => {
        const lat = Number(spot.latitud);
        const lng = Number(spot.longitud);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

        const marker = new markerLibrary.AdvancedMarkerElement({
          position: { lat, lng },
          map,
          title: spot.nombre || "Spot",
          content: buildPhotoMarkerNode(spot),
        });

        marker.addListener("click", () => onSpotClick(spot));
        return marker;
      })
      .filter(Boolean);

    const clusterer = new MarkerClusterer({
      map,
      markers,
      renderer: createClusterRenderer(),
    });

    return () => {
      clusterer.clearMarkers();
      markers.forEach((marker) => {
        marker.map = null;
      });
    };
  }, [map, markerLibrary, puntos, onSpotClick]);

  return null;
}

export default function InicioMap({
  miPosicionReal,
  recenterToUserSignal,
  radioActivo,
  puntosFiltrados,
  puntosDeLaRutaActiva,
  puntoFocoMapa,
  puntoSeleccionado,
  setPuntoSeleccionado,
  coordenadasNuevaObra,
  setCoordenadasNuevaObra,
  usuario,
  setMostrarLogin,
  onNuevoPuntoGuardado,
  onSpotEnMapaClick,
  onMapClickVacio,
  onBoundsChange,
}) {
  const usuarioIdNormalizado = Number(usuario?.id ?? localStorage.getItem("usuarioId"));
  const usuarioIdActual = Number.isNaN(usuarioIdNormalizado) || usuarioIdNormalizado <= 0
    ? undefined
    : usuarioIdNormalizado;
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);

  useEffect(() => {
    // El comportamiento del detalle cambia bastante entre escritorio y móvil, así que lo derivamos del ancho real de ventana.
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <main className="inicio-map-shell absolute inset-0 z-10 h-full w-full">
      <APIProvider apiKey={API_KEY}>
        {/* Mapa base: controles mínimos para dejar protagonismo al contenido y a la navegación propia */}
        <Map
          style={mapContainer}
          defaultCenter={posicionEmergencia}
          defaultZoom={13}
          mapId="5ccd9b94d72ecf92d6ae249d"
          gestureHandling="greedy"
          fullscreenControl={false}
          streetViewControl={false}
          mapTypeControl={false}
          onClick={onMapClickVacio}
          onCameraChanged={(event) => onBoundsChange?.(event.detail?.bounds ?? null)}
        >
          {/* Capas lógicas del mapa: recentrado, foco, trazado de ruta y cluster de puntos */}
          <Recentrador miPosicionReal={miPosicionReal} recenterToUserSignal={recenterToUserSignal} />
          <FocoEnSpot spot={puntoFocoMapa} />
          <TrazadorDeLineas puntosRuta={puntosDeLaRutaActiva} />
          <ClusteredPhotoMarkers puntos={puntosFiltrados} onSpotClick={onSpotEnMapaClick} />

          {puntoSeleccionado && !isMobile ? (
            <>
              {/* Ficha de detalle en escritorio: se ancla al marcador seleccionado */}
              <InfoWindow
              position={{ lat: Number(puntoSeleccionado.latitud), lng: Number(puntoSeleccionado.longitud) }}
              onCloseClick={() => setPuntoSeleccionado(null)}
            >
              <div className="w-72">
                <SpotDetailContent
                  spot={puntoSeleccionado}
                  usuario={usuario}
                  setMostrarLogin={setMostrarLogin}
                  onValoracionOk={() => setPuntoSeleccionado(null)}
                />
              </div>
              </InfoWindow>
            </>
          ) : null}

          {coordenadasNuevaObra && !isMobile ? (
            <>
              {/* Formulario en escritorio: aparece exactamente en la coordenada pulsada */}
              <InfoWindow position={coordenadasNuevaObra} onCloseClick={() => setCoordenadasNuevaObra(null)}>
              <div className="w-72 max-h-96 overflow-y-auto">
                <CreateSpotFormContent
                  coordenadasNuevaObra={coordenadasNuevaObra}
                  setCoordenadasNuevaObra={setCoordenadasNuevaObra}
                  usuarioIdActual={usuarioIdActual}
                  onNuevoPuntoGuardado={onNuevoPuntoGuardado}
                />
              </div>
              </InfoWindow>
            </>
          ) : null}
        </Map>
      </APIProvider>

      {puntoSeleccionado && isMobile ? (
        <>
          {/* Bottom sheet móvil para no tapar medio mapa con una InfoWindow clásica */}
          <div className="fixed inset-x-0 bottom-0 z-65 rounded-t-[28px] border border-white/80 bg-white/96 p-3 shadow-[0_-18px_48px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:hidden">
          <div className="mx-auto mb-3 flex w-full max-w-md items-center justify-between gap-3">
            <div className="h-1.5 w-14 rounded-full bg-slate-300" />
            <button
              type="button"
              onClick={() => setPuntoSeleccionado(null)}
              className="rounded-full bg-linear-to-r from-white to-[#f3f4f6] px-3 py-1.5 text-[11px] font-bold text-slate-700"
            >
              Cerrar
            </button>
          </div>
          <div className="aside-panel mx-auto max-h-[58vh] w-full max-w-md overflow-y-auto pr-1">
            <SpotDetailContent
              spot={puntoSeleccionado}
              usuario={usuario}
              setMostrarLogin={setMostrarLogin}
              onValoracionOk={() => setPuntoSeleccionado(null)}
            />
          </div>
          </div>
        </>
      ) : null}

      {coordenadasNuevaObra && isMobile ? (
        <>
          {/* Bottom sheet móvil de alta de obra: sustituye al popup tradicional en pantallas pequeñas */}
          <div className="fixed inset-x-0 bottom-0 z-66 rounded-t-[28px] border border-white/80 bg-white/96 p-3 shadow-[0_-18px_48px_rgba(15,23,42,0.22)] backdrop-blur-xl sm:hidden">
          <div className="mx-auto mb-3 flex w-full max-w-md items-center justify-between gap-3">
            <div className="h-1.5 w-14 rounded-full bg-slate-300" />
            <button
              type="button"
              onClick={() => setCoordenadasNuevaObra(null)}
              className="rounded-full bg-linear-to-r from-white to-[#f3f4f6] px-3 py-1.5 text-[11px] font-bold text-slate-700"
            >
              Cerrar
            </button>
          </div>
          <div className="aside-panel mx-auto max-h-[62vh] w-full max-w-md overflow-y-auto pr-1">
            <CreateSpotFormContent
              coordenadasNuevaObra={coordenadasNuevaObra}
              setCoordenadasNuevaObra={setCoordenadasNuevaObra}
              usuarioIdActual={usuarioIdActual}
              onNuevoPuntoGuardado={onNuevoPuntoGuardado}
            />
          </div>
          </div>
        </>
      ) : null}
    </main>
  );
}
