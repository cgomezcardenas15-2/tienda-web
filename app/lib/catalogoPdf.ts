import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import sharp from "sharp";

import { IDENTIDAD_COMERCIAL } from "./identidadComercial.ts";
import { textoSeguroPdf, type GrupoCatalogoPdf, type ProductoCatalogoPdf } from "./catalogoPdfDatos.ts";

const A4: [number, number] = [595.28, 841.89];
const NEGRO = rgb(0.035, 0.04, 0.035);
const LIMA = rgb(0.51, 0.94, 0);
const GRIS = rgb(0.42, 0.44, 0.42);
const BORDE = rgb(0.87, 0.88, 0.86);
const FONDO = rgb(0.965, 0.968, 0.96);

type CrearCatalogoPdfParams = {
  titulo: string;
  grupos: GrupoCatalogoPdf[];
  volumen: number;
  totalVolumenes: number;
  totalProductos: number;
};

function pesos(valor: number) {
  return `$ ${Math.round(Number(valor) || 0).toLocaleString("es-CO")}`;
}

function precioProducto(producto: ProductoCatalogoPdf) {
  const minimo = Number(producto.precio_minimo ?? producto.precio);
  const maximo = Number(producto.precio_maximo ?? minimo);
  return maximo > minimo ? `${pesos(minimo)} - ${pesos(maximo)}` : pesos(minimo);
}

function cortarTexto(font: PDFFont, texto: string, size: number, ancho: number) {
  let salida = texto;
  while (salida && font.widthOfTextAtSize(`${salida}...`, size) > ancho) salida = salida.slice(0, -1);
  return salida ? `${salida.trimEnd()}...` : "";
}

function lineasTexto(font: PDFFont, valor: string | null | undefined, size: number, ancho: number, maximo: number) {
  const texto = textoSeguroPdf(valor);
  if (!texto) return [];
  const palabras = texto.split(" ");
  const lineas: string[] = [];
  let linea = "";

  for (const palabra of palabras) {
    const candidata = linea ? `${linea} ${palabra}` : palabra;
    if (font.widthOfTextAtSize(candidata, size) <= ancho) {
      linea = candidata;
      continue;
    }

    if (linea) lineas.push(linea);
    linea = font.widthOfTextAtSize(palabra, size) <= ancho
      ? palabra
      : cortarTexto(font, palabra, size, ancho);

    if (lineas.length === maximo) break;
  }

  if (linea && lineas.length < maximo) lineas.push(linea);
  if (lineas.length === maximo && palabras.join(" ") !== lineas.join(" ")) {
    lineas[maximo - 1] = cortarTexto(font, lineas[maximo - 1], size, ancho);
  }
  return lineas;
}

function dibujarLineas({
  page,
  font,
  lineas,
  x,
  y,
  size,
  interlineado,
  color,
}: {
  page: PDFPage;
  font: PDFFont;
  lineas: string[];
  x: number;
  y: number;
  size: number;
  interlineado: number;
  color: ReturnType<typeof rgb>;
}) {
  lineas.forEach((linea, indice) => page.drawText(linea, { x, y: y - indice * interlineado, size, font, color }));
}

async function descargarMiniatura(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    const hostPermitido = host === "senornova.com.co"
      || host === "www.senornova.com.co"
      || host.endsWith(".supabase.co");
    if (!hostPermitido) return null;
    const respuesta = await fetch(parsed, {
      cache: "force-cache",
      signal: AbortSignal.timeout(10_000),
      headers: { Accept: "image/avif,image/webp,image/png,image/jpeg" },
    });
    if (!respuesta.ok) return null;
    const longitud = Number(respuesta.headers.get("content-length") ?? 0);
    if (longitud > 12_000_000) return null;
    const original = Buffer.from(await respuesta.arrayBuffer());
    if (original.length === 0 || original.length > 12_000_000) return null;

    return sharp(original, { limitInputPixels: 40_000_000 })
      .rotate()
      .flatten({ background: "#f5f6f3" })
      .resize(520, 360, { fit: "contain", background: "#f5f6f3", withoutEnlargement: true })
      .jpeg({ quality: 64, mozjpeg: true })
      .toBuffer();
  } catch {
    return null;
  }
}

function dibujarMarca(page: PDFPage, bold: PDFFont, x: number, y: number, tamano = 54) {
  page.drawRectangle({ x, y, width: tamano, height: tamano, color: LIMA });
  page.drawText("N", {
    x: x + tamano * 0.27,
    y: y + tamano * 0.25,
    size: tamano * 0.48,
    font: bold,
    color: NEGRO,
  });
}

