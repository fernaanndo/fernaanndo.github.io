// Genera los PDF del CV a partir del sitio ya compilado. Sirve dist/ en un puerto local,
// imprime con Chrome sin interfaz cada página marcada como CV (ver cv-comun.mjs) y deja
// los archivos en public/ (fuente que se versiona) y en dist/ (para no compilar otra vez).
// Al final guarda la huella del contenido de cada página: `pnpm verificar` la compara con
// el sitio actual para avisar si los PDF quedaron atrasados.
//
// Uso: pnpm cv   (compila y luego ejecuta este script)
// Variable opcional: CHROME, ruta al ejecutable de Chrome o Chromium.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, open, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { archivoHuellas, dist, huella, paginasCv, raiz } from './cv-comun.mjs';

const ejecutar = promisify(execFile);
const chrome =
  process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

/** Lo único que puede faltar sin afectar el PDF. */
const OPCIONALES = new Set(['/favicon.ico']);

/** Cuenta las páginas del PDF; Chrome escribe un objeto /Type /Page por cada una. */
async function contarPaginas(archivo) {
  const texto = (await readFile(archivo)).toString('latin1');
  return texto.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
}

async function esPdf(archivo) {
  const manejador = await open(archivo, 'r').catch(() => null);
  if (!manejador) return false;
  try {
    const { buffer, bytesRead } = await manejador.read(Buffer.alloc(5), 0, 5, 0);
    return bytesRead === 5 && buffer.toString('latin1') === '%PDF-';
  } finally {
    await manejador.close();
  }
}

async function principal() {
  if (!existsSync(dist)) throw new Error('no existe dist/; compila primero (pnpm cv lo hace solo).');
  if (!existsSync(chrome)) throw new Error(`no encuentro Chrome en "${chrome}". Indica la ruta con CHROME=...`);

  const paginas = await paginasCv();
  if (paginas.length === 0) {
    throw new Error('no hay páginas de CV en dist/: revisa sitio.cv en src/data/sitio.ts.');
  }

  // Servidor mínimo y solo local: Chrome necesita http para cargar las fuentes del sitio.
  // Anota lo que no encuentra, para no aceptar un PDF de una página incompleta.
  const faltantes = new Set();
  const servidor = createServer(async (pedido, respuesta) => {
    let pathname = '/';
    try {
      pathname = new URL(pedido.url ?? '/', 'http://127.0.0.1').pathname;
      let ruta = path.normalize(path.join(dist, decodeURIComponent(pathname)));
      if (ruta !== dist && !ruta.startsWith(dist + path.sep)) {
        respuesta.writeHead(403).end();
        return;
      }
      if (pathname.endsWith('/')) ruta = path.join(ruta, 'index.html');
      const contenido = await readFile(ruta);
      respuesta
        .writeHead(200, { 'content-type': TIPOS[path.extname(ruta)] ?? 'application/octet-stream' })
        .end(contenido);
    } catch {
      if (!OPCIONALES.has(pathname)) faltantes.add(pathname);
      respuesta.writeHead(404).end();
    }
  });
  await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
  const { port } = servidor.address();

  // Carpeta temporal para el perfil de Chrome (no toca el del usuario) y los PDF a medio hacer.
  const temporal = await mkdtemp(path.join(tmpdir(), 'cv-chrome-'));
  const huellas = {};

  try {
    for (const [i, { pagina, archivo, contenido }] of paginas.entries()) {
      const borrador = path.join(temporal, `cv-${i}.pdf`);
      faltantes.clear();
      await ejecutar(
        chrome,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-first-run',
          '--no-default-browser-check',
          `--user-data-dir=${path.join(temporal, 'perfil')}`,
          '--no-pdf-header-footer',
          '--run-all-compositor-stages-before-draw',
          '--virtual-time-budget=5000',
          `--print-to-pdf=${borrador}`,
          `http://127.0.0.1:${port}${pagina}`,
        ],
        { timeout: 60_000 },
      );

      if (faltantes.size > 0) {
        throw new Error(`al imprimir ${pagina} no se encontró: ${[...faltantes].join(', ')}.`);
      }
      if (!(await esPdf(borrador))) throw new Error(`Chrome no generó el PDF de ${pagina}.`);

      // Solo con el PDF completo se reemplazan los anteriores.
      for (const carpeta of [path.join(raiz, 'public'), dist]) {
        const destino = path.join(carpeta, archivo);
        await mkdir(path.dirname(destino), { recursive: true });
        await copyFile(borrador, destino);
      }
      huellas[archivo] = huella(contenido);

      const kb = Math.round((await readFile(borrador)).length / 1024);
      const hojas = await contarPaginas(borrador);
      console.log(`Listo: public/${archivo} (${kb} KB${hojas ? `, ${hojas} página(s)` : ''})`);
    }
  } finally {
    servidor.close();
    await rm(temporal, { recursive: true, force: true });
  }

  await writeFile(archivoHuellas, `${JSON.stringify(huellas, null, 2)}\n`);
  console.log(`Huellas guardadas en ${path.relative(raiz, archivoHuellas)}.`);
}

try {
  await principal();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
