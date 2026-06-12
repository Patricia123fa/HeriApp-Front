import { useEffect, useMemo, useState } from "react";
import { puntoService } from "../services/puntoService";
import { resolveMediaUrl } from "../utils/mediaUrl";

function readAdminSession() {
  // Permitimos leer tanto de sessionStorage (flujo actual) como de localStorage por compatibilidad con sesiones antiguas del front.
  return {
    role: localStorage.getItem("authRole") || "",
    adminIdentificador: sessionStorage.getItem("adminIdentificador") || localStorage.getItem("adminIdentificador") || "",
    adminPassword: sessionStorage.getItem("adminPassword") || localStorage.getItem("adminPassword") || "",
  };
}

function normalizeTagsInput(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function getObraTimestamp(obra) {
  const posiblesFechas = [
    obra?.createdAt,
    obra?.fechaCreacion,
    obra?.fechaAlta,
    obra?.publicadoEn,
    obra?.updatedAt,
  ];

  for (const valor of posiblesFechas) {
    const timestamp = Date.parse(valor);
    if (!Number.isNaN(timestamp)) return timestamp;
  }

  return Number(obra?.id) || 0;
}

export default function AdminObras() {
  const [session] = useState(readAdminSession);
  const [obras, setObras] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    ciudad: "",
    tags: "",
  });
  const [guardandoId, setGuardandoId] = useState(null);

  const isAdmin = session.role === "admin" && session.adminIdentificador && session.adminPassword;

  const cargarObras = async () => {
    if (!isAdmin) {
      setError("No hay una sesion de administrador activa.");
      setCargando(false);
      return;
    }

    try {
      setCargando(true);
      setError("");
      // El endpoint admin devuelve también obras ocultas o pendientes.
      const data = await puntoService.getAllAdmin(session.adminIdentificador, session.adminPassword);
      setObras(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message ?? "No se pudieron cargar las obras para moderacion.");
      setObras([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarObras();
  }, []);

  const obrasOrdenadas = useMemo(() => {
    return [...obras].sort((a, b) => {
      const aPendiente = a?.visible === false;
      const bPendiente = b?.visible === false;

      if (aPendiente !== bPendiente) {
        return Number(bPendiente) - Number(aPendiente);
      }

      return getObraTimestamp(b) - getObraTimestamp(a);
    });
  }, [obras]);

  const handleEmpezarEdicion = (obra) => {
    setEditandoId(obra.id);
    setForm({
      nombre: obra?.nombre || "",
      descripcion: obra?.descripcion || "",
      ciudad: obra?.ciudad || "",
      tags: Array.isArray(obra?.tags) ? obra.tags.join(", ") : "",
    });
  };

  const handleActualizarObra = async (obra) => {
    setGuardandoId(obra.id);
    try {
      // La edición admin toca solo campos moderables; no reconstruimos toda la obra.
      const actualizada = await puntoService.updateAdmin(
        obra.id,
        {
          nombre: form.nombre.trim(),
          descripcion: form.descripcion.trim(),
          ciudad: form.ciudad.trim(),
          tags: normalizeTagsInput(form.tags),
          visible: Boolean(obra.visible),
        },
        session.adminIdentificador,
        session.adminPassword
      );
      setObras((actuales) => actuales.map((item) => (item.id === obra.id ? actualizada : item)));
      setEditandoId(null);
    } catch (e) {
      alert(e?.message ?? "No se pudo actualizar la obra.");
    } finally {
      setGuardandoId(null);
    }
  };

  const handleCambiarVisibilidad = async (obra, accion) => {
    setGuardandoId(obra.id);
    try {
      // Según la acción elegimos aprobar u ocultar.
      const actualizada = accion === "aprobar"
        ? await puntoService.approveAdmin(obra.id, session.adminIdentificador, session.adminPassword)
        : await puntoService.hideAdmin(obra.id, session.adminIdentificador, session.adminPassword);
      setObras((actuales) => actuales.map((item) => (item.id === obra.id ? actualizada : item)));
    } catch (e) {
      alert(e?.message ?? "No se pudo cambiar la visibilidad.");
    } finally {
      setGuardandoId(null);
    }
  };

  const handleCerrarSesionAdmin = () => {
    localStorage.removeItem("authRole");
    localStorage.removeItem("adminIdentificador");
    localStorage.removeItem("adminPassword");
    sessionStorage.removeItem("adminIdentificador");
    sessionStorage.removeItem("adminPassword");
    localStorage.removeItem("usuarioActual");
    localStorage.removeItem("usuarioId");
    window.location.hash = "/inicio";
  };

  if (cargando) {
    return <div className="p-6 pt-28 text-center text-xs font-bold text-slate-500">Cargando moderacion de obras...</div>;
  }

  if (!isAdmin) {
    return (
      <>
        {/* Estado de acceso: si no hay sesión admin válida, bloqueamos la vista con un mensaje simple */}
        <div className="min-h-screen bg-slate-50 p-6 pt-28">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Acceso restringido</h2>
          <p className="mt-2 text-sm text-slate-500">Necesitas iniciar sesion como administrador para acceder a esta vista.</p>
        </div>
        </div>
      </>
    );
  }

  return (
    <main className="min-h-screen bg-linear-to-b from-[#f7fbf5] to-white px-4 pb-8 pt-24 sm:p-6 sm:pt-28">
      <section className="mx-auto max-w-6xl">
        {/* Cabecera del panel: resume la función moderadora y ofrece cierre de sesión */}
        <div className="mb-6 rounded-[28px] border border-[#d9efc2] bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.08)] sm:p-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:flex-wrap">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-slate-500">Administracion</p>
              <h1 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">Moderacion de obras</h1>
              <p className="mt-2 text-sm text-slate-600">Las obras pendientes de revision aparecen primero para facilitar la moderacion de las publicaciones mas recientes.</p>
            </div>
            <button
              type="button"
              onClick={handleCerrarSesionAdmin}
              className="w-full rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_14px_28px_rgba(181,152,226,0.22)] transition hover:brightness-[0.98] sm:w-auto sm:py-2"
            >
              Cerrar sesion admin
            </button>
          </div>
        </div>

        {error ? <p className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}

        {/* Listado de obras: cada card mezcla revisión visual, estado y edición rápida */}
        <div className="grid gap-5 lg:grid-cols-2">
          {obrasOrdenadas.map((obra) => {
            const editando = editandoId === obra.id;
            const imagen = resolveMediaUrl(obra?.imagenUrl || obra?.imagen || obra?.fotoUrl || obra?.foto || "");
            return (
              <article key={obra.id} className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_18px_48px_rgba(15,23,42,0.08)]">
                <div className="flex flex-col gap-4 sm:flex-row">
                  {imagen ? (
                    <img src={imagen} alt={obra.nombre || "Obra"} className="h-48 w-full rounded-2xl object-cover sm:h-28 sm:w-28" />
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-xs font-semibold text-slate-400 sm:h-28 sm:w-28">
                      Sin imagen
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h2 className="text-lg font-black text-slate-900">{obra.nombre || "Obra sin nombre"}</h2>
                        <p className="text-sm text-slate-500">{obra.ciudad || "Ciudad sin definir"}</p>
                      </div>
                      <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${obra.visible ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {obra.visible ? "Visible" : "Pendiente de revision"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                      {obra.creadorUsername ? `Subida por @${obra.creadorUsername}` : "Autor sin username"}
                    </p>
                    <p className="mt-3 text-sm text-slate-600">{obra.descripcion || "Sin descripcion."}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(Array.isArray(obra.tags) ? obra.tags : []).map((tag) => (
                        <span key={`${obra.id}-${tag}`} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {editando ? (
                  <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <input
                      value={form.nombre}
                      onChange={(e) => setForm((actual) => ({ ...actual, nombre: e.target.value }))}
                      placeholder="Nombre"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
                    />
                    <input
                      value={form.ciudad}
                      onChange={(e) => setForm((actual) => ({ ...actual, ciudad: e.target.value }))}
                      placeholder="Ciudad"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
                    />
                    <input
                      value={form.tags}
                      onChange={(e) => setForm((actual) => ({ ...actual, tags: e.target.value }))}
                      placeholder="Tags separados por comas"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
                    />
                    <textarea
                      value={form.descripcion}
                      onChange={(e) => setForm((actual) => ({ ...actual, descripcion: e.target.value }))}
                      rows={4}
                      placeholder="Descripcion"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
                    />
                    <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => setEditandoId(null)}
                        className="w-full rounded-full bg-linear-to-r from-white to-[#f3f4f6] px-4 py-2 text-xs font-bold text-slate-700 transition hover:brightness-[0.99] sm:w-auto"
                        disabled={guardandoId === obra.id}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleActualizarObra(obra)}
                        className="w-full rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-[0.98] sm:w-auto"
                        disabled={guardandoId === obra.id}
                      >
                        {guardandoId === obra.id ? "Guardando..." : "Guardar cambios"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleCambiarVisibilidad(obra, "aprobar")}
                      className="w-full rounded-full bg-linear-to-r from-[#ebfcc8] to-[#9bb586] px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-[0.98] sm:w-auto"
                      disabled={guardandoId === obra.id}
                    >
                      Aprobar / Mostrar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCambiarVisibilidad(obra, "ocultar")}
                      className="w-full rounded-full bg-linear-to-r from-white to-[#f3f4f6] px-4 py-2 text-xs font-bold text-slate-700 transition hover:brightness-[0.99] sm:w-auto"
                      disabled={guardandoId === obra.id}
                    >
                      Ocultar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEmpezarEdicion(obra)}
                      className="w-full rounded-full bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-4 py-2 text-xs font-bold text-slate-950 transition hover:brightness-[0.98] sm:w-auto"
                    >
                      Editar datos
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