function dibujarPortada({
  pdf,
  normal,
  bold,
  titulo,
  cantidad,
  volumen,
  totalVolumenes,
}: {
  pdf: PDFDocument;
  normal: PDFFont;
  bold: PDFFont;
  titulo: string;
  cantidad: number;
  volumen: number;
  totalVolumenes: number;
}) {
  const page = pdf.addPage(A4);
  page.drawRectangle({ x: 0, y: 0, width: A4[0], height: A4[1], color: NEGRO });
  page.drawRectangle({ x: 42, y: 72, width: 6, height: 697, color: LIMA });
  dibujarMarca(page, bold, 76, 688, 58);
  page.drawText("SEÑOR NOVA", { x: 151, y: 724, size: 17, font: bold, color: rgb(1, 1, 1) });
  page.drawText("TODO LO QUE NECESITAS", { x: 151, y: 707, size: 7.5, font: bold, color: LIMA });

  page.drawText("CATÁLOGO DE PRODUCTOS", { x: 76, y: 613, size: 9, font: bold, color: LIMA });
  const tituloLineas = lineasTexto(bold, titulo, 37, 440, 3);
  dibujarLineas({ page, font: bold, lineas: tituloLineas, x: 76, y: 566, size: 37, interlineado: 43, color: rgb(1, 1, 1) });

  const bloqueY = 310;
  page.drawLine({ start: { x: 76, y: bloqueY + 76 }, end: { x: 518, y: bloqueY + 76 }, thickness: 1, color: rgb(0.22, 0.24, 0.22) });
  page.drawText(`${cantidad} productos`, { x: 76, y: bloqueY + 47, size: 14, font: bold, color: rgb(1, 1, 1) });
  if (totalVolumenes > 1) {
    page.drawText(`Volumen ${volumen} de ${totalVolumenes}`, { x: 76, y: bloqueY + 23, size: 10, font: normal, color: LIMA });
  }
  const fecha = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "America/Bogota" }).format(new Date());
  page.drawText(textoSeguroPdf(fecha).toUpperCase(), { x: 390, y: bloqueY + 47, size: 8, font: bold, color: rgb(0.72, 0.74, 0.71) });

  page.drawText("www.senornova.com.co", { x: 76, y: 120, size: 10, font: bold, color: rgb(1, 1, 1) });
  page.drawText(`WhatsApp ${IDENTIDAD_COMERCIAL.whatsapp}`, { x: 76, y: 100, size: 9, font: normal, color: rgb(0.68, 0.7, 0.67) });
  page.drawText("Precios expresados en pesos colombianos.", { x: 76, y: 80, size: 7.5, font: normal, color: rgb(0.48, 0.5, 0.47) });
}

function dibujarEncabezado(page: PDFPage, bold: PDFFont, normal: PDFFont, categoria: string, subcategoria: string) {
  page.drawRectangle({ x: 0, y: 765, width: A4[0], height: 77, color: NEGRO });
  page.drawRectangle({ x: 36, y: 786, width: 7, height: 31, color: LIMA });
  page.drawText(textoSeguroPdf(categoria).toUpperCase().slice(0, 48), { x: 58, y: 805, size: 13, font: bold, color: rgb(1, 1, 1) });
  page.drawText(textoSeguroPdf(subcategoria).slice(0, 72), { x: 58, y: 786, size: 8.5, font: normal, color: LIMA });
  page.drawText("NOVA", { x: 510, y: 800, size: 10, font: bold, color: rgb(1, 1, 1) });
}

function dibujarSinImagen(page: PDFPage, bold: PDFFont, normal: PDFFont, x: number, y: number, ancho: number, alto: number) {
  page.drawRectangle({ x, y, width: ancho, height: alto, color: FONDO });
  const texto = "NOVA";
  const textoAncho = bold.widthOfTextAtSize(texto, 18);
  page.drawText(texto, { x: x + (ancho - textoAncho) / 2, y: y + alto / 2 + 2, size: 18, font: bold, color: rgb(0.73, 0.75, 0.71) });
  const ayuda = "Imagen no disponible";
  const ayudaAncho = normal.widthOfTextAtSize(ayuda, 7);
  page.drawText(ayuda, { x: x + (ancho - ayudaAncho) / 2, y: y + alto / 2 - 15, size: 7, font: normal, color: GRIS });
}

