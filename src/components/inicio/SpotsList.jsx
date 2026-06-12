import { resolveMediaUrl } from "../../utils/mediaUrl";

function getSpotImageUrl(spot) {
  return resolveMediaUrl(spot?.imagenUrl || spot?.imagen || spot?.fotoUrl || spot?.foto || "");
}

export default function SpotsList({ spots, selectedSpotId, onSpotClick }) {
  return (
    <section className="space-y-2">
      <div className="text-xs font-bold text-slate-500 uppercase">Spots en pantalla ({spots.length})</div>

      {spots.length === 0 ? (
        <p className="py-2 text-xs italic text-slate-400">No se encuentran spots en esta zona o con esos criterios.</p>
      ) : (
        <div className="max-h-[40vh] space-y-2 overflow-y-auto pr-1">
          {spots.map((spot) => (
            <div
              key={spot.id}
              onClick={() => onSpotClick(spot)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg border bg-white p-2 ${
                selectedSpotId === spot.id ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              {getSpotImageUrl(spot) ? (
                <img
                  src={getSpotImageUrl(spot)}
                  alt={spot.nombre || "Spot"}
                  className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="h-10 w-10 shrink-0 rounded-full border border-slate-200 bg-slate-100" />
              )}

              <div className="min-w-0 flex-1">
                <h4 className="truncate text-sm font-semibold text-slate-800">{spot.nombre}</h4>
                <p className="truncate text-xs text-slate-500">
                  {spot.ciudad} {spot.tipo ? `· ${spot.tipo}` : ""}
                </p>
                {Array.isArray(spot.tags) && spot.tags.length > 0 ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {spot.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
