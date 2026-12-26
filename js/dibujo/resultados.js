// Resultados sobre el dibujo del enunciado, como en Articuladas: solo lo que el
// alumno ya ha obtenido. Reacciones en su sentido real; barras y cable, en verde
// a tracción, en naranja rojizo a compresión y en gris las que no trabajan.
import { fmt } from '../comun/numeros.js';
import { giro } from './figuras.js';
import { r1 } from './svg.js';

const clase = v => (v === 0 ? 'nul' : v > 0 ? 'tra' : 'com');

/** Axil conocido de cada barra o tramo de cable: [{ a, b, v, rot }]. cable: filas de tramosCable. */
export function axiles(m, sol, valores, cable = null) {
  const r = [];
  for (const [i, v] of valores) { const d = sol.inc.get(i); if (d?.tipo === 'axil') { const [a, b] = m.pieza(d.pieza).puntos; r.push({ pieza: d.pieza, a, b, v, rot: true }); }
    // biela al suelo: su axil es la reacción, positiva hacia la barra cuando el otro extremo queda de ese lado
    else if (d?.biela) { const z = m.pieza(d.biela), o = z.puntos.find(k => k !== d.punto), j = d.eje === 'x' ? 0 : 1, s = d.eje === 'r' ? 1 : Math.sign(m.pos(o)[j] - m.pos(d.punto)[j]); r.push({ pieza: z.id, a: z.puntos[0], b: z.puntos[1], v: v === 0 ? 0 : -v * s, rot: false }); } }
  for (const f of cable || []) r.push({ a: f.a, b: f.b, v: f.T, rot: true });
  return r;
}
export function pintaAxiles(g, l, T, pos) {
  const cortas = [];
  for (const { a, b, v, rot } of l) { const p = T(pos(a)), q = T(pos(b)); g.linea('barras', p, q, 'ax ' + clase(v), 0);
    if (rot && Math.hypot(q[0] - p[0], q[1] - p[1]) < 66) { cortas.push([p, q, v]); continue; }
    if (rot) { const en = f => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; g.rotulo(fmt(v), [en(0.5), en(0.36), en(0.64), en(0.25), en(0.75)], { cls: 'tx ' + clase(v), dir: [q[1] - p[1], p[0] - q[0]], sep: 5, tira: 1, prio: 2.5 }); } }
  alLargo(g, cortas);
}
/** Valores de las barras cortas: escritos a lo largo de cada una, por el lado que quede libre. */
function alLargo(g, l) {
  const R = l.map(([p, q, v]) => { if (q[0] < p[0] - 0.5 || (Math.abs(q[0] - p[0]) < 0.5 && q[1] > p[1])) [p, q] = [q, p]; // se lee de izquierda a derecha o de abajo arriba
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; return { p, t, L, v, s: fmt(v) }; });
  const quita = r => { for (const b of r.m?.cs || []) g.cajas.splice(g.cajas.indexOf(b), 1); };
  for (let i = 0; i < 4; i++) for (const r of R) { // varias vueltas: cada valor se recoloca según han quedado los demás
    quita(r); r.m = null; const { p, t, L, s } = r, n = [t[1], -t[0]], w = s.length * 3.5;
    for (const f of [0.5, 0.42, 0.58, 0.34, 0.66]) for (const d of [10, -10]) { const c = [p[0] + t[0] * L * f + n[0] * d, p[1] + t[1] * L * f + n[1] * d], cs = [-1, -0.5, 0, 0.5, 1].map(j => [c[0] + t[0] * (w - 4) * j, c[1] + t[1] * (w - 4) * j]).map(([x, y]) => [x - 4, y - 4, x + 4, y + 4]), z = cs.reduce((a, b) => a + g._coste(b), 0) + Math.abs(f - 0.5) * 60 + (d < 0 ? 4 : 0); if (!r.m || z < r.m.z) r.m = { z, c, cs }; }
    g.cajas.push(...r.m.cs); }
  for (const { m, t, v, s } of R) { const [x, y] = m.c; for (const b of m.cs) g.toca(b.slice(0, 2), b.slice(2));
    g.pon('textos', `<text x="${r1(x)}" y="${r1(y + 4)}" text-anchor="middle" class="tx ${clase(v)} largo" transform="rotate(${r1((Math.atan2(t[1], t[0]) * 180) / Math.PI)} ${r1(x)} ${r1(y)})" style="font-size:11.7px;stroke-width:2.5px">${s}</text>`); }
}
/** Reacciones conocidas, fuera del símbolo del apoyo. */
export function pintaReacciones(g, fuerzas, valores, T, pos) {
  // la flecha tiene que quedar más cerca de su apoyo que de cualquier otro nudo
  const lejos = (p, a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (L * L))); return Math.hypot(a[0] + (b[0] - a[0]) * t - p[0], a[1] + (b[1] - a[1]) * t - p[1]); };
  const ajena = (q, a, b) => ((g.puntos || []).some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1 && lejos(p, a, b) < lejos(q, a, b) * 1.15) ? 40 : 0);
  for (const f of fuerzas) { const v = f.inc && f.clase !== 'carga' && valores.get(f.inc); if (!v) continue;
    if (f.momento) { g.rotulo(fmt(Math.abs(v)), giro(g, T(pos(f.punto)), Math.sign(v), 'fk'), { cls: 'tk', dir: [0.4, -1], prio: 3 }); continue; }
    const s = Math.sign(v), u = [f.u[0] * s, -f.u[1] * s], q = T(pos(f.punto)), en = d => [q[0] + u[0] * d, q[1] + u[1] * d]; let m = null;
    for (const e of [5, 24, 32, 42, 52]) for (const [a, b] of [[en(-e - 35), en(-e)], [en(e), en(e + 35)]]) {
      const c = g._coste([Math.min(a[0], b[0]) - 6, Math.min(a[1], b[1]) - 6, Math.max(a[0], b[0]) + 6, Math.max(a[1], b[1]) + 6]) * 2 + e * 0.4 + ajena(q, a, b); if (!m || c < m.c) m = { c, a, b }; }
    g.flecha('fuerzas', m.a, m.b, 'fk', 11); const c = [(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2], h = Math.abs(u[0]) > 0.9;
    g.rotulo(fmt(Math.abs(v)), [c, m.a, m.b], { cls: 'tk', dir: h ? [0, -1] : [1, 0], prio: 3 }); }
}
