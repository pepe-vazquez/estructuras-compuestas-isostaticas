// Símbolos de clase: apoyos, articulaciones, cargas repartidas, cotas y monigote.
import { r1 } from './svg.js';
import { esCero, fmt, unidad } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';
import { trozos } from '../modelo/cargas.js';

export const mapa = k => p => [p[0] * k, -p[1] * k];

/** Giro del símbolo: el que se da o, si rueda, el que pide la dirección de su reacción. */
export const giroApoyo = a => a.giro ?? (a.dir != null ? a.dir - 90 : 0);
export function apoyo(g, a, q) {
  const [x, y] = q, gi = giroApoyo(a), rot = gi ? ` transform="rotate(${r1(-gi)} ${r1(x)} ${r1(y)})"` : '';
  const base = { movil: 31, fijo: 21, empotramiento: 3, guia: 16 }[a.tipo], hat = [...Array(6)].map((_, i) => `M${r1(x - 15 + i * 6)} ${r1(y + base)}l-5 7`).join('');
  const rueda = cy => `<circle class="apf" cx="${r1(x - 6)}" cy="${r1(cy)}" r="4.4"/><circle class="apf" cx="${r1(x + 6)}" cy="${r1(cy)}" r="4.4"/>`, tri = `<path class="apf" d="M${r1(x)} ${r1(y)}L${r1(x - 12)} ${r1(y + 21)}H${r1(x + 12)}Z"/>`;
  // la guía corre sin girar: placa unida a la barra y dos ruedas
  const cuerpo = { movil: tri + rueda(y + 26), fijo: tri, empotramiento: '', guia: `<path class="apm" d="M${r1(x - 13)} ${r1(y + 4)}h26"/>${rueda(y + 11)}` }[a.tipo];
  g.pon('barras', `<g class="ap"${rot}>${cuerpo}<path class="${a.tipo === 'empotramiento' ? 'apm' : 'aps'}" d="M${r1(x - 18)} ${r1(y + base)}h36"/><path class="aph" d="${hat}"/></g>`);
  const t = (-gi * Math.PI) / 180, gira = (u, v) => [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)], rect = gi % 90 === 0;
  // un símbolo inclinado ocupa menos que el rectángulo que lo contiene
  for (const [a0, b0, u] of rect ? [[2, base + 8, 19]] : [[2, base / 2, 9], [base / 2, base + 8, 14]]) { const c = [[-u, a0], [u, a0], [-u, b0], [u, b0]].map(p => gira(...p)); g.caja(Math.min(...c.map(p => p[0])), Math.min(...c.map(p => p[1])), Math.max(...c.map(p => p[0])), Math.max(...c.map(p => p[1]))); }
}
/** Ángulo de una reacción inclinada con la horizontal, junto a su apoyo. */
export function anguloApoyo(g, a, q) {
  if (a.dir == null || a.dir % 90 === 0) return; const r = (a.dir * Math.PI) / 180, u = [Math.cos(r), -Math.sin(r)], h = Math.sign(u[0]), al = Math.atan2(Math.abs(u[1]), Math.abs(u[0])), s = [[-u[0], -u[1]], -h];
  const base = { movil: 40, guia: 26 }[a.tipo], [v, k] = s, en = (w, d) => [q[0] + w[0] * d, q[1] + w[1] * d]; g.linea('cotas', en(v, base), en(v, base + 40), 'ref', 1); const o = en(v, base), fin = [o[0] + k * 34, o[1]]; g.linea('cotas', o, fin, 'ref', 1);
  const R = 24, b = [o[0] + v[0] * R, o[1] + v[1] * R]; g.pon('cotas', `<path class="ang" d="M${r1(o[0] + k * R)} ${r1(o[1])}A${R} ${R} 0 0 ${k * v[1] > 0 ? 1 : 0} ${r1(b[0])} ${r1(b[1])}"/>`);
  g.rotulo(`${fmt((al * 180) / Math.PI)}°`, [0, 10].map(d => [o[0] + k * Math.cos(al / 2) * (R + 4 + d), o[1] + v[1] / Math.abs(v[1]) * Math.sin(al / 2) * (R + 4 + d)]), { cls: 'tc', dir: [k, Math.sign(v[1]) * 0.4], sep: 4, prio: 2, tam: 12.5 });
}
export const CARRO = 17; // sitio que ocupa un carrito entre dos barras
/** Carrito bajo el extremo q de una barra. u: de la superficie en la que rueda hacia la barra. */
export function carrito(g, q, u) {
  const t = [-u[1], u[0]], en = (a, b) => [q[0] + t[0] * a + u[0] * b, q[1] + t[1] * a + u[1] * b], w = [en(-6, -9.4), en(6, -9.4)], p = [en(-12, -4.6), en(12, -4.6)];
  g.pon('nudos', `<g class="ap"><path class="apm" d="M${r1(p[0][0])} ${r1(p[0][1])}L${r1(p[1][0])} ${r1(p[1][1])}"/>${w.map(c => `<circle class="apf" cx="${r1(c[0])}" cy="${r1(c[1])}" r="4.2"/>`).join('')}</g>`);
  articulacion(g, en(0, 0)); const e = [en(-13, 4), en(13, -14)]; g.caja(Math.min(e[0][0], e[1][0]), Math.min(e[0][1], e[1][1]), Math.max(e[0][0], e[1][0]), Math.max(e[0][1], e[1][1]));
}
/** Momento: arco con flecha alrededor de q. s: 1 antihorario, −1 horario. */
export function giro(g, q, s, cls, R = 25, capa = 'fuerzas') {
  const p = a => [q[0] + s * R * Math.cos((a * Math.PI) / 180), q[1] - R * Math.sin((a * Math.PI) / 180)], a = p(-50), b = p(203), l = Array.from({ length: 9 }, (_, i) => p(-50 + (253 * i) / 8));
  g.pon(capa, `<g class="${cls}"><path class="giro" d="M${r1(a[0])} ${r1(a[1])}A${R} ${R} 0 1 ${s > 0 ? 0 : 1} ${r1(b[0])} ${r1(b[1])}"/></g>`);
  g.flecha(capa, p(200), p(224), cls, 10); l.forEach((c, i) => { g.toca(c); if (i) g.lineas.push([l[i - 1], c, 2]); });
  return [p(90), p(45), p(135), p(0), p(180)];
}
export const articulacion = (g, q, cls = 'art') => { g.pon('nudos', `<circle class="${cls}" cx="${r1(q[0])}" cy="${r1(q[1])}" r="4.6"/>`); g.lineas.push([[q[0] - 6, q[1]], [q[0] + 6, q[1]], 4], [[q[0], q[1] - 6], [q[0], q[1] + 6], 4]); };
export const ordinario = (g, q, cls = 'nd') => g.pon('nudos', `<circle class="${cls}" cx="${r1(q[0])}" cy="${r1(q[1])}" r="2.6"/>`);

