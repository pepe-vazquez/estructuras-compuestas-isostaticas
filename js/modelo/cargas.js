// Cargas repartidas. Criterios C-14 y C-15: el valor es por metro de barra
// (total q·L); en proyección, por metro horizontal (total q·L·cos α) y se
// dibuja separada de la barra. «dir» es la dirección de la carga; si falta, vertical.
import { resta, norma, unidad } from '../comun/numeros.js';

/** Trozos rectos de una repartida, uno por tramo, con su total y su punto de aplicación. */
export function trozos(m, c) {
  const z = m.pieza(c.pieza), i0 = z.puntos.indexOf(c.desde), i1 = z.puntos.indexOf(c.hasta), out = [];
  if (i0 < 0 || i1 <= i0) throw new Error(`${m.ej.id}: la carga ${c.nombre} no recorre la pieza ${c.pieza}`);
  for (let i = i0; i < i1; i++) {
    const a = z.puntos[i], b = z.puntos[i + 1], A = m.pos(a), B = m.pos(b), d = resta(B, A), t = unidad(d);
    const L = c.medida === 'proyeccion' ? Math.abs(d[0]) : norma(d);
    out.push({ carga: c, tramo: a + b, a, b, t, L, total: c.q * L, u: c.dir ? unidad(c.dir) : [0, -1], centro: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] });
  }
  return out;
}
/** Cargas iguales que siguen en línea de una pieza a la siguiente: una sola resultante. */
export function enlaza(m, lista) {
  const out = [];
  for (const r of lista) {
    const u = out.find(q => (q.b === r.a || q.a === r.b) && q.carga !== r.carga && q.carga.nombre === r.carga.nombre && q.carga.q === r.carga.q && q.carga.medida === r.carga.medida && Math.abs(q.t[0] - r.t[0]) + Math.abs(q.t[1] - r.t[1]) < 1e-9 && String(q.u) === String(r.u));
    if (!u) { out.push(r); continue; }
    const [a, b] = u.b === r.a ? [u.a, r.b] : [r.a, u.b], A = m.pos(a), B = m.pos(b); out[out.indexOf(u)] = { ...u, a, b, L: u.L + r.L, total: u.total + r.total, centro: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], cargas: [...(u.cargas || [u.carga]), r.carga] };
  }
  return out;
}
/** Une los trozos consecutivos que están en línea, y todos los de una carga en proyección: la resultante es una sola. */
export function resultantes(m, c) {
  const out = [];
  for (const s of trozos(m, c)) {
    const u = out.at(-1);
    const recta = u && Math.abs(u.t[0] - s.t[0]) < 1e-9 && Math.abs(u.t[1] - s.t[1]) < 1e-9, seguida = u && c.medida === 'proyeccion' && u.t[0] * s.t[0] > 0;
    if (recta || seguida) {
      const A = m.pos(u.a), B = m.pos(s.b);
      Object.assign(u, { b: s.b, L: u.L + s.L, total: u.total + s.total, centro: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] });
    } else out.push({ ...s });
  }
  return out;
}
