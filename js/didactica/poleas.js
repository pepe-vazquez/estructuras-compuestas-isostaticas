// Lo que se deduce de una polea sin rozamiento al final de un cable: la tracción
// es la misma en los dos tramos, y con ella salen la reacción, la tensión y el descenso.
import { fmt, fmtL, fmtAng } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';

const datos = (m, id, valor) => {
  const z = m.pieza(id), D = z.puntos.at(-1), C = z.puntos.at(-2), p = m.ej.poleas.find(q => q.punto === D), H = valor('H_c'), V = valor(`V_${D}`);
  return { z, C, D, E: p.sigue, H, V, T: Math.hypot(H ?? 0, V ?? 0), be: (p.angulo * Math.PI) / 180 };
};
const tira = d => ({ t: `T_${d.C}${d.D}`, u: `T_${d.D}${d.E}` });
/** Tracción del tramo que sigue y reacción de la polea. */
export function polea(m, id, valor) {
  const d = datos(m, id, valor), { D, H, V, T, be } = d, { t, u } = tira(d), x = H - T * Math.cos(be), y = V + T * Math.sin(be), R = Math.hypot(x, y), a = fmtAng(be);
  const F = [{ inc: 'H_c', u: [-1, 0] }, { inc: `V_${D}`, u: [0, -1] }, { inc: u, u: [Math.cos(be), -Math.sin(be)], axil: true }, { inc: `${D}x`, u: [1, 0] }, { inc: `${D}y`, u: [0, 1] }]
    .map((f, i) => ({ ...f, nombre: f.inc, punto: D, p: m.pos(D), clase: i > 2 ? 'reaccion' : 'union' }));
  return { ...d, x, y, R, solido: { id: 'polea', polea: be, tipo: 'nudo', nombre: tx`polea ${D}`, piezas: [], puntos: [D], centros: [], fuerzas: F }, valores: { H_c: H, [`V_${D}`]: V, [u]: T, [`${D}x`]: x, [`${D}y`]: y },
    lineas: { t: `${t} = √(H_c² + V_${D}²) = √(${fmt(H)}² + ${fmt(V)}²) = ${fmt(T)}`, igual: `${u} = ${t} = ${fmt(T)}`,
      fx: [`${D}x − H_c + ${u} · cos ${a} = 0`, `${D}x = ${fmt(H)} − ${fmt(T)} · cos ${a} = ${fmt(x)}`], fy: [`${D}y − V_${D} − ${u} · ${tx('sen')} ${a} = 0`, `${D}y = ${fmt(V)} + ${fmt(T)} · ${tx('sen')} ${a} = ${fmt(y)}`],
      r: `R_${D} = √(${fmt(x)}² + ${fmt(y)}²) = ${fmt(R)}` } };
}
/** Tensión en la sección circular del cable, en MPa (N/mm²). */
export function tension(m, id, valor) {
  const d = datos(m, id, valor), mm = m.ej.diametro * 1000, A = (Math.PI * mm * mm) / 4, s = (d.T * 1000) / A, N = Math.round(d.T * 1000);
  return { ...d, area: A, s, lineas: { a: `A = π · ${fmt(mm)}² / 4 = ${fmt(A)} mm²`, s: `σ = ${N} / ${fmt(A)} = ${fmt(s)} MPa`, igual: `${tira(d).u} = ${tira(d).t} = ${fmt(d.T)}`, n: N } };
}
/** Cuánto baja el primer extremo para que el último tramo tire T, con el punto conocido en su sitio. */
export function descenso(m, id, valor, T) {
  const d = datos(m, id, valor), { z, C, D } = d, A = z.puntos[0], pD = m.pos(D), pC = m.pos(C), al = Math.atan2(pD[1] - pC[1], pD[0] - pC[0]), H = T * Math.cos(al), V = T * Math.sin(al), a = fmtAng(al);
  const g = z.puntos.slice(1, -1).map(k => { const q = m.sueltas.find(w => w.puntos.includes(k)); return { n: q.incognita, v: valor(q.incognita), b: pD[0] - m.pos(k)[0] }; }), VA = g.reduce((s, q) => s + q.v, 0) - V, L = pD[0] - m.pos(A)[0], M = g.reduce((s, q) => s + q.v * q.b, 0) - VA * L, baja = M / H;
  return { ...d, A, T, H, V, VA, L, baja, valores: { H_c: H, [`V_${A}`]: VA, [`V_${D}`]: V, ...Object.fromEntries(g.map(q => [q.n, q.v])) }, lineas: {
    h: `H_c = ${fmt(T)} · cos ${a} = ${fmt(H)}`, v: `V_${D} = ${fmt(T)} · ${tx('sen')} ${a} = ${fmt(V)}`,
    fy: [`V_${A} + V_${D} − ${g.map(q => q.n).join(' − ')} = 0`, `V_${A} = ${g.map(q => fmt(q.v)).join(' + ')} − ${fmt(V)} = ${fmt(VA)}`],
    m: [`${g.map(q => `${q.n} · ${fmtL(q.b)}`).join(' + ')} − V_${A} · ${fmtL(L)} − H_c · d = 0`, `d = (${g.map(q => `${fmt(q.v)} · ${fmtL(q.b)}`).join(' + ')} − ${fmt(VA)} · ${fmtL(L)}) / ${fmt(H)} = ${fmtL(baja)}`] } };
}
