// Dibujos de la estructura y de los sólidos libres. Lee los mismos términos que
// la ecuación escrita: si una fuerza no entra en ella, aquí queda apagada; si
// hay un brazo, se acota ese brazo y no otro.
import { fmt, fmtL, fmtAng, esCero, resta, unidad } from '../comun/numeros.js';
import { t as tr } from '../i18n.js';
import { Lienzo, ajustar, r1 } from './svg.js';
import { pintaAxiles, pintaReacciones } from './resultados.js';
import { arco, cotaSuelta, cotasPropias, pintaPoleas, rueda } from './poleas.js';
import { recorrido } from '../modelo/cable.js';
import { CARRO, anguloApoyo, apoyo, articulacion, bajoCable, carrito, cota, giro, ladoLibre, mapa, monigote, ordinario, repartida } from './figuras.js';

export const caja = ps => { const x = ps.map(p => p[0]), y = ps.map(p => p[1]); return [Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]; };
const L_F = 46, CORTE = 0.3; // largo de las flechas y parte dibujada de una barra cortada

// --- carritos entre dos barras: la que rueda se separa lo justo para que quepa el símbolo ---
const parteDe = (m, c) => m.partes.find(p => p.id === c.de);
const ambas = (m, c, set) => { const p = parteDe(m, c).piezas; return p.some(i => set.has(i)) && m.deParte(c.punto).some(q => q.id !== c.de && q.piezas.some(i => set.has(i))); };
/** Barra que rueda, su otro extremo y cómo se separa: en su misma dirección («corta»), sobre una ménsula o levantando toda la pieza. */
function rodadura(m, c) {
  const z = m.piezas.find(q => parteDe(m, c).piezas.includes(q.id) && q.puntos.includes(c.punto)), i = z.puntos.indexOf(c.punto), o = z.puntos[i ? i - 1 : 1], d = unidad(resta(m.pos(o), m.pos(c.punto))), e = c.eje === 'x' ? 0 : 1;
  return { z, o, d, modo: esCero(d[1 - e]) ? 'corta' : esCero(d[e]) ? 'mensula' : 'sube', u: e ? [0, Math.sign(d[1]) || 1] : [Math.sign(d[0]) || 1, 0] };
}
function extremos(m, z, i, T, pos, set) {
  const q = [T(pos(z.puntos[i - 1], z.id)), T(pos(z.puntos[i], z.id))];
  for (const c of m.ej.contactos || []) { const n = [z.puntos[i - 1], z.puntos[i]].indexOf(c.punto); if (n < 0 || !ambas(m, c, set)) continue; const r = rodadura(m, c); if (r.z !== z || r.modo === 'sube') continue;
    const w = r.modo === 'corta' ? CARRO : 7; q[n] = [q[n][0] + r.d[0] * w, q[n][1] - r.d[1] * w]; }
  return q;
}
function pintaContacto(g, m, c, T, pos) {
  const r = rodadura(m, c), q = T(pos(c.punto)), u = [r.u[0], -r.u[1]];
  if (r.modo !== 'mensula') return carrito(g, [q[0] + u[0] * CARRO, q[1] + u[1] * CARRO], u);
  const s = Math.sign(r.d[0]), y = q[1] + 13; // la viga que apoya se prolonga por debajo
  g.pon('barras', `<path class="men" d="M${r1(q[0])} ${r1(q[1])}V${r1(y + 2)}H${r1(q[0] + s * 30)}"/>`); g.pon('nudos', `<g class="ap">${[12, 22].map(d => `<circle class="apf" cx="${r1(q[0] + s * d)}" cy="${r1(q[1] + 7.6)}" r="4.2"/>`).join('')}</g>`);
  g.caja(Math.min(q[0], q[0] + s * 30), q[1], Math.max(q[0], q[0] + s * 30), y + 4);
}
const enLinea = f => f.reparto && f.reparto.carga.medida !== 'proyeccion' && esCero(f.reparto.t[0] * f.u[1] - f.reparto.t[1] * f.u[0]); // carga según la barra
/** Barras y nudos de las piezas dadas. */
function piezas(g, m, ids, T, pos, { fantasma = false } = {}) {
  const set = new Set(ids); g.dibujadas = set;
  for (const z of m.piezas) if (set.has(z.id)) for (let i = 1; i < z.puntos.length; i++) {
    const cls = fantasma ? 'bf' : z.clase === 'cable' ? (pos.croquis ? 'cb cro' : 'cb') : z.clase === 'tirante' ? 'ti' : m.bielas.includes(z) ? 'bi' : 'ba';
    if (z.bajo) { const l = recorrido(m, z, z.puntos[i - 1], z.puntos[i], pos).map(T); l.slice(1).forEach((p, j) => g.linea('barras', l[j], p, cls, 3)); continue; }
    const [a, b] = extremos(m, z, i, T, pos, set); g.linea('barras', a, b, cls, 3);
    if (z.dato && !z.dato.callado && !fantasma && !pos.mini) g.rotulo(`${z.dato.nombre} = ${fmt(z.dato.valor)} kN`, [0.5, 0.35, 0.65].map(f => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]), { cls: 'tp', dir: [b[1] - a[1], a[0] - b[0]], prio: 3 });
  }
  for (const c of m.ej.contactos || []) if (ambas(m, c, set)) pintaContacto(g, m, c, T, pos);
}
/**
 * Símbolo de un nudo: círculo si es una articulación, punto si no. Cuando una pieza sigue entera y
 * otra se articula en ella, el círculo va al lado, sobre la que llega: la pieza no se corta.
 */
