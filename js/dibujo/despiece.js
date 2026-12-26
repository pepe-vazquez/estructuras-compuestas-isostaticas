// La estructura dividida en lo que se puede aislar: subestructuras, nudos y cortes.
// Cada opción es una zona del dibujo que se pulsa, con su etiqueta de incógnitas y ecuaciones.
import { Lienzo, ajustar, esc, html, largo, r1 } from './svg.js';
import { apoyo, articulacion, carrito, mapa } from './figuras.js';
import { caja, posiciones, simbolo } from './esquema.js';
import { recorrido } from '../modelo/cable.js';

const RESTO = 0.3; // parte que se dibuja de una barra cortada
const suma = (p, d) => [p[0] + d[0], p[1] + d[1]];
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

/** Lo que se lee en una opción. b: balance de incógnitas y ecuaciones. */
export const leeOpcion = (nombre, b) => `${nombre}: ${b.inc.length ? `${plural(b.inc.length, 'incógnita', 'incógnitas')} (${b.inc.join(', ')}), ${plural(b.ecuaciones, 'ecuación', 'ecuaciones')}` : 'todo conocido'}`;

/** Figuras del ejercicio: la principal y, si los hay, los nudos y los cortes de una subestructura. */
export function figuras(m, sol) {
  const d = m.ej.separa || {}, de = t => sol.lista.filter(S => t.includes(S.tipo)), subs = de(['cuerpo', 'celosia', 'cable']), nudos = de(['nudo']);
  const dentro = S => m.celosias.some(c => c.puntos.includes(S.puntos[0])), F = [{ titulo: '', marco: true, enlaces: true, grupos: [...subs.map(S => ({ S, d: d[S.id] || [0, 0] })), ...nudos.filter(S => !dentro(S)).map(S => ({ S, d: [0, 0] }))] }];
  for (const c of de(['celosia'])) { const suyos = nudos.filter(S => c.puntos.includes(S.puntos[0]) && dentro(S)); if (suyos.length) F.push({ titulo: `Nudos de ${c.varias ? `la ${c.nombre}` : 'la celosía'}`, grupos: [{ S: c, d: [0, 0], fondo: true }, ...suyos.map(S => ({ S, d: [0, 0] }))] }); }
  const cortes = new Map(); for (const S of de(['corte'])) cortes.set(S.corte.join(), [...(cortes.get(S.corte.join()) || []), S]);
  for (const l of cortes.values()) F.push({ titulo: `Corte de ${l[0].celosia} por ${l[0].corte.slice(0, -1).join(', ')} y ${l[0].corte.at(-1)}`, corte: l[0].corte, grupos: l.map(S => ({ S, d: [S.id.endsWith('izq') ? -0.6 : 0.6, 0] })) });
  const cc = de(['corte-cable']); if (cc.length) F.push({ titulo: `Corte del cable en ${cc[0].corte.punto}`, cable: cc, grupos: cc.map(S => ({ S, d: [0, 0] })) });
  return F;
}

/**
 * Dibuja una figura. datos(S): { nombre, b }; elegida: lo que está aislado ahora;
 * breve: etiquetas sin la lista de incógnitas, para pantallas estrechas.
 */
