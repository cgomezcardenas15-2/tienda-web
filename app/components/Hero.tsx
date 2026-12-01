import Image from "next/image";

const datosCompra = [
  {
    titulo: "Pago en línea seguro",
    texto: "Tarjeta, PSE y medios disponibles a través de Wompi.",
  },
  {
    titulo: "Envío pagado al recibir",
    texto: "El costo de la entrega no está incluido en el producto.",
  },
  {
    titulo: "Contraentrega en Cali",
    texto: "Puedes pagar los productos en efectivo cuando los recibas.",
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#080a08] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_75%_10%,rgba(130,240,0,0.11),transparent_55%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10 lg:min-h-[520px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-10 lg:py-14">
        <div className="z-10 max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#82f000] sm:text-sm">
            Señor Nova · tienda online
          </p>

          <h1 className="mt-4 text-[2.55rem] font-black leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.5rem]">
            Para la casa, la moto y el día a día.
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-white/65 sm:text-lg">
            Explora productos útiles, compara opciones y compra de forma clara,
            sin vueltas innecesarias.
          </p>

          <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row sm:mt-8">
            <a
              href="#productos"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#82f000] px-7 py-3.5 font-black text-black transition hover:-translate-y-0.5 hover:bg-[#9cff35]"
            >
              Ver productos destacados
            </a>

            <a
              href="#categorias"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-7 py-3.5 font-bold text-white transition hover:border-white/45 hover:bg-white/[0.04]"
            >
              Explorar categorías
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[650px]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#111411] shadow-[0_28px_80px_rgba(0,0,0,0.45)] sm:aspect-[16/10]">
            <Image
              src="/hero-products.webp"
              alt="Selección de productos disponibles en Señor Nova"
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 56vw"
              className="object-contain p-4 sm:p-6"
            />

            <div className="absolute bottom-3 left-3 rounded-lg border border-white/10 bg-black/75 px-3 py-2 text-xs font-semibold text-white/80 backdrop-blur-sm sm:bottom-5 sm:left-5 sm:px-4 sm:py-2.5 sm:text-sm">
              Productos para distintos momentos
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/[0.08] bg-[#0c0f0c]">
        <div className="mx-auto grid max-w-7xl divide-y divide-white/[0.08] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-10">
          {datosCompra.map((dato, indice) => (
            <div key={dato.titulo} className="flex gap-3 py-4 sm:px-5 sm:py-5 first:sm:pl-0 last:sm:pr-0">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#82f000] text-xs font-black text-black">
                {indice + 1}
              </span>
              <div>
                <h2 className="text-sm font-bold text-white">{dato.titulo}</h2>
                <p className="mt-1 text-xs leading-5 text-white/55">{dato.texto}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
