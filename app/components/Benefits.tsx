const WHATSAPP_NOVA =
  "https://wa.me/573105238430?text=Hola%2C%20vengo%20de%20la%20p%C3%A1gina%20de%20NOVA%20y%20necesito%20ayuda%20con%20una%20compra.";

const beneficios = [
  {
    titulo: "Pago en línea seguro",
    descripcion:
      "Paga tus productos con Wompi usando los medios disponibles en la plataforma.",
    icono: "✓",
  },
  {
    titulo: "El envío se paga al recibir",
    descripcion:
      "El domicilio o transporte no está incluido en el precio del producto y se paga cuando llegue tu pedido.",
    icono: "→",
  },
  {
    titulo: "Contraentrega en Colombia",
    descripcion:
      "Puedes pagar los productos en efectivo al recibirlos en Colombia. El domicilio o transporte se paga por separado.",
    icono: "$",
  },
];

export default function Benefits() {
  return (
    <section
      aria-labelledby="compra-clara-titulo"
      className="border-y border-white/[0.08] bg-[#0b0d0b] px-4 py-10 text-white sm:px-6 sm:py-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#82f000]">
              Antes de comprar
            </p>
            <h2
              id="compra-clara-titulo"
              className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Precios y entrega sin sorpresas
            </h2>
          </div>

          <p className="max-w-lg text-sm leading-6 text-white/65 sm:text-right">
            Revisa cómo puedes pagar y qué debes tener en cuenta para recibir tu pedido.
          </p>
        </div>

        <div className="mt-6 grid overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-3 md:gap-px">
          {beneficios.map((beneficio) => (
            <article
              key={beneficio.titulo}
              className="flex gap-4 border-b border-white/10 bg-[#111411] p-5 last:border-b-0 md:border-b-0"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#82f000]/35 bg-[#82f000]/10 text-sm font-black text-[#9cff35]"
              >
                {beneficio.icono}
              </span>

              <div>
                <h3 className="font-semibold text-white">{beneficio.titulo}</h3>
                <p className="mt-1.5 text-sm leading-6 text-white/65">
                  {beneficio.descripcion}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.025] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-white">¿Necesitas confirmar algo antes de pedir?</p>
            <p className="mt-1 text-sm text-white/60">
              Escríbenos y una persona de NOVA te orientará.
            </p>
          </div>

          <a
            href={WHATSAPP_NOVA}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-[#82f000]/55 px-5 py-2.5 text-sm font-bold text-[#9cff35] transition hover:bg-[#82f000] hover:text-black focus:outline-none focus:ring-2 focus:ring-[#82f000]/60 sm:w-auto"
          >
            Hablar por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
