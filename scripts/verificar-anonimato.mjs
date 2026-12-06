#!/usr/bin/env node
/**
 * Revisa que el repositorio y el sitio generado no publiquen secretos, identificadores
 * de infraestructura ni nombres que deben quedar anónimos.
 *
 * Tiene dos capas:
 *
 * 1. Reglas genéricas, que viven aquí y se pueden publicar: llaves, ARN con número de
 *    cuenta, dominios de infraestructura, RUT, teléfonos y correos.
 * 2. Una lista local de términos prohibidos en `.anonimato.local.txt`. Ese archivo está
 *    en `.gitignore` y nunca se sube, porque contiene justamente los nombres reales que
 *    no deben aparecer. Si no existe, la revisión sigue solo con las reglas genéricas.
 *
 * Formato de la lista local, un término por línea:
 *
 *   # comentario
 *   Nombre Real        palabra o frase completa, sin distinguir mayúsculas; entre las
 *                      palabras calzan espacios, saltos de línea, guiones, guiones bajos
 *                      y prefijos de comentario (// # *)
 *   sub:fragmento      aparece en cualquier parte, incluso dentro de otra palabra
 *   cs:SIGLA           palabra completa, respetando mayúsculas
 *   re:expresión       expresión regular, sin distinguir mayúsculas (^ y $ son de línea)
 *   ok:Frase exacta    excepción: esa frase exacta (con sus mayúsculas) se permite
 *                      y no cuenta para ninguna regla
 *
 * Qué revisa:
 *
 *   (sin opciones)     los archivos que se versionarían (`git ls-files`: versionados y
 *                      nuevos que no estén ignorados) y el sitio generado en dist/
 *   --sin-dist         solo los archivos del repositorio (lo usa el hook pre-commit)
 *   --archivo <ruta>   solo ese archivo (lo usa el hook commit-msg con el mensaje)
 *
 * Los archivos binarios (con bytes nulos, como los PDF y las imágenes) se saltan.
 *
 * Uso: `node scripts/verificar-anonimato.mjs` (o `pnpm verificar`, que antes compila).
 * Sale con código 1 si encuentra algo.
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LISTA_LOCAL = path.join(RAIZ, '.anonimato.local.txt');
const DIST = path.join(RAIZ, 'dist');

/** Si no hay git, se recorre el repositorio sin estas carpetas (lo generado y lo instalado). */
const SIN_GIT_OMITIR = new Set(['.git', '.astro', 'dist', 'node_modules']);

/** Correos que sí pueden aparecer (forman parte de una URL de git, no son de una persona). */
const CORREOS_PERMITIDOS = [/^git@github\.com/i];

