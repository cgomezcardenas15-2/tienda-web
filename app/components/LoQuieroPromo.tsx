import Link from "next/link";

export default function LoQuieroPromo() {
  return (
    <section className="bg-[#080a08] px-4 py-8 text-white sm:px-6 sm:py-10">
      <div className="mx-auto grid max-w-7xl gap-6 rounded-2xl border border-white/10 bg-[#111411] px-5 py-6 sm:px-7 sm:py-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:px-9">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#82f000]">
            Tú propones
          </p>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            ¿No encontraste lo que buscabas?
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65 sm:text-base">
            Dinos qué producto necesitas. Revisamos tu solicitud y te avisamos si podemos conseguirlo.
          </p>
        </div>

        <Link
          href="/lo-quiero"
          className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#82f000] px-6 py-3 text-sm font-black text-black transition hover:bg-[#9cff35] focus:outline-none focus:ring-2 focus:ring-[#82f000]/60 focus:ring-offset-2 focus:ring-offset-[#111411] lg:w-auto"
        >
          Solicitar un producto
          <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
