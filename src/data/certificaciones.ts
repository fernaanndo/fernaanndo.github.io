import type { Texto } from '@/i18n/ui';

export interface Certificacion {
  /** Nombre oficial; es el mismo en los dos idiomas. */
  nombre: string;
  emisor: string;
  /** Fecha de emisión, "AAAA" o "AAAA-MM". Si no se conoce, se omite. */
  fecha?: string;
  /** Enlace para verificar la credencial (Credly u otro). */
  url?: string;
}

/**
 * Une la sigla del final («Certification - DFPC») a la palabra anterior, para que no quede
 * sola en otra línea: espacios duros alrededor del guion y, después de él, una unión de
 * palabras (U+2060), porque el navegador corta después de un guion aunque lo siga un
 * espacio duro.
 */
const unirSigla = (nombre: string) => nombre.replace(/ - (\S+)$/, ' -⁠ $1');

/** De la más reciente a la más antigua, con los datos de LinkedIn. */
const lista: Certificacion[] = [
  {
    nombre: 'AWS Certified Cloud Practitioner',
    emisor: 'Amazon Web Services',
    fecha: '2026-10',
    url: 'https://www.credly.com/badges/37c9a50c-ca5a-451f-aeb1-178f090c9e46',
  },
  {
    nombre: 'DevOps Foundation Professional Certification - DFPC',
    emisor: 'CertiProf',
    fecha: '2026-07',
    url: 'https://www.credly.com/badges/ce59c15a-0f40-4ffd-9ea7-f1cfec0f5144',
  },
  {
    nombre: 'DevOps Essentials Professional Certification - DEPC',
    emisor: 'CertiProf',
    fecha: '2026-06',
    url: 'https://www.credly.com/badges/40dade16-8dbf-4a49-bb3e-eb4a91379fa0',
  },
];

/** Certificaciones: se muestran al final de Formación, en la portada, y en el CV. */
export const certificaciones: Certificacion[] = lista.map((c) => ({
  ...c,
  nombre: unirSigla(c.nombre),
}));

/**
 * El nivel de inglés es el equivalente en el MCER del curso aprobado en Duoc UC
 * ("Inglés Intermedio"); no es una certificación.
 */
export const idiomas: { idioma: Texto; nivel: Texto }[] = [
  { idioma: { es: 'Español', en: 'Spanish' }, nivel: { es: 'nativo', en: 'native' } },
  {
    idioma: { es: 'Inglés', en: 'English' },
    nivel: { es: 'intermedio, equivalente a B1', en: 'intermediate, B1 equivalent' },
  },
];
