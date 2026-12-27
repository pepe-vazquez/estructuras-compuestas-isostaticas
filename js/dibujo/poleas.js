// Poleas, anclajes del cable y cotas propias de los ejercicios de cables.
import { fmt, fmtL } from '../comun/numeros.js';
import { t } from '../i18n.js';
import { r1 } from './svg.js';
import { apoyo, cota } from './figuras.js';

const R = 12;
/** Rueda de la polea, con su eje. */
export function rueda(g, q) {
  g.pon('nudos', `<g class="ap"><circle class="apf" cx="${r1(q[0])}" cy="${r1(q[1])}" r="${R}"/></g>`);
  g.lineas.push([[q[0] - R, q[1]], [q[0] + R, q[1]], 4], [[q[0], q[1] - R], [q[0], q[1] + R], 4]); g.toca([q[0] - R, q[1] - R], [q[0] + R, q[1] + R]);
}
/** Las poleas del enunciado: sobre un punto del cable, al final de él o colgada de un nudo con su peso. */
export function pintaPoleas(g, m, T, pos) {
  for (const p of m.ej.poleas || []) {
    const q = T(pos(p.punto));
    if (p.cuelga) { // pende del nudo; el cable baja por los dos lados: uno al suelo, otro al peso
      const c = [q[0], q[1] + 34], yG = q[1] + 118, yP = q[1] + 76; g.linea('barras', q, c, 'ti', 3); rueda(g, c); eje(g, c);
      g.linea('barras', [c[0] - R, c[1]], [c[0] - R, yG], 'cb', 3); g.linea('barras', [c[0] + R, c[1]], [c[0] + R, yP], 'cb', 3);
      g.pon('barras', `<path class="cb" fill="none" d="M${r1(c[0] - R)} ${r1(c[1])}A${R} ${R} 0 0 1 ${r1(c[0] + R)} ${r1(c[1])}"/>`);
      const h = [...Array(6)].map((_, i) => `M${r1(c[0] - R - 15 + i * 6)} ${r1(yG)}l-5 7`).join(''); g.pon('barras', `<g class="ap"><path class="aps" d="M${r1(c[0] - R - 18)} ${r1(yG)}h36"/><path class="aph" d="${h}"/></g>`); g.caja(c[0] - R - 20, yG, c[0] - R + 18, yG + 8);
      g.flecha('fuerzas', [c[0] + R, yP], [c[0] + R, yP + 34], 'fp', 11); g.rotulo(p.peso, [c[0] + R, yP + 22], { cls: 'tp', dir: [1, 0], prio: 3 }); g.rotulo(p.ancla, [c[0] - R, yG - 8], { cls: 'tn', dir: [-1, 0], prio: 2, tam: 14.5 }); g.rotulo(t('polea'), c, { cls: 'tc', dir: [1, 0], sep: R + 4, prio: 3, tam: 12.5 });
    } else {
      if (p.sigue) { // el cable continúa hasta su anclaje
        const a = (p.angulo * Math.PI) / 180, P = pos(p.punto), e = T([P[0] + p.baja / Math.tan(a), P[1] - p.baja]), d = [Math.cos(a), Math.sin(a)]; g.linea('barras', q, e, 'cb', 3); apoyo(g, { tipo: 'fijo', punto: p.sigue }, e); eje(g, e); g.rotulo(p.sigue, e, { cls: 'tn', dir: [1, -0.4], tira: 9, prio: 2, tam: 14.5 });
        g.linea('cotas', q, [q[0] + 58, q[1]], 'ref', 1); arco(g, q, [1, 0], d, 44, `${fmt(p.angulo)}°`);
      }
      if (p.peso) { const x = q[0] + R, y = q[1] + 44; g.linea('barras', [x, q[1]], [x, y], 'cb', 3); g.flecha('fuerzas', [x, y], [x, y + 40], 'fp', 11); g.rotulo(p.peso, [x, y + 26], { cls: 'tp', dir: [1, 0], prio: 3 }); } // el cable baja por el otro lado con su peso
      rueda(g, q);
    }
  }
}
const eje = (g, q) => g.pon('nudos', `<circle class="art" cx="${r1(q[0])}" cy="${r1(q[1])}" r="3.6"/>`);
/** Ángulo entre dos direcciones de pantalla, con su valor. */
export function arco(g, q, u, v, r, txt) {
  const s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0, w = [u[0] + v[0], u[1] + v[1]], L = Math.hypot(...w) || 1, en = (d, k) => [q[0] + d[0] * k, q[1] + d[1] * k], a = en(u, r), b = en(v, r);
  g.pon('cotas', `<path class="ang" d="M${r1(a[0])} ${r1(a[1])}A${r} ${r} 0 0 ${s} ${r1(b[0])} ${r1(b[1])}"/>`); g.lineas.push([a, b, 1]);
  g.rotulo(txt, [0, 10, 22].map(d => en([w[0] / L, w[1] / L], r + d)), { cls: 'tc', dir: w, sep: 3, prio: 2.2, tam: 12.5 });
}
/** Ángulos entre barras, rectas de nivel y distancias horizontales sueltas. */
export function cotasPropias(g, m, C, T, pos) {
  for (const { en, de, a } of C.angulos || []) { const q = T(pos(en)), u = k => { if (k === 'abajo') return [0, 1]; if (k === 'izquierda') return [-1, 0]; const w = T(pos(k)), d = [w[0] - q[0], w[1] - q[1]], L = Math.hypot(...d); return [d[0] / L, d[1] / L]; }, U = u(de), V = u(a), ang = Math.acos(U[0] * V[0] + U[1] * V[1]);
    if (['abajo', 'izquierda'].includes(a)) g.linea('cotas', q, [q[0] + V[0] * 46, q[1] + V[1] * 46], 'ref', 1);
    if (Math.abs(ang - Math.PI / 2) < 1e-6) { const e = (i, j) => `${r1(q[0] + (U[0] * i + V[0] * j) * 13)} ${r1(q[1] + (U[1] * i + V[1] * j) * 13)}`; g.pon('cotas', `<path class="ang" d="M${e(1, 0)}L${e(1, 1)}L${e(0, 1)}"/>`); continue; } // ángulo recto, con su símbolo
    arco(g, q, U, V, 28 + (C.angulos.filter(z => z.en === en).findIndex(z => z.de === de && z.a === a) % 2) * 12, `${fmt((ang * 180) / Math.PI)}°`); }
  for (const [a, b] of C.nivel || []) g.linea('cotas', T(pos(a)), T(pos(b)), 'accion', 0.5);
}
export function cotaSuelta(g, c, T, pos) {
  const a = T(pos(c.de)), b = T(pos(c.a)), h = c.y != null; cota(g, a, b, h ? 'h' : 'v', T(h ? [0, c.y] : [c.x, 0])[h ? 1 : 0], c.texto || fmtL(Math.abs(pos(c.de)[h ? 0 : 1] - pos(c.a)[h ? 0 : 1])));
}