/** Banda de carga repartida, por el lado del que viene la carga. Sobre la barra, pegada a ella; en proyección, aparte y horizontal (C-15). */
export function repartida(g, m, c, T, { solo = null, rot = true, tramoMax = null, alza = 26, pos = m.pos, debajo = false, entero = false } = {}) {
  const H = 26, S = 5, d = c.dir ? unidad(c.dir) : [0, -1], u = [-d[0], d[1]], en = (p, v) => [p[0] + u[0] * v, p[1] + u[1] * v]; let Z = trozos(m, c); const Z0 = Z; if (solo) Z = Z.filter(z => solo.includes(z.tramo)); if (!Z.length) return;
  const pts = Z.flatMap(z => [T(pos(z.a, c.pieza)), T(pos(z.b, c.pieza))]);
  let bases; const corta = p => (tramoMax ? p.map(([a, b]) => tramoMax(a, b)) : p);
  if (c.medida === 'proyeccion') {
    const y = debajo ? bajoCable(m, c, T) : Math.min(...pts.map(p => p[1])) - alza, x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
    bases = [[[x0, y], [x1, y]]];
    if (!tramoMax) for (const p of [pts[0], pts.at(-1)]) g.linea('cotas', [p[0], y], p, 'ref', 0);
  } else bases = Z.map(z => [en(T(pos(z.a, c.pieza)), S), en(T(pos(z.b, c.pieza)), S)]);
  bases = corta(bases); const enLinea = c.medida === 'proyeccion' ? [] : bases.filter(([a, b]) => esCero((b[0] - a[0]) * u[1] - (b[1] - a[1]) * u[0])); bases = bases.filter(b => !enLinea.includes(b)); for (const [a, b] of enLinea) alLado(g, a, b, d, solo ? pts : Z0.flatMap(z => [T(pos(z.a, c.pieza)), T(pos(z.b, c.pieza))])); if (!bases.length) { const [a, b] = enLinea[0]; if (rot) g.rotulo(`${c.nombre} = ${fmt(c.q)} kN/m`, [0.5, 0.25, 0.75].map(f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]), { cls: 'tq', dir: [1, 0], sep: 18, prio: 3, corto: entero ? null : c.nombre }); return; }
  const P = p => `${r1(p[0])} ${r1(p[1])}`, sesgo = Math.abs(u[0]) > 1e-9;
  for (const [a, b] of bases) {
    const A = en(a, H), B = en(b, H), ancho = Math.abs(((b[0] - a[0]) * u[1] - (b[1] - a[1]) * u[0]));
    g.pon('fuerzas', `<path class="qf" d="M${P(a)}L${P(b)}L${P(B)}L${P(A)}Z"/><path class="qs" d="M${P(A)}L${P(B)}"/>`);
    if (c.medida === 'proyeccion') g.pon('fuerzas', `<path class="qs" d="M${r1(a[0])} ${r1(a[1])}H${r1(b[0])}"/>`);
    const n = Math.max(1, Math.round(ancho / 24)), t = [-u[1], u[0]];
    for (let i = 0; i <= n; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], q = en(p, 6), f = en(p, H), k = en(p, 5);
      g.pon('fuerzas', `<g class="qa"><line x1="${r1(f[0])}" y1="${r1(f[1])}" x2="${r1(k[0])}" y2="${r1(k[1])}"/><path d="M${P(p)}L${P([q[0] + t[0] * 2.6, q[1] + t[1] * 2.6])}L${P([q[0] - t[0] * 2.6, q[1] - t[1] * 2.6])}Z"/></g>`); }
    for (const f of [0, 0.35, 0.7, 1]) g.lineas.push([en(a, H * f), en(b, H * f), 1.2]);
    g.toca(A, B, a, b);
  }
  if (rot) { const l = bases.slice().sort((p, q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) - Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]))[0], f = (k, h = H) => en([l[0][0] * (1 - k) + l[1][0] * k, l[0][1] * (1 - k) + l[1][1] * k], h);
    g.rotulo(`${c.nombre} = ${fmt(c.q)} kN/m${c.medida === 'proyeccion' ? ` (${tx('en proyección')})` : ''}`, debajo ? [f(0.25, 0), f(0.75, 0), f(0.5, 0)] : [f(0.5), f(0.2), f(0.8), f(0, H / 2), f(1, H / 2)], { cls: 'tq', dir: debajo ? [0, 1] : sesgo ? u : [0, -1], prio: 3, sep: 4, corto: entero ? null : c.nombre }); }
}
/** Lado libre de una barra vertical con carga vertical: el contrario al resto de la carga. */
export const ladoLibre = (x, pts) => (x > pts.reduce((s, p) => s + p[0], 0) / pts.length + 1 ? 1 : -1);
/** Carga en la misma dirección que la barra (el peso de una barra vertical): flechas cortas a su lado. */
function alLado(g, a, b, d, pts) {
  const s = ladoLibre(a[0], pts), x = a[0] + s * 11, [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])], n = Math.max(1, Math.round((y1 - y0) / 24)), h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) { const [p, q] = d[1] > 0 ? [y0 + h * (i + 1) - 2, y0 + h * i + 2] : [y0 + h * i + 2, y0 + h * (i + 1) - 2], k = Math.sign(q - p); g.pon('fuerzas', `<g class="qa"><line x1="${r1(x)}" y1="${r1(p)}" x2="${r1(x)}" y2="${r1(q - k * 5)}"/><path d="M${r1(x)} ${r1(q)}l-3 ${-6 * k}h6Z"/></g>`); }
  g.lineas.push([[x, y0], [x, y1], 2]); g.toca([x - 4, y0], [x + 4, y1]);
}
/** Altura de la banda de carga cuando se dibuja colgada del cable, por debajo de su punto más bajo. */
export const bajoCable = (m, c, T) => Math.max(...m.pieza(c.pieza).puntos.map(k => T(m.pos(k))[1])) + 38;
/** Cota entre dos puntos de pantalla, horizontal (en y) o vertical (en x). */
export function cota(g, a, b, eje, nivel, txt, cls = 'ct') {
  const h = eje === 'h', A = h ? [a[0], nivel] : [nivel, a[1]], B = h ? [b[0], nivel] : [nivel, b[1]];
  g.linea('cotas', A, B, cls, 2);
  for (const [p, P] of [[a, A], [b, B]]) { const d = h ? Math.sign(P[1] - p[1]) : Math.sign(P[0] - p[0]); if (d) g.linea('cotas', p, h ? [P[0], P[1] + 4 * d] : [P[0] + 4 * d, P[1]], 'ref', 0);
    g.pon('cotas', `<circle class="ctp" cx="${r1(P[0])}" cy="${r1(P[1])}" r="2.3"/>`); }
  g.rotulo(txt, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], { cls: 'tc', dir: h ? [0, -1] : [1, 0], sep: 3, prio: 1, tam: 12.5 });
}
/**
 * Monigote de clase, el mismo dibujo en todas las aplicaciones de la asignatura (docs/criterios.md).
 * p: punto de apoyo de los pies. mira: 1 derecha, −1 izquierda, 0 a los dos lados. giro en grados.
 */
