# fernaanndo.github.io

Portafolio de Fernando Catalán: desarrollo web y móvil, backend y despliegues en la nube.
Sitio estático hecho con [Astro](https://astro.build), en español e inglés, publicado en
GitHub Pages con el dominio propio [fernaanndo.dev](https://fernaanndo.dev).

El dominio se configura en Settings → Pages del repositorio, con origen «GitHub Actions»; no
hay archivo `CNAME`. Si cambia, hay que actualizar `SITIO` en `astro.config.mjs`,
`public/robots.txt` y `scripts/og.html`, y volver a generar las imágenes OG y el CV.

## Requisitos

- Node.js 22.23.4 o superior (el despliegue usa Node 24)
- pnpm

## Uso

```bash
pnpm install     # instala las dependencias y activa los hooks de git (.githooks/)
pnpm dev         # servidor local en http://localhost:4321
pnpm build       # compila el sitio en dist/
pnpm preview     # sirve dist/ para revisarlo
pnpm check       # revisa tipos y plantillas
pnpm verificar   # check + build + revisión de anonimato + vigencia del CV; córrelo antes de subir cambios
pnpm cv          # compila y genera los PDF del CV en public/ (necesita Chrome)
```

## Estructura

```text
src/
├── content/            contenido en YAML, siempre en español e inglés
│   ├── proyectos/      una ficha por proyecto
│   ├── experiencia/    cargos, del más reciente al más antiguo
│   ├── formacion/      estudios
│   └── stack/          filas de la matriz "stack y dónde lo aprendí"
├── content.config.ts   esquema de cada colección (valida el YAML al compilar)
├── data/               datos personales, enlaces y textos de la portada
├── i18n/               textos de la interfaz y utilidades de idioma
├── components/         piezas de la interfaz
├── views/              páginas completas, compartidas entre idiomas
├── pages/              rutas: español en la raíz, inglés bajo /en/
├── layouts/            documento base (metadatos, tema claro y oscuro)
└── styles/             estilos globales y tokens de diseño
public/                 favicon, robots.txt, imágenes para compartir y PDF del CV
scripts/                revisión de anonimato y generación de las imágenes y del CV
.githooks/              revisión de anonimato antes de cada commit y sobre su mensaje
```

## Editar el contenido

Todo el texto visible vive en `src/content/` y en `src/data/`. No hay que tocar
componentes para agregar o corregir contenido.

- **Datos personales y enlaces:** `src/data/sitio.ts`. `linkedin` y `cv` pueden quedar
  vacíos: en ese caso no se muestran.
- **Portada:** `src/data/perfil.ts`.
- **Certificaciones e idiomas:** `src/data/certificaciones.ts`. Se muestran al final de
  Formación y en el CV.
- **Un proyecto nuevo:** copia una ficha de `src/content/proyectos/` y edítala. El
  nombre del archivo es su identificador interno; la URL sale del campo `ruta`.
  - `orden` define la posición en los listados y `destacado: true` lo lleva a la portada.
  - `origen` es `trabajo`, `duoc` o `personal`.
  - Los textos largos van como bloques `>-`. Dentro se puede usar `` `código` `` y
    `**negrita**`; una línea en blanco separa párrafos.
  - Las fechas van entre comillas: `"2026-10"`.
  - `arquitectura` dibuja el diagrama: hasta 5 columnas con 4 nodos cada una. El nombre
    de un nodo admite 23 caracteres y su detalle, 26; si se pasan, la compilación falla.
    Si la etiqueta de un enlace no cabe entre dos columnas, la separación crece sola.
- **Experiencia y formación:** un archivo por cargo o por estudio; el `orden` decide la
  posición.
- **Stack:** un archivo por área en `src/content/stack/`, con tres listas: `trabajo`,
  `duoc` y `personal`.

Si un campo falta o tiene un formato incorrecto, la compilación falla con un mensaje que
indica el archivo y el campo.

## Proyectos de trabajo y anonimato

Las fichas con `anonimizado: true` describen trabajo profesional real con nombres
genéricos: no nombran a la organización, a sus áreas ni a sus proveedores, y no incluyen
dominios, identificadores de infraestructura ni cifras internas. El empleador se nombra
solo en el campo `organizacion` de la experiencia, que también aparece en el CV.

`scripts/verificar-anonimato.mjs` revisa los archivos que se versionarían (según
`git ls-files`) y el sitio compilado, salvo los binarios, en dos capas:

1. Reglas genéricas incluidas en el script: llaves, ARN con número de cuenta, dominios
   de infraestructura, RUT, teléfonos y correos.
2. Una lista local de términos prohibidos en `.anonimato.local.txt`. Ese archivo está en
   `.gitignore` y no se sube, porque contiene justamente los nombres reales. Sin él, la
   revisión corre solo con las reglas genéricas (es lo que pasa en GitHub Actions).

Formato de la lista local, una entrada por línea (`#` para comentarios):

| Entrada        | Qué marca                                                        |
| -------------- | ---------------------------------------------------------------- |
| `término`      | la palabra o frase completa, sin distinguir mayúsculas, aunque la corte un salto de línea, un guion o un prefijo de comentario |
| `sub:texto`    | el texto en cualquier parte, también dentro de otras palabras    |
| `cs:Término`   | la palabra completa, distinguiendo mayúsculas                    |
| `re:patrón`    | una expresión regular (`^` y `$` marcan inicio y fin de línea)   |
| `ok:Frase`     | excepción: esa frase exacta se permite aunque coincida con otra regla |

`pnpm install` activa dos hooks de git (`.githooks/`): `pre-commit` corre la revisión
sobre los archivos del repositorio y `commit-msg` la aplica al mensaje del commit, que no
pasa por ningún otro control. Si clonaste sin instalar, actívalos con
`git config core.hooksPath .githooks`.

## CV en PDF

El CV se arma con el mismo contenido del sitio (`src/views/CV.astro`) y se publica como
página imprimible en `/cv/` y `/en/cv/`, sin indexar y fuera del sitemap. Los botones de
descarga apuntan a los PDF de `public/`, definidos en `sitio.cv` (`src/data/sitio.ts`).

Cada vez que cambies algo que aparece en el CV (experiencia, formación, stack, perfil,
datos de `sitio.ts`, textos `cv.*` de la interfaz o la ruta de una ficha), vuelve a
generar los PDF y súbelos junto con el cambio:

```bash
pnpm cv          # usa Chrome; otra ruta con CHROME=/ruta/al/chrome pnpm cv
```

`pnpm cv` también guarda en `scripts/cv-huellas.json` una huella del texto y los enlaces
de cada página del CV. `pnpm verificar` (y por lo tanto el despliegue) falla si el sitio
actual ya no coincide con esa huella, es decir, si los PDF quedaron atrasados.

El CV no incluye teléfono ni dirección. El correo se arma en el navegador, así que no
queda completo en el HTML, pero sí aparece en el PDF.

## Imagen para compartir

`public/og.png` (español) y `public/og-en.png` (inglés) se generan desde
`scripts/og.html` con Chrome sin interfaz. Necesita las fuentes de `node_modules`:

```bash
bash scripts/generar-og.sh
```

## Despliegue

`.github/workflows/deploy.yml` publica en GitHub Pages con cada push a `main`: instala,
corre `pnpm verificar` y sube `dist/`. En el repositorio, la fuente de Pages debe estar
configurada como **GitHub Actions** (Settings → Pages → Build and deployment → Source).
