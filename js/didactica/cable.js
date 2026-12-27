// Tracción, ángulo y desnivel de cada tramo de un cable con cargas verticales,
// una vez conocidas su componente horizontal y la vertical de un extremo.
import { fmt, fmtL, fmtK, fmtPar, fmtAng, limpia } from '../comun/numeros.js';
import { t } from '../i18n.js';

export function tramosCable(m, id, valor) {
  const z = m.pieza(id); if (z.bajo) return cableParabolico(m, z, valor);
  const A = z.puntos[0], H = valor('H_c'), VA = valor(`V_${A}`);
  if (H == null || VA == null) return { falta: ['H_c', `V_${A}`].filter(i => valor(i) == null) };
  let V = VA, y = m.pos(A)[1], ant = `V_${A}`; const forma = { [A]: m.pos(A) }, filas = [];
  for (let i = 1; i < z.puntos.length; i++) {
    const a = z.puntos[i - 1], b = z.puntos[i], c = i > 1 && cargaEn(m, a, valor), L = m.pos(b)[0] - m.pos(a)[0];
    const antes = V; if (c) V -= c.valor; V = limpia(V, H);
    const T = Math.hypot(H, V), ang = Math.atan2(Math.abs(V), H), baja = (V / H) * L; y -= baja; forma[b] = [m.pos(b)[0], y];
    const n = `V_${a}${b}`;
    filas.push({ a, b, L, V, T, ang, baja, desc: baja > 0 ? t('baja') : baja < 0 ? t('sube') : t('horizontal'),
      lineaV: c ? { letras: `${n} = ${ant} − ${c.nombre}`, numeros: `${n} = ${fmtPar(antes)} − ${fmt(c.valor)} = ${fmt(V)}` } : { letras: `${n} = V_${A}`, numeros: `${n} = ${fmt(V)}` },
      lineaT: { letras: `T_${a}${b} = √(H_c² + ${n}²)`, numeros: `T_${a}${b} = √(${fmt(H)}² + ${fmt(Math.abs(V))}²) = ${fmt(T)}` },
      lineaA: { letras: `tan θ = |${n}| / H_c`, numeros: `θ = arctan (${fmt(Math.abs(V))} / ${fmt(H)}) = ${fmtAng(ang)}` },
      lineaB: `${fmtL(L)} · tan ${fmtAng(ang)} = ${fmtL(Math.abs(baja))}` });
    ant = n;
  }
  return { id, H, filas, forma, max: filas.reduce((a, b) => (b.T > a.T ? b : a)) };
}
/** Lo que tira hacia abajo de un punto intermedio: su carga o, si la hay, la péndola. */
function cargaEn(m, k, valor) {
  const c = m.ej.cargas.find(q => q.punto === k); if (c) return { nombre: c.nombre, valor: -c.F[1] };
  const z = m.sueltas.find(q => q.puntos.includes(k)); return z && { nombre: z.incognita, valor: valor(z.incognita) };
}
const modulo = (n, H, V) => ({ letras: `T_${n} = √(H_c² + V_${n}²)`, numeros: `T_${n} = √(${fmt(H)}² + ${fmt(Math.abs(V))}²) = ${fmt(Math.hypot(H, V))}` });
/** Cable parabólico: tracción en los dos extremos y en el punto más bajo. */
function cableParabolico(m, z, valor) {
  const A = z.puntos[0], B = z.puntos.at(-1), H = valor('H_c'), falta = ['H_c', `V_${A}`, `V_${B}`].filter(i => valor(i) == null); if (falta.length) return { falta };
  const fila = k => { const V = valor(`V_${k}`), ang = Math.atan2(V, H); return { k, V, T: Math.hypot(H, V), ang, lineaT: modulo(k, H, V), lineaA: `θ = arctan (${fmt(V)} / ${fmt(H)}) = ${fmtAng(ang)}` }; };
  const e = [fila(A), fila(B)]; return { id: z.id, H, bajo: z.bajo, extremos: e, filas: [], forma: null, max: e[1].T > e[0].T + 1e-9 ? e[1] : e[0], iguales: Math.abs(e[0].T - e[1].T) < 1e-9 };
}
/** Dónde está el punto más bajo cuando los extremos no tienen la misma altura: momentos a los dos lados y se dividen las ecuaciones. */
export function puntoBajo(m, id) {
  const z = m.pieza(id), A = z.puntos[0], B = z.puntos.at(-1), J = m.pos(z.bajo), pA = m.pos(A), pB = m.pos(B), fA = pA[1] - J[1], fB = pB[1] - J[1], L = pB[0] - pA[0], q = m.ej.cargas.find(c => c.pieza === id).nombre, r = Math.sqrt(fB / fA);
  return { A, B, J: z.bajo, x: J[0] - pA[0], resto: pB[0] - J[0], L, fA, fB, lineas: {
    izq: `H_c · ${fmtL(fA)} − ${q} · x · x / 2 = 0`, der: `−H_c · ${fmtL(fB)} + ${q} · (${fmtL(L)} − x) · (${fmtL(L)} − x) / 2 = 0`,
    divide: `(${fmtL(L)} − x)² / x² = ${fmtL(fB)} / ${fmtL(fA)} = ${fmt(fB / fA)}`, raiz: `(${fmtL(L)} − x) / x = √${fmt(fB / fA)} = ${fmtK(r)}`, x: `x = ${fmtL(L)} / (1 + ${fmtK(r)}) = ${fmtL(J[0] - pA[0])}` } };
}
