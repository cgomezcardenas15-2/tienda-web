import Image from "next/image";

const categorias = ["Motos", "Hogar", "Moda", "Piñatería", "Cacharrería"];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#070907] text-white">
      <div className="pointer-events-none absolute -right-24 -top-36 h-[500px] w-[500px] rounded-full bg-[#82f000]/[0.045] blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:min-h-[500px] lg:grid-cols-[1.15fr_0.85fr] lg:px-10 lg:py-16">
        <div className="max-w-3xl">
          <p className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.22em] text-[#82f000] sm:text-sm">
            <span className="h-px w-8 bg-[#82f000]" />
            Tienda online colombiana
          </p>

          <h1 className="mt-5 text-[2.8rem] font-black leading-[0.95] tracking-[-0.045em] sm:text-6xl lg:text-[4.8rem]">
            Eso que buscas,
            <span className="block text-[#82f000]">está en NOVA.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-white/65 sm:text-lg">
            Productos para tu casa, tu moto y tu día a día. Encuentra lo que
            necesitas y compra de forma clara y sencilla.
          </p>

          <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
            <a
              href="#productos"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#82f000] px-7 py-3 font-black text-black transition hover:-translate-y-0.5 hover:bg-[#9cff35]"
            >
              Ver productos
            </a>

            <a
              href="#categorias"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/20 px-7 py-3 font-bold text-white transition hover:border-white/45 hover:bg-white/[0.04]"
            >
              Explorar categorías
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-2" aria-label="Categorías disponibles">
            {categorias.map((categoria) => (
              <span
                key={categoria}
                className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1.5 text-xs font-semibold text-white/55"
              >
                {categoria}
              </span>
            ))}
          </div>
        </div>

        <div className="relative hidden min-h-[360px] w-full max-w-[430px] items-center justify-self-end lg:flex">
          <div className="absolute inset-0 rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_50%_40%,rgba(130,240,0,0.1),transparent_48%),linear-gradient(145deg,#121711,#090b09_68%)] shadow-[0_28px_80px_rgba(0,0,0,0.32)]" />

          <div className="relative z-10 flex w-full flex-col items-center px-8 py-9 text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/45">
              NOVA · TU TIENDA ONLINE
            </p>

            <div className="mt-8 flex h-32 w-32 items-center justify-center rounded-[1.75rem] border border-white/10 bg-black/20">
              <Image
                src="/nova-symbol.webp"
                alt="Símbolo de NOVA"
                width={96}
                height={96}
                priority
                className="h-24 w-24 object-contain"
              />
            </div>

            <p className="mt-6 text-3xl font-black tracking-[0.18em] text-white">
              NOVA
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-[#82f000]">
              Todo lo que necesitas
            </p>

            <div className="mt-8 flex items-center gap-3 text-xs font-semibold text-white/50">
              <span>Hogar</span>
              <span className="text-[#82f000]">·</span>
              <span>Moto</span>
              <span className="text-[#82f000]">·</span>
              <span>Moda</span>
              <span className="text-[#82f000]">·</span>
              <span>Más</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/[0.08] bg-[#0c0f0c]">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-7 gap-y-2 px-4 py-4 text-xs font-semibold text-white/65 sm:px-6 sm:text-sm lg:px-10">
          <span><b className="mr-2 text-[#82f000]">✓</b>Pago seguro con Wompi</span>
          <span><b className="mr-2 text-[#82f000]">✓</b>Envío pagado al recibir</span>
          <span><b className="mr-2 text-[#82f000]">✓</b>Contraentrega disponible en Colombia</span>
        </div>
      </div>
    </section>
  );
}
