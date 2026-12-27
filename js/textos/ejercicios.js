// Un ejercicio con sus textos en el idioma elegido. Los datos no se tocan: en castellano es el mismo objeto.
import { lang, t } from '../i18n.js';

const traduce = (o, ...ks) => { const n = { ...o }; for (const k of ks) if (n[k]) n[k] = t(n[k]); return n; };
export const enIdioma = ej => (lang() === 'es' ? ej : { ...traduce(ej, 'titulo', 'resumen', 'enunciado'),
  piezas: ej.piezas.map(z => traduce(z, 'nombre')), partes: (ej.partes || []).map(p => traduce(p, 'nombre', 'titulo')), preguntas: ej.preguntas.map(q => traduce(q, 'texto')),
  ...(ej.notas ? { notas: traduce(ej.notas, ...Object.keys(ej.notas)) } : {}) });
/** Textos del ejercicio que se traducen; los usan las pruebas. */
export const textosDe = ej => [ej.titulo, ej.resumen, ej.enunciado, ...ej.piezas.map(z => z.nombre), ...(ej.partes || []).flatMap(p => [p.nombre, p.titulo]), ...ej.preguntas.map(q => q.texto), ...Object.values(ej.notas || {})].filter(Boolean);
