"use client";

import { useEffect, useMemo, useState } from "react";

import {
  MAX_PRODUCTOS_POR_VOLUMEN,
  type AlcanceCatalogoPdf,
  type CategoriaCatalogoPdf,
  type ProductoCatalogoPdf,
  type SubcategoriaCatalogoPdf,
} from "@/app/lib/catalogoPdfDatos";

type Props = {
  productos: ProductoCatalogoPdf[];
  categorias: CategoriaCatalogoPdf[];
  subcategorias: SubcategoriaCatalogoPdf[];
};

const ALCANCES: Array<{ valor: AlcanceCatalogoPdf; titulo: string; detalle: string }> = [
  { valor: "todo", titulo: "Todo el catálogo", detalle: "Todos los productos visibles" },
  { valor: "categoria", titulo: "Una categoría", detalle: "Por ejemplo, Motos u Hogar" },
  { valor: "subcategoria", titulo: "Una subcategoría", detalle: "Una sección específica" },
  { valor: "productos", titulo: "Selección manual", detalle: "Escoge productos puntuales" },
];

function normalizarBusqueda(valor: string) {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function pesos(valor: number) {
  return `$ ${Math.round(Number(valor) || 0).toLocaleString("es-CO")}`;
}

function archivoDesdeRespuesta(respuesta: Response) {
  const disposicion = respuesta.headers.get("content-disposition") ?? "";
  return disposicion.match(/filename="?([^";]+)"?/i)?.[1] ?? "nova-catalogo.pdf";
}

