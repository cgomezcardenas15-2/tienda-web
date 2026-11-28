"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { CATEGORIAS_PREDETERMINADAS, type CategoriaProducto } from "../lib/categoriasProducto";
import { COOKIE_PREFERENCES_OPEN_EVENT } from "../lib/cookieConsent";
import { IDENTIDAD_COMERCIAL } from "../lib/identidadComercial";

export default function Footer() {
  const year = new Date().getFullYear();
  const [categorias, setCategorias] = useState<CategoriaProducto[]>([]);
  useEffect(() => {
    supabase.from("categorias_producto").select("id,nombre,slug,descripcion,icono,activo,orden").order("orden")
      .then(({ data, error }) => setCategorias((error ? CATEGORIAS_PREDETERMINADAS : (data ?? [])) as CategoriaProducto[]));
  }, []);

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#050705] text-white">
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#82f000]/[0.06] blur-[110px]" />
      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
        <div className="grid gap-8 sm:gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr]">
          {/* Marca */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/nova-symbol.webp"
                alt="Símbolo de NOVA"
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
                className="h-10 w-10 object-contain"
              />

              <div>
                <p className="text-xl font-semibold tracking-[0.22em]">
                  NOVA
                </p>

                <p className="mt-1 text-[10px] font-semibold tracking-[0.12em] text-[#82f000]">
                  TODO LO QUE NECESITAS
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-xs text-sm leading-6 text-white/40">
              Productos útiles para tu día a día, organizados de forma sencilla
              y con acompañamiento cuando lo necesites.
            </p>
          </div>

          {/* Explorar */}
          <div>
            <h3 className="text-sm font-semibold text-white">Explorar</h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-white/45">
              <Link href="/#productos" className="transition hover:text-[#82f000]">
                Todos los productos
              </Link>
              <Link href="/#categorias" className="transition hover:text-[#82f000]">
                Categorías
              </Link>
              {categorias.map((categoria) => <Link key={categoria.id} href={`/categoria/${categoria.slug}`} className="transition hover:text-[#82f000]">{categoria.nombre}</Link>)}
              <Link href="/carrito" className="transition hover:text-[#82f000]">
                Mi carrito
              </Link>
              <Link href="/consultar-pedido" className="transition hover:text-[#82f000]">
                Consultar mi pedido
              </Link>
              <Link href="/lo-quiero" className="font-semibold text-[#82f000] transition hover:text-[#a3ff3d]">
                Lo quiero
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-white">Información legal</h3>

            <div className="mt-5 flex flex-col gap-3 text-sm text-white/45">
              <Link href="/terminos" className="transition hover:text-[#82f000]">
                Términos y condiciones
              </Link>
              <Link href="/privacidad" className="transition hover:text-[#82f000]">
                Privacidad y datos personales
              </Link>
              <Link href="/cookies" className="transition hover:text-[#82f000]">
                Política de cookies
              </Link>
              <a href={`mailto:${IDENTIDAD_COMERCIAL.correo}`} className="transition hover:text-[#82f000]">
                {IDENTIDAD_COMERCIAL.correo}
              </a>
              <a href="https://wa.me/573105238430" target="_blank" rel="noreferrer" className="transition hover:text-[#82f000]">
                WhatsApp {IDENTIDAD_COMERCIAL.whatsapp} ↗
              </a>
              <a href="https://www.sic.gov.co/" target="_blank" rel="noreferrer" className="transition hover:text-[#82f000]">
                Protección al consumidor ↗
              </a>
            </div>
          </div>
        </div>

        {/* Parte inferior */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.08] pt-6 text-xs text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} NOVA. Todos los derechos reservados.
          </p>

          <div className="flex flex-wrap gap-5">
            <Link href="/terminos" className="transition hover:text-white/60">
              Términos
            </Link>

            <Link href="/privacidad" className="transition hover:text-white/60">
              Privacidad
            </Link>

            <Link href="/cookies" className="transition hover:text-white/60">
              Cookies
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(COOKIE_PREFERENCES_OPEN_EVENT))}
              className="text-left transition hover:text-white/60"
            >
              Preferencias de cookies
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
