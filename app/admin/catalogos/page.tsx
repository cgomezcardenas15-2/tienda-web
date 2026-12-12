import { requireAdmin } from "@/app/lib/adminAuth";
import type { CategoriaCatalogoPdf, ProductoCatalogoPdf, SubcategoriaCatalogoPdf } from "@/app/lib/catalogoPdfDatos";
import { consultarTodosSupabase } from "@/app/lib/consultarTodosSupabase";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";
import CatalogosManager from "./CatalogosManager";

export const dynamic = "force-dynamic";

export default async function CatalogosPage() {
  await requireAdmin();
  const [resultadoProductos, resultadoCategorias, resultadoSubcategorias] = await Promise.all([
    consultarTodosSupabase((desde, hasta) => supabaseAdmin
      .from("productos")
      .select("id,nombre,sku,descripcion,categoria,subcategoria_id,precio,precio_anterior,imagen_url,activo", { count: "exact" })
      .eq("activo", true)
      .order("categoria")
      .order("nombre")
      .order("id")
      .range(desde, hasta)),
    supabaseAdmin
      .from("categorias_producto")
      .select("id,nombre,activo,orden")
      .eq("activo", true)
      .order("orden")
      .order("nombre"),
    consultarTodosSupabase((desde, hasta) => supabaseAdmin
      .from("subcategorias_producto")
      .select("id,categoria_id,nombre,activo,orden", { count: "exact" })
      .eq("activo", true)
      .order("orden")
      .order("nombre")
      .range(desde, hasta)),
  ]);

  const error = resultadoProductos.error || resultadoCategorias.error || resultadoSubcategorias.error;
  const categorias = (resultadoCategorias.data ?? []) as CategoriaCatalogoPdf[];
  const subcategorias = (resultadoSubcategorias.data ?? []) as SubcategoriaCatalogoPdf[];
  const categoriasActivas = new Set(categorias.map((categoria) => categoria.nombre));
  const productos = ((resultadoProductos.data ?? []) as ProductoCatalogoPdf[])
    .filter((producto) => categoriasActivas.has(producto.categoria))
    .map((producto) => ({
      ...producto,
      precio: Number(producto.precio),
      precio_anterior: producto.precio_anterior === null ? null : Number(producto.precio_anterior),
    }));

  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-5 sm:py-10">
    <div className="max-w-3xl">
      <p className="text-xs font-black uppercase tracking-[0.24em] text-lime-400">MATERIAL DE VENTA</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">Catálogos PDF</h1>
      <p className="mt-3 text-sm leading-6 text-zinc-400 sm:text-base">
        Crea un catálogo completo o una selección por categoría, subcategoría o productos. Incluye imágenes y precios, nunca existencias.
      </p>
    </div>

    {error ? (
      <p className="mt-8 rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-5 text-sm text-red-200">
        No fue posible cargar los productos para el catálogo. Intenta nuevamente.
      </p>
    ) : productos.length === 0 ? (
      <p className="mt-8 rounded-2xl border border-dashed border-zinc-700 p-8 text-center text-zinc-400">
        Todavía no hay productos visibles para crear un catálogo.
      </p>
    ) : (
      <CatalogosManager productos={productos} categorias={categorias} subcategorias={subcategorias} />
    )}
  </main>;
}
