export default function SobreHeri() {
  return (
    <main className="min-h-[calc(100vh-6rem)] bg-linear-to-br from-white via-[#ebfcc8]/45 to-[#a4cccc]/35 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="overflow-hidden rounded-4xl border border-white/80 bg-white/88 p-8 shadow-[0_24px_70px_rgba(15,23,42,0.10)] backdrop-blur-xl">
          <p className="text-[11px] font-semibold tracking-[0.24em] text-slate-500 uppercase">
            Sobre HeriApp
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-slate-950">
            Un mapa para descubrir patrimonio, arte urbano y rutas culturales de forma mas clara.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            HERI nace como un espacio visual para explorar puntos de interes, construir recorridos y acercar el
            patrimonio al dia a dia con una experiencia mas intuitiva.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-[28px] border border-white/80 bg-linear-to-br from-[#ffbdbd] to-[#ffa78f] p-6 text-slate-950">
            <h2 className="text-lg font-black">Explorar</h2>
            <p className="mt-3 text-sm leading-6 text-slate-800">
              Encontrar obras, ciudades activas y puntos destacados directamente sobre el mapa.
            </p>
          </article>

          <article className="rounded-[28px] border border-white/80 bg-linear-to-br from-[#f5d9ff] to-[#b598e2] p-6 text-slate-950">
            <h2 className="text-lg font-black">Conectar</h2>
            <p className="mt-3 text-sm leading-6 text-slate-800">
              Relacionar lugares y construir rutas con una lectura mas visual y guiada.
            </p>
          </article>

          <article className="rounded-[28px] border border-white/80 bg-linear-to-br from-[#a4cccc] to-[#62a7a7] p-6 text-slate-950">
            <h2 className="text-lg font-black">Difundir</h2>
            <p className="mt-3 text-sm leading-6 text-slate-800">
              Dar visibilidad a proyectos, memoria local y nuevas capas culturales dentro de una sola app.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
