// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { rutas } from './src/i18n/utils';

// Dominio propio. Con el despliegue por GitHub Actions no hace falta un archivo CNAME: el
// dominio se configura en Settings → Pages del repositorio.
const SITIO = 'https://fernaanndo.dev';

/** El CV en HTML existe para generar el PDF; no se indexa. */
const paginasCv = new Set(Object.values(rutas.cv).map((ruta) => new URL(ruta, SITIO).href));

// Sitio de usuario en GitHub Pages: se sirve desde la raíz, sin `base`.
export default defineConfig({
  site: SITIO,
  trailingSlash: 'always',
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (pagina) => !paginasCv.has(pagina),
      i18n: {
        defaultLocale: 'es',
        locales: { es: 'es-CL', en: 'en-US' },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
