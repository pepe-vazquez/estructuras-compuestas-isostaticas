// En el dibujo donde se elige, las fuerzas de cada opción, que se ven al señalarla:
// reacciones, fuerzas de unión y axiles, con su nombre y con el sentido del sólido libre.
import { fmt } from '../comun/numeros.js';
import { Lienzo, esc, largo, r1, tspan } from './svg.js';
import { giro } from './figuras.js';

const CAR = 8.13, ALTO = 16, AL_LADO = [0.5, 0.2, 0.8, 0, 1], LADOS = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
/** Distancia de una caja a una flecha. */
const hueco = (c, { a, b }) => { let d = 1e9; for (let i = 0; i <= 12; i++) { const x = a[0] + ((b[0] - a[0]) * i) / 12, y = a[1] + ((b[1] - a[1]) * i) / 12; d = Math.min(d, Math.hypot(Math.max(0, c[0] - x, x - c[2]), Math.max(0, c[1] - y, y - c[3]))); } return d; };

const LARGO = 38, LEJOS = 65;
const clases = (f, v) => (f.clase === 'carga' ? ['fp', 'tp'] : v != null ? [f.clase === 'union' ? 'fk un' : 'fk', f.clase === 'union' ? 'tu' : 'tk'] : f.clase === 'union' ? ['fu', 'tu'] : ['fr', 'tr']);

/**
 * Fuerzas de una opción. sitio(f): punto de aplicación en el papel; valor(id): lo que ya se conoce.
 * Se colocan esquivando lo que ya hay en g; ajenas: líneas de las otras piezas, que se atenúan y estorban menos; rumbo(f): dirección con que se ve su barra, si al separar ha girado. Devuelve el dibujo, lo que ocupa y sus obstáculos.
 */
export function incognitas(g, S, sitio, valor, ajenas = [], rumbo = () => null) {
  const h = new Lienzo(), ini = [g.lineas.length, g.cajas.length]; h.lineas = g.lineas.map(l => (ajenas.includes(l) ? [l[0], l[1], l[2] * 0.12] : l)); h.cajas = [...g.cajas]; const F = []; let n = 0;
  const coste = (a, b) => h._coste([Math.min(a[0], b[0]) - 3, Math.min(a[1], b[1]) - 3, Math.max(a[0], b[0]) + 3, Math.max(a[1], b[1]) + 3]);
  for (const f of S.fuerzas) {
    if (!f.inc || f.reparto) continue;
    const v = valor(f.inc); if (v === 0) continue; // sin fuerza, sin flecha
    const q = sitio(f), [cf, ct] = clases(f, v), con = (u = 'kN') => (v == null ? f.nombre : `${f.nombre} = ${fmt(v)} ${u}`); if (!q) continue; n++;
    if (f.momento) { h.rotulo(con('kN·m'), giro(h, q, f.momento, cf, 27, 'fuerzas'), { cls: ct, dir: [0.4, -1], prio: 3 }); continue; }
    const u = rumbo(f) || [f.u[0], -f.u[1]], w = [-u[1], u[0]], tira = !!f.axil || S.tipo === 'cable' || (f.clase === 'reaccion' && /^(H_c|V_)/.test(f.inc)); // el cable tira de sus extremos
    const cortada = f.axil && S.tipo === 'corte' && S.corte.includes(f.biela); let m = null; // en una barra cortada, la flecha sigue a la barra
    // en su recta de acción, lo más cerca posible del punto; si no cabe, un poco al lado
    for (const s of f.axil ? [1] : [-1, 1]) for (const lado of cortada ? [0] : [0, 13, -13, 21, -21]) for (let e = 5; e <= LEJOS; e += 5) {
      const p = t => [q[0] + u[0] * t * s + w[0] * lado, q[1] + u[1] * t * s + w[1] * lado], [a, b] = s < 0 ? [p(e + LARGO), p(e)] : [p(e), p(e + LARGO)];
      const c = (Math.abs(u[0] * u[1]) > 0.02 ? [0, 1, 2, 3].reduce((z, i) => z + coste([a[0] + ((b[0] - a[0]) * i) / 4, a[1] + ((b[1] - a[1]) * i) / 4], [a[0] + ((b[0] - a[0]) * (i + 1)) / 4, a[1] + ((b[1] - a[1]) * (i + 1)) / 4]), 0) : coste(a, b)) * 2 + (e - 5) * 0.9 + Math.abs(lado) * 1.6 + (f.axil && !cortada ? Math.max(0, e - 30) * 4 : 0) + (lado && !f.axil ? Math.max(0, e - 15) * 3 : 0) + ((s > 0) === tira ? 0 : f.clase === 'union' && !tira ? 9 : 45); // las reacciones, del lado del apoyo
      if (!m || c < m.c) m = { c, a, b, lado, lejos: s < 0 ? a : b };
    }
    h.flecha('fuerzas', m.a, m.b, `${cf} de-${f.inc}`, 10); F.push({ a: m.a, b: m.b, fin: m.lejos, inc: f.inc, cls: ct, txts: v == null ? [f.nombre] : [con(), f.nombre] });
  }
  if (!n) return null;
  h.coloca(); rotula(h, F);
  const obst = [...h.lineas.slice(ini[0]).map(([a, b]) => [a, b, 2.5]), ...h.cajas.slice(ini[1]).flatMap(c => [c[1], c[3]].map(y => [[c[0], y], [c[2], y], 1.3]))];
  return { obst, ext: h.ext, svg: `<g class="fz" data-de="${esc(S.id)}" aria-hidden="true">${h.capas.fuerzas.join('')}${h.capas.textos.join('')}</g>` };
}

/** El nombre de cada flecha, a su lado y más cerca de ella que de las demás. */
function rotula(h, F) {
  const sitio = o => { let m = null; o.txts.forEach((txt, corto) => { const w = largo(txt) * CAR, otras = F.filter(z => z !== o);
    for (const i of AL_LADO) for (const l of LADOS) for (const s of [6, 11, 17]) { const p = [o.a[0] + (o.b[0] - o.a[0]) * i, o.a[1] + (o.b[1] - o.a[1]) * i], x = p[0] + l[0] * (s + w / 2), y = p[1] + l[1] * (s + ALTO / 2), c = [x - w / 2, y - ALTO / 2, x + w / 2, y + ALTO / 2];
      const d = hueco(c, o), cerca = Math.min(1e9, ...otras.map(z => hueco(c, z))), k = (s - 6) * 0.8 + Math.hypot(p[0] - o.fin[0], p[1] - o.fin[1]) * 0.08 + corto * 45 + (cerca < d + 3 ? 70 : 0) + (d > 18 ? 40 : 0); if (m && k >= m.k) continue;
      const t = k + h._coste(c); if (!m || t < m.k) m = { k: t, c, x, y, txt }; } }); return m; };
  const pon = o => { o.r = sitio(o); h.cajas.push(o.r.c); };
  F.forEach(pon); for (let v = 0; v < 2; v++) for (const o of F) { h.cajas.splice(h.cajas.indexOf(o.r.c), 1); pon(o); } // con todos puestos, cada uno busca otra vez
  for (const o of F) { h.toca(o.r.c.slice(0, 2), o.r.c.slice(2)); h.pon('textos', `<text x="${r1(o.r.x)}" y="${r1(o.r.y + 4.7)}" text-anchor="middle" class="${o.cls} de-${o.inc}">${tspan(o.r.txt)}</text>`); }
}
