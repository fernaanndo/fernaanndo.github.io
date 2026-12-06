import type { Texto } from '@/i18n/ui';

/**
 * Datos personales y enlaces del sitio. Es el único lugar donde se cambian.
 * `linkedin` y `cv` pueden quedar vacíos (''): en ese caso no se muestran.
 */
export const sitio = {
  nombre: 'Fernando Catalán',
  marca: 'fernando.catalan',
  rol: {
    es: 'Desarrollador Full Stack y DevOps',
    en: 'Full Stack & DevOps Developer',
  } satisfies Texto,
  descripcion: {
    es: 'Portafolio de Fernando Catalán, desarrollador full stack y DevOps en Santiago de Chile: aplicaciones web y móviles, backend y despliegues en la nube.',
    en: 'Portfolio of Fernando Catalán, a full stack and DevOps developer based in Santiago, Chile: web and mobile apps, backend and cloud deployments.',
  } satisfies Texto,
  ubicacion: { es: 'Santiago, Chile', en: 'Santiago, Chile' } satisfies Texto,
  github: 'https://github.com/fernaanndo',
  linkedin: 'https://www.linkedin.com/in/fernando-catalan-garcia/',
  /** Se arma en el navegador para no dejar la dirección completa en el HTML. */
  correo: { usuario: 'fena236', dominio: 'gmail.com' },
  /** Rutas de los PDF dentro de /public (se generan con `pnpm cv`). Vacío = sin botón de CV. */
  cv: { es: '/fernando-catalan-cv.pdf', en: '/fernando-catalan-cv-en.pdf' } satisfies Texto,
  repo: 'https://github.com/fernaanndo/fernaanndo.github.io',
  /** Imagen para compartir en cada idioma (1200 × 630, se genera con `bash scripts/generar-og.sh`). */
  og: { es: '/og.png', en: '/og-en.png' } satisfies Texto,
} as const;

/** Secciones de la portada: el id del ancla cambia con el idioma. */
export const secciones = {
  proyectos: { es: 'proyectos', en: 'projects' },
  experiencia: { es: 'experiencia', en: 'experience' },
  stack: { es: 'stack', en: 'stack' },
  formacion: { es: 'formacion', en: 'education' },
  contacto: { es: 'contacto', en: 'contact' },
} as const satisfies Record<string, Texto>;

export type SeccionId = keyof typeof secciones;
