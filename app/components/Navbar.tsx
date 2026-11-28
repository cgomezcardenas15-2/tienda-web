"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabase";
import { CATEGORIAS_PREDETERMINADAS, type CategoriaProducto } from "../lib/categoriasProducto";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const esFlujoDePago =
    pathname.startsWith("/checkout") || pathname.startsWith("/pago/");

  const { cantidadTotal } = useCart();

  const [searchDesktop, setSearchDesktop] = useState("");
  const [searchMobile, setSearchMobile] = useState("");
  const [categorias, setCategorias] = useState<CategoriaProducto[]>([]);
  const [sugerencias, setSugerencias] = useState<string[]>([]);
  const menuCategoriasRef = useRef<HTMLDivElement>(null);
  const categoriaActivaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    supabase.from("categorias_producto").select("id,nombre,slug,descripcion,icono,activo,orden").order("orden")
      .then(({ data, error }) => setCategorias((error ? CATEGORIAS_PREDETERMINADAS : (data ?? [])) as CategoriaProducto[]));
    supabase.from("productos").select("nombre").eq("activo", true).order("nombre").limit(200)
      .then(({ data }) => setSugerencias([...new Set((data ?? []).map((producto) => String(producto.nombre).trim()).filter(Boolean))]));
  }, []);

  useEffect(() => {
    const menu = menuCategoriasRef.current;
    const categoriaActiva = categoriaActivaRef.current;
    if (!menu || !categoriaActiva || window.innerWidth >= 768) return;

    const izquierda =
      categoriaActiva.offsetLeft -
      (menu.clientWidth - categoriaActiva.clientWidth) / 2;
    menu.scrollTo({ left: Math.max(0, izquierda), behavior: "smooth" });
  }, [pathname, categorias]);

  function buscarProducto(
    event: FormEvent<HTMLFormElement>,
    termino: string
  ) {
    event.preventDefault();

    const busqueda = termino.trim();

    if (busqueda === "") {
      return;
    }

    router.push("/buscar?q=" + encodeURIComponent(busqueda));
  }

  return (
    <header className="relative z-50 border-b border-white/10 bg-[#070907]/95 text-white shadow-xl backdrop-blur md:sticky md:top-0">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-5 sm:py-4 lg:px-8">
        <div className="flex items-center gap-3 lg:gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 cursor-pointer items-center gap-3"
            aria-label="Ir al inicio de NOVA"
          >
            <img
              src="/nova-symbol.webp"
              alt="Símbolo de NOVA"
              width={160}
              height={160}
              loading="eager"
              decoding="async"
              className="h-10 w-10 object-contain sm:h-11 sm:w-11"
            />

            <div className="hidden sm:block">
              <p className="text-2xl font-black tracking-[0.22em] text-white">
                NOVA
              </p>

              <p className="mt-0.5 text-[10px] font-medium tracking-[0.08em] text-lime-400">
                TODO LO QUE NECESITAS
              </p>
            </div>
          </Link>

          {/* Buscador escritorio */}
          <form
            onSubmit={(event) => buscarProducto(event, searchDesktop)}
            className="hidden flex-1 md:flex"
          >
            <div className="mx-auto flex w-full max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-white/[0.05] transition focus-within:border-lime-400/70 focus-within:bg-white/[0.07] focus-within:ring-2 focus-within:ring-lime-400/10">
              <div className="flex items-center pl-4 text-zinc-500">
                <SearchIcon />
              </div>

              <input
                list="nova-sugerencias-productos"
                type="search"
                value={searchDesktop}
                onChange={(event) => setSearchDesktop(event.target.value)}
                placeholder="¿Qué necesitas encontrar hoy?"
                aria-label="Buscar productos"
                className="min-w-0 flex-1 bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder:text-zinc-500"
              />

              <button
                type="submit"
                className="m-1.5 cursor-pointer rounded-lg bg-lime-400 px-6 text-sm font-bold text-zinc-950 transition hover:bg-lime-300"
              >
                Buscar
              </button>
            </div>
            <datalist id="nova-sugerencias-productos">
              {sugerencias.map((nombre) => <option key={nombre} value={nombre} />)}
            </datalist>
          </form>

          {/* Acciones */}
          <nav className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Carrito */}
            <Link
              href="/carrito"
              className="relative flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-lime-400 px-3.5 py-2.5 font-bold text-zinc-950 shadow-[0_8px_28px_rgba(163,230,53,0.16)] transition hover:-translate-y-0.5 hover:bg-lime-300 sm:px-4 sm:py-3"
              aria-label="Abrir carrito"
            >
              <CartIcon />

              <span className="hidden text-sm font-semibold sm:inline">
                Carrito
              </span>

              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                {cantidadTotal}
              </span>
            </Link>
          </nav>
        </div>

        {/* Buscador móvil */}
        <form
          onSubmit={(event) => buscarProducto(event, searchMobile)}
          className={esFlujoDePago ? "hidden" : "mt-3 md:hidden"}
        >
          <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
            <div className="flex items-center pl-4 text-zinc-500">
              <SearchIcon />
            </div>

            <input
              list="nova-sugerencias-productos"
              type="search"
              value={searchMobile}
              onChange={(event) => setSearchMobile(event.target.value)}
              placeholder="Buscar productos"
              aria-label="Buscar productos"
              className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-500"
            />

            <button
              type="submit"
              className="m-1.5 min-h-10 cursor-pointer rounded-lg bg-lime-400 px-4 font-bold text-zinc-950"
            >
              Buscar
            </button>
          </div>
        </form>

        {/* Categorías */}
        <div ref={menuCategoriasRef} className={`${esFlujoDePago ? "hidden md:flex" : "flex"} -mx-4 mt-3 snap-x snap-mandatory items-center gap-2 overflow-x-auto border-t border-white/10 px-4 pb-1 pt-3 text-sm font-medium text-zinc-400 overscroll-x-contain [scrollbar-width:none] sm:mx-0 sm:mt-4 sm:px-0 [&::-webkit-scrollbar]:hidden`}>
          {[
            { href: "/", texto: "Inicio", icono: "⌂" },
            ...categorias.map((item) => ({ href: `/categoria/${item.slug}`, texto: item.nombre, icono: item.icono })),
            { href: "/lo-quiero", texto: "Lo quiero", icono: "✦" },
          ].map((item) => {
            const activo = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link ref={activo ? categoriaActivaRef : undefined} key={item.href} href={item.href} className={`group inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2.5 transition ${activo ? "border-[#82f000]/35 bg-[#82f000]/10 font-black text-[#9cff35]" : "border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-white"}`}>
                <span aria-hidden="true" className={`text-base transition group-hover:scale-110 ${activo ? "grayscale-0" : "grayscale group-hover:grayscale-0"}`}>{item.icono}</span>
                {item.texto}
              </Link>
            );
          })}

          <Link
            href="/?ofertas=1#productos"
            className="group inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-400/60 bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-2.5 text-xs font-black uppercase tracking-[0.08em] text-black shadow-[0_0_18px_rgba(251,146,60,0.22)] transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-[0_0_24px_rgba(251,146,60,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:ml-auto"
          >
            <span
              aria-hidden="true"
              className="text-sm transition-transform duration-200 group-hover:-rotate-12 group-hover:scale-110"
            >
              ⚡
            </span>
            Ofertas
          </Link>
        </div>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" />
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
    </svg>
  );
}
