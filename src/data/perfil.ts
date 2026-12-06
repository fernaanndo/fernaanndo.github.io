import type { Lang, Texto } from '@/i18n/ui';

type Valor = Record<Lang, string | string[]>;

/**
 * Textos de presentación de la portada.
 * `titular` admite HTML simple (lo escribo yo, no viene de terceros).
 */
export const perfil = {
  titular: {
    es: 'Construyo aplicaciones web y móviles y las llevo a <span class="text-accent">producción en la nube</span>.',
    en: 'I build web and mobile apps and take them to <span class="text-accent">production in the cloud</span>.',
  } satisfies Texto,
  bajada: {
    es: 'Trabajo de punta a punta: modelo de datos, API, interfaz, pruebas y despliegue en AWS. Me importa que lo que construyo sea seguro, se pueda mantener y cueste lo justo. Programo con asistentes de IA; el diseño, la revisión y las decisiones son mías.',
    en: 'I work end to end: data model, API, interface, tests and deployment on AWS. I care that what I build is secure, maintainable and costs no more than it should. I code with AI assistants; the design, the review and the decisions are mine.',
  } satisfies Texto,
  ficha: [
    {
      clave: { es: 'rol', en: 'role' },
      valor: { es: 'full stack · devops', en: 'full stack · devops' },
    },
    {
      clave: { es: 'base', en: 'based_in' },
      valor: { es: 'Santiago, Chile', en: 'Santiago, Chile' },
    },
    {
      clave: { es: 'estudios', en: 'education' },
      valor: { es: 'Ing. en Informática · Duoc UC', en: 'Computer Engineering · Duoc UC' },
    },
    {
      clave: { es: 'foco', en: 'focus' },
      valor: { es: ['web', 'móvil', 'cloud', 'datos'], en: ['web', 'mobile', 'cloud', 'data'] },
    },
    {
      clave: { es: 'nube', en: 'cloud' },
      valor: { es: ['AWS', 'Azure'], en: ['AWS', 'Azure'] },
    },
    {
      clave: { es: 'lenguajes', en: 'languages' },
      valor: {
        es: ['TypeScript', 'Python', 'Dart', 'Java'],
        en: ['TypeScript', 'Python', 'Dart', 'Java'],
      },
    },
  ] satisfies { clave: Texto; valor: Valor }[],
  cifras: [
    { valor: '4', etiqueta: { es: 'sistemas en producción', en: 'systems in production' } },
    { valor: '25+', etiqueta: { es: 'servicios de AWS usados', en: 'AWS services used' } },
    { valor: '500+', etiqueta: { es: 'pruebas automatizadas', en: 'automated tests' } },
  ] satisfies { valor: string; etiqueta: Texto }[],
} as const;
