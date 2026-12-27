// Números y una única regla para decidir qué es cero. La usan el cálculo, las
// ecuaciones escritas y el dibujo, para que nunca puedan discrepar entre sí.
import { dec } from '../i18n.js';

export const CERO = 1e-7;

/** Quita el ruido de redondeo: |v| despreciable frente a la escala pasa a 0 exacto. */
export const limpia = (v, escala = 1) => (Math.abs(v) <= CERO * Math.max(1, escala) ? 0 : v);
export const esCero = (v, escala = 1) => limpia(v, escala) === 0;

/** 180 → «180»; 11,3333 → «11,33»; −0,001 → «0». Solo para mostrar. */
export function fmt(v) {
  const r = Math.round((Math.abs(v) + 1e-9) * 100) / 100;
  if (r === 0) return '0';
  const s = Number.isInteger(r) ? String(r) : r.toFixed(2).replace('.', dec());
  return (v < 0 ? '−' : '') + s;
}
/** Distancias en metros: siempre con dos decimales, en ecuaciones, cotas y textos (Pepe, 25-12-2026). */
export const fmtL = v => ((Math.abs(v) < 0.005 ? 0 : v) < 0 ? '−' : '') + (Math.round((Math.abs(v) + 1e-9) * 100) / 100).toFixed(2).replace('.', dec());
/** Como fmt, pero entre paréntesis si es negativo, para sustituir dentro de una ecuación. */
export const fmtPar = v => (fmt(v).startsWith('−') ? `(${fmt(v)})` : fmt(v));

/** Coeficiente de una relación: con más decimales si hacen falta, porque después multiplica a otro resultado («0,375»). */
export function fmtK(v) {
  const s = fmt(v), r = Math.round(Math.abs(v) * 100) / 100; if (Math.abs(r - Math.abs(v)) < 1e-9) return s;
  return (v < 0 ? '−' : '') + Math.abs(v).toFixed(4).replace(/0+$/, '').replace('.', dec());
}
/** Unidad de una incógnita: los momentos de empotramiento van en kN·m. */
export const unidadDe = inc => (/^M_/.test(inc) ? 'kN·m' : 'kN');

export const grados = rad => (rad * 180) / Math.PI;
export const fmtAng = rad => fmt(grados(rad)) + '°';

export const resta = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const suma = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]];
export const cruz = (a, b) => a[0] * b[1] - a[1] * b[0];
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1];
export const norma = a => Math.hypot(a[0], a[1]);
export const unidad = a => { const n = norma(a); return [limpia(a[0] / n), limpia(a[1] / n)]; };