export function simbolo(g, m, k, T, pos) {
  const q = T(pos(k)), c = m.contacto(k), z = m.piezas.filter(p => p.puntos.includes(k) && !(c && !m.deParte(k).find(w => w.id !== c.de).piezas.includes(p.id))), s = (m.ej.soldados || []).find(p => p.punto === k);
  const sigue = z.filter(p => p.clase !== 'cable' && (p.puntos.indexOf(k) > 0 && p.puntos.at(-1) !== k || s?.piezas.includes(p.id))), llegan = z.filter(p => !sigue.includes(p));
  if (['empotramiento', 'guia'].includes(m.apoyo(k)?.tipo) && !llegan.some(p => m.bielas.includes(p))) return; // la barra llega entera al apoyo
  if (c) return ordinario(g, q);
  if (new Set(sigue.map(p => m.partes.find(w => w.piezas.includes(p.id))?.id)).size > 1) return articulacion(g, q); // dos barras continuas que se cruzan articuladas
  if (sigue.length) {
    ordinario(g, q);
    for (const p of llegan) { const o = p.puntos[p.puntos.indexOf(k) + (p.puntos[0] === k ? 1 : -1)], w = T(pos(o)), d = Math.hypot(w[0] - q[0], w[1] - q[1]); if (g.dibujadas?.has(p.id)) articulacion(g, [q[0] + ((w[0] - q[0]) / d) * 8, q[1] + ((w[1] - q[1]) / d) * 8]); }
  } else if (z.length === 1 && !m.apoyo(k)) ordinario(g, q); else articulacion(g, q);
}
export function nudos(g, m, ks, T, pos, centro) {
  const c = ks.reduce((a, k) => { const p = T(pos(k)); return [a[0] + p[0] / ks.length, a[1] + p[1] / ks.length]; }, [0, 0]);
  for (const k of ks) { const q = T(pos(k)); simbolo(g, m, k, T, pos); g.rotulo(k, q, { cls: k === centro ? 'tn mptt' : 'tn', tira: 9, dir: [q[0] - c[0] || 0.1, q[1] - c[1] || 0.1], sep: k === centro ? 11 : 7, prio: 2, tam: 14.5 }); }
}
/** Posiciones, con la forma calculada del cable si ya se conoce. */
export const posiciones = (m, forma, k = 0) => {
  // con la escala k, las piezas que ruedan sobre un carrito se levantan; el punto común sigue en la barra que las sostiene
  const alza = k ? (m.ej.contactos || []).map(c => ({ c, ...rodadura(m, c) })).filter(r => r.modo === 'sube').map(r => ({ ids: parteDe(m, r.c).piezas, solo: parteDe(m, r.c).puntos.filter(q => q !== r.c.punto), v: r.u.map(w => (w * CARRO) / k) })) : [];
  const f = (p, z) => { const q = (forma && forma[p]) || m.pos(p), a = alza.find(r => (z ? r.ids.includes(z) : r.solo.includes(p))); return a ? [q[0] + a.v[0], q[1] + a.v[1]] : q; };
  f.croquis = m.formaLibre && !forma; return f;
};

