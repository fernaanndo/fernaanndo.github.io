import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '@/i18n/ui';

export type Proyecto = CollectionEntry<'proyectos'>;

/** Todos los proyectos en el orden en que se muestran (campo `orden`). */
export async function proyectosOrdenados(): Promise<Proyecto[]> {
  const todos = await getCollection('proyectos');
  const slugs = new Map<string, string>();
  for (const p of todos) {
    for (const lang of ['es', 'en'] as const) {
      const clave = `${lang}:${p.data.ruta[lang]}`;
      const previo = slugs.get(clave);
      if (previo) {
        throw new Error(`El slug "${p.data.ruta[lang]}" (${lang}) se repite en ${previo} y ${p.id}.`);
      }
      slugs.set(clave, p.id);
    }
  }
  return todos.sort((a, b) => a.data.orden - b.data.orden);
}

/** Rutas estáticas de las fichas en un idioma, con el proyecto anterior y el siguiente. */
export async function rutasDeProyectos(lang: Lang) {
  const proyectos = await proyectosOrdenados();
  return proyectos.map((proyecto, i) => ({
    params: { slug: proyecto.data.ruta[lang] },
    props: { proyecto, anterior: proyectos[i - 1], siguiente: proyectos[i + 1] },
  }));
}

/** Color de la luz de estado según qué tan vivo está el proyecto. */
export function colorEstado(estado: Proyecto['data']['estado']): string {
  switch (estado) {
    case 'produccion':
      return 'var(--accent)';
    case 'qa':
    case 'desarrollo':
      return 'var(--warn)';
    case 'entregado':
      return 'var(--info)';
    default:
      return 'var(--ink-faint)';
  }
}
