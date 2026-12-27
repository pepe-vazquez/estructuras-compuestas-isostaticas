// Una ecuación de equilibrio como dato: sus términos, cada uno con su signo,
// sus factores y sus brazos. De aquí salen el texto, el número y el dibujo.
import { resta, cruz, norma, fmt, fmtL, fmtPar, fmtAng, esCero, limpia } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';

const ang = u => Math.atan2(Math.abs(u[1]), Math.abs(u[0]));

/** ¿Unen las barras de S, en línea recta, el centro O con el punto p? Entonces la distancia se lee sobre ellas. Un cable no vale. */
function unidos(m, S, O, p) {
  const L = norma(resta(p, O)), d = resta(p, O).map(c => c / L), tramos = [];
  const en = k => { const r = resta(m.pos(k), O); return esCero(cruz(d, r), L) ? r[0] * d[0] + r[1] * d[1] : null; };
  for (const z of S.piezas.map(i => m.pieza(i))) if (z.clase === 'barra') z.puntos.slice(1).forEach((k, j) => { const a = en(z.puntos[j]), b = en(k); if (a != null && b != null) tramos.push([Math.min(a, b), Math.max(a, b)]); });
  let x = 0; for (const [a, b] of tramos.sort((s, t) => s[0] - t[0])) if (a < x || esCero(a - x, L)) x = Math.max(x, b);
  return x > L || esCero(x - L, L);
}

/** Punto conocido (el de aplicación o un nudo) donde la recta de f queda a 90° de las barras que lo unen con O; null si no lo hay. */
function pieDirecto(m, S, O, f, esc) {
  const r = resta(f.p, O), a = r[0] * f.u[0] + r[1] * f.u[1], pie = [f.p[0] - a * f.u[0], f.p[1] - a * f.u[1]];
  const q = [f.p, ...S.puntos.map(k => m.pos(k))].find(p => esCero(norma(resta(p, pie)), esc));
  return q && unidos(m, S, O, q) ? q : null;
}

/** Términos de ΣFx, ΣFy o ΣM. Lo que no tiene proyección o brazo no aparece. */
export function terminos(m, S, tipo, centro) {
  const out = [], add = (f, k, trig, arm) => out.push({ f, signo: Math.sign(k), k, trig, arm });
  if (tipo !== 'M') {
    const e = tipo === 'Fx' ? 0 : 1;
    for (const f of S.fuerzas) { const c = limpia(f.u[e]); if (c) add(f, c, esCero(f.u[1 - e]) ? null : [e ? 'sen' : 'cos', ang(f.u)]); }
    return out;
  }
  const O = m.pos(centro), esc = Math.max(...S.puntos.map(k => norma(resta(m.pos(k), O))), 1);
  for (const f of S.fuerzas) {
    if (f.momento) { add(f, f.momento); continue; }                 // un momento entra igual en cualquier punto
    const r = resta(f.p, O);
    if (esCero(cruz(r, f.u), esc)) continue;                       // pasa por el punto: no da momento
    if (esCero(f.u[0])) { add(f, r[0] * f.u[1], null, { d: Math.abs(r[0]), eje: 'h', p: f.p }); continue; }
    if (esCero(f.u[1])) { add(f, -r[1] * f.u[0], null, { d: Math.abs(r[1]), eje: 'v', p: f.p }); continue; }
    // Inclinada: si su recta queda a 90° de la barra que la une con el centro, la distancia es directa, medida sobre la barra (Pepe, 26-12-2026)
    const pie = pieDirecto(m, S, O, f, esc);
    if (pie) { add(f, cruz(r, f.u), null, { d: norma(resta(pie, O)), eje: 'b', p: pie, enNudo: pie !== f.p }); continue; }
    // Si no lo es, se proyecta en x e y, siempre en su punto de aplicación (Pepe, 26-12-2026)
    const a = ang(f.u);
    if (!esCero(r[1], esc)) add(f, -r[1] * f.u[0], ['cos', a], { d: Math.abs(r[1]), eje: 'v', p: f.p });
    if (!esCero(r[0], esc)) add(f, r[0] * f.u[1], ['sen', a], { d: Math.abs(r[0]), eje: 'h', p: f.p });
  }
  return out;
}

export const ecuacion = (m, S, tipo, centro) => ({ id: `${S.id}:${tipo}${centro ? ':' + centro : ''}`, solido: S, tipo, centro, terminos: terminos(m, S, tipo, centro) });

/** Todas las ecuaciones que se pueden plantear en un sólido. */
export const posibles = (m, S) => [...(S.soloMomentos ? [] : ['Fx', 'Fy'].map(t => ecuacion(m, S, t))), ...S.centros.map(c => ecuacion(m, S, 'M', c))];

export const titulo = e => (e.tipo === 'M' ? `ΣM_${e.centro} = 0` : e.tipo === 'Fx' ? 'ΣF_x = 0' : 'ΣF_y = 0');

const cola = t => (t.trig ? ` · ${tx(t.trig[0])} ${fmtAng(t.trig[1])}` : '') + (t.arm ? ` · ${fmtL(t.arm.d)}` : '');
const une = l => l.map((s, i) => (i ? (s[0] > 0 ? ' + ' : ' − ') : s[0] > 0 ? '' : '−') + s[1]).join('') || '0';

/** Con letras: cada fuerza por su nombre. */
export const conLetras = e => une(e.terminos.map(t => [t.signo, (t.f.inc || t.f.simb) + cola(t)])) + ' = 0';
/** Con números: se sustituye lo conocido. «sust» da el texto de cada incógnita ya resuelta o relacionada. */
export const conNumeros = (e, sust) => une(e.terminos.map(t => [t.signo, (t.f.inc ? sust(t.f.inc) : t.f.num) + cola(t)])) + ' = 0';
/** Con los productos hechos: solo quedan las incógnitas y sumandos numéricos. */
export const operada = (e, valor, sust) => une(e.terminos.map(t => {
  const v = t.f.inc ? valor(t.f.inc) : t.f.valor;
  if (v == null) return [t.signo, sust(t.f.inc) + cola(t)];
  const w = v * t.k; return [Math.sign(w) || 1, fmt(Math.abs(w))];
}).filter(s => s[1] !== '0')) + ' = 0';
export { cola, une, fmtPar };
