import { useEffect, useState } from "react";

async function readErrorMessage(res, fallback) {
  try {
    const data = await res.json();
    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
  } catch {
    try {
      const text = await res.text();
      if (text?.trim()) return text;
    } catch {
      // Ignore and fallback below.
    }
  }
  return fallback;
}

function readStoredUsuarioId() {
  try {
    const rawUsuarioId = localStorage.getItem("usuarioId");
    if (rawUsuarioId) {
      const parsed = Number(rawUsuarioId);
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }

    const rawUsuario = localStorage.getItem("usuarioActual");
    const usuario = rawUsuario ? JSON.parse(rawUsuario) : null;
    const parsedFromUser = Number(usuario?.id);
    return !Number.isNaN(parsedFromUser) && parsedFromUser > 0 ? parsedFromUser : null;
  } catch {
    return null;
  }
}

export default function ValoracionComponente({ puntoId, onValoracionOk }) {
  const [puntuacion, setPuntuacion] = useState("5");
  const [comentario, setComentario] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errorLocal, setErrorLocal] = useState(null);
  const [notaMedia, setNotaMedia] = useState(null);
  const [totalVotos, setTotalVotos] = useState(0);

  const cargarMedia = async () => {
    try {
      const baseAPI = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
      const respuesta = await fetch(`${baseAPI}/api/valoraciones/punto/${puntoId}`);

      if (respuesta.ok) {
        const valoraciones = await respuesta.json();

        if (valoraciones && valoraciones.length > 0) {
          const suma = valoraciones.reduce((acc, v) => acc + v.puntuacion, 0);
          const media = (suma / valoraciones.length).toFixed(1);

          setNotaMedia(media);
          setTotalVotos(valoraciones.length);
        } else {
          setNotaMedia(null);
          setTotalVotos(0);
        }
      }
    } catch (err) {
      console.error("Error al calcular la media:", err);
    }
  };

  useEffect(() => {
    if (puntoId) cargarMedia();
  }, [puntoId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setErrorLocal(null);

    const parsedUsuarioId = readStoredUsuarioId();

    if (!parsedUsuarioId) {
      setErrorLocal("Debes iniciar sesion otra vez para valorar esta obra.");
      setGuardando(false);
      return;
    }

    try {
      const baseAPI = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
      const comentarioNormalizado = String(comentario ?? "").trim();
      const parsedPuntoId = Number(puntoId);
      const bodyValoracion = {
        puntuacion: Number(puntuacion),
        comentario: comentarioNormalizado,
      };

      const respuesta = await fetch(
        `${baseAPI}/api/valoraciones?usuarioId=${parsedUsuarioId}&puntoInteresId=${parsedPuntoId}`,
        {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyValoracion),
        },
      );

      if (!respuesta.ok) {
        const fallback =
          respuesta.status === 409
            ? "Ya habias valorado esta obra."
            : `No se pudo guardar tu resena (HTTP ${respuesta.status}).`;
        throw new Error(await readErrorMessage(respuesta, fallback));
      }

      alert("Tu valoracion ha sido guardada");
      setComentario("");
      await cargarMedia();

      if (onValoracionOk) onValoracionOk();
    } catch (err) {
      setErrorLocal(err?.message || "No se pudo guardar tu resena.");
    } finally {
      setGuardando(false);
    }
  };

  const renderEstrellas = (nota) => {
    const n = Math.round(nota);
    return "*".repeat(n);
  };

  return (
    <div>
      <div className="my-2 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-2.5">
        <div>
          <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Valoracion media
          </span>
          <div className="mt-0.5 flex items-center gap-1">
            {notaMedia ? (
              <>
                <span className="text-sm font-black text-slate-800">{notaMedia}</span>
                <span className="text-xs text-amber-500">{renderEstrellas(notaMedia)}</span>
              </>
            ) : (
              <span className="text-xs italic text-slate-400">Sin valoraciones aun</span>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="block text-[9px] font-bold tracking-wider text-slate-400 uppercase">
            Comunidad
          </span>
          <span className="text-xs font-bold text-slate-700">
            {totalVotos} {totalVotos === 1 ? "resena" : "resenas"}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-2 space-y-2 border-t border-slate-100 pt-2">
        <h4 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
          Deja tu valoracion
        </h4>

        {errorLocal ? (
          <div className="rounded bg-red-50 p-2 text-[10px] font-semibold text-red-600">{errorLocal}</div>
        ) : null}

        <div className="flex items-center gap-1.5">
          <label className="text-[11px] font-medium text-slate-500">Nota:</label>
          <select
            value={puntuacion}
            onChange={(e) => setPuntuacion(e.target.value)}
            className="w-full cursor-pointer rounded border border-slate-200 bg-linear-to-r from-white to-[#f8fbf1] px-1.5 py-0.5 text-xs font-bold text-slate-700"
          >
            <option value="5">***** (5)</option>
            <option value="4">**** (4)</option>
            <option value="3">*** (3)</option>
            <option value="2">** (2)</option>
            <option value="1">* (1)</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Que te parece esta obra?"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          maxLength="500"
          className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700"
        />

        <button
          type="submit"
          disabled={guardando}
          className="w-full cursor-pointer rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] py-1.5 text-[10px] font-bold text-slate-950 transition hover:brightness-[0.98]"
        >
          {guardando ? "Enviando..." : "Enviar resena"}
        </button>
      </form>
    </div>
  );
}
