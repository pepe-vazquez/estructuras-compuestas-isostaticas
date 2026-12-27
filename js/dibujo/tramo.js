// Esquema de la parte que se aísla para la ley de un tramo, como en Diagramas:
// N, V y Mf positivos en la sección, cada fuerza proyectada sobre la barra y su
// perpendicular, el ángulo de la barra y los brazos escritos como en la ley.
import { esCero, fmt, fmtAng } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';
import { Lienzo, ajustar, r1 } from './svg.js';
import { cota, giro, ladoLibre, mapa, monigoteSeccion, repartida } from './figuras.js';
import { caja, nudos, posiciones } from './esquema.js';

const suma = (p, u, d) => [p[0] + u[0] * d, p[1] + u[1] * d], media = (p, q, f = 0.5) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];

/** Proyecciones de una fuerza (vector v desde la cola a) según la dirección t y su perpendicular. ejes: t es la horizontal y se marca el ángulo de la fuerza con ella. */
function proyecta(g, a, v, t, par, per, ejes = false) {
  const k = v[0] * t[0] + v[1] * t[1], p = [t[0] * k, t[1] * k], n = [v[0] - p[0], v[1] - p[1]], b = [a[0] + v[0], a[1] + v[1]];
  for (const [w, txt, otra] of [[p, par, n], [n, per, p]]) {
    const f = [a[0] + w[0], a[1] + w[1]]; g.flecha('fuerzas', a, f, 'fy', 8); g.linea('cotas', f, b, 'ref', 0.5);
    const z = Math.hypot(...w) || 1; g.rotulo(txt, z < 12 ? [suma(f, [w[0] / z, w[1] / z], 14), suma(f, [w[0] / z, w[1] / z], 26)] : [f, media(a, f, 0.7)], { cls: 'ty', dir: [w[0] - otra[0], w[1] - otra[1]], sep: 5, prio: 3.5, tam: 12.5, tira: 9 }); }
  const w = ejes ? p : n, L = Math.hypot(...v), R = ejes ? 24 : 19, A = [v[0] / L, v[1] / L], N = Math.hypot(...w), B = [w[0] / N, w[1] / N], sg = A[0] * B[1] - A[1] * B[0] > 0 ? 1 : 0;
  g.pon('cotas', `<path class="ang" d="M${suma(a, A, R).map(r1).join(' ')}A${R} ${R} 0 0 ${sg} ${suma(a, B, R).map(r1).join(' ')}"/>`);
}