/** La estructura del enunciado, con apoyos, cargas y cotas. */
export function estructura(m, { ancho = 700, forma = null, mini = false, res = null, marco = null } = {}) {
  // res: { fuerzas, valores, axiles } ya obtenidos. marco: el dibujo con todos los resultados, para que nada se mueva al ir apareciendo
  const pos0 = posiciones(m, forma), ks = Object.keys(m.ej.puntos);
  const pinta = k => {
    const g = new Lienzo(), T = mapa(k), pos = Object.assign(posiciones(m, forma, mini ? 0 : k), { mini });
    piezas(g, m, m.piezas.map(z => z.id), T, pos); if (res) pintaAxiles(g, res.axiles, T, pos);
    if (mini) return g.svg(m.ej.titulo, 'mini');
    g.puntos = ks.map(q => T(pos(q)));
    for (const a of m.ej.apoyos) apoyo(g, a, T(pos(a.punto)));
    pintaPoleas(g, m, T, pos);
    for (const c of m.ej.cargas) if (c.tipo === 'repartida') repartida(g, m, c, T, { pos, debajo: c.debajo, entero: true });
    for (const a of m.ej.apoyos) anguloApoyo(g, a, T(pos(a.punto)));
    for (const c of m.ej.cargas) if (c.tipo === 'momento') g.rotulo(`${c.nombre} = ${fmt(Math.abs(c.M))} kN·m`, giro(g, T(pos(c.punto)), Math.sign(c.M), 'fp'), { cls: 'tp', dir: [0.3, -1], prio: 3 });
    for (const c of m.ej.cargas) if (c.tipo === 'puntual' && c.F[0]) { const q = T(pos(c.punto)), v = Math.hypot(...c.F), u = [c.F[0] / v, -c.F[1] / v], a = [q[0] - u[0] * (5 + L_F), q[1] - u[1] * (5 + L_F)], b = [q[0] - u[0] * 5, q[1] - u[1] * 5], w = [q[0] + u[0] * 7, q[1] + u[1] * 7], f = [q[0] + u[0] * (7 + L_F), q[1] + u[1] * (7 + L_F)];
      const co = (s, t) => g._coste([Math.min(s[0], t[0]) - 6, Math.min(s[1], t[1]) - 6, Math.max(s[0], t[0]) + 6, Math.max(s[1], t[1]) + 6]), hacia = co(a, b) <= co(w, f) + 20, [s, t] = hacia ? [a, b] : [w, f], l = hacia ? s : t; // llega al nudo o, si no cabe, sale de él
      g.flecha('fuerzas', s, t, 'fp', 11); g.rotulo(`${c.nombre} = ${fmt(v)} kN`, [l, [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2]], { cls: 'tp', dir: c.F[1] ? [1, 0.2] : [0, -1], prio: 3 }); }
    for (const c of m.ej.cargas) if (c.tipo === 'puntual' && !c.F[0] && !c.polea) { const q = T(pos(c.punto)), u = Math.sign(-c.F[1]); // vertical hacia abajo
      const sale = c.incognita ? res?.valores.get(c.nombre) : null; let cuelga = !c.arriba && ([...m.cables, ...m.piezas.filter(z => z.clase === 'tirante')].some(z => z.puntos.includes(c.punto)) || m.ej.cargas.some(r => r.tipo === 'repartida' && r.hasta === c.punto && r.medida === 'barra') || m.celosias.some(z => z.puntos.includes(c.punto)));
      const tapa = m.celosias.some(z => z.puntos.includes(c.punto)) && ((s, t) => g._coste([q[0] - 6, s, q[0] + 6, t])), sube = u > 0 && tapa && tapa(q[1] - 48, q[1] - 8) < tapa(q[1] + 8, q[1] + 48); if (sube) cuelga = false; // si por debajo hay una barra, la carga llega desde arriba
      const a = cuelga ? [q[0], q[1] + 5] : [q[0], q[1] - 5 - L_F * u], b = cuelga ? [q[0], q[1] + 5 + L_F * u] : [q[0], q[1] - 5];
      g.flecha('fuerzas', a, b, 'fp', 11); g.rotulo(c.incognita && sale == null ? c.nombre : `${c.nombre} = ${fmt(sale ?? Math.abs(c.F[1]))} kN`, cuelga ? [b[0], b[1] - 8] : [a[0], a[1] + 8], { cls: sale == null ? 'tp' : 'tk', dir: [1, 0.2], prio: 3 }); }
    if (res) pintaReacciones(g, res.fuerzas, res.valores, T, pos);
    cotasPropias(g, m, m.ej.cotas || {}, T, pos); nudos(g, m, ks, T, pos); g.coloca(); if (marco) g.toca(marco.antes.slice(0, 2), marco.antes.slice(2)); const antes = [...g.ext];
    const C = m.ej.cotas || {}, [x0, y0, x1, y1] = g.ext, P = T;
    // la altura de una pieza levantada sobre un carrito se acota donde está dibujada
    const Y = v => { const p = ks.find(q => Math.abs(m.pos(q)[1] - v) < 1e-6 && Math.abs(pos(q)[1] - m.pos(q)[1]) > 1e-6); return p && !ks.some(q => q !== p && !forma && Math.abs(m.pos(q)[1] - v) < 1e-6 && Math.abs(pos(q)[1] - m.pos(q)[1]) < 1e-6) ? pos(p)[1] : v; };
    const cad = (vs, eje, niv, desde) => vs.slice(1).forEach((v, i) => cota(g, eje === 'h' ? [P([vs[i], 0])[0], desde] : [desde, P([0, Y(vs[i])])[1]], eje === 'h' ? [P([v, 0])[0], desde] : [desde, P([0, Y(v)])[1]], eje, niv, fmtL(v - vs[i])));
    if (C.abajo) cad(C.abajo, 'h', y1 + 26, y1 + 10); if (C.arriba) cad(C.arriba, 'h', y0 - 16, y0 - 2);
    if (C.derecha) cad(C.derecha, 'v', x1 + 26, x1 + 12); if (C.izquierda) cad(C.izquierda, 'v', x0 - 22, x0 - 6);
    for (const c of C.sueltas || []) cotaSuelta(g, c, T, pos);
    g.coloca(); if (marco) g.toca(marco.ext.slice(0, 2), marco.ext.slice(2)); return Object.assign(g.svg(`${m.ej.titulo}. ${m.ej.enunciado}`), { k, antes, ext: [...g.ext] });
  };
  return marco ? pinta(marco.k) : ajustar(ancho, caja(ks.map(q => pos0(q))), pinta, { altoMax: mini ? 60 : 420, margen: mini ? 40 : 150, minimo: mini ? 2 : 20 });
}

