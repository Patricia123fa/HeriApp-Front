function SocialIcon({ children }) {
  return (
    <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/88 text-slate-900 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
      {children}
    </span>
  );
}

function ContactCard({ eyebrow, title, description, tone = "green" }) {
  const toneClass =
    tone === "pink"
      ? "from-[#ffd7d1] via-white to-[#fff3ef]"
      : "from-[#ebfcc8] via-white to-[#f8fff0]";

  return (
    <article className={`rounded-[30px] border border-white/80 bg-linear-to-br ${toneClass} p-6 shadow-[0_18px_48px_rgba(15,23,42,0.08)]`}>
      <p className="text-[11px] font-black uppercase tracking-[0.24em] text-slate-500">{eyebrow}</p>
      <h2 className="mt-4 text-2xl font-black text-slate-950">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </article>
  );
}

export default function Contacto() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(235,252,200,0.9),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(255,189,189,0.72),transparent_26%),linear-gradient(180deg,#f9fbff_0%,#ffffff_56%,#fef7f5_100%)] px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <section className="relative overflow-hidden rounded-[36px] border border-[#f0e6dc] bg-white/88 px-6 py-8 shadow-[0_28px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl sm:px-8 sm:py-10">
          <div className="absolute -right-14 -top-10 h-44 w-44 rounded-full bg-[#ebfcc8]/55 blur-3xl" />
          <div className="absolute -bottom-16 left-10 h-36 w-36 rounded-full bg-[#ffbdbd]/45 blur-3xl" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.28em] text-[#c96f4f]">Contacto HERI</p>
              <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
                Un espacio para preguntas, alianzas y nuevas ideas alrededor del patrimonio urbano.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                Un espacio pensado para centralizar mensajes, colaboraciones, preguntas y propuestas alrededor de
                HERI en una sola vista clara y accesible.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="rounded-3xl border border-[#e8f0d6] bg-linear-to-br from-[#ebfcc8] to-white px-5 py-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Tiempo medio</p>
                <p className="mt-2 text-xl font-black text-slate-950">24-48 h</p>
                <p className="mt-1 text-sm text-slate-600">Para feedback, dudas o propuestas.</p>
              </div>
              <div className="rounded-3xl border border-[#f3d4cb] bg-linear-to-br from-[#ffddd5] to-white px-5 py-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Colaboración</p>
                <p className="mt-2 text-xl font-black text-slate-950">Instituciones y creadoras</p>
                <p className="mt-1 text-sm text-slate-600">Rutas, patrimonio local y difusión.</p>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white px-5 py-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Canales</p>
                <p className="mt-2 text-xl font-black text-slate-950">Formulario y redes</p>
                <p className="mt-1 text-sm text-slate-600">Todo concentrado en una sola vista.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <ContactCard
            eyebrow="Colaboraciones"
            title="Propuestas para ampliar HERI"
            description="Espacio pensado para sumar nuevas rutas, patrimonio de barrio, obras pendientes de incorporar, colaboraciones culturales o ideas para futuras capas del mapa."
          />
          <ContactCard
            eyebrow="Feedback"
            title="Mejoras sobre la experiencia"
            description="Sugerencias sobre filtros, navegación móvil, fichas de puntos, calidad del contenido o cualquier detalle que ayude a pulir la experiencia general."
            tone="pink"
          />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-[34px] border border-[#f0e6dc] bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.26em] text-slate-500">Formulario</p>
                <h2 className="mt-3 text-3xl font-black text-slate-950">Escríbenos</h2>
              </div>
              <div className="rounded-full bg-linear-to-r from-[#ebfcc8] to-[#dff4ba] px-4 py-2 text-xs font-bold text-slate-900">
                Formulario de contacto
              </div>
            </div>

            <form className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Nombre</span>
                  <input
                    type="text"
                    placeholder="Tu nombre"
                    className="rounded-2xl border border-[#e6ddd5] bg-[#fffdfb] px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#d39b84]"
                  />
                </label>

                <label className="grid gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Email</span>
                  <input
                    type="email"
                    placeholder="tu@email.com"
                    className="rounded-2xl border border-[#e6ddd5] bg-[#fffdfb] px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#d39b84]"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-[0.9fr_1.1fr]">
                <label className="grid gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Motivo</span>
                  <select className="rounded-2xl border border-[#e6ddd5] bg-[#fffdfb] px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#d39b84]">
                    <option>Feedback general</option>
                    <option>Colaboracion institucional</option>
                    <option>Propuesta de ruta</option>
                    <option>Incidencia tecnica</option>
                    <option>Prensa o difusion</option>
                  </select>
                </label>

                <label className="grid gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Ciudad o contexto</span>
                  <input
                    type="text"
                    placeholder="Ej. Gijon, Paris, ruta industrial..."
                    className="rounded-2xl border border-[#e6ddd5] bg-[#fffdfb] px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#d39b84]"
                  />
                </label>
              </div>

              <label className="grid gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Mensaje</span>
                <textarea
                  rows={8}
                  placeholder="Cuéntanos qué necesitas, qué mejorarías o cómo te gustaría colaborar con HERI."
                  className="resize-none rounded-3xl border border-[#e6ddd5] bg-[#fffdfb] px-4 py-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-[#d39b84]"
                />
              </label>

              <div className="flex flex-col gap-3 rounded-3xl border border-[#eef2e5] bg-linear-to-r from-[#f8fff0] to-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xl text-sm text-slate-600">
                  Comparte tu mensaje, una propuesta de colaboración o cualquier idea para seguir haciendo crecer HERI.
                </p>
                <button
                  type="button"
                  className="rounded-full bg-linear-to-r from-[#ffbdbd] to-[#ffa78f] px-6 py-3 text-sm font-bold text-slate-950 transition hover:brightness-[0.98]"
                >
                  Enviar mensaje
                </button>
              </div>
            </form>
          </article>

          <div className="grid gap-6">
            <article className="rounded-[34px] border border-[#f0e6dc] bg-white/90 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8">
              <p className="text-[11px] font-black uppercase tracking-[0.26em] text-slate-500">Canales directos</p>
              <h2 className="mt-3 text-3xl font-black text-slate-950">Dónde encontrarnos</h2>
              <div className="mt-6 grid gap-4">
                <div className="rounded-3xl border border-slate-200 bg-[#fcfcfb] px-4 py-4">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Email</p>
                  <p className="mt-2 text-lg font-bold text-slate-950">hola@heri.app</p>
                  <p className="mt-1 text-sm text-slate-600">Para consultas generales, soporte o colaboraciones.</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-[#fcfcfb] px-4 py-4">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Redes</p>
                  <p className="mt-2 text-lg font-bold text-slate-950">@heri.map</p>
                  <p className="mt-1 text-sm text-slate-600">Actualizaciones, proyectos en marcha y comunidad.</p>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-[#fcfcfb] px-4 py-4">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-500">Disponibilidad</p>
                  <p className="mt-2 text-lg font-bold text-slate-950">Lunes a viernes</p>
                  <p className="mt-1 text-sm text-slate-600">Respuesta prioritaria para mensajes del formulario.</p>
                </div>
              </div>
            </article>

            <article className="rounded-[34px] border border-[#f0e6dc] bg-linear-to-br from-[#f7fbff] via-white to-[#fff5f1] p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.26em] text-slate-500">Redes y comunidad</p>
                  <h2 className="mt-3 text-3xl font-black text-slate-950">Síguenos</h2>
                </div>
                <div className="rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold text-slate-600 shadow-sm">
                  Comunidad HERI
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <a href="#/" className="group flex items-center gap-4 rounded-3xl border border-white/80 bg-white/88 px-4 py-4 transition hover:-translate-y-0.5">
                  <SocialIcon>
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                      <path d="M13.5 9H16V6h-2.5C10.46 6 9 7.79 9 10.53V13H7v3h2v5h3v-5h2.4l.6-3H12v-2.1c0-.88.24-1.4 1.5-1.4Z" />
                    </svg>
                  </SocialIcon>
                  <div>
                    <p className="text-sm font-bold text-slate-950">Facebook</p>
                    <p className="text-xs text-slate-500">Noticias y comunidad local</p>
                  </div>
                </a>

                <a href="#/" className="group flex items-center gap-4 rounded-3xl border border-white/80 bg-white/88 px-4 py-4 transition hover:-translate-y-0.5">
                  <SocialIcon>
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm8.9 1.35a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8Z" />
                    </svg>
                  </SocialIcon>
                  <div>
                    <p className="text-sm font-bold text-slate-950">Instagram</p>
                    <p className="text-xs text-slate-500">Nuevas obras, mapas y escenas urbanas</p>
                  </div>
                </a>

                <a href="#/" className="group flex items-center gap-4 rounded-3xl border border-white/80 bg-white/88 px-4 py-4 transition hover:-translate-y-0.5">
                  <SocialIcon>
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                      <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.34 18H5.67V9.41h2.67V18ZM7 8.27a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1ZM18.33 18h-2.66v-4.18c0-1-.02-2.3-1.4-2.3-1.4 0-1.62 1.1-1.62 2.22V18H10V9.41h2.56v1.17h.04c.35-.67 1.23-1.38 2.53-1.38 2.7 0 3.2 1.78 3.2 4.09V18Z" />
                    </svg>
                  </SocialIcon>
                  <div>
                    <p className="text-sm font-bold text-slate-950">LinkedIn</p>
                    <p className="text-xs text-slate-500">Proyecto, cultura digital y colaboraciones</p>
                  </div>
                </a>

                <a href="#/" className="group flex items-center gap-4 rounded-3xl border border-white/80 bg-white/88 px-4 py-4 transition hover:-translate-y-0.5">
                  <SocialIcon>
                    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                      <path d="M21.54 6.42a8.84 8.84 0 0 1-2.54.7 4.43 4.43 0 0 0 1.94-2.45 8.87 8.87 0 0 1-2.8 1.07A4.42 4.42 0 0 0 10.6 9.77 12.54 12.54 0 0 1 3.5 6.16a4.42 4.42 0 0 0 1.37 5.9 4.38 4.38 0 0 1-2-.56v.06a4.42 4.42 0 0 0 3.54 4.33 4.43 4.43 0 0 1-2 .08 4.43 4.43 0 0 0 4.13 3.08A8.87 8.87 0 0 1 2 20.29 12.5 12.5 0 0 0 8.77 22c8.13 0 12.58-6.73 12.58-12.58l-.01-.57a8.98 8.98 0 0 0 2.2-2.29Z" />
                    </svg>
                  </SocialIcon>
                  <div>
                    <p className="text-sm font-bold text-slate-950">X / Twitter</p>
                    <p className="text-xs text-slate-500">Lanzamientos y conversación rápida</p>
                  </div>
                </a>
              </div>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