export function monigoteSVG([x, Y], mira, giro = 0) {
  const f = Y - 3, hy = f - 24, n = v => Math.round(v * 100) / 100;
  const lado = k => `<circle cx="${n(x + 2.6 * k)}" cy="${n(hy - 1)}" r="1.1" class="mpe"/><path d="M${n(x + 5.6 * k)} ${n(hy - 0.5)}l${2.6 * k} 1.8l${-2.6 * k} 0.6" class="mpn"/><path d="M${n(x + 10 * k)} ${n(hy - 1)}h${9 * k}" class="mpl"/><path d="M${n(x + 19 * k)} ${n(hy - 3.5)}l${3 * k} 2.5l${-3 * k} 2.5" class="mpl"/>`;
  const g = `<g class="mpt" transform="translate(${n(x)} ${n(f)}) scale(1.35) translate(${n(-x)} ${n(-f)})"><path d="M${n(x - 6)} ${n(f)}L${n(x)} ${n(f - 16)}L${n(x + 6)} ${n(f)}Z" class="mpb"/><path d="M${n(x)} ${n(f - 16)}V${n(hy + 5.5)}M${n(x - 8)} ${n(f - 11)}L${n(x)} ${n(f - 13)}L${n(x + 8)} ${n(f - 11)}"/><circle cx="${n(x)}" cy="${n(hy)}" r="6" class="mph"/>${mira ? lado(mira) : lado(1) + lado(-1)}</g>`;
  return giro ? `<g transform="rotate(${n(giro)} ${n(x)} ${n(Y)})">${g}</g>` : g;
}
/** En el punto de momentos, de pie. Si encima hay una barra o una flecha, se pone al lado, unido al punto a trazos. */
export function monigote(g, q, mira) {
  const cajas = d => { const x = q[0] + d, y = q[1], v = [[x - 11, y - 45, x + 11, y - 8]]; for (const k of mira ? [mira] : [1, -1]) v.push(k > 0 ? [x + 11, y - 42, x + 31, y - 32] : [x - 31, y - 42, x - 11, y - 32]); return v; };
  const dx = [0, -22, 22, -32, 32, -44, 44].map(d => [cajas(d).reduce((a, c) => a + g._coste(c), 0) + Math.abs(d) * 0.5 + (mira && d * mira > 0 ? 3 : 0), d]).sort((a, b) => a[0] - b[0])[0][1];
  if (dx) g.linea('cotas', q, [q[0] + dx, q[1] - 3], 'mpu', 0);
  g.pon('nudos', monigoteSVG([q[0] + dx, q[1]], mira)); for (const c of cajas(dx)) g.caja(...c);
}
/** En la sección de un tramo, de pie sobre la barra por el lado n (vector en pantalla), a la distancia d. */
export function monigoteSeccion(g, q, n, d) {
  const p = [q[0] + n[0] * d, q[1] + n[1] * d], t = [-n[1], n[0]];
  if (d > 4) g.linea('cotas', [q[0] + n[0] * 4, q[1] + n[1] * 4], p, 'mpu', 0);
  g.pon('nudos', monigoteSVG(p, 0, (Math.atan2(n[0], -n[1]) * 180) / Math.PI));
  const en = (a, h) => [p[0] + t[0] * a + n[0] * h, p[1] + t[1] * a + n[1] * h];
  g.toca(en(-31, 40), en(31, 40), en(0, 46)); g.lineas.push([en(0, 3), en(0, 45), 4], [en(-8, 20), en(8, 20), 4], [en(-8, 36), en(8, 36), 4], [en(-31, 37), en(31, 37), 4]);
}
