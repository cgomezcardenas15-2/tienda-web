import { NextRequest, NextResponse } from "next/server";

import { getAdminSession, isSameOriginRequest } from "@/app/lib/adminAuth";
import { crearCatalogoPdf } from "@/app/lib/catalogoPdf";
import {
  nombreArchivoCatalogo,
  obtenerVolumenCatalogo,
  ordenarYAgruparCatalogo,
  seleccionarProductosCatalogo,
  tituloPredeterminadoCatalogo,
  type AlcanceCatalogoPdf,
  type CategoriaCatalogoPdf,
  type CriteriosCatalogoPdf,
  type ProductoCatalogoPdf,
  type SubcategoriaCatalogoPdf,
} from "@/app/lib/catalogoPdfDatos";
import { consultarTodosSupabase } from "@/app/lib/consultarTodosSupabase";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const ALCANCES = new Set<AlcanceCatalogoPdf>(["todo", "categoria", "subcategoria", "productos"]);

type VariantePdf = {
  producto_id: string;
  precio: number | null;
  imagen_url: string | null;
  activo: boolean;
  orden: number;
};

function criteriosValidos(valor: unknown): CriteriosCatalogoPdf | null {
  if (!valor || typeof valor !== "object") return null;
  const body = valor as Record<string, unknown>;
  if (typeof body.alcance !== "string" || !ALCANCES.has(body.alcance as AlcanceCatalogoPdf)) return null;

  const productoIds = Array.isArray(body.productoIds)
    ? [...new Set(body.productoIds.filter((id): id is string => typeof id === "string" && id.length <= 80))]
    : [];
  if (productoIds.length > 5_000) return null;

  const volumenNumero = Number(body.volumen ?? 1);
  const volumen = Number.isSafeInteger(volumenNumero) && volumenNumero > 0 ? volumenNumero : 1;
  const titulo = typeof body.titulo === "string" ? body.titulo.trim().slice(0, 80) : "";

  return {
    alcance: body.alcance as AlcanceCatalogoPdf,
    categoria: typeof body.categoria === "string" ? body.categoria.trim().slice(0, 100) : undefined,
    subcategoriaId: typeof body.subcategoriaId === "string" ? body.subcategoriaId.trim().slice(0, 80) : undefined,
    productoIds,
    volumen,
    titulo,
  };
}

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Solicitud no permitida." }, { status: 403 });
  }
  if (!await getAdminSession()) {
    return NextResponse.json({ error: "La sesión administrativa expiró." }, { status: 401 });
  }

  const criterios = criteriosValidos(await request.json().catch(() => null));
  if (!criterios) return NextResponse.json({ error: "Revisa la selección del catálogo." }, { status: 400 });
  if (criterios.alcance === "categoria" && !criterios.categoria) {
    return NextResponse.json({ error: "Selecciona una categoría." }, { status: 400 });
  }
  if (criterios.alcance === "subcategoria" && !criterios.subcategoriaId) {
    return NextResponse.json({ error: "Selecciona una subcategoría." }, { status: 400 });
  }
  if (criterios.alcance === "productos" && (criterios.productoIds?.length ?? 0) === 0) {
    return NextResponse.json({ error: "Selecciona al menos un producto." }, { status: 400 });
  }

  try {
    const [resultadoProductos, resultadoVariantes, resultadoCategorias, resultadoSubcategorias] = await Promise.all([
      consultarTodosSupabase((desde, hasta) => supabaseAdmin
        .from("productos")
        .select("id,nombre,sku,descripcion,categoria,subcategoria_id,precio,precio_anterior,imagen_url,activo", { count: "exact" })
        .eq("activo", true)
        .order("categoria")
        .order("nombre")
        .order("id")
        .range(desde, hasta)),
      consultarTodosSupabase((desde, hasta) => supabaseAdmin
        .from("variantes_producto")
        .select("producto_id,precio,imagen_url,activo,orden", { count: "exact" })
        .eq("activo", true)
        .order("producto_id")
        .order("orden")
        .range(desde, hasta)),
      supabaseAdmin
        .from("categorias_producto")
        .select("id,nombre,activo,orden")
        .order("orden")
        .order("nombre"),
      consultarTodosSupabase((desde, hasta) => supabaseAdmin
        .from("subcategorias_producto")
        .select("id,categoria_id,nombre,activo,orden", { count: "exact" })
        .order("orden")
        .order("nombre")
        .range(desde, hasta)),
    ]);

    const error = resultadoProductos.error
      || resultadoVariantes.error
      || resultadoCategorias.error
      || resultadoSubcategorias.error;
    if (error) throw error;

    const categorias = (resultadoCategorias.data ?? []) as CategoriaCatalogoPdf[];
    const subcategorias = (resultadoSubcategorias.data ?? []) as SubcategoriaCatalogoPdf[];
    const variantesPorProducto = new Map<string, VariantePdf[]>();
    for (const variante of (resultadoVariantes.data ?? []) as VariantePdf[]) {
      const actuales = variantesPorProducto.get(variante.producto_id) ?? [];
      actuales.push(variante);
      variantesPorProducto.set(variante.producto_id, actuales);
    }

    const productos = ((resultadoProductos.data ?? []) as ProductoCatalogoPdf[]).map((producto) => {
      const variantes = variantesPorProducto.get(producto.id) ?? [];
      const precios = variantes
        .map((variante) => Number(variante.precio ?? producto.precio))
        .filter((precio) => Number.isFinite(precio) && precio > 0);
      const precioBase = Number(producto.precio);
      const preciosValidos = precios.length > 0 ? precios : [precioBase];
      const imagenVariante = variantes.find((variante) => Boolean(variante.imagen_url))?.imagen_url ?? null;
      return {
        ...producto,
        precio: precioBase,
        precio_anterior: producto.precio_anterior === null ? null : Number(producto.precio_anterior),
        imagen_url: producto.imagen_url || imagenVariante,
        precio_minimo: Math.min(...preciosValidos),
        precio_maximo: Math.max(...preciosValidos),
      };
    });

    const seleccionados = seleccionarProductosCatalogo({ productos, categorias, subcategorias, criterios });
    if (seleccionados.length === 0) {
      return NextResponse.json({ error: "La selección no contiene productos visibles." }, { status: 400 });
    }

    const gruposCompletos = ordenarYAgruparCatalogo({ productos: seleccionados, categorias, subcategorias });
    const ordenados = gruposCompletos.flatMap((grupo) => grupo.productos);
    const volumen = obtenerVolumenCatalogo(ordenados, criterios.volumen);
    const grupos = ordenarYAgruparCatalogo({ productos: volumen.productos, categorias, subcategorias });
    const titulo = tituloPredeterminadoCatalogo(criterios, subcategorias);
    const bytes = await crearCatalogoPdf({
      titulo,
      grupos,
      volumen: volumen.volumen,
      totalVolumenes: volumen.totalVolumenes,
      totalProductos: volumen.totalProductos,
    });
    const archivo = nombreArchivoCatalogo(titulo, volumen.volumen, volumen.totalVolumenes);

    return new Response(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${archivo}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-NOVA-Catalog-Products": String(volumen.productos.length),
        "X-NOVA-Catalog-Volume": String(volumen.volumen),
        "X-NOVA-Catalog-Volumes": String(volumen.totalVolumenes),
      },
    });
  } catch (error) {
    console.error("No fue posible generar el catálogo PDF:", error);
    return NextResponse.json({ error: "No fue posible generar el PDF. Intenta nuevamente." }, { status: 500 });
  }
}
