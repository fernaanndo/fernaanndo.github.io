// Lo que comparten generar-cv.mjs y verificar-cv.mjs: qué páginas del sitio compilado son
// el CV, en qué PDF se imprime cada una y la huella de su contenido.
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const dist = path.join(raiz, 'dist');

/** Huella del contenido con que se generó cada PDF. Se versiona junto con los PDF. */
export const archivoHuellas = path.join(raiz, 'scripts', 'cv-huellas.json');

/**
 * Páginas de dist/ marcadas con `<meta name="cv-pdf" content="/archivo.pdf">`. La marca la
 * pone src/views/CV.astro a partir de `sitio.cv`, así que las rutas y los nombres de los
 * PDF se definen en un solo lugar.
 */
export async function paginasCv() {
  const entradas = await readdir(dist, { recursive: true, withFileTypes: true });
  const paginas = [];
  for (const entrada of entradas) {
    if (!entrada.isFile() || entrada.name !== 'index.html') continue;
    const html = path.join(entrada.parentPath, entrada.name);
    const contenido = await readFile(html, 'utf8');
    const marca = contenido.match(/<meta\s+name="cv-pdf"\s+content="([^"]*)"/);
    if (!marca) continue;
    const archivo = marca[1].replace(/^\/+/, '');
    if (!/^[\w.-]+(\/[\w.-]+)*\.pdf$/.test(archivo) || archivo.split('/').includes('..')) {
      throw new Error(`la marca cv-pdf de ${path.relative(raiz, html)} no es un PDF válido: "${marca[1]}".`);
    }
    const carpeta = path.relative(dist, path.dirname(html)).split(path.sep).join('/');
    paginas.push({ pagina: carpeta ? `/${carpeta}/` : '/', archivo, contenido });
  }
  const repetidos = paginas.filter((p, i) => paginas.findIndex((q) => q.archivo === p.archivo) !== i);
  if (repetidos.length > 0) {
    throw new Error(`dos páginas del CV usan el mismo PDF: ${repetidos.map((p) => p.archivo).join(', ')}.`);
  }
  return paginas.sort((a, b) => a.pagina.localeCompare(b.pagina));
}

/**
 * Huella de una página del CV: su texto y los destinos de sus enlaces. Deja fuera la
 * fecha de compilación (marcada con data-fecha), los scripts y los estilos, cuyos nombres
 * de archivo cambian con las dependencias aunque el contenido sea el mismo.
 */
export function huella(html) {
  const limpio = html
    .replace(/(<span data-fecha>)[^<]*(<\/span>)/g, '$1$2')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
  const texto = limpio
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const enlaces = [...limpio.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((calce) => calce[1]);
  return createHash('sha256').update(JSON.stringify({ texto, enlaces })).digest('hex');
}
