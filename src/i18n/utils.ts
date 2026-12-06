import { defaultLang, ui, type Lang, type Texto, type UiKey } from './ui';

/** Devuelve la función de traducción para los textos de interfaz. */
export function useT(lang: Lang) {
  return function t(key: UiKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

/** Elige el idioma de un texto bilingüe del contenido. */
export function tx(texto: Texto, lang: Lang): string {
  return texto[lang];
}

export function otroIdioma(lang: Lang): Lang {
  return lang === 'es' ? 'en' : 'es';
}

/** Rutas del sitio en cada idioma. El español vive en la raíz y el inglés bajo /en/. */
export const rutas = {
  inicio: { es: '/', en: '/en/' },
  proyectos: { es: '/proyectos/', en: '/en/projects/' },
  cv: { es: '/cv/', en: '/en/cv/' },
} as const satisfies Record<string, Texto>;

export function rutaProyecto(slug: Texto, lang: Lang): string {
  return `${rutas.proyectos[lang]}${slug[lang]}/`;
}

/** Ancla de una sección de la portada, usable desde cualquier página. */
export function rutaSeccion(id: string, lang: Lang): string {
  return `${rutas.inicio[lang]}#${id}`;
}

const MESES: Record<Lang, string[]> = {
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Convierte "2026-03" en "mar 2026" / "Mar 2026". Acepta también solo el año. */
export function fechaCorta(valor: string, lang: Lang): string {
  const [anio, mes] = valor.split('-');
  if (!mes) return anio ?? valor;
  const nombre = MESES[lang][Number(mes) - 1];
  return nombre ? `${nombre} ${anio}` : valor;
}

export function periodoTexto(
  periodo: { inicio: string; fin?: string | undefined },
  lang: Lang,
  actualidad: string,
): string {
  const inicio = fechaCorta(periodo.inicio, lang);
  if (periodo.fin === periodo.inicio) return inicio;
  const fin = periodo.fin ? fechaCorta(periodo.fin, lang) : actualidad;
  return `${inicio} — ${fin}`;
}

export function anioDe(valor: string): string {
  return valor.split('-')[0] ?? valor;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/**
 * Formato mínimo para los textos del contenido: `código` y **negrita**.
 * Escapa el HTML antes de aplicar el formato, así que es seguro usarlo con set:html.
 */
export function enLinea(texto: string): string {
  const seguro = texto.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
  return seguro
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
