function getNumericCoordinate(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getCityMapSnapshot(spots) {
  const apiKey = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey || !Array.isArray(spots) || spots.length === 0) return "";

  const coordinates = spots
    .map((spot) => {
      const lat = getNumericCoordinate(spot?.latitud);
      const lng = getNumericCoordinate(spot?.longitud);
      return lat !== null && lng !== null ? `${lat},${lng}` : null;
    })
    .filter(Boolean);

  if (coordinates.length === 0) return "";

  const params = new URLSearchParams({
    size: "800x420",
    scale: "2",
    maptype: "roadmap",
    key: apiKey,
  });

  if (coordinates.length === 1) {
    params.set("center", coordinates[0]);
    params.set("zoom", "13");
  } else {
    coordinates.slice(0, 12).forEach((coordinate) => {
      params.append("visible", coordinate);
    });
  }

  params.append("style", "feature:all|element:labels|visibility:off");
  params.append("style", "feature:poi|visibility:off");
  params.append("style", "feature:transit|visibility:off");

  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}

export default function CiudadesTop({ ciudades, onSelect }) {
  if (!ciudades?.length) return null;

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">Ciudades top</h3>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        {ciudades.slice(0, 8).map((item) => {
          const snapshot = getCityMapSnapshot(item.spots);
          return (
            <button
              key={item.ciudad}
              type="button"
              onClick={() => onSelect(item.ciudad)}
              className="relative h-23 min-w-45 overflow-hidden rounded-2xl bg-linear-to-tr from-slate-900 via-slate-800 to-blue-900 p-3 text-left text-white shadow-sm transition-transform hover:scale-[1.01] cursor-pointer"
            >
              {snapshot ? (
                <img
                  src={snapshot}
                  alt={`Mapa de ${item.ciudad}`}
                  className="absolute inset-0 h-full w-full object-cover opacity-85"
                />
              ) : null}
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/88 via-slate-900/45 to-slate-900/10" />
              <div className="relative">
                <p className="truncate text-lg font-black leading-tight">{item.ciudad}</p>
                <p className="mt-1 text-xs font-semibold text-slate-200">
                  {item.total} {item.total === 1 ? "punto" : "puntos"} de interes
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