/**
 * Sólido libre. ec: ecuación que se plantea (opcional). valor(id): lo conocido.
 * real: dibuja cada fuerza en su sentido real y con valor positivo.
 */
export function solidoLibre(m, S, { ec = null, valor = () => null, ancho = 620, forma = null, real = false, brazos = true, cotaX = '', alt = '' } = {}) {
  const pos0 = posiciones(m, forma), O = ec?.tipo === 'M' ? ec.centro : null;
  const usa = f => !ec || ec.terminos.some(t => t.f === f);
  const extra = O && !S.puntos.includes(O) ? [O] : [];
  const nudo = S.tipo === 'nudo';
  const mundo = [...S.puntos, ...extra].map(q => pos0(q)); for (const t of ec?.terminos || []) if (t.arm) mundo.push(t.arm.p);
  return ajustar(ancho, nudo ? [1, 1] : caja(mundo), k => {
    const kr = Math.max(...caja(mundo)) > 30 ? 99 : k, g = new Lienzo(), T = mapa(k), alza = S.tipo === 'completa' ? 26 : 62, pos = posiciones(m, forma, S.tipo === 'completa' ? k : 0);
    if (S.tipo === 'corte-cable') { const z = m.pieza(S.piezas[0]), s = S.corte.lado === 'izq' ? 1 : -1; for (let i = 1; i < S.puntos.length; i++) { const l = recorrido(m, z, S.puntos[i - 1], S.puntos[i], pos).map(T); l.slice(1).forEach((p, j) => g.linea('barras', l[j], p, pos.croquis ? 'cb cro' : 'cb', 1.6)); }
      const q = T(pos(S.corte.punto)); g.linea('fondo', [q[0] + 9 * s, q[1] - 26], [q[0] + 9 * s, q[1] + 30], 'corte', 1); if (!S.corte.bajo) { g.flecha('fuerzas', q, [q[0] + 44 * s, q[1]], 'fu apagada'); g.rotulo(`T_${S.corte.punto}`, [q[0] + 44 * s, q[1]], { cls: 'tu apagada', dir: [s, 0] }); } }
    else if (S.polea) { rueda(g, T(pos(S.puntos[0]))); g.linea('cotas', T(pos(S.puntos[0])), [T(pos(S.puntos[0]))[0] + 70, T(pos(S.puntos[0]))[1]], 'ref', 0); arco(g, T(pos(S.puntos[0])), [1, 0], [Math.cos(S.polea), Math.sin(S.polea)], 40, fmtAng(S.polea)); }
    else if (!nudo) piezas(g, m, S.piezas, T, pos);
    if (S.tipo === 'corte') for (const b of S.corte) { const z = m.pieza(b), a = z.puntos.find(q => S.puntos.includes(q)), o = z.puntos.find(q => q !== a), A = pos(a), B = pos(o); g.linea('barras', T(A), T([A[0] + (B[0] - A[0]) * CORTE, A[1] + (B[1] - A[1]) * CORTE]), 'bi', 1.6);
      if (ec) g.linea('fondo', T(A), T(B), 'accion', 0.7); }
    const R = S.fuerzas.filter(f => f.reparto), cargas = new Set(R.flatMap(f => f.reparto.cargas || [f.reparto.carga]));
    for (const c of cargas) repartida(g, m, c, T, { alza, pos, debajo: c.debajo && S.tipo === 'completa', solo: S.tipo === 'corte-cable' ? S.puntos.slice(1).map((k, i) => S.puntos[i] + k) : null });
    if (S.tipo === 'completa') for (const a of m.ej.apoyos) if (a.tipo === 'guia' || a.tipo === 'empotramiento') ordinario(g, T(pos(a.punto)));
    // punto de aplicación de un término, levantado si su pieza rueda sobre un carrito
    const brz = t => { const p = t.f.reparto?.a || t.f.punto; if (!p || S.tipo !== 'completa') return T(t.arm.p); const a = pos0(p), b = pos(p, t.f.reparto?.carga.pieza); return T([t.arm.p[0] + b[0] - a[0], t.arm.p[1] + b[1] - a[1]]); };
    // --- flechas: se elige el lado que deja libre la figura ---
    const L0 = nudo ? 92 : L_F;
    const F = S.fuerzas.map(f => { const v = f.inc ? valor(f.inc) : f.valor, sg = real && f.inc && v < 0 ? -1 : 1; return { f, v, u: [f.u[0] * sg, -f.u[1] * sg] }; });
    const nulas = [];
    for (const o of F.slice().sort((a, b) => (b.f.axil ? 1 : 0) - (a.f.axil ? 1 : 0))) {
      const { f, v, u } = o, q = f.punto ? T(pos(f.punto)) : T(f.p);
      if (f.inc && v === 0) { if (real) nulas.push(f.nombre); continue; }
      if (f.reparto && S.tipo === 'completa') { const z = f.reparto.carga.pieza, p0 = pos0(f.reparto.a), p1 = pos(f.reparto.a, z); q[1] += T(p1)[1] - T(p0)[1]; q[0] += T(p1)[0] - T(p0)[0]; }
      const cls = f.reparto ? 'fq' : f.clase === 'carga' ? 'fp' : f.inc && v != null ? (f.clase === 'union' ? 'fk un' : 'fk') : f.clase === 'union' ? 'fu' : 'fr', ap = usa(f) ? '' : ' apagada';
      if (f.momento) { // momento de empotramiento o aplicado: arco alrededor del punto
        const s = f.momento * (real && f.inc && v < 0 ? -1 : 1), l = giro(g, q, s, cls + ap, 27, ap ? 'fondo' : 'fuerzas'); o.q = q;
        g.rotulo(f.inc && v == null ? f.nombre : `${f.nombre} = ${fmt(real ? Math.abs(v) : v)} kN·m`, l, { cls: (f.clase === 'carga' ? 'tp' : v != null ? 'tk' : 'tr') + ap, dir: [0.4, -1], prio: 3 }); continue; }
      let a, b; const e = 5;
      // dos cargas muy juntas: la segunda, con la flecha más larga, para que quepan los rótulos
      const junta = f.clase === 'carga' && !f.reparto && S.fuerzas.slice(0, S.fuerzas.indexOf(f)).some(h => h.clase === 'carga' && !h.reparto && Math.hypot(T(pos(h.punto))[0] - q[0], T(pos(h.punto))[1] - q[1]) < 64), L = L0 + (junta ? 26 : 0);
      const fuera = [[q[0] + u[0] * e, q[1] + u[1] * e], [q[0] + u[0] * (L + e), q[1] + u[1] * (L + e)]], hacia = [[q[0] - u[0] * (L + e), q[1] - u[1] * (L + e)], [q[0] - u[0] * e, q[1] - u[1] * e]];
      if (f.reparto) { [a, b] = [[q[0] - u[0] * 78, q[1] - u[1] * 78], [q[0] - u[0] * 3, q[1] - u[1] * 3]];
        if (f.reparto.carga.medida === 'proyeccion') { const z = m.pieza(f.reparto.carga.pieza).puntos, y = Math.min(...z.slice(z.indexOf(f.reparto.a), z.indexOf(f.reparto.b) + 1).map(k => T(m.pos(k))[1])) - alza; [a, b] = [[q[0], y - 52], [q[0], y + 16]]; if (f.reparto.carga.debajo && S.tipo === 'completa') { const w = bajoCable(m, f.reparto.carga, T); [a, b] = [[q[0], w - 24], [q[0], w + 34]]; } }
        else if (enLinea(f)) { const s = ladoLibre(q[0], S.puntos.map(k => T(pos(k)))); [a, b] = [-28, 28].map(h => [q[0] + s * 26 + u[0] * h, q[1] + u[1] * h]); } }
      else if (f.axil) { [a, b] = fuera; if (S.tipo === 'corte' && S.corte.includes(f.biela)) { const z = [T(f.p), T(f.alt)], d = Math.hypot(z[1][0] - z[0][0], z[1][1] - z[0][1]) * CORTE + 3; [a, b] = [a, b].map(p => [p[0] + u[0] * d, p[1] + u[1] * d]); } }
      else { const c = s => { const x0 = Math.min(s[0][0], s[1][0]) - 7, x1 = Math.max(s[0][0], s[1][0]) + 7, y0 = Math.min(s[0][1], s[1][1]) - 7, y1 = Math.max(s[0][1], s[1][1]) + 7; return g._coste([x0, y0, x1, y1]); };
        const cf = c(fuera), ch = c(hacia) - (f.clase === 'carga' ? 60 : f.clase === 'reaccion' ? (/^(H_c|V_)/.test(f.inc) ? 0 : nudo ? 6 : k < 24 ? 60 : 22) : 0); [a, b] = cf < ch ? fuera : hacia;
        // lados de su recta ya ocupados, por una barra o por otra fuerza del punto
        const barra = k => !nudo && S.piezas.some(i => { const z = m.pieza(i).puntos, j = z.indexOf(f.punto); return j >= 0 && [z[j - 1], z[j + 1]].some(o => { if (!o || !S.puntos.includes(o)) return false; const d = unidad(resta(m.pos(o), m.pos(f.punto))); return (d[0] * u[0] - d[1] * u[1]) * k > 0.999; }); });
        const fuerza = k => F.some(h => h !== o && h.a && h.f.punto === f.punto && !h.f.momento && [h.a, h.b].some(p => ((p[0] - q[0]) * u[0] + (p[1] - q[1]) * u[1]) * k > 20 && Math.abs((p[0] - q[0]) * u[1] - (p[1] - q[1]) * u[0]) < 2));
        if (barra(1) && barra(-1)) { const n = [-u[1] * 13, u[0] * 13]; [a, b] = [fuera, hacia].flatMap(s => [1, -1].map(k => s.map(p => [p[0] + n[0] * k, p[1] + n[1] * k]))).map(s => [c(s), s]).sort((p, q) => p[0] - q[0])[0][1]; } // al lado de la barra, para que se vea
        else if ((barra(1) || fuerza(1)) && (barra(-1) || fuerza(-1))) { const D = L + 14, mas = [[fuera, 1], [hacia, -1]].filter(([, k]) => !barra(k)).map(([s, k]) => s.map(p => [p[0] + u[0] * D * k, p[1] + u[1] * D * k])).map(s => [c(s), s]).sort((p, q) => p[0] - q[0])[0]; [a, b] = mas[1]; } // a continuación de la otra
        else if (fuerza(1) || fuerza(-1)) [a, b] = fuerza(1) ? hacia : fuera; }
      g.flecha(ap ? 'fondo' : 'fuerzas', a, b, cls + ap, f.reparto ? 9 : 11); o.a = a; o.b = b; o.q = q;
      const tx = cotaX && f.reparto ? `${f.reparto.carga.nombre} · ${cotaX === 'x' ? 'x' : `(${cotaX})`}` : f.inc ? (v == null ? f.nombre : `${f.nombre} = ${fmt(real ? Math.abs(v) : v)}${ec && S.tipo === 'completa' && kr < 27 ? '' : ' kN'}`) : f.reparto ? `${kr < 27 && S.tipo === 'completa' ? '' : f.simb + ' = '}${fmt(f.valor)} kN` : kr < 27 && S.tipo === 'completa' || kr < 22 ? f.nombre : `${f.nombre} = ${fmt(f.valor)} kN`;
      const lejos = Math.hypot(a[0] - q[0], a[1] - q[1]) > Math.hypot(b[0] - q[0], b[1] - q[1]) ? a : b, m2 = [(lejos[0] * 3 + q[0]) / 4, (lejos[1] * 3 + q[1]) / 4];
      g.rotulo(tx, f.reparto?.carga.debajo && S.tipo === 'completa' ? [b, [b[0], b[1] - 8]] : f.reparto && enLinea(f) ? [m2, a, b].map((p, i) => (i ? p : [a[0], q[1]])) : f.reparto ? [a, [a[0] + u[0] * 8, a[1] + u[1] * 8]] : f.axil && nudo ? [lejos, m2] : Math.abs(u[0]) > 0.9 ? [lejos, [(a[0] + b[0]) / 2, a[1]], [(a[0] + 3 * b[0]) / 4, a[1]], [(3 * a[0] + b[0]) / 4, a[1]]] : [m2, lejos], { cls: (f.reparto ? 'tq' : f.clase === 'carga' ? 'tp' : f.clase === 'union' ? 'tu' : v != null ? 'tk' : 'tr') + ap, dir: f.axil && nudo ? u : f.reparto && u[0] ? [-u[0], -u[1]] : Math.abs(u[0]) > 0.9 ? [lejos[0] - q[0], -0.1] : [1, 0], prio: 3, corto: f.reparto && !cotaX && `${fmt(f.valor)} kN` });
    }
    // --- componentes que entran en la ecuación ---
    for (const t of (brazos && ec?.terminos) || []) if (t.trig && F.find(x => x.f === t.f).a) {
      const o = F.find(x => x.f === t.f), nom = t.f.inc || t.f.simb, tx = `${nom} · ${tr(t.trig[0])} ${fmtAng(t.trig[1])}`, corto = t.f.reparto ? `${fmt(t.f.valor)} · ${tr(t.trig[0])} ${fmtAng(t.trig[1])}` : null; // si no cabe, la resultante con su valor
      if (ec.tipo !== 'M') { // cateto del triángulo de la fuerza
        const [a, b] = [o.a, o.b], c = ec.tipo === 'Fx' ? [a[0], b[1]] : [b[0], a[1]]; g.flecha('fuerzas', c, b, 'fc', 8); g.linea('cotas', a, c, 'ref', 0);
        g.rotulo(tx, [(c[0] + b[0]) / 2, (c[1] + b[1]) / 2], { cls: 'tcmp', corto, dir: ec.tipo === 'Fx' ? [0, b[1] - a[1]] : [b[0] - a[0], 0], prio: 4 });
      } else { const q = brz(t), u = t.arm.eje === 'v' ? [Math.sign(o.u[0]), 0] : [0, Math.sign(o.u[1])];
        g.flecha('fuerzas', [q[0] + u[0] * 6, q[1] + u[1] * 6], [q[0] + u[0] * 50, q[1] + u[1] * 50], 'fc', 9); g.rotulo(tx, [[q[0] + u[0] * 50, q[1] + u[1] * 50], [q[0] + u[0] * 28, q[1] + u[1] * 28], [q[0] + u[0] * 62, q[1] + u[1] * 62]], { cls: 'tcmp', corto, dir: u, prio: 4 });
      }
    }
    // --- brazos: una cota por cada distancia distinta de la ecuación ---
    for (const t of (brazos && ec?.terminos) || []) if (t.arm && t.arm.eje !== 'b') for (const [p, h] of [[brz(t), t.arm.eje === 'h'], [T(pos(O)), t.arm.eje === 'h']]) // por aquí pasarán las líneas de referencia de las cotas
      { const l = h ? [p, [p[0], g.ext[3] + 30], 1] : [[g.ext[0] - 30, p[1]], [g.ext[2] + 30, p[1]], 1]; if (!g.lineas.some(z => String(z) === String(l))) g.lineas.push(l); } // cada una cuenta una vez
    nudos(g, m, [...S.puntos, ...extra], T, pos, O);
    if (cotaX) { const [a, b] = [S.puntos[0], S.puntos.at(-1)].map(k => T(pos(k))), izq = S.corte.lado === 'izq', e = izq ? a : b; g.coloca(); cota(g, a, b, 'h', g.ext[3] + 24, cotaX, 'ct bz'); cota(g, a, b, 'v', izq ? g.ext[0] - 18 : g.ext[2] + 18, fmtL(Math.abs(e[1] - (izq ? b : a)[1]) / k), 'ct bz');
      const w = [(a[0] + b[0]) / 2, a[1]]; cota(g, e, w, 'h', g.ext[3] + 22, cotaX === 'x' ? 'x / 2' : `(${cotaX}) / 2`, 'ct bz'); }
    if (O) {
      const q0 = T(pos(O)), xs = [...new Set(ec.terminos.filter(t => ['h', 'b'].includes(t.arm?.eje)).map(t => Math.sign(brz(t)[0] - q0[0])))]; monigote(g, q0, xs.length === 1 ? xs[0] : 0); g.coloca();
      for (const t of (brazos ? ec.terminos : []).filter(t => t.arm?.eje === 'b')) { // distancia sobre la barra: cota paralela a ella, por el lado más libre
        const b = brz(t), z0 = T(pos0(O)), z1 = T(t.arm.p), a = [b[0] + z0[0] - z1[0], b[1] + z0[1] - z1[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], a2 = (p, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
        const coste = d => { let z = Math.abs(d) / 20; for (let i = 0; i <= 20; i++) { const p = a2([a[0] + ((b[0] - a[0]) * i) / 20, a[1] + ((b[1] - a[1]) * i) / 20], d); z += g._coste([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4]); } const c = a2([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d + Math.sign(d) * 20); return z + 6 * g._coste([c[0] - 18, c[1] - 9, c[0] + 18, c[1] + 9]); };
        if (t.arm.enNudo) g.linea('cotas', T(t.f.p), b, 'ref', 0); // la recta de la fuerza, hasta el nudo donde queda a 90°
        const d = [26, -26, 40, -40, 54, -54, 68, -68].reduce((j, k) => (coste(k) < coste(j) ? k : j)), A = a2(a, d), B = a2(b, d);
        { const e = [(a[0] - b[0]) / l * 7, (a[1] - b[1]) / l * 7], h = [n[0] * Math.sign(d) * 7, n[1] * Math.sign(d) * 7]; g.pon('cotas', `<path class="ang" d="M${r1(b[0] + e[0])} ${r1(b[1] + e[1])}l${r1(h[0])} ${r1(h[1])}L${r1(b[0] + h[0])} ${r1(b[1] + h[1])}"/>`); } // ángulo recto entre la fuerza y la barra
        g.linea('cotas', a, A, 'ref', 0); g.linea('cotas', b, B, 'ref', 0); g.linea('cotas', A, B, 'ct bz', 2); for (const p of [A, B]) g.pon('cotas', `<circle class="ctp" cx="${r1(p[0])}" cy="${r1(p[1])}" r="2.3"/>`);
        g.rotulo(fmtL(t.arm.d), [0.5, 0.64, 0.78, 0.36, 0.22].map(w => [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * w]), { cls: 'tc', dir: [n[0] * d, n[1] * d], sep: 3, prio: 1, tam: 12.5 }); g.coloca(); }
      const vis = new Set(), D = (brazos ? ec.terminos : []).filter(t => t.arm && t.arm.eje !== 'b').map(t => ({ ...t.arm, q: brz(t) })).filter(d => { const id = d.eje + r1(d.eje === 'h' ? d.q[0] : d.q[1]); return !vis.has(id) && vis.add(id); });
      const hs = D.filter(d => d.eje === 'h').sort((a, b) => a.d - b.d), vs = D.filter(d => d.eje === 'v').sort((a, b) => a.d - b.d);
      let niv = g.ext[3] + 23; const filas = []; // los brazos a lados distintos del punto comparten renglón
      for (const d of hs) { const s = Math.sign(d.q[0] - q0[0]); let i = filas.findIndex(f => !f.has(s)); if (i < 0) { filas.push(new Set()); i = filas.length - 1; } filas[i].add(s); d.n = i; }
      for (const d of hs) { const f = S.fuerzas.find(f => f.reparto && f.p === d.p); cota(g, q0, f ? [d.q[0], d.q[1]] : d.q, 'h', niv + d.n * 24, fmtL(d.d), 'ct bz'); }
      const der = vs.length ? vs.reduce((a, d) => a + d.q[0], 0) / vs.length >= (g.ext[0] + g.ext[2]) / 2 : 0; let nx = der ? g.ext[2] + 20 : g.ext[0] - 20;
      for (const d of vs) { cota(g, q0, d.q, 'v', nx, fmtL(d.d), 'ct bz'); nx += der ? 50 : -50; }
    }
    if (nudo && ec && brazos) for (const t of ec.terminos) if (t.trig && F.find(x => x.f === t.f).a) { // ángulo con la horizontal
      const o = F.find(x => x.f === t.f), s = Math.sign(o.u[0]) || 1, v = Math.sign(o.u[1]), a = t.trig[1], r = 24; g.pon('cotas', `<path class="ang" d="M${r1(o.q[0] + s * r)} ${r1(o.q[1])}A${r} ${r} 0 0 ${s * v > 0 ? 1 : 0} ${r1(o.q[0] + s * r * Math.cos(a))} ${r1(o.q[1] + v * r * Math.sin(a))}"/>`);
      g.linea('cotas', o.q, [o.q[0] + s * 34, o.q[1]], 'ref', 0); }
    return Object.assign(g.svg(alt || tr`Sólido libre: ${S.nombre}`), { nulas });
  }, { altoMax: nudo ? 40 : 270, margen: 170, minimo: nudo ? 22 : Math.max(Math.min(22, 260 / caja(mundo)[0]), 210 / Math.max(...caja(mundo))) });
}
