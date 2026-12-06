// Comprueba que los PDF del CV en public/ correspondan al contenido actual del sitio:
// compara la huella de cada página del CV en dist/ con la que guardó `pnpm cv`.
// Así un cambio de contenido no llega a publicarse con un CV atrasado.
//
// Uso: node scripts/verificar-cv.mjs   (`pnpm verificar` lo corre después de compilar)
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { archivoHuellas, dist, huella, paginasCv, raiz } from './cv-comun.mjs';

const problemas = [];
const nombreHuellas = path.relative(raiz, archivoHuellas);

if (!existsSync(dist)) {
  console.error('CV: no existe dist/; compila primero.');
  process.exit(1);
}

const paginas = await paginasCv();
const guardadas = existsSync(archivoHuellas) ? JSON.parse(await readFile(archivoHuellas, 'utf8')) : {};

for (const { pagina, archivo, contenido } of paginas) {
  if (!existsSync(path.join(raiz, 'public', archivo))) {
    problemas.push(`falta public/${archivo}.`);
  } else if (guardadas[archivo] !== huella(contenido)) {
    problemas.push(`public/${archivo} no corresponde al contenido actual de ${pagina}.`);
  }
}
for (const archivo of Object.keys(guardadas)) {
  if (!paginas.some((p) => p.archivo === archivo)) {
    problemas.push(`${nombreHuellas} menciona ${archivo}, pero ninguna página del CV lo genera.`);
  }
}

if (problemas.length > 0) {
  for (const problema of problemas) console.error(`CV: ${problema}`);
  console.error('Corre `pnpm cv` y versiona los PDF y la huella junto con el cambio.');
  process.exit(1);
}
console.log(`CV: los ${paginas.length} PDF corresponden al contenido actual.`);