const REGLAS_GENERICAS = [
  { nombre: 'llave de acceso de AWS', patron: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { nombre: 'llave privada', patron: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { nombre: 'ARN con número de cuenta', patron: /arn:aws[a-z-]*:[a-z0-9-]*:[a-z0-9-]*:\d{12}:/g },
  { nombre: 'registro de contenedores con número de cuenta', patron: /\b\d{12}\.dkr\.ecr\./g },
  { nombre: 'dominio de una distribución de CloudFront', patron: /\b[a-z0-9]{12,14}\.cloudfront\.net\b/g },
  { nombre: 'dominio de una app de Amplify', patron: /\b[a-z0-9-]+\.amplifyapp\.com\b/g },
  {
    nombre: 'host de un recurso de AWS',
    patron: /\b[a-z0-9.-]+\.(?:rds|elb|execute-api|lambda-url|elasticbeanstalk)\.[a-z0-9-]+\.amazonaws\.com\b/g,
  },
  { nombre: 'ruta de un bucket', patron: /\bs3:\/\/[a-z0-9][a-z0-9.-]+/g },
  { nombre: 'proyecto de Supabase', patron: /\b[a-z0-9]{20}\.supabase\.co\b/g },
  { nombre: 'ID de cliente OAuth de Google', patron: /\b\d{8,}-[a-z0-9]{20,}\.apps\.googleusercontent\.com\b/g },
  { nombre: 'RUT', patron: /\b\d{1,2}\.\d{3}\.\d{3}-[\dkK]\b/g },
  { nombre: 'teléfono', patron: /\+?56[\s-]?9[\s-]?\d{4}[\s-]?\d{4}\b/g },
  {
    nombre: 'correo electrónico',
    patron: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g,
    permitir: (texto) => CORREOS_PERMITIDOS.some((p) => p.test(texto)),
  },
];

const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Lo que puede separar las palabras de una frase: espacios, saltos de línea, guiones y prefijos de comentario. */
const SEPARADOR = '[\\s\\-_*#/]+';

/** Convierte cada línea de la lista local en una regla, o en una excepción si empieza con `ok:`. */
function reglasLocales(contenido) {
  const reglas = [];
  const excepciones = [];
  for (const [i, cruda] of contenido.split(/\r?\n/).entries()) {
    const linea = cruda.trim();
    if (!linea || linea.startsWith('#')) continue;
    const nombre = `término prohibido (línea ${i + 1} de la lista local)`;
    try {
      if (linea.startsWith('ok:')) {
        // La excepción tolera saltos de línea entre palabras, como los de un bloque YAML.
        excepciones.push(escapar(linea.slice(3).trim()).replace(/\s+/g, '\\s+'));
      } else if (linea.startsWith('re:')) {
        reglas.push({ nombre, patron: new RegExp(linea.slice(3), 'gimu') });
      } else if (linea.startsWith('sub:')) {
        reglas.push({ nombre, patron: new RegExp(escapar(linea.slice(4).trim()), 'giu') });
      } else if (linea.startsWith('cs:')) {
        const termino = escapar(linea.slice(3).trim());
        reglas.push({ nombre, patron: new RegExp(`(?<![\\p{L}\\p{N}])${termino}(?![\\p{L}\\p{N}])`, 'gu') });
      } else {
        const termino = escapar(linea).replace(/\s+/g, SEPARADOR);
        reglas.push({ nombre, patron: new RegExp(`(?<![\\p{L}\\p{N}])${termino}(?![\\p{L}\\p{N}])`, 'giu') });
      }
    } catch (error) {
      console.error(`La línea ${i + 1} de .anonimato.local.txt no es válida: ${error.message}`);
      process.exit(2);
    }
  }
  return { reglas, excepciones };
}

/** Recorre una carpeta completa, sin las carpetas indicadas (solo se miran en el primer nivel). */
async function recorrer(base, omitir = new Set()) {
  if (!existsSync(base)) return [];
  const entradas = await readdir(base, { recursive: true, withFileTypes: true });
  return entradas
    .filter((e) => e.isFile())
    .map((e) => path.join(e.parentPath, e.name))
    .filter((ruta) => !omitir.has(path.relative(base, ruta).split(path.sep)[0]));
}

/** Los archivos que se versionarían. Sin git (por ejemplo, en un zip), todo menos lo generado. */
async function archivosDelRepo() {
  try {
    const salida = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: RAIZ,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return salida
      .split('\0')
      .filter(Boolean)
      .map((relativa) => path.join(RAIZ, relativa))
      .filter((ruta) => existsSync(ruta));
  } catch {
    console.log('Aviso: no pude listar los archivos con git; reviso la carpeta completa.');
    const todos = await recorrer(RAIZ, SIN_GIT_OMITIR);
    return todos.filter((ruta) => ruta !== LISTA_LOCAL);
  }
}

/** Busca sobre el texto completo, para encontrar también frases cortadas por un salto de línea. */
function revisar(texto, reglas, excepcion) {
  // Las frases permitidas se tapan con espacios (los saltos de línea se conservan):
  // así no calzan con ninguna regla y los números de línea no cambian.
  const visible = excepcion ? texto.replace(excepcion, (frase) => frase.replace(/[^\n]/g, ' ')) : texto;
  const inicios = [0];
  for (let i = visible.indexOf('\n'); i !== -1; i = visible.indexOf('\n', i + 1)) inicios.push(i + 1);
  const lineaDe = (indice) => {
    let bajo = 0;
    let alto = inicios.length - 1;
    while (bajo < alto) {
      const medio = Math.ceil((bajo + alto) / 2);
      if (inicios[medio] <= indice) bajo = medio;
      else alto = medio - 1;
    }
    return bajo + 1;
  };

  const hallazgos = [];
  for (const regla of reglas) {
    regla.patron.lastIndex = 0;
    for (const calce of visible.matchAll(regla.patron)) {
      if (regla.permitir?.(calce[0])) continue;
      const desde = Math.max(0, calce.index - 30);
      const extracto = visible
        .slice(desde, calce.index + calce[0].length + 30)
        .replace(/\s+/g, ' ')
        .trim();
      hallazgos.push({ linea: lineaDe(calce.index), regla: regla.nombre, extracto });
    }
  }
  return hallazgos.sort((a, b) => a.linea - b.linea);
}

// Opciones.
const argumentos = process.argv.slice(2);
const posArchivo = argumentos.indexOf('--archivo');
const soloArchivo = posArchivo !== -1 ? argumentos[posArchivo + 1] : undefined;
if (posArchivo !== -1 && !soloArchivo) {
  console.error('Falta la ruta después de --archivo.');
  process.exit(2);
}
const sinDist = argumentos.includes('--sin-dist');

const reglas = [...REGLAS_GENERICAS];
let excepcion = null;
if (existsSync(LISTA_LOCAL)) {
  const locales = reglasLocales(await readFile(LISTA_LOCAL, 'utf8'));
  reglas.push(...locales.reglas);
  if (locales.excepciones.length > 0) excepcion = new RegExp(locales.excepciones.join('|'), 'gu');
  console.log(
    `Lista local: ${locales.reglas.length} términos prohibidos y ${locales.excepciones.length} excepción(es).`,
  );
} else {
  console.log('Aviso: no existe .anonimato.local.txt; solo se aplican las reglas genéricas.');
}

let archivos;
if (soloArchivo) {
  archivos = [path.resolve(soloArchivo)];
} else {
  archivos = await archivosDelRepo();
  if (!sinDist) archivos.push(...(await recorrer(DIST)));
}

let total = 0;
let revisados = 0;
for (const archivo of [...new Set(archivos)].sort()) {
  const bytes = await readFile(archivo);
  if (bytes.includes(0)) continue;
  revisados += 1;
  let texto = bytes.toString('utf8');
  // En el mensaje de un commit con -v, lo que sigue a la línea de tijera es el diff, que git descarta.
  if (soloArchivo) texto = texto.split(/^# -+ >8 -+$/m)[0];
  for (const h of revisar(texto, reglas, excepcion)) {
    total += 1;
    console.log(`${path.relative(RAIZ, archivo)}:${h.linea}  [${h.regla}]  ${h.extracto.slice(0, 120)}`);
  }
}

if (total > 0) {
  console.error(`\n${total} hallazgo(s) en ${revisados} archivos. Corrígelos antes de publicar.`);
  process.exit(1);
}
console.log(`Sin hallazgos en ${revisados} archivos.`);
