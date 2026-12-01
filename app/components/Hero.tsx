"use client";

import { useEffect, useState } from "react";

import { supabase } from "../lib/supabase";

type ProductoHero = {
  id: string;
  nombre: string;
  categoria: string;
  imagen_url: string | null;
};

const CATEGORIAS_HERO = ["Motos", "Hogar", "Moda"];

async function buscarProductoDeCategoria(categoria: string) {
  const { data } = await supabase
    .from("productos")
    .select("id,nombre,categoria,imagen_url")
    .eq("activo", true)
    .eq("categoria", categoria)
    .not("imagen_url", "is", null)
    .order("destacado", { ascending: false })
    .order("nombre")
    .limit(1)
    .maybeSingle();

  return data as ProductoHero | null;
}

export default function Hero() {
  const [productos, setProductos] = useState<ProductoHero[]>([]);

  useEffect(() => {
    let componenteActivo = true;

    void Promise.all(CATEGORIAS_HERO.map(buscarProductoDeCategoria)).then(
      (resultados) => {
        if (!componenteActivo) return;
        setProductos(
          resultados.filter((producto): producto is ProductoHero => Boolean(producto?.imagen_url)),
        );
      },
    );

    return () => {
      componenteActivo = false;
    };
  }, []);

  return (
    <section className="border-b border-white/10 bg-[#080a08] text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12 lg:px-10 lg:py-12">
        <div className="max-w-xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#82f000]">
            Compra fácil en Señor Nova
          </p>

          <h1 className="mt-3 text-4xl font-black leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            Lo que necesitas, sin tantas vueltas.
          </h1>

          <p className="mt-4 max-w-lg text-base leading-7 text-white/65 sm:text-lg">
            Hogar, motos, moda, piñatería y mucho más. Elige, revisa el precio y
            haz tu pedido.
          </p>

          <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row">
            <a
              href="#productos"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#82f000] px-6 py-3 font-black text-black transition hover:bg-[#9cff35]"
            >
              Ver destacados
            </a>

            <a
              href="#categorias"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/20 px-6 py-3 font-bold text-white transition hover:border-white/45 hover:bg-white/[0.04]"
            >
              Ir a categorías
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 grid-rows-[230px] gap-3 sm:grid-rows-[280px] lg:min-h-[420px] lg:grid-cols-[1.2fr_0.8fr] lg:grid-rows-2">
          {[0, 1, 2].map((indice) => {
            const producto = productos[indice];
            const principal = indice === 0;

            return (
              <div
                key={producto?.id ?? `producto-hero-${indice}`}
                role={producto ? "img" : undefined}
                aria-label={producto ? `${producto.nombre}, categoría ${producto.categoria}` : undefined}
                className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#131613] ${
                  principal ? "lg:row-span-2" : "hidden lg:block"
                }`}
                style={
                  producto?.imagen_url
                    ? {
                        backgroundImage: `url(${JSON.stringify(producto.imagen_url)})`,
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                        backgroundSize: "cover",
                      }
                    : undefined
                }
              >
                {producto ? (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                      <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#9cff35]">
                        {producto.categoria}
                      </p>
                      <p className={`mt-1 font-bold text-white ${principal ? "text-lg sm:text-xl" : "line-clamp-2 text-sm"}`}>
                        {producto.nombre}
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center px-5 text-center">
                    <div>
                      <span className="mx-auto block h-2 w-2 rounded-full bg-[#82f000]" />
                      <p className="mt-3 text-sm font-bold text-white/55">
                        Productos reales de NOVA
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/[0.08] bg-[#0c0f0c]">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-7 gap-y-2 px-4 py-4 text-xs font-semibold text-white/65 sm:px-6 sm:text-sm lg:px-10">
          <span><b className="mr-2 text-[#82f000]">✓</b>Pago seguro con Wompi</span>
          <span><b className="mr-2 text-[#82f000]">✓</b>Envío pagado al recibir</span>
          <span><b className="mr-2 text-[#82f000]">✓</b>Contraentrega disponible en Cali</span>
        </div>
      </div>
    </section>
  );
}
