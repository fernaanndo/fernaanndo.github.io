# Portafolio de Fernando Catalán

Sitio estático en Astro 7, bilingüe (español en la raíz, inglés bajo `/en/`), publicado
en GitHub Pages como sitio de usuario, con el dominio propio `fernaanndo.dev`. El
repositorio es público.

## Comandos

- `pnpm dev`: servidor local en el puerto 4321.
- `pnpm verificar`: `astro check`, `astro build`, la revisión de anonimato y la vigencia
  de los PDF del CV. Tiene que pasar antes de cualquier commit. Los hooks de `.githooks/`
  corren la revisión de anonimato sobre los archivos y sobre el mensaje de cada commit.
- `pnpm cv`: compila, regenera los PDF del CV en `public/` y guarda su huella en
  `scripts/cv-huellas.json`. Hay que correrlo después de cambiar cualquier cosa que
  aparezca en el CV; si no, `pnpm verificar` falla.
- `bash scripts/generar-og.sh`: regenera `public/og.png` y `public/og-en.png`.

## Reglas de contenido

- Todo texto visible se escribe en español y en inglés (`{ es, en }`). El español es de
  Chile, neutro, con tuteo: sin voseo y sin formas de España.
- Cada afirmación tiene que poder respaldarse en el repositorio de origen del proyecto.
  No se inventan cifras, fechas, notas ni resultados. Si algo no está verificado, se
  dice o no se incluye.
- La autoría se cuenta con honestidad: lo que hizo un compañero se dice que lo hizo un
  compañero, sin nombrarlo.
- Las fichas de trabajo llevan `anonimizado: true` y usan nombres genéricos. No se
  nombran la organización, sus áreas, sus productos internos ni sus proveedores. Tampoco
  se publican dominios, identificadores de infraestructura, cifras internas ni detalles
  de seguridad que sigan abiertos.
- Por decisión del dueño, el empleador se nombra en un solo lugar: el campo
  `organizacion` de `src/content/experiencia/`, que también usa el CV. En ningún otro
  archivo.
- Los nombres reales que no deben aparecer están en `.anonimato.local.txt`, que está en
  `.gitignore`. No copies esos nombres a ningún archivo versionado: ni en contenido, ni
  en comentarios, ni en mensajes de commit. Las excepciones aprobadas se agregan en ese
  mismo archivo con `ok:`.
- No se nombran compañeros de equipo ni de estudio, y no se publican datos personales de
  terceros.

## Convenciones

- El contenido vive en `src/content/` (YAML validado por `src/content.config.ts`) y en
  `src/data/`. Los componentes no llevan texto fijo: los textos de interfaz están en
  `src/i18n/ui.ts`.
- En las fichas, el campo de la URL se llama `ruta` y no `slug`: el cargador de Astro
  usa `slug` como identificador de la entrada.
- En YAML, las fechas van entre comillas (`"2026-10"`) y los textos largos como bloques
  `>-`. Dentro de ellos solo se interpretan `` `código` `` y `**negrita**`.
- Diagramas de arquitectura: hasta 5 columnas con 4 nodos; nombre de nodo de hasta 23
  caracteres y detalle de hasta 26 (el esquema lo valida). Los enlaces dentro de una
  columna solo unen filas vecinas, y conviene evitar enlaces que salten una columna.
- `compressHTML` está en modo `jsx`: entre elementos en línea hay que escribir `{' '}`
  para conservar el espacio.
- Código, comentarios y nombres de archivos de contenido en español.

## Git

- Commits en español con Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
- Sin atribución a asistentes de IA en los commits.
- No hacer push ni desplegar sin que se pida.
