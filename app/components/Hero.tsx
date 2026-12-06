import Image from "next/image";

const categorias = ["Motos", "Hogar", "Moda", "Piñatería", "Cacharrería"];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#070907] text-white">
      <div className="pointer-events-none absolute -right-32 -top-48 h-[560px] w-[560px] rounded-full bg-[#82f000]/[0.06] blur-3xl" />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] border-l border-white/[0.05] bg-white/[0.012] lg:block" />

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

        <div className="relative hidden min-h-[350px] items-center justify-center lg:flex">
          <div className="absolute h-72 w-72 rounded-full border border-[#82f000]/20" />
          <div className="absolute h-56 w-56 rounded-full border border-white/[0.07]" />

          <div className="relative flex h-44 w-44 items-center justify-center rounded-[2rem] border border-white/10 bg-[#101310] shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
            <Image
              src="/nova-symbol.webp"
              alt="Símbolo de NOVA"
              width={112}
              height={112}
              priority
              className="h-28 w-28 object-contain"
            />
          </div>

          <p className="absolute bottom-7 text-center text-xs font-black uppercase tracking-[0.3em] text-white/35">
            Todo lo que necesitas
          </p>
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
