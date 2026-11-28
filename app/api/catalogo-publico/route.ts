import { NextRequest, NextResponse } from "next/server";

import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

const LIMITE_MAXIMO = 50;

function enteroSeguro(valor: string | null, predeterminado: number) {
  const numero = Number.parseInt(valor ?? "", 10);
  return Number.isFinite(numero) ? numero : predeterminado;
}

export async function GET(request: NextRequest) {
  const desde = Math.max(0, enteroSeguro(request.nextUrl.searchParams.get("desde"), 0));
  const limite = Math.min(
    LIMITE_MAXIMO,
    Math.max(1, enteroSeguro(request.nextUrl.searchParams.get("limite"), LIMITE_MAXIMO))
  );

  try {
    const { data: categorias, error: errorCategorias } = await supabaseAdmin
      .from("categorias_producto")
      .select("nombre")
      .eq("activo", true)
      .order("orden")
      .order("nombre");

    if (errorCategorias) throw errorCategorias;

    const nombresCategorias = (categorias ?? [])
      .map((categoria) => String(categoria.nombre).trim())
      .filter(Boolean);

    if (nombresCategorias.length === 0) {
      return NextResponse.json({ ids: [], total: 0 });
    }

    const { data, count, error } = await supabaseAdmin
      .from("productos")
      .select("id", { count: "exact" })
      .eq("activo", true)
      .in("categoria", nombresCategorias)
      .order("destacado", { ascending: false })
      .order("creado_en", { ascending: false })
      .order("id", { ascending: true })
      .range(desde, desde + limite - 1);

    if (error) throw error;

    return NextResponse.json(
      {
        ids: (data ?? []).map((producto) => String(producto.id)),
        total: count ?? 0,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
          "X-Content-Type-Options": "nosniff",
        },
      }
    );
  } catch (error) {
    console.error("No fue posible consultar el catálogo público:", error);
    return NextResponse.json(
      { ids: [], total: 0, error: "No fue posible consultar el catálogo." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
