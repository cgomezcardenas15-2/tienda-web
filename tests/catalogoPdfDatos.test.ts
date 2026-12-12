import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import test from "node:test";
import { PDFDocument } from "pdf-lib";

import { crearCatalogoPdf } from "../app/lib/catalogoPdf.ts";
import {
  MAX_PRODUCTOS_POR_VOLUMEN,
  nombreArchivoCatalogo,
  obtenerVolumenCatalogo,
  ordenarYAgruparCatalogo,
  seleccionarProductosCatalogo,
  textoSeguroPdf,
  tituloPredeterminadoCatalogo,
  type ProductoCatalogoPdf,
} from "../app/lib/catalogoPdfDatos.ts";

const categorias = [
  { id: "cat-motos", nombre: "Motos", activo: true, orden: 10 },
  { id: "cat-hogar", nombre: "Hogar", activo: true, orden: 20 },
  { id: "cat-oculta", nombre: "Oculta", activo: false, orden: 30 },
];

const subcategorias = [
  { id: "sub-luces", categoria_id: "cat-motos", nombre: "Luces", activo: true, orden: 10 },
  { id: "sub-oculta", categoria_id: "cat-motos", nombre: "Interna", activo: false, orden: 20 },
];

function producto(id: string, cambios: Partial<ProductoCatalogoPdf> = {}): ProductoCatalogoPdf {
  return {
    id,
    nombre: `Producto ${id}`,
    sku: `SKU-${id}`,
    descripcion: "Descripción real del producto",
    categoria: "Motos",
    subcategoria_id: "sub-luces",
    precio: 29900,
    precio_anterior: null,
    imagen_url: "https://ejemplo.com/producto.jpg",
    activo: true,
    ...cambios,
  };
}

test("solo selecciona productos visibles pertenecientes a categorías activas", () => {
  const resultado = seleccionarProductosCatalogo({
    productos: [
      producto("uno"),
      producto("suspendido", { activo: false }),
      producto("categoria-oculta", { categoria: "Oculta" }),
    ],
    categorias,
    subcategorias,
    criterios: { alcance: "todo" },
  });

  assert.deepEqual(resultado.map((item) => item.id), ["uno"]);
});

test("filtra por categoría, subcategoría y selección manual sin inventar productos", () => {
  const productos = [producto("luz"), producto("casa", { categoria: "Hogar", subcategoria_id: null })];
  assert.deepEqual(seleccionarProductosCatalogo({ productos, categorias, subcategorias, criterios: { alcance: "categoria", categoria: "Hogar" } }).map((item) => item.id), ["casa"]);
  assert.deepEqual(seleccionarProductosCatalogo({ productos, categorias, subcategorias, criterios: { alcance: "subcategoria", subcategoriaId: "sub-luces" } }).map((item) => item.id), ["luz"]);
  assert.deepEqual(seleccionarProductosCatalogo({ productos, categorias, subcategorias, criterios: { alcance: "productos", productoIds: ["casa", "inexistente"] } }).map((item) => item.id), ["casa"]);
});

test("una subcategoría oculta no se publica como sección y el producto queda en selección general", () => {
  const grupos = ordenarYAgruparCatalogo({
    productos: [producto("interno", { subcategoria_id: "sub-oculta" })],
    categorias,
    subcategorias,
  });
  assert.equal(grupos[0].subcategoria, "Selección general");
  assert.equal(grupos[0].productos[0].id, "interno");
});

test("divide un catálogo grande en volúmenes estables de 500 productos", () => {
  const productos = Array.from({ length: MAX_PRODUCTOS_POR_VOLUMEN + 3 }, (_, indice) => producto(String(indice)));
  const primero = obtenerVolumenCatalogo(productos, 1);
  const segundo = obtenerVolumenCatalogo(productos, 2);
  assert.equal(primero.productos.length, MAX_PRODUCTOS_POR_VOLUMEN);
  assert.equal(segundo.productos.length, 3);
  assert.equal(segundo.totalVolumenes, 2);
});

test("sanea texto no compatible y genera títulos y nombres de archivo previsibles", () => {
  assert.equal(textoSeguroPdf("Piñatería 🚀 – oferta"), "Piñatería - oferta");
  const titulo = tituloPredeterminadoCatalogo({ alcance: "categoria", categoria: "Piñatería" }, subcategorias);
  assert.equal(titulo, "Catálogo de Piñatería");
  assert.equal(nombreArchivoCatalogo(titulo, 2, 3), "nova-catalogo-de-pinateria-volumen-2-de-3.pdf");
});

test("genera un PDF válido con portada y páginas de productos", async () => {
  const imagenFixture = process.env.NOVA_PDF_IMAGE_URL ?? null;
  const productos = Array.from({ length: 5 }, (_, indice) => producto(`pdf-${indice}`, {
    imagen_url: imagenFixture,
    nombre: indice === 0 ? "Producto con un nombre largo para validar el ajuste de texto" : `Producto PDF ${indice + 1}`,
    descripcion: indice === 1 ? "Descripción con emoji 🚀 y texto suficiente para comprobar dos líneas sin desbordamientos." : "Descripción breve del producto para el catálogo.",
  }));
  const grupos = ordenarYAgruparCatalogo({ productos, categorias, subcategorias });
  const bytes = await crearCatalogoPdf({
    titulo: "Catálogo de prueba",
    grupos,
    volumen: 1,
    totalVolumenes: 1,
    totalProductos: productos.length,
  });
  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 3);
  assert.equal(pdf.getTitle(), "Catálogo de prueba");
  assert.ok(bytes.length > 2_000);

  if (process.env.NOVA_PDF_FIXTURE) {
    await mkdir(dirname(process.env.NOVA_PDF_FIXTURE), { recursive: true });
    await writeFile(process.env.NOVA_PDF_FIXTURE, bytes);
  }
});