export default function CatalogosManager({ productos, categorias, subcategorias }: Props) {
  const [alcance, setAlcance] = useState<AlcanceCatalogoPdf>("todo");
  const [categoria, setCategoria] = useState(categorias[0]?.nombre ?? "");
  const [subcategoriaId, setSubcategoriaId] = useState("");
  const [productoIds, setProductoIds] = useState<string[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [titulo, setTitulo] = useState("");
  const [volumen, setVolumen] = useState(1);
  const [procesando, setProcesando] = useState<"vista" | "descarga" | null>(null);
  const [error, setError] = useState("");
  const [errorFirma, setErrorFirma] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewNombre, setPreviewNombre] = useState("");
  const [previewFirma, setPreviewFirma] = useState("");

  const categoriaActual = categorias.find((item) => item.nombre === categoria);
  const subcategoriasDisponibles = useMemo(
    () => subcategorias.filter((item) => item.categoria_id === categoriaActual?.id),
    [categoriaActual?.id, subcategorias],
  );

  const subcategoriaSeleccionadaId = subcategoriasDisponibles.some((item) => item.id === subcategoriaId)
    ? subcategoriaId
    : subcategoriasDisponibles[0]?.id ?? "";

  const seleccionados = useMemo(() => new Set(productoIds), [productoIds]);
  const productosAlcance = useMemo(() => {
    if (alcance === "categoria") return productos.filter((producto) => producto.categoria === categoria);
    if (alcance === "subcategoria") return productos.filter((producto) => producto.subcategoria_id === subcategoriaSeleccionadaId);
    if (alcance === "productos") return productos.filter((producto) => seleccionados.has(producto.id));
    return productos;
  }, [alcance, categoria, productos, seleccionados, subcategoriaSeleccionadaId]);

  const textoBusqueda = normalizarBusqueda(busqueda);
  const resultadosBusqueda = useMemo(() => productos.filter((producto) => {
    if (!textoBusqueda) return true;
    return normalizarBusqueda(`${producto.nombre} ${producto.sku ?? ""} ${producto.categoria}`).includes(textoBusqueda);
  }), [productos, textoBusqueda]);
  const resultadosVisibles = resultadosBusqueda.slice(0, 120);
  const totalVolumenes = Math.max(1, Math.ceil(productosAlcance.length / MAX_PRODUCTOS_POR_VOLUMEN));
  const volumenActual = Math.min(volumen, totalVolumenes);
  const tituloVista = titulo.trim()
    || (alcance === "categoria" ? `Catálogo de ${categoria}`
      : alcance === "subcategoria" ? `Catálogo de ${subcategorias.find((item) => item.id === subcategoriaSeleccionadaId)?.nombre ?? "productos"}`
        : alcance === "productos" ? "Selección de productos" : "Catálogo general");
  const muestra = productosAlcance.slice((volumenActual - 1) * MAX_PRODUCTOS_POR_VOLUMEN, (volumenActual - 1) * MAX_PRODUCTOS_POR_VOLUMEN + 4);
  const firma = JSON.stringify({ alcance, categoria, subcategoriaId: subcategoriaSeleccionadaId, productoIds, titulo, volumen: volumenActual });
  const previewActual = previewFirma === firma ? previewUrl : null;

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function alternarProducto(id: string) {
    setProductoIds((actuales) => actuales.includes(id)
      ? actuales.filter((actual) => actual !== id)
      : [...actuales, id]);
  }

  function seleccionarResultados() {
    setProductoIds((actuales) => [...new Set([...actuales, ...resultadosBusqueda.map((producto) => producto.id)])]);
  }

  async function generar(accion: "vista" | "descarga") {
    if (productosAlcance.length === 0) {
      setError("Selecciona al menos un producto para continuar.");
      setErrorFirma(firma);
      return;
    }

    setProcesando(accion);
    setError("");
    try {
      const respuesta = await fetch("/api/admin/catalogos/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alcance,
          categoria: alcance === "categoria" || alcance === "subcategoria" ? categoria : undefined,
          subcategoriaId: alcance === "subcategoria" ? subcategoriaSeleccionadaId : undefined,
          productoIds: alcance === "productos" ? productoIds : undefined,
          volumen: volumenActual,
          titulo,
        }),
      });
      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({})) as { error?: string };
        throw new Error(datos.error || "No fue posible generar el PDF.");
      }

      const blob = await respuesta.blob();
      const url = URL.createObjectURL(blob);
      setPreviewUrl((anterior) => {
        if (anterior) URL.revokeObjectURL(anterior);
        return url;
      });
      const nombre = archivoDesdeRespuesta(respuesta);
      setPreviewNombre(nombre);
      setPreviewFirma(firma);

      if (accion === "descarga") {
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = nombre;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
      } else {
        requestAnimationFrame(() => document.getElementById("vista-pdf")?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    } catch (errorGeneracion) {
      setError(errorGeneracion instanceof Error ? errorGeneracion.message : "No fue posible generar el PDF.");
      setErrorFirma(firma);
    } finally {
      setProcesando(null);
    }
  }

  return <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
    <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-5 sm:p-7">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-zinc-500">1. ELIGE EL CONTENIDO</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {ALCANCES.map((opcion) => {
            const activo = alcance === opcion.valor;
            return <button
              key={opcion.valor}
              type="button"
              onClick={() => { setAlcance(opcion.valor); setVolumen(1); }}
              aria-pressed={activo}
              className={`min-h-24 rounded-2xl border p-4 text-left transition ${activo ? "border-lime-400 bg-lime-400/[0.08]" : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-600"}`}
            >
              <span className={`block font-black ${activo ? "text-lime-300" : "text-white"}`}>{opcion.titulo}</span>
              <span className="mt-1 block text-sm leading-5 text-zinc-500">{opcion.detalle}</span>
            </button>;
          })}
        </div>
      </div>

      {(alcance === "categoria" || alcance === "subcategoria") && <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold text-zinc-300">
          Categoría
          <select value={categoria} onChange={(event) => { setCategoria(event.target.value); setVolumen(1); }} className="mt-2 min-h-12 w-full rounded-xl border border-zinc-700 bg-black px-4 text-white focus:border-lime-400">
            {categorias.map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
          </select>
        </label>
        {alcance === "subcategoria" && <label className="text-sm font-bold text-zinc-300">
          Subcategoría
          <select value={subcategoriaSeleccionadaId} disabled={subcategoriasDisponibles.length === 0} onChange={(event) => { setSubcategoriaId(event.target.value); setVolumen(1); }} className="mt-2 min-h-12 w-full rounded-xl border border-zinc-700 bg-black px-4 text-white focus:border-lime-400 disabled:text-zinc-600">
            {subcategoriasDisponibles.length === 0 && <option value="">Sin subcategorías disponibles</option>}
            {subcategoriasDisponibles.map((item) => <option key={item.id} value={item.id}>{item.nombre}</option>)}
          </select>
        </label>}
      </div>}

      {alcance === "productos" && <div className="mt-7">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="min-w-0 flex-1 text-sm font-bold text-zinc-300">
            Buscar productos
            <input value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Nombre, SKU o categoría" className="mt-2 min-h-12 w-full rounded-xl border border-zinc-700 bg-black px-4 text-white placeholder:text-zinc-600 focus:border-lime-400" />
          </label>
          <button type="button" onClick={seleccionarResultados} className="min-h-12 self-end rounded-xl border border-zinc-700 px-4 text-sm font-black text-zinc-200 hover:border-lime-400 hover:text-lime-300">
            Seleccionar resultados
          </button>
        </div>
        <div className="mt-4 max-h-[520px] overflow-y-auto rounded-2xl border border-zinc-800">
          {resultadosVisibles.map((producto) => <label key={producto.id} className="flex min-h-16 items-center gap-3 border-b border-zinc-800 px-4 py-3 last:border-b-0 hover:bg-white/[0.025]">
            <input type="checkbox" checked={seleccionados.has(producto.id)} onChange={() => alternarProducto(producto.id)} className="h-5 w-5 accent-lime-400" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-black text-white">{producto.nombre}</span>
              <span className="mt-1 block truncate text-xs text-zinc-500">{producto.categoria} · {producto.sku || "Sin SKU"} · {pesos(producto.precio)}</span>
            </span>
          </label>)}
          {resultadosVisibles.length === 0 && <p className="p-8 text-center text-sm text-zinc-500">No hay productos con esa búsqueda.</p>}
        </div>
        {resultadosBusqueda.length > resultadosVisibles.length && <p className="mt-2 text-xs text-zinc-500">Se muestran los primeros {resultadosVisibles.length} resultados. Afina la búsqueda para encontrar uno específico.</p>}
        {productoIds.length > 0 && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lime-400/20 bg-lime-400/[0.05] px-4 py-3">
          <p className="text-sm font-bold text-lime-200">{productoIds.length} productos seleccionados</p>
          <button type="button" onClick={() => setProductoIds([])} className="text-sm font-black text-zinc-300 hover:text-white">Limpiar selección</button>
        </div>}
      </div>}

      <div className="mt-8 border-t border-zinc-800 pt-7">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-zinc-500">2. PERSONALIZA LA PORTADA</p>
        <label className="mt-4 block text-sm font-bold text-zinc-300">
          Título del catálogo <span className="font-normal text-zinc-600">(opcional)</span>
          <input value={titulo} maxLength={80} onChange={(event) => setTitulo(event.target.value)} placeholder={tituloVista} className="mt-2 min-h-12 w-full rounded-xl border border-zinc-700 bg-black px-4 text-white placeholder:text-zinc-600 focus:border-lime-400" />
        </label>
        <p className="mt-2 text-xs text-zinc-500">El PDF muestra nombre, descripción, precio e imagen. No incluye cantidades ni existencias.</p>
      </div>
    </section>

    <aside className="rounded-3xl border border-zinc-800 bg-zinc-900 p-5 lg:sticky lg:top-28">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-lime-400">RESUMEN</p>
          <h2 className="mt-2 text-xl font-black">Listo para generar</h2>
        </div>
        <span className="rounded-full bg-black px-3 py-1 text-xs font-black text-lime-300">{productosAlcance.length}</span>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-zinc-700 bg-black p-5">
        <div className="border-l-4 border-lime-400 pl-4">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-lime-400">SEÑOR NOVA</p>
          <p className="mt-4 text-2xl font-black leading-tight text-white">{tituloVista}</p>
          <p className="mt-3 text-xs text-zinc-500">{productosAlcance.length} productos · Precios en COP</p>
        </div>
      </div>

      {muestra.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2">
        {muestra.map((producto) => <div key={producto.id} className="min-w-0 rounded-xl border border-zinc-800 bg-black p-2">
          {producto.imagen_url ? <div className="aspect-[4/3] rounded-lg bg-zinc-950 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${JSON.stringify(producto.imagen_url)})` }} /> : <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-zinc-950 text-xs font-black text-zinc-700">NOVA</div>}
          <p className="mt-2 truncate text-[11px] font-black text-zinc-200">{producto.nombre}</p>
          <p className="mt-1 text-[11px] font-black text-lime-300">{pesos(producto.precio)}</p>
        </div>)}
      </div>}

      {totalVolumenes > 1 && <label className="mt-5 block rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4 text-sm font-bold text-amber-100">
        Archivo a generar
        <select value={volumenActual} onChange={(event) => setVolumen(Number(event.target.value))} className="mt-2 min-h-11 w-full rounded-lg border border-amber-300/20 bg-black px-3 text-white">
          {Array.from({ length: totalVolumenes }, (_, indice) => <option key={indice + 1} value={indice + 1}>Volumen {indice + 1} de {totalVolumenes}</option>)}
        </select>
        <span className="mt-2 block text-xs font-normal leading-5 text-amber-200/70">Se divide automáticamente para conservar la calidad y evitar archivos demasiado pesados.</span>
      </label>}

      {error && errorFirma === firma && <p role="alert" className="mt-4 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-3 text-sm text-red-200">{error}</p>}

      <div className="mt-5 grid gap-3">
        <button type="button" disabled={Boolean(procesando) || productosAlcance.length === 0} onClick={() => generar("vista")} className="min-h-12 rounded-xl border border-lime-400/50 px-4 font-black text-lime-300 transition hover:bg-lime-400/10 disabled:border-zinc-700 disabled:text-zinc-600">
          {procesando === "vista" ? "Preparando vista previa..." : "Vista previa del PDF"}
        </button>
        <button type="button" disabled={Boolean(procesando) || productosAlcance.length === 0} onClick={() => generar("descarga")} className="min-h-12 rounded-xl bg-lime-400 px-4 font-black text-black transition hover:bg-lime-300 disabled:bg-zinc-700 disabled:text-zinc-500">
          {procesando === "descarga" ? "Generando catálogo..." : totalVolumenes > 1 ? `Descargar volumen ${volumenActual}` : "Descargar catálogo PDF"}
        </button>
      </div>
      <p className="mt-3 text-center text-xs leading-5 text-zinc-500">Las imágenes se optimizan al generar el archivo. El proceso puede tardar un momento en catálogos grandes.</p>
    </aside>

    {previewActual && <section id="vista-pdf" className="lg:col-span-2 scroll-mt-24 rounded-3xl border border-zinc-800 bg-zinc-950 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs font-black uppercase tracking-[0.18em] text-lime-400">VISTA PREVIA REAL</p><h2 className="mt-1 font-black">{previewNombre}</h2></div>
        <a href={previewActual} download={previewNombre} className="inline-flex min-h-11 items-center rounded-xl bg-lime-400 px-4 text-sm font-black text-black hover:bg-lime-300">Descargar este PDF</a>
      </div>
      <iframe src={previewActual} title="Vista previa del catálogo PDF" className="mt-5 h-[70vh] min-h-[520px] w-full rounded-2xl border border-zinc-800 bg-white" />
    </section>}
  </div>;
}
