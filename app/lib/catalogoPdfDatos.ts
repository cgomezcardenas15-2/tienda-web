export const MAX_PRODUCTOS_POR_VOLUMEN = 500;

export type AlcanceCatalogoPdf = "todo" | "categoria" | "subcategoria" | "productos";

export type CategoriaCatalogoPdf = {
  id: string;
  nombre: string;
  activo: boolean;
  orden: number;
};

export type SubcategoriaCatalogoPdf = {
  id: string;
  categoria_id: string;
  nombre: string;
  activo: boolean;
  orden: number;
};

export type ProductoCatalogoPdf = {
  id: string;
  nombre: string;
  sku: string | null;
  descripcion: string | null;
  categoria: string;
  subcategoria_id: string | null;
  precio: number;
  precio_anterior: number | null;
  imagen_url: string | null;
  activo: boolean;
  precio_minimo?: number;
  precio_maximo?: number;
};

export type CriteriosCatalogoPdf = {
  alcance: AlcanceCatalogoPdf;
  categoria?: string;
  subcategoriaId?: string;
  productoIds?: string[];
  volumen?: number;
  titulo?: string;
};

export type GrupoCatalogoPdf = {
  categoria: string;
  subcategoria: string;
  productos: ProductoCatalogoPdf[];
};

function claveTexto(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase("es-CO");
}

export function textoSeguroPdf(valor: string | null | undefined) {
  return (valor ?? "")
    .normalize("NFC")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2022]/g, "-")
    .replace(/[^\u0020-\u007e\u00a0-\u00ff]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function seleccionarProductosCatalogo({
  productos,
  categorias,
  subcategorias,
  criterios,
}: {
  productos: ProductoCatalogoPdf[];
  categorias: CategoriaCatalogoPdf[];
  subcategorias: SubcategoriaCatalogoPdf[];
  criterios: CriteriosCatalogoPdf;
}) {
  const categoriasActivas = new Set(
    categorias.filter((categoria) => categoria.activo).map((categoria) => claveTexto(categoria.nombre)),
  );
  const subcategoriasActivas = new Map(
    subcategorias.filter((subcategoria) => subcategoria.activo).map((subcategoria) => [subcategoria.id, subcategoria]),
  );
  const idsSolicitados = new Set((criterios.productoIds ?? []).filter(Boolean));

  return productos.filter((producto) => {
    if (!producto.activo || !categoriasActivas.has(claveTexto(producto.categoria))) return false;

    if (criterios.alcance === "categoria") {
      return Boolean(criterios.categoria) && claveTexto(producto.categoria) === claveTexto(criterios.categoria ?? "");
    }

    if (criterios.alcance === "subcategoria") {
      const subcategoria = criterios.subcategoriaId
        ? subcategoriasActivas.get(criterios.subcategoriaId)
        : undefined;
      return Boolean(
        subcategoria
        && producto.subcategoria_id === subcategoria.id
        && categorias.find((categoria) => categoria.id === subcategoria.categoria_id)?.activo,
      );
    }

    if (criterios.alcance === "productos") return idsSolicitados.has(producto.id);
    return true;
  });
}

export function ordenarYAgruparCatalogo({
  productos,
  categorias,
  subcategorias,
}: {
  productos: ProductoCatalogoPdf[];
  categorias: CategoriaCatalogoPdf[];
  subcategorias: SubcategoriaCatalogoPdf[];
}) {
  const ordenCategoria = new Map(categorias.map((categoria) => [claveTexto(categoria.nombre), categoria.orden]));
  const subcategoriaPorId = new Map(
    subcategorias
      .filter((subcategoria) => subcategoria.activo)
      .map((subcategoria) => [subcategoria.id, subcategoria]),
  );
  const grupos = new Map<string, GrupoCatalogoPdf>();

  for (const producto of productos) {
    const subcategoria = producto.subcategoria_id
      ? subcategoriaPorId.get(producto.subcategoria_id)
      : undefined;
    const nombreSubcategoria = subcategoria?.nombre ?? "Selección general";
    const clave = `${claveTexto(producto.categoria)}::${subcategoria?.id ?? "general"}`;
    const actual = grupos.get(clave) ?? {
      categoria: producto.categoria,
      subcategoria: nombreSubcategoria,
      productos: [],
    };
    actual.productos.push(producto);
    grupos.set(clave, actual);
  }

  return [...grupos.values()]
    .map((grupo) => ({
      ...grupo,
      productos: [...grupo.productos].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
    }))
    .sort((a, b) => {
      const diferenciaCategoria = (ordenCategoria.get(claveTexto(a.categoria)) ?? 9999)
        - (ordenCategoria.get(claveTexto(b.categoria)) ?? 9999);
      if (diferenciaCategoria !== 0) return diferenciaCategoria;

      const subcategoriaA = subcategorias.find((subcategoria) => subcategoria.nombre === a.subcategoria);
      const subcategoriaB = subcategorias.find((subcategoria) => subcategoria.nombre === b.subcategoria);
      const diferenciaSubcategoria = (subcategoriaA?.orden ?? 9999) - (subcategoriaB?.orden ?? 9999);
      return diferenciaSubcategoria || a.subcategoria.localeCompare(b.subcategoria, "es");
    });
}

export function obtenerVolumenCatalogo(productos: ProductoCatalogoPdf[], volumenSolicitado = 1) {
  const totalVolumenes = Math.max(1, Math.ceil(productos.length / MAX_PRODUCTOS_POR_VOLUMEN));
  const volumen = Number.isSafeInteger(volumenSolicitado)
    ? Math.min(Math.max(1, volumenSolicitado), totalVolumenes)
    : 1;
  const desde = (volumen - 1) * MAX_PRODUCTOS_POR_VOLUMEN;
  return {
    productos: productos.slice(desde, desde + MAX_PRODUCTOS_POR_VOLUMEN),
    volumen,
    totalVolumenes,
    totalProductos: productos.length,
  };
}

export function tituloPredeterminadoCatalogo(criterios: CriteriosCatalogoPdf, subcategorias: SubcategoriaCatalogoPdf[]) {
  const tituloPersonalizado = textoSeguroPdf(criterios.titulo).slice(0, 80);
  if (tituloPersonalizado) return tituloPersonalizado;
  if (criterios.alcance === "categoria" && criterios.categoria) return `Catálogo de ${textoSeguroPdf(criterios.categoria)}`;
  if (criterios.alcance === "subcategoria" && criterios.subcategoriaId) {
    const subcategoria = subcategorias.find((item) => item.id === criterios.subcategoriaId);
    if (subcategoria) return `Catálogo de ${textoSeguroPdf(subcategoria.nombre)}`;
  }
  if (criterios.alcance === "productos") return "Selección de productos";
  return "Catálogo general";
}

export function nombreArchivoCatalogo(titulo: string, volumen: number, totalVolumenes: number) {
  const base = textoSeguroPdf(titulo)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "catalogo";
  const sufijo = totalVolumenes > 1 ? `-volumen-${volumen}-de-${totalVolumenes}` : "";
  return `nova-${base}${sufijo}.pdf`;
}