export function esquemaLey(m, l, { valor, ancho = 520 } = {}) {
  const pos = posiciones(m, null), tr = l.tramo, ks = [...l.lado.puntos], A = m.pos(l.desde), B = m.pos(l.origen ? tr.b : tr.a), f0 = 0.66, C = [A[0] + (B[0] - A[0]) * f0, A[1] + (B[1] - A[1]) * f0], incl = l.angulo != null, pr0 = l.propia?.carga.medida === 'proyeccion';
  const aqui = incl ? fmtAng(l.angulo) : '', corto = q => q.replace(/(sen|sin|cos) ([\d.,]+°)/g, (z, f, a) => (a === aqui ? `${f} α` : z)); // el ángulo de la barra se escribe una vez, junto a ella
  return ajustar(ancho, caja([...ks.map(pos), C]), k => {
    const g = new Lienzo(), T = mapa(k), a = T(A), c = T(C), s = l.origen ? 1 : -1, biela = m.bielas.some(z => z.id === tr.pieza);
    for (const id of l.lado.tramos) { const t = m.tramo(id); g.linea('barras', T(m.pos(t.a)), T(m.pos(t.b)), 'ba', 3); }
    g.linea('barras', a, c, biela ? 'bi' : 'ba', 3);
    const t = [tr.t[0] * s, -tr.t[1] * s], n = [-tr.t[1] * s, -tr.t[0] * s], P = (d, e) => [c[0] + t[0] * d + n[0] * e, c[1] + t[1] * d + n[1] * e];
    const pr = l.propia?.carga.medida === 'proyeccion', alza = 62, puntos = [...ks.map(q => T(pos(q))), c];
    for (const q of m.ej.cargas) if (q.tipo === 'repartida') { repartida(g, m, q, T, { solo: [...l.lado.tramos], rot: !l.propia, alza });
      if (l.propia?.carga === q) repartida(g, m, q, T, { solo: [tr.id], alza, tramoMax: (p, w) => { const [d, h] = l.origen ? [p, w] : [w, p]; return [d, media(d, h, f0)]; } }); }

    // --- sección y esfuerzos positivos ---
    g.linea('fondo', suma(c, n, -20), suma(c, n, 20), 'corte', 1);
    g.flecha('fuerzas', P(6, 0), P(46, 0), 'eN'); g.rotulo('N', P(46, 0), { cls: 'teN', dir: t, sep: 4, prio: 2 });
    // V, siempre por el lado de los positivos: el otro es el del monigote
    if (s > 0) g.flecha('fuerzas', P(9, -44), P(9, -5), 'eV'); else g.flecha('fuerzas', P(9, 5), P(9, 44), 'eV');
    g.rotulo('V', P(9, -44 * s), { cls: 'teV', dir: [-n[0] * s, -n[1] * s], sep: 4, prio: 2 });
    { const u = [n[0] * s, n[1] * s]; monigoteSeccion(g, c, u, l.propia && !pr ? 34 * Math.max(0.3, -u[1]) + 3 : 3); }
    // Mf antihorario en la parte del origen; horario en la otra
    const p0 = P(17, -27), p1 = P(17, 27), R = 32, [i, j] = l.origen ? [p0, p1] : [p1, p0];
    g.pon('fuerzas', `<g class="eM"><path class="arco" d="M${r1(i[0])} ${r1(i[1])}A${R} ${R} 0 0 ${l.origen ? 0 : 1} ${r1(j[0])} ${r1(j[1])}"/></g>`);
    g.flecha('fuerzas', j, l.origen ? P(10, 32) : P(10, -32), 'eMp', 8);
    g.rotulo('Mf', P(30, l.origen ? 20 : -20), { cls: 'teM', dir: t, sep: 5, prio: 2 });
    g.lineas.push([p0, P(32, 0), 3], [P(32, 0), p1, 3]);

    // --- fuerzas, en el sentido supuesto y con su signo, como en la ley ---
    // una fuerza inclinada, en horizontal y vertical, con su ángulo; las demás, según la barra y su perpendicular
    const proy = (o, v, d) => (d.ejes ? proyecta(g, o, v, [1, 0], d.par, d.per, true) : proyecta(g, o, v, t, corto(d.par), corto(d.per)));
    const brazos = [], F = [...l.lado.fuerzas].filter(f => !(f.inc && valor(f.inc) === 0)), arriba = Math.min(...puntos.map(q => q[1]));
    l.dib.forEach((d, h) => {
      const f = F[h], q = d.propia ? media(a, c) : T(d.p); if (d.brazo && d.brazo !== l.x) brazos.push({ q, e: d.eje === 't' ? 't' : d.e, txt: corto(d.brazo) });
      for (const z of d.brazos || []) if (z.txt !== l.x || l.angulo) brazos.push({ q, e: z.e, txt: corto(z.txt) });
      if (d.momento) { g.rotulo(`${f.nombre} = ${fmt(f.inc ? valor(f.inc) : f.valor)} kN·m`, giro(g, q, f.momento, f.clase === 'carga' ? 'fp' : 'fk', 25), { cls: f.clase === 'carga' ? 'tp' : 'tk', dir: [q[0] - c[0], -0.6 * Math.abs(q[0] - c[0]) - 1], prio: 3 }); return; }
      if (!f) { // resultante de una carga repartida
        const cg = d.propia ? l.propia.carga : l.lado.cargas[h - F.length].carga, w = [d.u[0], -d.u[1]], hasta = cg.medida === 'proyeccion' ? q[1] - (arriba - alza - 26) : 31, L = d.par ? (cg.medida === 'proyeccion' ? 46 : 66) : 26, x = suma(q, w, -hasta - L), ver = esCero(w[0]);
        const tz = d.propia ? tr.t : l.lado.cargas[h - F.length].t; if (cg.medida !== 'proyeccion' && esCero(tz[0] * d.u[1] - tz[1] * d.u[0])) { // peso de una barra vertical: junto a ella
          const z = ladoLibre(q[0], [...puntos, ...m.pieza(cg.pieza).puntos.map(k => T(m.pos(k)))]), o = [q[0] + z * (d.par ? 74 : 26), q[1] - w[1] * 28], fin = suma(o, w, 56); g.flecha('fuerzas', o, fin, 'fq', 9); g.rotulo(d.propia ? corto(d.letra) : `${d.letra} = ${fmt(l.lado.cargas[h - F.length].total)} kN`, d.par ? [fin, o] : [media(o, fin), o, fin], { cls: 'tq', dir: [z, 0.4], prio: 3 }); if (d.par) proyecta(g, o, [w[0] * 56, w[1] * 56], t, corto(d.par), corto(d.per)); return; }
        g.flecha('fuerzas', x, suma(q, w, -4), 'fq', 9); g.rotulo(d.propia ? corto(d.letra) : `${d.letra} = ${fmt(l.lado.cargas[h - F.length].total)} kN`, [x, suma(x, w, 10)], { cls: 'tq', dir: ver ? [0.4, -1] : [-w[0], -w[1] - 0.2], prio: 3 });
        if (d.par) proy(x, [w[0] * 56, w[1] * 56], d); return; }
      const v = f.inc ? valor(f.inc) : f.valor, u = [f.u[0], -f.u[1]], L = d.par ? 62 : 46;
      const cb = z => g._coste([Math.min(z[0][0], z[1][0]) - 7, Math.min(z[0][1], z[1][1]) - 7, Math.max(z[0][0], z[1][0]) + 7, Math.max(z[0][1], z[1][1]) + 7]), fu = [suma(q, u, 5), suma(q, u, L + 5)], ha = [suma(q, u, -L - 5), suma(q, u, -5)], z = cb(fu) < cb(ha) - (f.clase === 'carga' ? 60 : 6) ? fu : ha;
      g.flecha('fuerzas', z[0], z[1], f.clase === 'carga' ? 'fp' : f.clase === 'union' ? 'fk un' : 'fk', 11); const lj = z === fu ? z[1] : z[0], hz = Math.abs(u[0]) > 0.9;
      g.rotulo(`${f.nombre} = ${fmt(v)} kN`, hz ? lj : [lj, media(q, lj, 0.75)], { cls: f.clase === 'carga' ? 'tp' : f.clase === 'union' ? 'tu' : 'tk', dir: hz ? [lj[0] - q[0], -0.1] : [1, d.par ? Math.sign(lj[1] - q[1]) : 0], prio: 3 });
      if (d.par) proy(z[0], [z[1][0] - z[0][0], z[1][1] - z[0][1]], d);
    });
    g.dibujadas = new Set(); nudos(g, m, ks, T, pos);
    if (incl) { // ángulo de la barra con la horizontal, en el origen de x
      const fuera = l.propia && t[1] > 0, w = fuera ? [-t[0], -t[1]] : t, h = Math.sign(w[0]), r = fuera ? 44 : 30, b = suma(a, w, r); if (fuera) g.linea('cotas', a, suma(a, w, 60), 'ref', 1); // si la carga ocupa ese lado, en la prolongación
      g.linea('cotas', a, [a[0] + h * (r + 16), a[1]], 'ref', 1);
      g.pon('cotas', `<path class="ang" d="M${r1(a[0] + h * r)} ${r1(a[1])}A${r} ${r} 0 0 ${h * w[1] < 0 ? 0 : 1} ${r1(b[0])} ${r1(b[1])}"/>`);
      g.rotulo(`α = ${fmtAng(l.angulo)}`, [0, 14, 28, 44].map(q => suma(a, [h * Math.cos(l.angulo / 2), Math.sign(w[1]) * Math.sin(l.angulo / 2)], r + q)), { cls: 'ty', dir: [h, Math.sign(w[1]) * 0.3], sep: 4, prio: 3.7, tam: 12.5, tira: 3 }); }
    for (const b of brazos) if (b.e === 0) for (const y of [b.q[1], c[1]]) g.lineas.push([[g.ext[0] - 30, y], [Math.min(b.q[0], c[0]) - 8, y], 0.6]); // por aquí pasarán las líneas de sus cotas
    g.coloca();

    // --- x a lo largo de la barra: se aleja si corta algo ---
    const lado = l.origen ? -1 : 1, m0 = [n[0] * lado, n[1] * lado], cuadro = (p, e) => [p[0] - e, p[1] - e, p[0] + e, p[1] + e];
    const choca = d => { let z = 0; for (let i = 0; i <= 30; i++) z += g._coste(cuadro(media(suma(a, m0, d), suma(c, m0, d), i / 30), 4)) > 0 ? 3 : 0; for (const r of [a, c]) for (let i = 14; i < Math.abs(d); i += 7) z += g._coste(cuadro(suma(r, m0, i * Math.sign(d)), 3)) > 0 ? 1 : 0; return z + Math.abs(d) / 100 + (d < 0 ? 14 : 0); };
    const sep = [30, 44, 58, 72, 86, 100, 116, 132, -30, -44, -58, -72].reduce((b, d) => (choca(d) < choca(b) ? d : b), 30), a1 = suma(a, m0, sep), c1 = suma(c, m0, sep);
    g.linea('cotas', a, a1, 'ref', 0); g.linea('cotas', c, c1, 'ref', 0); g.linea('cotas', a1, c1, 'ct bz', 2); g.rotulo(l.x, media(a1, c1), { cls: 'tc', dir: [m0[0] * sep, m0[1] * sep], sep: 3, prio: 2 });
    for (const z of [a1, c1]) g.pon('cotas', `<circle class="ctp" cx="${r1(z[0])}" cy="${r1(z[1])}" r="2.3"/>`);
    g.coloca();

    // --- brazos: de la sección a cada fuerza ---
    const vistos = new Set(), D = brazos.filter(b => !vistos.has(b.e + b.txt) && vistos.add(b.e + b.txt)), dist = b => Math.abs(b.e === 't' ? Math.hypot(b.q[0] - c[0], b.q[1] - c[1]) : b.e ? b.q[0] - c[0] : b.q[1] - c[1]);
    // a lo largo de la barra: paralela a ella, por el lado que quede libre
    for (const b of D.filter(b => b.e === 't').sort((x, y) => dist(x) - dist(y))) { const coste = d => { let z = Math.abs(d) / 100; for (let i = 0; i <= 30; i++) z += g._coste(cuadro(media(suma(b.q, m0, d), suma(c, m0, d), i / 30), 5)) > 0 ? 3 : 0; for (const r of [b.q, c]) for (let i = 14; i < Math.abs(d); i += 7) z += g._coste(cuadro(suma(r, m0, i * Math.sign(d)), 3)) > 0 ? 0.6 : 0; return z; };
      const s = [30, 44, 58, 72, 86, 100, 116, 132, 150, 168, 186, -30, -44, -58, -72, -86, -100].reduce((j, d) => (coste(d) < coste(j) ? d : j), 30), p = suma(b.q, m0, s), r = suma(c, m0, s);
      g.linea('cotas', b.q, p, 'ref', 0); g.linea('cotas', c, r, 'ref', 0); g.linea('cotas', p, r, 'ct bz', 2); for (const z of [p, r]) g.pon('cotas', `<circle class="ctp" cx="${r1(z[0])}" cy="${r1(z[1])}" r="2.3"/>`);
      g.rotulo(b.txt, media(p, r), { cls: 'tc', dir: [m0[0] * s, m0[1] * s], sep: 3, prio: 2 }); g.coloca(); }
    D.filter(b => b.e === 1).sort((x, y) => dist(x) - dist(y)).forEach((b, i) => { cota(g, c, b.q, 'h', g.ext[3] + (i ? 20 : 24), b.txt, 'ct bz'); g.coloca(); });
    D.filter(b => b.e === 0).sort((x, y) => dist(x) - dist(y)).forEach(b => { cota(g, c, b.q, 'v', g.ext[0] - 24, b.txt, 'ct bz'); g.coloca(); });
    return g.svg(tx`Lado aislado para el tramo ${tr.a + tr.b}, con N, V y Mf en su sentido positivo`);
  }, { altoMax: incl ? 200 : 230, margen: 190, minimo: incl ? Math.max(13, (l.propia && pr0 ? 130 : 95) / (tr.L * f0)) : 13 });
}
