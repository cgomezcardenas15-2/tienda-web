"use client";

import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { supabase } from "../lib/supabase";

type ResultadoBusqueda = {
  producto_id: string;
  total_count: number;
};

type ProductoSugerido = {
  id: string;
  sku: string | null;
  nombre: string;
  slug: string;
  categoria: string;
  precio: number;
  imagen_url: string | null;
};

type ProductSearchProps = {
  variant: "desktop" | "mobile";
};

const LIMITE_SUGERENCIAS = 8;

function formatoPesos(valor: number) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(valor);
}

export default function ProductSearch({ variant }: ProductSearchProps) {
  const router = useRouter();
  const listboxId = useId();
  const contenedorRef = useRef<HTMLDivElement>(null);
  const solicitudActualRef = useRef(0);
  const opcionesRef = useRef<Array<HTMLButtonElement | null>>([]);

  const [termino, setTermino] = useState("");
  const [resultados, setResultados] = useState<ProductoSugerido[]>([]);
  const [totalResultados, setTotalResultados] = useState(0);
  const [abierto, setAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [opcionActiva, setOpcionActiva] = useState(-1);

  const terminoLimpio = termino.trim();
  const mostrarPanel = abierto && terminoLimpio.length >= 2;
  const esMovil = variant === "mobile";

  useEffect(() => {
    function cerrarAlPulsarFuera(event: PointerEvent) {
      const objetivo = event.target;
      if (objetivo instanceof Node && !contenedorRef.current?.contains(objetivo)) {
        setAbierto(false);
        setOpcionActiva(-1);
      }
    }

    document.addEventListener("pointerdown", cerrarAlPulsarFuera);
    return () => document.removeEventListener("pointerdown", cerrarAlPulsarFuera);
  }, []);

  useEffect(() => {
    const numeroSolicitud = ++solicitudActualRef.current;

    if (terminoLimpio.length < 2) return;

    const espera = window.setTimeout(async () => {
      try {
        const { data: coincidencias, error: errorBusqueda } = await supabase.rpc(
          "buscar_productos_publicos",
          {
            p_consulta: terminoLimpio,
            p_desde: 0,
            p_limite: LIMITE_SUGERENCIAS,
          }
        );

        if (errorBusqueda) throw errorBusqueda;
        if (numeroSolicitud !== solicitudActualRef.current) return;

        const hallazgos = (coincidencias ?? []) as ResultadoBusqueda[];
        const idsOrdenados = hallazgos.map((item) => item.producto_id);
        const total = Number(hallazgos[0]?.total_count ?? 0);

        if (idsOrdenados.length === 0) {
          setResultados([]);
          setTotalResultados(0);
          return;
        }

        const { data: productos, error: errorProductos } = await supabase
          .from("productos")
          .select("id,sku,nombre,slug,categoria,precio,imagen_url")
          .eq("activo", true)
          .in("id", idsOrdenados);

        if (errorProductos) throw errorProductos;
        if (numeroSolicitud !== solicitudActualRef.current) return;

        const productosPorId = new Map(
          ((productos ?? []) as ProductoSugerido[]).map((producto) => [
            producto.id,
            producto,
          ])
        );

        setResultados(
          idsOrdenados
            .map((id) => productosPorId.get(id))
            .filter((producto): producto is ProductoSugerido => Boolean(producto))
        );
        setTotalResultados(total);
      } catch (errorBusqueda) {
        if (numeroSolicitud !== solicitudActualRef.current) return;
        console.error("Error cargando sugerencias de búsqueda:", errorBusqueda);
        setResultados([]);
        setTotalResultados(0);
        setError("No pudimos cargar las sugerencias. Puedes buscar de todas formas.");
      } finally {
        if (numeroSolicitud === solicitudActualRef.current) setCargando(false);
      }
    }, 240);

    return () => window.clearTimeout(espera);
  }, [terminoLimpio]);

  useEffect(() => {
    if (opcionActiva < 0) return;
    opcionesRef.current[opcionActiva]?.scrollIntoView({ block: "nearest" });
  }, [opcionActiva]);

  function navegarABusqueda(consulta = terminoLimpio) {
    const valor = consulta.trim();
    if (!valor) return;

    setAbierto(false);
    setOpcionActiva(-1);
    router.push(`/buscar?q=${encodeURIComponent(valor)}`);
  }

  function enviarBusqueda(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (opcionActiva >= 0 && resultados[opcionActiva]) {
      navegarABusqueda(resultados[opcionActiva].nombre);
      return;
    }

    navegarABusqueda();
  }

  function manejarTeclado(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setAbierto(false);
      setOpcionActiva(-1);
      return;
    }

    if (!mostrarPanel || resultados.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpcionActiva((actual) => (actual + 1) % resultados.length);
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpcionActiva((actual) =>
        actual <= 0 ? resultados.length - 1 : actual - 1
      );
    }
  }

  return (
    <div
      ref={contenedorRef}
      className={esMovil ? "relative w-full" : "relative mx-auto w-full max-w-2xl"}
    >
      <form onSubmit={enviarBusqueda} role="search">
        <div className="flex w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] shadow-[0_10px_35px_rgba(0,0,0,0.16)] transition focus-within:border-lime-400/70 focus-within:bg-white/[0.08] focus-within:ring-2 focus-within:ring-lime-400/10">
          <div className="flex items-center pl-4 text-zinc-500">
            <SearchIcon />
          </div>

          <input
            type="search"
            value={termino}
            onChange={(event) => {
              const nuevoTermino = event.target.value;
              solicitudActualRef.current += 1;
              setTermino(nuevoTermino);
              setAbierto(true);
              setOpcionActiva(-1);
              setError("");

              if (nuevoTermino.trim().length >= 2) {
                setCargando(true);
              } else {
                setResultados([]);
                setTotalResultados(0);
                setCargando(false);
              }
            }}
            onFocus={() => {
              if (terminoLimpio.length >= 2) setAbierto(true);
            }}
            onKeyDown={manejarTeclado}
            placeholder={esMovil ? "Buscar productos" : "¿Qué necesitas encontrar hoy?"}
            aria-label="Buscar productos"
            aria-autocomplete="list"
            aria-controls={mostrarPanel ? listboxId : undefined}
            aria-expanded={mostrarPanel}
            aria-activedescendant={
              opcionActiva >= 0 ? `${listboxId}-opcion-${opcionActiva}` : undefined
            }
            role="combobox"
            autoComplete="off"
            className={`min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-zinc-500 ${
              esMovil ? "px-3 py-3" : "px-4 py-3.5"
            }`}
          />

          <div
            aria-hidden="true"
            className={`flex items-center text-zinc-500 transition-transform duration-200 ${
              mostrarPanel ? "rotate-180 text-lime-400" : ""
            }`}
          >
            <ChevronIcon />
          </div>

          <button
            type="submit"
            className={`m-1.5 min-h-10 cursor-pointer rounded-xl bg-lime-400 font-black text-zinc-950 transition hover:bg-lime-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              esMovil ? "px-4 text-sm" : "px-6 text-sm"
            }`}
          >
            Buscar
          </button>
        </div>
      </form>

      {mostrarPanel ? (
        <div className="absolute left-0 right-0 top-full z-[80] mt-2 overflow-hidden rounded-2xl border border-lime-400/25 bg-[#0b0e0b]/[0.99] text-white shadow-[0_24px_70px_rgba(0,0,0,0.72)] backdrop-blur-xl">
          <span
            aria-hidden="true"
            className="absolute left-7 top-0 h-3 w-3 -translate-y-1/2 rotate-45 border-l border-t border-lime-400/25 bg-[#0b0e0b]"
          />

          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-lime-400">
                Resultados rápidos
              </p>
              <p className="mt-0.5 text-sm text-zinc-400">
                {cargando
                  ? "Buscando en el catálogo…"
                  : totalResultados > 0
                    ? `${totalResultados} ${totalResultados === 1 ? "producto encontrado" : "productos encontrados"}`
                    : "Busca por nombre, referencia, color o talla"}
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-zinc-400">
              ↑↓ para elegir
            </span>
          </div>

          <div
            id={listboxId}
            role="listbox"
            aria-label="Sugerencias de productos"
            className={`overscroll-contain [scrollbar-color:#82f000_#18181b] [scrollbar-width:thin] ${
              esMovil ? "max-h-[min(56vh,30rem)]" : "max-h-[28rem]"
            } overflow-y-auto`}
          >
            {cargando ? <SearchSkeleton /> : null}

            {!cargando && error ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm font-bold text-white">La búsqueda sigue disponible</p>
                <p className="mt-1 text-sm text-zinc-400">{error}</p>
              </div>
            ) : null}

            {!cargando && !error && resultados.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400">
                  <SearchIcon />
                </div>
                <p className="mt-3 text-sm font-black text-white">No encontramos coincidencias rápidas</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Pulsa Buscar para revisar todo el catálogo.
                </p>
              </div>
            ) : null}

            {!cargando && !error
              ? resultados.map((producto, indice) => (
                  <div
                    key={producto.id}
                    id={`${listboxId}-opcion-${indice}`}
                    role="option"
                    aria-selected={opcionActiva === indice}
                    className="border-b border-white/[0.07] last:border-b-0"
                  >
                    <button
                      ref={(elemento) => {
                        opcionesRef.current[indice] = elemento;
                      }}
                      type="button"
                      onMouseEnter={() => setOpcionActiva(indice)}
                      onClick={() => navegarABusqueda(producto.nombre)}
                      className={`group flex min-h-[76px] w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition sm:px-4 ${
                        opcionActiva === indice
                          ? "bg-lime-400/[0.11]"
                          : "hover:bg-white/[0.055]"
                      }`}
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                        {producto.imagen_url ? (
                          <img
                            src={producto.imagen_url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xl" aria-hidden="true">
                            📦
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-black text-white sm:text-[15px]">
                          {producto.nombre}
                        </p>
                        <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-zinc-400">
                          <span className="truncate">{producto.categoria}</span>
                          {producto.sku ? (
                            <>
                              <span aria-hidden="true" className="text-zinc-700">•</span>
                              <span className="truncate">Ref. {producto.sku}</span>
                            </>
                          ) : null}
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-black text-lime-400 sm:text-base">
                          {formatoPesos(Number(producto.precio))}
                        </p>
                        <p className="mt-1 text-[11px] font-bold text-zinc-500">Ver producto</p>
                      </div>
                    </button>
                  </div>
                ))
              : null}
          </div>

          <div className="border-t border-white/10 bg-white/[0.025] p-2.5">
            <button
              type="button"
              onClick={() => navegarABusqueda()}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-lime-400/25 bg-lime-400/[0.08] px-4 text-sm font-black text-lime-300 transition hover:border-lime-400/45 hover:bg-lime-400/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              <SearchIcon />
              Ver todos los resultados
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div aria-label="Cargando sugerencias" aria-live="polite">
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex animate-pulse items-center gap-3 border-b border-white/[0.07] px-4 py-3">
          <div className="h-14 w-14 rounded-xl bg-white/[0.07]" />
          <div className="min-w-0 flex-1">
            <div className="h-3.5 w-2/3 rounded bg-white/[0.08]" />
            <div className="mt-2 h-3 w-1/3 rounded bg-white/[0.05]" />
          </div>
          <div className="h-4 w-20 rounded bg-lime-400/[0.09]" />
        </div>
      ))}
    </div>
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

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}
