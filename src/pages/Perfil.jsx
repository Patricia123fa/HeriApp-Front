import { useEffect, useState } from "react";
import Login from "./Login";
import { uploadService } from "../services/uploadService";
import { usuarioService } from "../services/usuarioService";
import { puntoService } from "../services/puntoService";
import { normalizeTagsInput } from "../types/contracts";
import { resolveMediaUrl } from "../utils/mediaUrl";
import asset03 from "../assets/03.svg";
import asset04 from "../assets/04.svg";
import asset12 from "../assets/12.svg";
import asset16 from "../assets/16.svg";

function readStoredSession() {
  try {
    // La vista necesita un id de usuario real para consultar /api/usuarios/{id};
    // por eso solo resolvemos sesión desde usuarioId o usuario.id.
    const rawUser = localStorage.getItem("usuarioActual");
    const rawUserId = localStorage.getItem("usuarioId");
    const parsedUser = rawUser && rawUser !== "undefined" ? JSON.parse(rawUser) : null;
    const resolvedId = String(
      rawUserId ||
      parsedUser?.id ||
      ""
    ).trim();

    return {
      usuario: parsedUser,
      usuarioId: resolvedId || null,
    };
  } catch {
    localStorage.removeItem("usuarioActual");
    localStorage.removeItem("usuarioId");
    return {
      usuario: null,
      usuarioId: null,
    };
  }
}

function getRawFotoPerfilUrl(usuario) {
  // Soportamos payloads antiguos y nuevos del backend sin romper la UI.
  return (
    usuario?.fotoPerfilUrl ||
    usuario?.perfil?.fotoPerfilUrl ||
    usuario?.fotoPerfil ||
    usuario?.perfil?.fotoPerfil ||
    usuario?.foto ||
    usuario?.perfil?.foto ||
    ""
  );
}

function getFotoPerfilUrl(usuario) {
  return resolveMediaUrl(getRawFotoPerfilUrl(usuario));
}

