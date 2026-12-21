"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  CATEGORIAS_PREDETERMINADAS,
  type CategoriaProducto,
} from "../lib/categoriasProducto";
import { supabase } from "../lib/supabase";

type TarjetaCategoria = CategoriaProducto & {
  href: string;
  imagen: string | null;
  oferta: boolean;
};

async function buscarImagenCategoria(categoria: string) {
  const { data } = await supabase
    .from("productos")
    .select("imagen_url")
    .eq("categoria", categoria)
    .eq("activo", true)
    .not("imagen_url", "is", null)
    .order("destacado", { ascending: false })
    .limit(1)
    .maybeSingle();

  return typeof data?.imagen_url === "string" ? data.imagen_url : null;
}

async function buscarImagenOferta() {
  const { data } = await supabase
    .from("productos")
    .select("imagen_url")
    .eq("activo", true)
    .eq("en_oferta", true)
    .not("imagen_url", "is", null)
    .order("destacado", { ascending: false })
    .limit(1)
    .maybeSingle();

  return typeof data?.imagen_url === "string" ? data.imagen_url : null;
}

export default function Categories() {
  const [categorias, setCategorias] = useState<CategoriaProducto[]>([]);
  const [imagenes, setImagenes] = useState<Record<string, string | null>>({});

  useEffect(() => {
    let componenteActivo = true;

    async function cargarCategorias() {
      const { data, error } = await supabase
        .from("categorias_producto")
        .select("id,nombre,slug,descripcion,icono,activo,orden")
        .eq("activo", true)
        .order("orden");

      const categoriasDisponibles = (
        error || !data?.length ? CATEGORIAS_PREDETERMINADAS : data
      ) as CategoriaProducto[];

      if (!componenteActivo) return;
      setCategorias(categoriasDisponibles);

      const imagenesCategorias = await Promise.all(
        categoriasDisponibles.map(async (categoria) => [
          categoria.slug,
          await buscarImagenCategoria(categoria.nombre),
        ] as const),
      );
      const imagenOferta = await buscarImagenOferta();

      if (!componenteActivo) return;
      setImagenes({
        ...Object.fromEntries(imagenesCategorias),
        ofertas: imagenOferta,
      });
    }

    void cargarCategorias();
    return () => {
      componenteActivo = false;
    };
  }, []);

  const tarjetas: TarjetaCategoria[] = [
    ...categorias.map((categoria) => ({
      ...categoria,
      href: `/categoria/${categoria.slug}`,
      imagen: imagenes[categoria.slug] ?? null,
      oferta: false,
    })),
    {
      id: "ofertas",
      nombre: "Ofertas",
      slug: "ofertas",
      descripcion: "Precios especiales por tiempo limitado.",
      icono: "%",
      activo: true,
      orden: 999,
      href: "/?ofertas=1#productos",
      imagen: imagenes.ofertas ?? null,
      oferta: true,
    },
  ];

  return (
    <section
      id="categorias"
      className="scroll-mt-40 border-b border-white/[0.07] bg-[#0b0d0b] px-4 py-10 text-white sm:px-6 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col gap-4 sm:mb-9 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#82f000] sm:text-sm">
              Compra por categoría
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Encuentra rápido lo que buscas
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
              Elige una sección y revisa los productos disponibles.
            </p>
          </div>

          <Link
            href="#productos"
            className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/65 transition hover:text-[#82f000]"
          >
            Ver productos destacados
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {tarjetas.map((categoria) => (
            <Link
              key={categoria.id}
              href={categoria.href}
              className={`group relative min-h-[176px] overflow-hidden rounded-2xl border bg-[#151815] transition duration-300 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-[#82f000]/70 sm:min-h-[218px] ${
                categoria.oferta
                  ? "border-orange-400/30 hover:border-orange-400/70"
                  : "border-white/10 hover:border-[#82f000]/55"
              }`}
            >
              {categoria.imagen ? (
                <div
                  role="img"
                  aria-label={`Producto de ${categoria.nombre}`}
                  className="absolute inset-0 bg-cover bg-center opacity-75 brightness-75 saturate-[0.72] transition duration-500 group-hover:scale-[1.035] group-hover:opacity-90 group-hover:saturate-100"
                  style={{ backgroundImage: `url(${JSON.stringify(categoria.imagen)})` }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-[#141714] text-5xl text-white/75">
                  {categoria.icono}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/25" />

              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border bg-black/45 text-sm font-bold backdrop-blur-sm ${
                      categoria.oferta
                        ? "border-orange-400/45 text-orange-300"
                        : "border-[#82f000]/35 text-[#a7ff4d]"
                    }`}
                  >
                    {categoria.icono}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`text-lg transition group-hover:translate-x-1 ${
                      categoria.oferta ? "text-orange-300" : "text-[#82f000]"
                    }`}
                  >
                    →
                  </span>
                </div>

                <h3 className="text-base font-bold leading-tight text-white sm:text-lg">
                  {categoria.nombre}
                </h3>
                <p className="mt-1 hidden text-xs leading-5 text-white/65 sm:line-clamp-2 sm:block">
                  {categoria.descripcion}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
