import { useState, useEffect } from "react";

export default function ValoracionComponente({ puntoId, onValoracionOk }) {
  const [puntuacion, setPuntuacion] = useState("5");
  const [comentario, setComentario] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errorLocal, setErrorLocal] = useState(null);

  // --- NUEVOS ESTADOS PARA LA MEDIA ---
  const [notaMedia, setNotaMedia] = useState(null);
  const [totalVotos, setTotalVotos] = useState(0);

  // Función para pedir al backend las notas de este punto y calcular la media
  const cargarMedia = async () => {
    try {
      const baseAPI = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";
      const respuesta = await fetch(`${baseAPI}/api/valoraciones/punto/${puntoId}`);
      
      if (respuesta.ok) {
        const valoraciones = await respuesta.json();
        
        if (valoraciones && valoraciones.length > 0) {
          // Sumamos todas las puntuaciones
          const suma = valoraciones.reduce((acc, v) => acc + v.puntuacion, 0);
          // Calculamos la media con un decimal (Ej: 4.3)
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

  // Cargamos la media en cuanto aparece el pin en pantalla
  useEffect(() => {
    if (puntoId) cargarMedia();
  }, [puntoId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setErrorLocal(null);

    const rawUsuarioId = localStorage.getItem("usuarioId");
    let parsedUsuarioId = Number(rawUsuarioId);

    if (!rawUsuarioId || Number.isNaN(parsedUsuarioId) || parsedUsuarioId <= 0) {
      parsedUsuarioId = 1; // Tu seguro de emergencia activo
    }

    try {
      const baseAPI = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";

      const bodyValoracion = {
        puntuacion: Number(puntuacion),
        comentario: comentario,
        usuario: { id: parsedUsuarioId },
        puntoInteres: { id: Number(puntoId) }
      };

      const respuesta = await fetch(`${baseAPI}/api/valoraciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyValoracion),
      });

      if (!respuesta.ok) throw new Error();

      alert("¡Tu valoración ha sido guardada!");
      setComentario(""); 
      
      // 🔄 Truco de fluidez: Recargamos la media inmediatamente tras votar
      await cargarMedia();
      
      if (onValoracionOk) onValoracionOk(); 
    } catch (err) {
      setErrorLocal("No se pudo guardar tu reseña.");
    } finally {
      setGuardando(false);
    }
  };

  // Función auxiliar para pintar estrellas visuales según la nota
  const renderEstrellas = (nota) => {
    const n = Math.round(nota);
    return "⭐".repeat(n);
  };

  return (
    <div className="font-sans">
      
      {/* --- SECCIÓN VISUAL DE LA MEDIA --- */}
      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 my-2 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Valoración Media
          </span>
          <div className="flex items-center gap-1 mt-0.5">
            {notaMedia ? (
              <>
                <span className="text-sm font-black text-slate-800">{notaMedia}</span>
                <span className="text-xs text-amber-500">{renderEstrellas(notaMedia)}</span>
              </>
            ) : (
              <span className="text-xs text-slate-400 italic">Sin valoraciones aún</span>
            )}
          </div>
        </div>
        <div className="text-right">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
            Comunidad
          </span>
          <span className="text-xs font-bold text-slate-700">
            {totalVotos} {totalVotos == 1 ? "reseña" : "reseñas"}
          </span>
        </div>
      </div>

      {/* Formulario para añadir nueva reseña */}
      <form onSubmit={handleSubmit} className="space-y-2 border-t border-slate-100 pt-2 mt-2">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Deja tu valoración
        </h4>
        
        {errorLocal && <div className="p-2 text-[10px] bg-red-50 text-red-600 rounded font-semibold">{errorLocal}</div>}

        <div className="flex items-center gap-1.5">
          <label className="text-[11px] text-slate-500 font-medium">Nota:</label>
          <select 
            value={puntuacion}
            onChange={(e) => setPuntuacion(e.target.value)}
            className="bg-white border border-slate-200 rounded px-1.5 py-0.5 text-xs font-bold text-slate-700 w-full cursor-pointer"
          >
            <option value="5">⭐⭐⭐⭐⭐ (5)</option>
            <option value="4">⭐⭐⭐⭐ (4)</option>
            <option value="3">⭐⭐⭐ (3)</option>
            <option value="2">⭐⭐ (2)</option>
            <option value="1">⭐ (1)</option>
          </select>
        </div>

        <input 
          type="text"
          placeholder="¿Qué te parece esta obra?"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          maxLength="150"
          className="w-full px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded text-slate-700 font-medium"
        />

        <button 
          type="submit"
          disabled={guardando}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold py-1.5 rounded transition-colors cursor-pointer"
        >
          {guardando ? "Enviando..." : "Enviar reseña"}
        </button>
      </form>
    </div>
  );
}