export default function Perfil() {
  const storedSession = readStoredSession();
  const [datosUsuario, setDatosUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [mostrarLogin, setMostrarLogin] = useState(() => !storedSession.usuarioId);
  const [usuarioId, setUsuarioId] = useState(() => storedSession.usuarioId);

  const [editando, setEditando] = useState(false);
  const [nuevaBio, setNuevaBio] = useState("");
  const [nuevoArchivoPerfil, setNuevoArchivoPerfil] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [idValoracionEditando, setIdValoracionEditando] = useState(null);
  const [comentarioEditado, setComentarioEditado] = useState("");
  const [puntuacionEditada, setPuntuacionEditada] = useState(5);
  const [guardandoVal, setGuardandoVal] = useState(false);
  const [misObras, setMisObras] = useState([]);
  const [cargandoObras, setCargandoObras] = useState(false);
  const [errorObras, setErrorObras] = useState("");
  const [obraEditandoId, setObraEditandoId] = useState(null);
  const [formObraEditada, setFormObraEditada] = useState({
    nombre: "",
    ciudad: "",
    fecha: "",
    tags: "",
    descripcion: "",
  });
  const [nuevoArchivoObra, setNuevoArchivoObra] = useState(null);
  const [guardandoObra, setGuardandoObra] = useState(false);

  const baseAPI = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:8080";

  const cargarDatosPerfil = async () => {
    if (!usuarioId) {
      setDatosUsuario(null);
      setCargando(false);
      return;
    }

    try {
      const respuesta = await fetch(`${baseAPI}/api/usuarios/${usuarioId}`);
      if (respuesta.ok) {
        const data = await respuesta.json();
        // Reescribimos la sesión local con la respuesta fresca para que
        // perfil, navbar y resto del front compartan la misma base.
        setDatosUsuario(data);
        setNuevaBio(data?.perfil?.bio ?? data?.bio ?? "");
        localStorage.setItem("usuarioActual", JSON.stringify(data));
        localStorage.setItem("usuarioId", String(data?.id ?? usuarioId));
      } else {
        localStorage.removeItem("usuarioActual");
        localStorage.removeItem("usuarioId");
        setDatosUsuario(null);
        setUsuarioId(null);
        setMostrarLogin(true);
      }
    } catch (error) {
      console.error("Error al cargar el perfil:", error);
    } finally {
      setCargando(false);
    }
  };

  const cargarMisObras = async (id) => {
    if (!id) {
      setMisObras([]);
      setErrorObras("");
      return;
    }

    setCargandoObras(true);
    setErrorObras("");
    try {
      // Las obras propias viven en un endpoint separado para no depender del
      // objeto usuario completo.
      const data = await puntoService.getByUsuario(id);
      setMisObras(Array.isArray(data) ? data : []);
    } catch (error) {
      setMisObras([]);
      setErrorObras(error?.message ?? "No se pudieron cargar tus obras.");
    } finally {
      setCargandoObras(false);
    }
  };

  useEffect(() => {
    if (!usuarioId) {
      setDatosUsuario(null);
      setCargando(false);
      setMostrarLogin(true);
      return;
    }

    setMostrarLogin(false);
    setCargando(true);
    cargarDatosPerfil();
    cargarMisObras(usuarioId);
  }, [usuarioId]);

  const handleGuardarPerfil = async () => {
    if (!usuarioId || !datosUsuario) {
      alert("Debes iniciar sesion para editar tu perfil.");
      return;
    }

    setGuardando(true);
    try {
      const fotoPerfilUrlSubida = nuevoArchivoPerfil ? await uploadService.uploadPerfilImage(nuevoArchivoPerfil) : "";
      const fotoPerfilUrlFinal = fotoPerfilUrlSubida || getRawFotoPerfilUrl(datosUsuario) || "";
      // El backend espera bio y foto dentro de perfil, y email con esa clave exacta.
      const datosModificados = {
        id: datosUsuario?.id,
        username: datosUsuario?.username,
        nombre: datosUsuario?.nombre,
        apellido: datosUsuario?.apellido,
        email: datosUsuario?.email || datosUsuario?.mail,
        perfil: {
          ...(datosUsuario?.perfil ?? {}),
          bio: nuevaBio,
          fotoPerfilUrl: fotoPerfilUrlFinal,
        },
      };

      const actualizado = await usuarioService.update(usuarioId, datosModificados);
      const datosLocalesActualizados = {
        ...datosUsuario,
        ...datosModificados,
        email: datosModificados.email,
        mail: datosModificados.email,
        perfil: {
          ...(datosUsuario?.perfil ?? {}),
          ...(datosModificados.perfil ?? {}),
        },
      };
      setDatosUsuario(actualizado || datosLocalesActualizados);
      setNuevaBio((actualizado || datosLocalesActualizados)?.perfil?.bio ?? "");
      setNuevoArchivoPerfil(null);
      setEditando(false);
      localStorage.setItem("usuarioActual", JSON.stringify(actualizado || datosLocalesActualizados));
      await cargarDatosPerfil();
    } catch (error) {
      console.error("Error al guardar el perfil:", error);
      alert(error?.message || "No se pudo actualizar el perfil");
    } finally {
      setGuardando(false);
    }
  };

  const handleActivarEditarVal = (val) => {
    setIdValoracionEditando(val.id);
    setComentarioEditado(val.comentario ?? "");
    setPuntuacionEditada(val.puntuacion ?? 5);
  };

  const handleGuardarValoracion = async (idValoracion) => {
    setGuardandoVal(true);
    try {
      // Aquí actualizamos solo los campos editables de la reseña.
      const respuesta = await fetch(`${baseAPI}/api/valoraciones/${idValoracion}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          comentario: comentarioEditado,
          puntuacion: Number(puntuacionEditada),
        }),
      });

      if (respuesta.ok) {
        alert("Valoracion actualizada");
        setIdValoracionEditando(null);
        await cargarDatosPerfil();
      } else {
        alert("No se pudo actualizar la valoracion");
      }
    } catch (error) {
      console.error("Error al editar la valoracion:", error);
    } finally {
      setGuardandoVal(false);
    }
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem("usuarioActual");
    localStorage.removeItem("usuarioId");
    localStorage.removeItem("authRole");
    localStorage.removeItem("adminIdentificador");
    localStorage.removeItem("adminPassword");
    setDatosUsuario(null);
    setUsuarioId(null);
    setMostrarLogin(true);
    window.location.hash = "/inicio";
  };

  const handleEmpezarEdicionObra = (obra) => {
    // Copiamos la obra al form para permitir edición parcial sin tocar
    // directamente el objeto que se está renderizando.
    setObraEditandoId(obra.id);
    setFormObraEditada({
      nombre: obra.nombre || "",
      ciudad: obra.ciudad || "",
      fecha: obra.fecha ? String(obra.fecha) : "",
      tags: Array.isArray(obra.tags) ? obra.tags.join(", ") : "",
      descripcion: obra.descripcion || "",
    });
    setNuevoArchivoObra(null);
  };

  const handleGuardarObra = async (obra) => {
    if (!obra?.id) return;

    setGuardandoObra(true);
    try {
      const imagenUrlSubida = nuevoArchivoObra ? await uploadService.uploadPuntoImage(nuevoArchivoObra) : "";
      // Cualquier edición deja la obra pendiente de revisión otra vez.
      const payloadActualizado = {
        ...obra,
        nombre: formObraEditada.nombre.trim(),
        ciudad: formObraEditada.ciudad.trim(),
        fecha: Number(formObraEditada.fecha) || obra.fecha,
        descripcion: formObraEditada.descripcion.trim(),
        tags: normalizeTagsInput(formObraEditada.tags),
        imagenUrl: imagenUrlSubida || obra.imagenUrl || obra.imagen || "",
        visible: false,
      };

      const obraActualizada = await puntoService.update(obra.id, payloadActualizado);
      setMisObras((actuales) => actuales.map((item) => (item.id === obra.id ? obraActualizada : item)));
      setObraEditandoId(null);
      setFormObraEditada({
        nombre: "",
        ciudad: "",
        fecha: "",
        tags: "",
        descripcion: "",
      });
      setNuevoArchivoObra(null);
      alert("La obra se ha actualizado y ha quedado pendiente de revision.");
    } catch (error) {
      alert(`No se pudo actualizar la obra: ${error?.message || "intentalo de nuevo"}`);
    } finally {
      setGuardandoObra(false);
    }
  };

  if (cargando) {
    return <div className="p-6 text-center text-xs font-bold text-slate-500">Cargando tu perfil de HERI...</div>;
  }

  if (!usuarioId) {
    return (
      <>
        {/* Estado de acceso: pantalla neutra con modal de login si el usuario no está autenticado */}
        <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center">
        <div className="w-full max-w-xl rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm">
          <h2 className="mb-2 text-lg font-black text-slate-800">Perfil no disponible</h2>
          <p className="text-sm font-medium text-slate-500">Inicia sesion para cargar tus datos de usuario.</p>
        </div>

        {mostrarLogin && (
          <Login
            onLoginSuccess={(usuario) => {
              if (usuario?.role === "admin") {
                setMostrarLogin(false);
                window.location.hash = "/admin/obras";
                return;
              }
              const resolvedId = String(usuario?.id || localStorage.getItem("usuarioId") || "").trim();
              if (usuario) {
                localStorage.setItem("usuarioActual", JSON.stringify(usuario));
              }
              if (resolvedId) {
                localStorage.setItem("usuarioId", resolvedId);
              }
              setDatosUsuario(usuario ?? null);
              setNuevaBio(usuario?.perfil?.bio ?? usuario?.bio ?? "");
              setUsuarioId(resolvedId || null);
              setMostrarLogin(false);
            }}
            onCerrar={() => {
              setMostrarLogin(false);
              window.location.hash = "/inicio";
            }}
          />
        )}
        </div>
      </>
    );
  }

  const misValoraciones = datosUsuario?.valoraciones ?? [];
  const fotoPerfilUrl = getFotoPerfilUrl(datosUsuario);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#ffffff_0%,#f6fbff_30%,#eef8f4_62%,#e2f0e8_100%)] px-4 pb-6 pt-24 sm:p-6 sm:pt-28">
      {/* Motivos decorativos: van detrás de las cards pero por delante del degradado general */}
      <img src={asset03} alt="" aria-hidden="true" className="pointer-events-none absolute left-[3%] top-[15%] z-0 hidden w-28 rotate-[-14deg] opacity-55 brightness-0 contrast-200 lg:block" />
      <img src={asset04} alt="" aria-hidden="true" className="pointer-events-none absolute right-[3%] top-[22%] z-0 hidden w-24 rotate-11 opacity-50 brightness-0 contrast-200 lg:block" />
      <img src={asset12} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-[13%] left-[10%] z-0 hidden w-30 rotate-[8deg] opacity-45 brightness-0 contrast-200 lg:block" />
      <img src={asset16} alt="" aria-hidden="true" className="pointer-events-none absolute bottom-[8%] right-[8%] z-0 hidden w-26 -rotate-12 opacity-50 brightness-0 contrast-200 lg:block" />

      {/* Malla principal en tres columnas: perfil, obras propias y valoraciones */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-4 sm:gap-6 xl:grid-cols-[0.9fr_1.15fr_1.15fr]">
        {/* Columna de identidad y edición básica del usuario */}
        <section className="space-y-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            {fotoPerfilUrl ? (
              <img
                src={fotoPerfilUrl}
                alt={datosUsuario?.username || "Perfil"}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-slate-100"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-black text-white shadow-inner">
                {datosUsuario?.nombre?.charAt(0).toUpperCase() ?? "U"}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-black text-slate-800">
                {datosUsuario?.nombre} {datosUsuario?.apellido}
              </h2>
              <div className="mt-0.5 flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-slate-400">@{datosUsuario?.username}</span>
                <span className="text-xs font-medium text-slate-500">{datosUsuario?.mail ?? "sin-email@heri.com"}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCerrarSesion}
              className="w-full cursor-pointer rounded-lg bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-3 py-2 text-[11px] font-bold text-slate-950 transition hover:brightness-[0.98] sm:w-auto sm:py-1.5"
            >
              Cerrar sesion
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Mi perfil</h3>
              {!editando && (
                <button
                  onClick={() => setEditando(true)}
                  className="cursor-pointer text-[11px] font-bold text-blue-600 hover:underline"
                >
                  Editar perfil
                </button>
              )}
            </div>

            {editando ? (
              <div className="flex flex-col gap-3">
                <textarea
                  value={nuevaBio}
                  onChange={(e) => setNuevaBio(e.target.value)}
                  maxLength={500}
                  rows={4}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Escribe algo sobre ti..."
                />

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-500">Foto de perfil</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNuevoArchivoPerfil(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 file:mr-2 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setEditando(false);
                      setNuevaBio(datosUsuario?.perfil?.bio ?? datosUsuario?.bio ?? "");
                      setNuevoArchivoPerfil(null);
                    }}
                    className="cursor-pointer rounded-lg bg-linear-to-r from-white to-[#f3f4f6] px-3 py-1 text-[11px] font-bold text-slate-600 transition hover:brightness-[0.99]"
                    disabled={guardando}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleGuardarPerfil}
                    className="cursor-pointer rounded-lg bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-3 py-1 text-[11px] font-bold text-slate-950 shadow-sm transition hover:brightness-[0.98]"
                    disabled={guardando}
                  >
                    {guardando ? "Guardando..." : "Guardar"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium italic text-slate-700">
                "{datosUsuario?.perfil?.bio ?? datosUsuario?.bio ?? "Hola. Estoy explorando las rutas de arte urbano con HERI."}"
              </p>
            )}
          </div>
        </section>

        {/* Columna de autoría: listado editable de obras subidas por el usuario */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-black tracking-wider text-slate-400 uppercase">
              Mis obras subidas
            </h3>
            <span className="rounded-full border border-violet-100 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold text-violet-600">
              {misObras.length} {misObras.length === 1 ? "obra" : "obras"}
            </span>
          </div>

          {cargandoObras ? (
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center text-xs font-medium text-slate-400">
              Cargando tus obras subidas...
            </div>
          ) : errorObras ? (
            <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-center text-xs font-medium text-red-600">
              {errorObras}
            </div>
          ) : misObras.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs font-medium italic text-slate-400">
              Aun no has subido obras.
            </div>
          ) : (
            <div className="space-y-3">
              {misObras.map((obra) => {
                const imagenUrl = resolveMediaUrl(obra?.imagenUrl || "");
                const ubicacion = obra?.ciudad || obra?.region || "Ubicacion no disponible";

                return (
                  <article
                    key={obra.id ?? `${obra.nombre}-${ubicacion}`}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition-colors hover:border-slate-200 sm:flex-row"
                  >
                    {imagenUrl ? (
                      <img
                        src={imagenUrl}
                        alt={obra.nombre || "Obra"}
                        className="h-36 w-full shrink-0 rounded-xl object-cover sm:h-18 sm:w-18"
                      />
                    ) : (
                      <div className="flex h-36 w-full shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white text-[10px] font-semibold text-slate-400 sm:h-18 sm:w-18">
                        Sin imagen
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <h4 className="text-sm font-bold text-slate-800">{obra.nombre || "Obra sin nombre"}</h4>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                            {obra.tipo || "tipo"}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${obra.visible === false ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                            {obra.visible === false ? "Pendiente de revision" : "Visible"}
                          </span>
                          {obraEditandoId !== obra.id ? (
                            <button
                              type="button"
                              onClick={() => handleEmpezarEdicionObra(obra)}
                              className="rounded-full bg-[#f5d9ff] px-2 py-0.5 text-[10px] font-bold text-slate-700 transition hover:bg-[#ead1fb]"
                            >
                              Editar
                            </button>
                          ) : null}
                        </div>
                      </div>

                      <p className="text-xs font-medium text-slate-500">{ubicacion}</p>

                      {obraEditandoId === obra.id ? (
                        <div className="space-y-2">
                          <input
                            value={formObraEditada.nombre}
                            onChange={(e) => setFormObraEditada((actual) => ({ ...actual, nombre: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600 outline-none focus:border-[#b598e2]"
                            placeholder="Nombre de la obra"
                          />
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              value={formObraEditada.ciudad}
                              onChange={(e) => setFormObraEditada((actual) => ({ ...actual, ciudad: e.target.value }))}
                              className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600 outline-none focus:border-[#b598e2]"
                              placeholder="Ciudad"
                            />
                            <input
                              type="number"
                              min="1900"
                              max="2100"
                              value={formObraEditada.fecha}
                              onChange={(e) => setFormObraEditada((actual) => ({ ...actual, fecha: e.target.value }))}
                              className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600 outline-none focus:border-[#b598e2]"
                              placeholder="Ano"
                            />
                          </div>
                          <input
                            value={formObraEditada.tags}
                            onChange={(e) => setFormObraEditada((actual) => ({ ...actual, tags: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600 outline-none focus:border-[#b598e2]"
                            placeholder="Tags separados por comas"
                          />
                          <textarea
                            value={formObraEditada.descripcion}
                            onChange={(e) => setFormObraEditada((actual) => ({ ...actual, descripcion: e.target.value }))}
                            rows={3}
                            maxLength={500}
                            className="w-full resize-none rounded-xl border border-slate-200 bg-white p-2 text-xs text-slate-600 outline-none focus:border-[#b598e2]"
                            placeholder="Edita la descripcion de tu obra"
                          />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setNuevoArchivoObra(e.target.files?.[0] || null)}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 file:mr-2 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setObraEditandoId(null);
                                setFormObraEditada({
                                  nombre: "",
                                  ciudad: "",
                                  fecha: "",
                                  tags: "",
                                  descripcion: "",
                                });
                                setNuevoArchivoObra(null);
                              }}
                              className="rounded-full bg-linear-to-r from-white to-[#f3f4f6] px-3 py-1 text-[10px] font-bold text-slate-600 transition hover:brightness-[0.99]"
                              disabled={guardandoObra}
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGuardarObra(obra)}
                              className="rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] px-3 py-1 text-[10px] font-bold text-slate-950 transition hover:brightness-[0.98]"
                              disabled={guardandoObra}
                            >
                              {guardandoObra ? "Guardando..." : "Guardar"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600">
                          {obra.descripcion || "Sin descripcion."}
                        </p>
                      )}

                      {Array.isArray(obra.tags) && obra.tags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {obra.tags.map((tag) => (
                            <span key={tag} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Columna de comunidad: reseñas propias con edición rápida */}
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xs font-black tracking-wider text-slate-400 uppercase">
              Mis valoraciones de arte urbano
            </h3>
            <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-600">
              {misValoraciones.length} {misValoraciones.length === 1 ? "resena" : "resenas"}
            </span>
          </div>

          {misValoraciones.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs font-medium italic text-slate-400">
              Aun no has valorado ninguna obra. Sal a explorar.
            </div>
          ) : (
            <div className="space-y-3">
              {misValoraciones.map((val) => {
                const estaEditandoEste = idValoracionEditando === val.id;

                return (
                  <article
                    key={val.id}
                    className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 transition-colors hover:border-slate-200"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-800">{val.nombrePunto ?? "Obra urbana"}</h4>

                      {!estaEditandoEste ? (
                        <span className="whitespace-nowrap text-[10px] font-bold text-amber-500">
                          {"*".repeat(val.puntuacion || 5)} ({val.puntuacion})
                        </span>
                      ) : (
                        <select
                          value={puntuacionEditada}
                          onChange={(e) => setPuntuacionEditada(Number(e.target.value))}
                          className="rounded-md border border-slate-200 bg-white p-0.5 text-[11px] font-bold text-amber-600 focus:outline-none"
                        >
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4">4</option>
                          <option value="5">5</option>
                        </select>
                      )}
                    </div>

                    {!estaEditandoEste ? (
                      <p className="rounded-lg border border-slate-100 bg-white p-2 text-xs font-medium text-slate-600">
                        {val.comentario || <span className="italic text-slate-400">Sin comentario, solo puntuacion.</span>}
                      </p>
                    ) : (
                      <textarea
                        value={comentarioEditado}
                        onChange={(e) => setComentarioEditado(e.target.value)}
                        rows={2}
                        maxLength={300}
                        className="w-full resize-none rounded-xl border border-blue-300 bg-white p-2 text-xs font-medium text-slate-700 focus:outline-none"
                        placeholder="Edita tu opinion..."
                      />
                    )}

                    <div className="flex justify-end gap-1.5 pt-0.5">
                      {!estaEditandoEste ? (
                        <button
                          onClick={() => handleActivarEditarVal(val)}
                          className="cursor-pointer text-[10px] font-black text-blue-600 hover:underline"
                        >
                          Editar resena
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setIdValoracionEditando(null)}
                            className="cursor-pointer rounded-md bg-linear-to-r from-white to-[#f3f4f6] px-2.5 py-0.5 text-[10px] font-bold text-slate-600 hover:brightness-[0.99]"
                            disabled={guardandoVal}
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleGuardarValoracion(val.id)}
                            className="cursor-pointer rounded-md bg-linear-to-r from-[#f5d9ff] to-[#b598e2] px-2.5 py-0.5 text-[10px] font-black text-slate-950 shadow-xs hover:brightness-[0.98]"
                            disabled={guardandoVal}
                          >
                            {guardandoVal ? "..." : "Guardar"}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