export function despiece(m, sol, fig, { ancho = 700, altoMax = 300, datos, elegida = null, breve = false }) {
  const pos = posiciones(m, null), casa = k => fig.grupos.find(g => g.S.tipo !== 'nudo' && g.S.puntos.includes(k)), mov = g => { const f = k => suma(pos(k), g.d); f.croquis = pos.croquis; return f; };
  // un apoyo suelto se mueve con la subestructura a la que llega su biela
  const suelto = (k, z) => suma(pos(k), casa(k)?.d || casa(z.puntos.find(q => q !== k))?.d || [0, 0]);
  const enlaces = fig.enlaces ? m.sueltas.filter(z => !fig.grupos.some(o => o.S.piezas.includes(z.id) && o.S.tipo !== 'nudo')) : [], mundo = [...fig.grupos.flatMap(g => g.S.puntos.map(mov(g))), ...enlaces.flatMap(z => z.puntos.map(k => suelto(k, z)))];
  if (fig.cable) { const w = fig.cable.length > 1 ? 40 : 0; fig.sep = w; if (!w) mundo.push(pos(fig.cable[0].corte.sig)); }
  const etiqueta = S => { const { nombre, b } = datos(S), l = b.inc.length ? (breve ? [plural(b.inc.length, 'incógnita', 'incógnitas'), plural(b.ecuaciones, 'ecuación', 'ecuaciones')] : [`${plural(b.inc.length, 'incógnita', 'incógnitas')}, ${plural(b.ecuaciones, 'ecuación', 'ecuaciones')}`]) : ['todo conocido'];
    const inc = breve || !b.inc.length ? '' : b.inc.join(', '); return { nombre, l, inc, lee: leeOpcion(nombre, b), w: Math.max(nombre.length * 7.7, ...l.map(t => t.length * 7.1), largo(inc) * 7.6) + 20, h: Math.max(58, 28 + l.length * 17 + (inc ? 18 : 0)) }; };
  return ajustar(ancho, caja(mundo), k => {
    const g = new Lienzo(), T = mapa(k), ops = [];
    const zona = (S, dentro, cls = '') => { const e = etiqueta(S); return `<g class="op${S.id === elegida ? ' sel' : ''}${cls}" data-parte="${esc(S.id)}" role="button" tabindex="0"${S.id === elegida ? ' aria-current="true"' : ''} aria-label="${esc(e.lee.replace(/_/g, ' '))}">${dentro}</g>`; };
    const cartel = (e, x, y) => `<rect class="car" x="${r1(x)}" y="${r1(y)}" width="${r1(e.w)}" height="${e.h}" rx="8"/>${[[e.nombre, 'cn'], ...e.l.map(t => [t, 'cl']), ...(e.inc ? [[e.inc, 'ci']] : [])].map(([t, c], i) => `<text class="${c}" x="${r1(x + 10)}" y="${r1(y + 19 + i * 17 + (i ? 1 : 0))}">${sub(t)}</text>`).join('')}`;
    // bielas y tirantes que unen las subestructuras: se dibujan aparte
    for (const z of enlaces) { const [a, b] = z.puntos.map(q => T(suelto(q, z))), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], [s, t] = z.puntos.map(q => (casa(q) ? 11 : 0)), A = [a[0] + u[0] * s, a[1] + u[1] * s], B = [b[0] - u[0] * t, b[1] - u[1] * t];
      g.linea('barras', A, B, z.clase === 'tirante' ? 'ti' : 'bi', 2); articulacion(g, A); articulacion(g, B);
      z.puntos.forEach((q, i) => { if (!casa(q) && m.apoyo(q)) { apoyo(g, m.apoyo(q), i ? b : a); g.rotulo(q, i ? b : a, { cls: 'tn', dir: [-1, -0.4], sep: 7, prio: 2, tam: 14.5 }); } }); }
    if (fig.sep) { const q = T(pos(fig.cable[0].corte.punto)); g.linea('fondo', [q[0], q[1] - 40], [q[0], q[1] + 40], 'corte', 2); }
    else if (fig.cable) { const { punto, sig } = fig.cable[0].corte, q = T(pos(punto)); g.linea('barras', q, T(pos(sig)), 'cb cro apagada', 2); g.linea('fuerzas', [q[0] + 9, q[1] - 26], [q[0] + 9, q[1] + 30], 'corte', 2); g.rotulo(sig, T(pos(sig)), { cls: 'tn mut', dir: [1, -1], tam: 14.5 }); }
    if (fig.corte) { const c = fig.corte.map(b => m.pieza(b).puntos.map(pos)).map(([a, b]) => T([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])).sort((a, b) => a[1] - b[1]), x = c.reduce((s, p) => s + p[0], 0) / c.length; g.linea('fondo', [x, c[0][1] - 24], [x, c.at(-1)[1] + 24], 'corte', 2); }
    for (const o of fig.grupos) {
      const { S } = o, p0 = mov(o), w = fig.sep ? ((S.corte.lado === 'izq' ? -0.5 : 0.5) * fig.sep) / k : 0, p = Object.assign(q => suma(p0(q), [w, 0]), { croquis: p0.croquis }), s = new Lienzo(), segs = [];
      if (S.tipo === 'nudo') { const q = T(p(S.puntos[0])); o.cerca = [[q, q]]; s.pon('fondo', `<circle class="halo" cx="${r1(q[0])}" cy="${r1(q[1])}" r="17"/><circle class="aro" cx="${r1(q[0])}" cy="${r1(q[1])}" r="17"/><circle class="toca" cx="${r1(q[0])}" cy="${r1(q[1])}" r="24"/>`); s.lineas.push([[q[0] - 17, q[1]], [q[0] + 17, q[1]], 3], [[q[0], q[1] - 17], [q[0], q[1] + 17], 3]); s.toca([q[0] - 17, q[1] - 17], [q[0] + 17, q[1] + 17]); }
      else {
        s.dibujadas = new Set(S.piezas);
        for (const id of S.piezas) { const z = m.pieza(id), ks = z.puntos.filter(q => S.puntos.includes(q)); for (let i = 1; i < ks.length; i++) if (z.clase === 'cable') { const l = recorrido(m, z, ks[i - 1], ks[i], p).map(T); l.slice(1).forEach((q, j) => segs.push([l[j], q, pos.croquis ? 'cb cro' : 'cb'])); } else segs.push([T(p(ks[i - 1])), T(p(ks[i])), z.clase === 'tirante' ? 'ti' : m.bielas.includes(z) ? 'bi' : 'ba']); }
        for (const id of (S.tipo === 'corte' && S.corte) || []) { const z = m.pieza(id), a = z.puntos.find(q => S.puntos.includes(q)), A = p(a), B = p(z.puntos.find(q => q !== a)), t = Math.min(0.45, Math.max(RESTO, 17 / (k * Math.hypot(B[0] - A[0], B[1] - A[1])))); segs.push([T(A), T([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]), 'bi cor']); }
        const l = (cls, [a, b]) => `<line class="${cls}" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`;
        if (!o.fondo) s.pon('fondo', segs.map(x => l('halo', x)).join(''));
        for (const [a, b, c] of segs) s.linea('barras', a, b, c + (o.fondo ? ' apagada' : ''), 3);
        for (const q of S.puntos) { if (m.apoyo(q)) apoyo(s, m.apoyo(q), T(p(q))); if (S.tipo.endsWith('cable') && (q === S.puntos[0] || q === S.puntos.at(-1))) articulacion(s, T(p(q))); else simbolo(s, m, q, T, p); const c = m.contacto(q); if (c?.de === S.id) carrito(s, T(p(q)), c.eje === 'x' ? [Math.sign(m.pos(S.puntos.find(w => w !== q))[0] - m.pos(q)[0]) || 1, 0] : [0, -1]); }
        if (!o.fondo) s.pon('nudos', segs.map(x => l('toca', x)).join('')); o.cerca = segs.filter(x => !x[2].endsWith('cor'));
      }
      const c = S.puntos.reduce((a, q) => { const w = T(p(q)); return [a[0] + w[0] / S.puntos.length, a[1] + w[1] / S.puntos.length]; }, [0, 0]);
      const centro = S.tipo === 'nudo' ? T(caja3(mundo)) : c;
      if (!(S.tipo === 'nudo' && casa(S.puntos[0]))) for (const q of S.puntos) { const w = T(p(q)); g.rotulo(q, w, { cls: 'tn', tira: 9, dir: [w[0] - centro[0] || 0.1, w[1] - centro[1] || 0.1], sep: S.tipo === 'nudo' || fig.grupos.some(z => z.S.tipo === 'nudo' && z.S.puntos[0] === q) ? 19 : 7, prio: 2, tam: 14.5 }); }
      g.lineas.push(...s.lineas); g.cajas.push(...s.cajas); g.toca(s.ext.slice(0, 2), s.ext.slice(2));
      const cuerpo = Object.values(s.capas).flat().join(''); if (o.fondo) g.pon('barras', cuerpo); else ops.push({ S, cuerpo, cerca: o.cerca, medio: c[0] });
    }
    g.coloca(); const letras = g.capas.textos.splice(0), ext = [...g.ext];
    // cada etiqueta, en el hueco libre más cercano a lo suyo
    const reparte = (orden, paso = 1) => { const ini = [g.lineas.length, g.cajas.length, [...g.ext]], puestos = [], sitios = []; let peor = 0, total = 0; for (const o of orden) {
      const e = etiqueta(o.S), ala = ancho >= 560 ? e.w + 16 : 30, R = [Math.min(ext[0] - ala, ext[2] - e.w), ext[1] - e.h - 14, Math.max(ext[2] + ala, ext[0] + e.w), ext[3] + e.h + 14]; let mj = null;
      const otras = ops.filter(q => q !== o).flatMap(q => q.cerca);
      for (let y = R[1]; y <= R[3] - e.h + 1; y += 7 * paso) for (let x = R[0]; x <= R[2] - e.w + 1; x += 9 * paso) {
        const c = [x, y, x + e.w, y + e.h], f = d => d.reduce((a, [p, q]) => { const z = cerca(c, p, q); return z.d < a.d ? z : a; }, { d: 1e9 }), n = f(o.cerca), fuera = Math.max(0, g.ext[0] - x) + Math.max(0, x + e.w - g.ext[2]) + 0.4 * (Math.max(0, g.ext[1] - y) + Math.max(0, y + e.h - g.ext[3])), cruza = [...Array(9)].some((_, i) => { const z = [n.w[0] + ((n.p[0] - n.w[0]) * i) / 9, n.w[1] + ((n.p[1] - n.w[1]) * i) / 9]; return puestos.some(q => z[0] > q[0] - 3 && z[0] < q[2] + 3 && z[1] > q[1] - 3 && z[1] < q[3] + 3); }), base = (cruza ? 150 : 0) + Math.max(0, n.d - 10) * 1.6 + fuera * (ancho >= 560 ? 0.12 : 0.45) + Math.abs(x + e.w / 2 - o.medio) * 0.12 + Math.max(0, n.d + 14 - f(otras).d) * 2;
        if (mj && base >= mj.s) continue; const s = base + g._coste(c, 3) * 3; if (!mj || s < mj.s) mj = { s, c, n };
      }
      g.caja(...mj.c); puestos.push(mj.c); const { p, w, d } = mj.n; if (d > 3) g.lineas.push([w, p, 3]); peor = Math.max(peor, mj.s); total += mj.s; sitios.push({ o, e, mj });
    } g.lineas.length = ini[0]; g.cajas.length = ini[1]; g.ext = ini[2]; return { peor, total, sitios }; };
    // si alguna queda lejos o mal, se prueba a colocar antes cada una de las otras
    let mejor = reparte(ops); if (mejor.peor > 70 && ops.length > 1) { let otro = null; for (const o of [ops.slice().reverse(), ...ops.slice(1).map(q => [q, ...ops.filter(z => z !== q)])]) { const r = reparte(o, 2); if (!otro || r.total < otro.total) otro = { total: r.total, o }; }
      const r = reparte(otro.o); if (r.total < mejor.total - 5) mejor = r; }
    for (const { o, e, mj } of mejor.sitios.sort((a, b) => ops.indexOf(a.o) - ops.indexOf(b.o))) { const { p, w, d } = mj.n; g.caja(...mj.c);
      g.pon('textos', zona(o.S, `${o.cuerpo}${d > 3 ? `<line class="une" x1="${r1(w[0])}" y1="${r1(w[1])}" x2="${r1(p[0])}" y2="${r1(p[1])}"/>` : ''}${cartel(e, mj.c[0], mj.c[1])}`));
    }
    if (fig.marco) { const S = sol.por('completa'), e = etiqueta(S), [x, y, X, Y] = [g.ext[0] - 14, g.ext[1] - 12, Math.max(g.ext[2] + 14, g.ext[0] - 14 + e.w), g.ext[3] + 14]; g.caja(x, y - e.h, X, Y);
      const r = c => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(X - x)}" height="${r1(Y - y)}" rx="10"/>`; g.capas.textos.unshift(zona(S, `${r('halo')}${r('mar')}${r('toca')}${cartel(e, x, y - e.h)}`, ' todo')); }
    g.pon('textos', `<g class="mudo">${letras.join('')}</g>`);
    const s = g.svg(fig.titulo || 'La estructura, dividida en lo que se puede aislar', 'desp'); return { ...s, svg: s.svg.replace('role="img"', 'role="group"') };
  }, { altoMax, margen: 60, minimo: 12 });
}
const sub = t => html(t).replace(/<sub>(.*?)<\/sub>/g, '<tspan class="sb" dy="4">$1</tspan><tspan dy="-4">\u200b</tspan>');
const caja3 = ps => { const x = ps.map(p => p[0]), y = ps.map(p => p[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2]; };
/** Distancia de una caja a un segmento, con los dos puntos más próximos. */
function cerca(c, a, b) {
  let m = { d: 1e9 }; for (let i = 0; i <= 12; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / 12, a[1] + ((b[1] - a[1]) * i) / 12], w = [Math.min(Math.max(p[0], c[0]), c[2]), Math.min(Math.max(p[1], c[1]), c[3])], d = Math.hypot(p[0] - w[0], p[1] - w[1]); if (d < m.d) m = { d, p, w }; } return m;
}