function dibujarTarjeta({
  page,
  normal,
  bold,
  producto,
  imagen,
  x,
  y,
}: {
  page: PDFPage;
  normal: PDFFont;
  bold: PDFFont;
  producto: ProductoCatalogoPdf;
  imagen: PDFImage | null;
  x: number;
  y: number;
}) {
  const ancho = 254;
  const alto = 316;
  const margen = 12;
  const imagenX = x + margen;
  const imagenY = y + 158;
  const imagenAncho = ancho - margen * 2;
  const imagenAlto = 142;

  page.drawRectangle({ x, y, width: ancho, height: alto, color: rgb(1, 1, 1), borderColor: BORDE, borderWidth: 0.8 });
  if (imagen) {
    page.drawRectangle({ x: imagenX, y: imagenY, width: imagenAncho, height: imagenAlto, color: FONDO });
    const escala = Math.min(imagenAncho / imagen.width, imagenAlto / imagen.height);
    const anchoFinal = imagen.width * escala;
    const altoFinal = imagen.height * escala;
    page.drawImage(imagen, {
      x: imagenX + (imagenAncho - anchoFinal) / 2,
      y: imagenY + (imagenAlto - altoFinal) / 2,
      width: anchoFinal,
      height: altoFinal,
    });
  } else {
    dibujarSinImagen(page, bold, normal, imagenX, imagenY, imagenAncho, imagenAlto);
  }

  const etiqueta = textoSeguroPdf(producto.sku) || "PRODUCTO NOVA";
  page.drawText(etiqueta.slice(0, 34).toUpperCase(), { x: x + margen, y: y + 140, size: 6.5, font: bold, color: LIMA });
  dibujarLineas({
    page,
    font: bold,
    lineas: lineasTexto(bold, producto.nombre, 11, ancho - margen * 2, 2),
    x: x + margen,
    y: y + 120,
    size: 11,
    interlineado: 13,
    color: NEGRO,
  });
  dibujarLineas({
    page,
    font: normal,
    lineas: lineasTexto(normal, producto.descripcion, 7.2, ancho - margen * 2, 2),
    x: x + margen,
    y: y + 85,
    size: 7.2,
    interlineado: 9,
    color: GRIS,
  });

  const precio = precioProducto(producto);
  page.drawText(precio, { x: x + margen, y: y + 32, size: precio.length > 18 ? 12 : 15, font: bold, color: NEGRO });
  const anterior = Number(producto.precio_anterior ?? 0);
  const actualMaximo = Number(producto.precio_maximo ?? producto.precio);
  if (anterior > actualMaximo) {
    page.drawText(`Antes ${pesos(anterior)}`, { x: x + margen, y: y + 16, size: 7, font: normal, color: GRIS });
  }
}

function dibujarPies(pdf: PDFDocument, normal: PDFFont, bold: PDFFont) {
  const paginas = pdf.getPages();
  paginas.slice(1).forEach((page, indice) => {
    page.drawLine({ start: { x: 36, y: 31 }, end: { x: 559, y: 31 }, thickness: 0.7, color: BORDE });
    page.drawText("senornova.com.co", { x: 36, y: 16, size: 6.5, font: bold, color: GRIS });
    page.drawText(`WhatsApp ${IDENTIDAD_COMERCIAL.whatsapp}`, { x: 226, y: 16, size: 6.5, font: normal, color: GRIS });
    page.drawText(`${indice + 2} / ${paginas.length}`, { x: 528, y: 16, size: 6.5, font: bold, color: GRIS });
  });
}

export async function crearCatalogoPdf({ titulo, grupos, volumen, totalVolumenes, totalProductos }: CrearCatalogoPdfParams) {
  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const cantidadVolumen = grupos.reduce((total, grupo) => total + grupo.productos.length, 0);
  const cacheImagenes = new Map<string, Promise<PDFImage | null>>();

  const obtenerImagen = (url: string | null) => {
    if (!url) return Promise.resolve(null);
    const existente = cacheImagenes.get(url);
    if (existente) return existente;
    const promesa = descargarMiniatura(url).then(async (bytes) => bytes ? pdf.embedJpg(bytes) : null);
    cacheImagenes.set(url, promesa);
    return promesa;
  };

  pdf.setTitle(textoSeguroPdf(titulo));
  pdf.setAuthor(IDENTIDAD_COMERCIAL.nombreComercial);
  pdf.setCreator("NOVA Admin");
  pdf.setProducer("NOVA Admin");
  pdf.setSubject(`Catálogo de ${totalProductos} productos`);

  dibujarPortada({ pdf, normal, bold, titulo, cantidad: cantidadVolumen, volumen, totalVolumenes });

  for (const grupo of grupos) {
    for (let indice = 0; indice < grupo.productos.length; indice += 4) {
      const productosPagina = grupo.productos.slice(indice, indice + 4);
      const imagenes = await Promise.all(productosPagina.map((producto) => obtenerImagen(producto.imagen_url)));
      const page = pdf.addPage(A4);
      dibujarEncabezado(page, bold, normal, grupo.categoria, grupo.subcategoria);

      productosPagina.forEach((producto, posicion) => {
        const columna = posicion % 2;
        const fila = Math.floor(posicion / 2);
        dibujarTarjeta({
          page,
          normal,
          bold,
          producto,
          imagen: imagenes[posicion],
          x: 36 + columna * 269,
          y: 431 - fila * 337,
        });
      });
    }
  }

  dibujarPies(pdf, normal, bold);
  return pdf.save({ useObjectStreams: true });
}
