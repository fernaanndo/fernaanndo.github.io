import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Texto en español e inglés. Todo el contenido visible se escribe en ambos idiomas. */
const texto = z.object({ es: z.string().min(1), en: z.string().min(1) });

const mes = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'Usa el formato AAAA o AAAA-MM');
const periodo = z.object({ inicio: mes, fin: mes.optional() });

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'El slug va en minúsculas y con guiones');

export const TIPOS = [
  'web',
  'movil',
  'backend',
  'cloud',
  'datos',
  'automatizacion',
  'ia',
  'escritorio',
] as const;

export const ORIGENES = ['trabajo', 'duoc', 'personal'] as const;

export const ESTADOS = [
  'produccion',
  'qa',
  'desarrollo',
  'entregado',
  'prototipo',
  'archivado',
] as const;

/** Tipos de nodo del diagrama de arquitectura: definen el ícono y el color del borde. */
export const TIPOS_NODO = [
  'cliente',
  'borde',
  'computo',
  'datos',
  'servicio',
  'externo',
  'ci',
] as const;

/** Texto bilingüe con un largo máximo: lo que cabe en una caja del diagrama. */
const textoCorto = (max: number) =>
  z.object({ es: z.string().min(1).max(max), en: z.string().min(1).max(max) });

/** Lo que cabe en la caja de un nodo, en caracteres. El diagrama no recorta: falla aquí. */
export const LARGO_NOMBRE_NODO = 23;
export const LARGO_DETALLE_NODO = 26;

const arquitectura = z.object({
  nota: texto.optional(),
  columnas: z
    .array(
      z.object({
        titulo: texto,
        nodos: z
          .array(
            z.object({
              id: z.string().regex(/^[a-z0-9-]+$/),
              nombre: textoCorto(LARGO_NOMBRE_NODO),
              /** Una línea bajo el nombre: un texto único o uno por idioma. */
              detalle: z
                .union([z.string().min(1).max(LARGO_DETALLE_NODO), textoCorto(LARGO_DETALLE_NODO)])
                .optional(),
              tipo: z.enum(TIPOS_NODO),
            }),
          )
          .min(1)
          .max(4),
      }),
    )
    .min(2)
    .max(5),
  enlaces: z
    .array(
      z.object({
        de: z.string(),
        a: z.string(),
        etiqueta: texto.optional(),
        punteado: z.boolean().default(false),
      }),
    )
    .default([]),
});

const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '**/*.yaml' }),
  schema: z.object({
    orden: z.number().int(),
    destacado: z.boolean().default(false),
    /**
     * Último tramo de la URL en cada idioma. No se llama `slug` porque el cargador
     * de Astro usa ese nombre de campo como identificador de la entrada.
     */
    ruta: z.object({ es: slug, en: slug }),
    titulo: texto,
    /** Una línea para listados y para la descripción de la página. */
    resumen: texto,
    origen: z.enum(ORIGENES),
    tipos: z.array(z.enum(TIPOS)).min(1),
    estado: z.enum(ESTADOS),
    periodo,
    rol: texto,
    equipo: texto.optional(),
    /** Tres a cinco tecnologías para mostrar en los listados. */
    etiquetas: z.array(z.string()).min(1).max(6),
    stack: z.array(z.object({ grupo: texto, items: z.array(z.string()).min(1) })).min(1),
    contexto: texto,
    problema: texto,
    solucion: z.array(texto).min(1),
    decisiones: z.array(z.object({ titulo: texto, texto })).default([]),
    arquitectura: arquitectura.optional(),
    resultados: z.array(texto).default([]),
    aprendizajes: z.array(texto).default([]),
    enlaces: z
      .array(
        z.object({
          etiqueta: texto,
          url: z.url(),
          tipo: z.enum(['repo', 'demo', 'otro']),
        }),
      )
      .default([]),
    /** Proyecto profesional con nombre y datos del cliente anonimizados. */
    anonimizado: z.boolean().default(false),
  }),
});

const experiencia = defineCollection({
  loader: glob({ base: './src/content/experiencia', pattern: '**/*.yaml' }),
  schema: z.object({
    orden: z.number().int(),
    cargo: texto,
    organizacion: texto,
    lugar: texto.optional(),
    periodo,
    resumen: texto,
    logros: z
      .array(
        z.object({
          texto,
          /** id de un proyecto de la colección, para enlazar la ficha. */
          proyecto: z.string().optional(),
        }),
      )
      .default([]),
    stack: z.array(z.string()).default([]),
  }),
});

const formacion = defineCollection({
  loader: glob({ base: './src/content/formacion', pattern: '**/*.yaml' }),
  schema: z.object({
    orden: z.number().int(),
    titulo: texto,
    institucion: texto,
    periodo,
    estado: texto.optional(),
    resumen: texto.optional(),
    bloques: z
      .array(
        z.object({
          titulo: texto,
          items: z.array(z.object({ nombre: texto, detalle: texto.optional() })).min(1),
        }),
      )
      .default([]),
  }),
});

const stack = defineCollection({
  loader: glob({ base: './src/content/stack', pattern: '**/*.yaml' }),
  schema: z.object({
    orden: z.number().int(),
    area: texto,
    trabajo: z.array(z.string()).default([]),
    duoc: z.array(z.string()).default([]),
    personal: z.array(z.string()).default([]),
  }),
});

export const collections = { proyectos, experiencia, formacion, stack };
