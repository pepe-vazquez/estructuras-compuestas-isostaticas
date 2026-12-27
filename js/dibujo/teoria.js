// Figuras fijas de «La teoría en una página». Son esquemas genéricos, sin valores ni cotas, en un marco de 400 de
// ancho para que las letras se lean en el móvil. Los símbolos son los mismos que en los ejercicios.
import { t } from '../i18n.js';
import { apoyo, articulacion, carrito, monigoteSVG, ordinario } from './figuras.js';
import { esc, Lienzo, r1, tspan } from './svg.js';

const P = p => `${r1(p[0])} ${r1(p[1])}`, dibuja = (g, d, cls, capa = 'barras') => g.pon(capa, `<path class="${cls}" d="${d}"/>`);
const barra = (g, ps, cls = 'ba') => dibuja(g, `M${ps.map(P).join('L')}`, cls);
const texto = (g, x, y, s, cls = 'tn', en = 'middle') => g.pon('textos', `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${en}" class="${cls}">${tspan(s)}</text>`);
const flecha = (g, a, b, cls) => g.flecha('fuerzas', a, b, cls, 10);
const polar = (c, R, a) => [c[0] + R * Math.cos((a * Math.PI) / 180), c[1] - R * Math.sin((a * Math.PI) / 180)];
const arco = (c, R, a, b) => `M${P(polar(c, R, a))}A${R} ${R} 0 0 ${b > a ? 0 : 1} ${P(polar(c, R, b))}`;
/** Lo que dibuja f queda atenuado. */
const atenua = (g, f) => { const n = Object.fromEntries(Object.entries(g.capas).map(([k, l]) => [k, l.length])); f(); for (const [k, l] of Object.entries(g.capas)) if (l.length > n[k]) l.push(`<g class="apagada">${l.splice(n[k]).join('')}</g>`); };
const marco = (alto, aria, f) => { const g = new Lienzo(); f(g); return `<svg class="esq th-fig" viewBox="0 0 400 ${alto}" role="img" aria-label="${esc(aria).replace(/"/g, '&quot;')}">${Object.entries(g.capas).map(([k, l]) => (l.length ? `<g class="c-${k}">${l.join('')}</g>` : '')).join('')}</svg>`; };

/** Celosía de 8 nudos y 13 barras. yi, ys: cordones inferior y superior. Devuelve sus dos nudos cargados. */
function celosia(g, x, d, yi, ys) {
  const i = k => [x + k * d, yi], s = k => [x + k * d, ys];
  for (const b of [[i(0), i(1)], [i(1), i(2)], [i(2), i(3)], [i(3), i(4)], [s(1), s(2)], [s(2), s(3)], [i(0), s(1)], [i(4), s(3)], [i(1), s(1)], [i(2), s(2)], [i(3), s(3)], [s(1), i(2)], [s(3), i(2)]]) barra(g, b, 'bi');
  for (const p of [i(0), i(1), i(2), i(3), i(4), s(1), s(2), s(3)]) articulacion(g, p);
  const [a, b] = [s(1), s(3)]; flecha(g, [a[0], ys - 46], [a[0], ys - 7], 'fp'); texto(g, a[0] - 9, ys - 32, 'P_1', 'tp', 'end'); flecha(g, [b[0] + 24, ys - 42], [b[0] + 3.5, ys - 6], 'fp'); texto(g, b[0] + 31, ys - 30, 'P_2', 'tp', 'start');
}
/** Barra inclinada del pórtico derecho, en la que rueda el carrito B: U, su dirección; N, su normal hacia la celosía. */
const INC = Math.atan2(52, 116), U = [Math.cos(INC), -Math.sin(INC)], N = [-Math.sin(INC), -Math.cos(INC)], desde = (p, a, b) => [p[0] + U[0] * a + N[0] * b, p[1] + U[1] * a + N[1] * b];
/** Dos pórticos de nudos rígidos, cada uno con un apoyo fijo y otro móvil. */
function porticos(g) {
  const y = 147; barra(g, [[22, 228], [22, y], [110, y], [110, 218]]); barra(g, [[110, y], [110, 134]]); barra(g, [[262, 218], [262, 161], [378, 109], [378, 228]]);
  for (const [x, yb, tipo] of [[22, 228, 'fijo'], [110, 218, 'movil'], [262, 218, 'movil'], [378, 228, 'fijo']]) { apoyo(g, { tipo }, [x, yb]); articulacion(g, [x, yb]); }
}
const enlaceB = g => { const B = [290, 130]; dibuja(g, `M${P(desde(B, -18, -13.6))}L${P(desde(B, 18, -13.6))}`, 'aps'); carrito(g, B, N); };
const lineas = (g, x, y, s) => { const i = s.indexOf(' '); texto(g, x, y, s.slice(0, i)); texto(g, x, y + 18, s.slice(i + 1)); };

const conjunto = () => marco(262, t('Una celosía se apoya en dos pórticos. A la izquierda se une al pórtico con una articulación A y a la derecha con un carrito B sobre su barra inclinada. Cada pórtico tiene un apoyo fijo y otro móvil.'), g => {
  porticos(g); celosia(g, 110, 45, 130, 80); enlaceB(g); texto(g, 200, 62, t('Celosía')); lineas(g, 66, 178, t('Pórtico izquierdo')); lineas(g, 320, 182, t('Pórtico derecho'));
  texto(g, 97, 108, t('Articulación'), 'tl', 'end'); texto(g, 97, 129, 'A', 'tn', 'end'); texto(g, 300, 99, t('Carrito'), 'tl', 'start'); texto(g, 300, 119, 'B', 'tn', 'start');
});
const contorno = () => marco(446, t('Arriba, un contorno discontinuo rodea la celosía y corta sus dos uniones. Abajo, la celosía aislada conserva sus barras y sus cargas, y recibe dos componentes de fuerza en la articulación A y una fuerza perpendicular a la barra inclinada en el carrito B.'), g => {
  atenua(g, () => porticos(g)); celosia(g, 110, 45, 130, 80); enlaceB(g);
  dibuja(g, 'M104 66H294Q310 66 310 82V124Q310 131 304 134L300 136Q297 137.5 292 137.5H104Q88 137.5 88 122V82Q88 66 104 66Z', 'corte'); texto(g, 79, 104, t('Contorno'), 'tl', 'end'); texto(g, 79, 130, 'A', 'tn', 'end'); texto(g, 317, 112, 'B', 'tn', 'start');
  celosia(g, 80, 60, 380, 316); flecha(g, [30, 380], [72, 380], 'fu'); texto(g, 46, 370, 'H_A', 'tu'); flecha(g, [80, 432], [80, 388], 'fu'); texto(g, 90, 425, 'V_A', 'tu', 'start'); const B = [320, 380], q = (a, b) => P(desde(B, a, b)); flecha(g, desde(B, 0, -56), desde(B, 0, -8), 'fu'); texto(g, 350, 432, 'R_B', 'tu', 'start');
  dibuja(g, `M${q(-26, -30)}L${q(26, -30)}`, 'ref', 'cotas'); dibuja(g, `M${q(7, -30)}L${q(7, -23)}L${q(0, -23)}`, 'ang', 'cotas');
  texto(g, 80, 364, 'A'); texto(g, 330, 368, 'B', 'tn', 'start'); texto(g, 200, 420, t('Celosía aislada'));
});

/** Movimiento permitido: trazo fino con puntas abiertas en los dos extremos. */
const punta = (b, a) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = s => [b[0] - u[0] * 7 - u[1] * 5 * s, b[1] - u[1] * 7 + u[0] * 5 * s]; return `M${P(q(1))}L${P(b)}L${P(q(-1))}`; };
const desliza = (g, a, b) => dibuja(g, `M${P(a)}L${P(b)}${punta(b, a)}${punta(a, b)}`, 'mv', 'cotas');
const gira = (g, c, R, a, b) => dibuja(g, `${arco(c, R, a, b)}${punta(polar(c, R, b), polar(c, R, b - 12))}${punta(polar(c, R, a), polar(c, R, a + 12))}`, 'mv', 'cotas');
/** Momento de enlace, en un arco corto junto al extremo de la barra. */
function momento(g, c, R, a, b) { const s = Math.sign(b - a), k = polar(c, R, b - s * 24), f = polar(c, R, b), l = Math.hypot(f[0] - k[0], f[1] - k[1]), u = [(f[0] - k[0]) / l, (f[1] - k[1]) / l], m = [f[0] - u[0] * 10, f[1] - u[1] * 10]; g.pon('fuerzas', `<g class="fu"><path class="giro" d="${arco(c, R, a, b - s * 20)}"/><path d="M${P(f)}L${P([m[0] - u[1] * 4.3, m[1] + u[0] * 4.3])}L${P([m[0] + u[1] * 4.3, m[1] - u[0] * 4.3])}Z"/></g>`); }

const vinculos = () => marco(554, t('Cuatro vínculos sobre la misma guía inclinada. La articulación permite el giro y transmite dos componentes de fuerza. El carrito permite deslizar y girar y transmite la normal a la guía. La deslizadera rígida permite deslizar y transmite la normal y un momento. La unión rígida no permite ningún movimiento y transmite dos componentes y un momento.'), g => {
  const al = (25 * Math.PI) / 180, u = [Math.cos(al), -Math.sin(al)], n = [-Math.sin(al), -Math.cos(al)], en = (c, a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b];
  texto(g, 160, 16, t('Movimiento permitido'), 'tm'); texto(g, 322, 16, t('Acción transmitida'), 'tm');
  [[t('Articulación'), 20, 1, 0, 1, 0], [t('Carrito'), 13.6, 1, 1, 0, 0], [t('Deslizadera rígida'), 17, 0, 1, 0, 1], [t('Unión rígida'), 0, 0, 0, 1, 1]].forEach(([nombre, alza, giro, corre, tang, mom], i) => {
    const y = 34 + i * 130, c = [166, y + 78], d = [318, y + 74], e = en(c, 0, alza), q = (...l) => l.map(([a, b]) => P(en(c, a, b))).join('L');
    dibuja(g, `M4 ${i ? y - 2 : 28}H396`, 'sep', 'fondo'); dibuja(g, `M${q([-50, 0], [50, 0], [50, -12], [-50, -12])}Z`, 'apf'); texto(g, 6, y + 17, nombre, 'tn', 'start');
    barra(g, [e, en(c, 0, 55)]);
    if (giro && !corre) dibuja(g, `M${q([0, 20], [-12, 0], [12, 0])}Z`, 'apf');
    if (giro && corre) carrito(g, e, n); else if (giro) articulacion(g, e);
    if (corre && !giro) { barra(g, [en(c, -22, 13), en(c, 22, 13)]); for (const a of [-14, 14]) { const w = en(c, a, 5); g.pon('barras', `<circle class="apf" cx="${r1(w[0])}" cy="${r1(w[1])}" r="4.6"/>`); } }
    if (giro) gira(g, e, 27, 30, 100); if (corre) desliza(g, en(c, -48, -24), en(c, 48, -24)); if (!giro && !corre) texto(g, 172, y + 38, t('Ninguno'), 'tm', 'start');
    barra(g, [d, en(d, 0, 52)]); if (giro) articulacion(g, d);
    flecha(g, en(d, 0, -44), en(d, 0, -7), 'fu'); const f = en(d, 13, -31); texto(g, f[0], f[1] + 5, 'F_n', 'tu', 'start');
    if (tang) { flecha(g, en(d, 8, 0), en(d, 50, 0), 'fu'); texto(g, ...en(d, 55, -4), 'F_t', 'tu', 'start'); }
    if (mom) { momento(g, d, 25, 140, 237); texto(g, d[0] - 33, d[1] + 6, 'M', 'tu', 'end'); }
  });
});

const accion = () => marco(238, t('Arriba, dos subestructuras unidas por una articulación. Abajo, separadas: en cada extremo aparecen una componente horizontal y otra vertical, iguales y de sentido contrario a las del otro extremo.'), g => {
  const par = (p, q) => { const a = [p[0] - 118, p[1] + 34], b = [q[0] + 118, q[1] + 34]; barra(g, [a, p]); barra(g, [q, b]); for (const [x, y] of [a, b]) dibuja(g, `M${x} ${y - 13}q6 6.5 0 13t0 13`, 'rt', 'cotas'); articulacion(g, p); if (q !== p) articulacion(g, q); };
  const G = [200, 34]; par(G, G); texto(g, 200, 20, 'G'); texto(g, 112, 42, '1'); texto(g, 288, 42, '2'); par([148, 158], [252, 158]); texto(g, 62, 166, '1'); texto(g, 338, 166, '2');
  flecha(g, [194, 158], [156, 158], 'fu'); flecha(g, [206, 158], [244, 158], 'fu'); texto(g, 178, 146, 'H_G', 'tu'); texto(g, 224, 146, 'H_G', 'tu'); flecha(g, [148, 150], [148, 108], 'fu'); texto(g, 139, 122, 'V_G', 'tu', 'end'); flecha(g, [252, 166], [252, 210], 'fu'); texto(g, 261, 208, 'V_G', 'tu', 'start');
  g.flecha('fuerzas', [180, 230], [214, 230], 'eje', 7); g.flecha('fuerzas', [180, 230], [180, 196], 'eje', 7); texto(g, 222, 234, 'x', 'tm'); texto(g, 170, 204, 'y', 'tm');
});

const bielas = () => marco(250, t('Una biela a tracción recibe fuerzas hacia fuera en sus extremos. A compresión las recibe hacia dentro. Un cable tenso solo admite las fuerzas hacia fuera.'), g => {
  [[44, t('Biela a tracción (+)'), 'tra', 1], [124, t('Biela a compresión (−)'), 'com', 0], [204, t('Cable tenso (+)'), 'tra', 1]].forEach(([y, nombre, cls, fuera], i) => {
    if (i) dibuja(g, `M4 ${y - 54}H396`, 'sep', 'fondo'); texto(g, 8, y - 24, nombre, 'tn', 'start'); barra(g, [[110, y], [290, y]], i === 2 ? 'ti' : 'ba');
    for (const [x, s] of [[110, -1], [290, 1]]) { (i === 2 ? ordinario : articulacion)(g, [x, y]); const a = [x + s * 8, y], b = [x + s * 52, y]; flecha(g, ...(fuera ? [a, b] : [b, a]), `f${cls}`); texto(g, x + s * 64, y + 5, i === 2 ? 'T' : 'N', `tx ${cls}`); }
  });
  texto(g, 200, 240, t('Es su único estado posible: tracción'), 'tl');
});

const polea = () => marco(214, t('A la izquierda, un cable pasa por una polea y cada ramal tira de ella según su tangente, con fuerzas T1 y T2. A la derecha, las dos fuerzas desde un origen común forman el ángulo beta y su resultante R es la diagonal.'), g => {
  const c = [118, 102], R = 34, g1 = 215, g2 = 290, bis = 252.5, a = polar(c, R, g1 - 90), b = polar(c, R, g2 + 90), a1 = polar(a, 88, g1), b1 = polar(b, 88, g2), s = polar(c, 74, bis - 180);
  atenua(g, () => { barra(g, [c, s]); g.pon('barras', `<g transform="translate(${P(s)}) rotate(17.5)"><path class="aps" d="M-18 0H18"/><path class="aph" d="${[0, 1, 2, 3, 4, 5].map(i => `M${-15 + i * 6} 0l5 -7`).join('')}"/></g>`); });
  g.pon('barras', `<circle class="pol" cx="${c[0]}" cy="${c[1]}" r="${R}"/>`); dibuja(g, arco(c, R, g1 - 90, g2 - 270), 'cb'); articulacion(g, c);
  flecha(g, a, a1, 'fu'); flecha(g, b, b1, 'fu'); texto(g, a1[0] + 2, a1[1] + 22, 'T_1', 'tu'); texto(g, b1[0] + 12, b1[1] + 2, 'T_2', 'tu', 'start');
  const o = [330, 42], p = polar(o, 92, g1), q = polar(o, 92, g2), r = [p[0] + q[0] - o[0], p[1] + q[1] - o[1]], k = polar(o, 40, 275);
  dibuja(g, `M${P(p)}L${P(r)}L${P(q)}`, 'ref', 'cotas'); dibuja(g, arco(o, 28, g1, g2), 'ang', 'cotas'); flecha(g, o, r, 'fres'); flecha(g, o, p, 'fu'); flecha(g, o, q, 'fu'); ordinario(g, o);
  texto(g, p[0] - 5, p[1] + 2, 'T_1', 'tu', 'end'); texto(g, q[0] + 8, q[1] + 2, 'T_2', 'tu', 'start'); texto(g, r[0] - 8, r[1] + 10, 'R', 'tn', 'end'); texto(g, k[0] - 3, k[1] + 6, 'β');
});
const cable = () => marco(222, t('Cable con dos cargas verticales y los apoyos A y B a la misma altura. Se destaca el lado izquierdo, cortado en C. La flecha f va desde la horizontal de los apoyos hasta C y es el brazo de la componente H respecto de ese punto.'), g => {
  const A = [66, 62], p = [130, 146], q = [276, 156], B = [350, 62], C = [212, 151.6]; dibuja(g, 'M66 62H350', 'ref', 'fondo');
  atenua(g, () => { barra(g, [C, q, B], 'cb'); flecha(g, [276, 164], [276, 200], 'fp'); ordinario(g, q); apoyo(g, { tipo: 'fijo' }, B); articulacion(g, B); texto(g, 286, 198, 'P_2', 'tp', 'start'); });
  barra(g, [A, p, C], 'cb des'); ordinario(g, p); flecha(g, [130, 154], [130, 192], 'fp'); texto(g, 120, 190, 'P_1', 'tp', 'end'); flecha(g, [58, 62], [18, 62], 'fr'); texto(g, 34, 52, 'H', 'tr'); flecha(g, [66, 54], [66, 14], 'fr'); texto(g, 76, 26, 'V_A', 'tr', 'start');
  articulacion(g, A); texto(g, 56, 84, 'A', 'tn', 'end'); texto(g, 350, 48, 'B'); g.flecha('cotas', [212, 64], [212, 145], 'fle', 9); texto(g, 222, 108, 'f', 'tn', 'start');
  dibuja(g, `M${P(C)}L188 147`, 'mpu', 'cotas'); g.pon('nudos', monigoteSVG([186, 150], -1)); flecha(g, [217, 152], [256, 154.7], 'fu'); texto(g, 240, 143, 'T', 'tu'); ordinario(g, C); texto(g, 212, 174, 'C'); texto(g, 172, 212, t('Lado izquierdo'), 'tl');
});

const triarticulado = (x, y) => ({ A: [60 + x, 150 + y], E: [60 + x, 50 + y], G: [200 + x, 50 + y], D: [340 + x, 50 + y], B: [340 + x, 150 + y] });
const entero = (g, k) => { barra(g, [k.A, k.E, k.G]); barra(g, [k.G, k.D, k.B]); for (const p of [k.A, k.B]) { apoyo(g, { tipo: 'fijo' }, p); articulacion(g, p); } articulacion(g, k.G); };
const articulado = () => marco(462, t('Dos subestructuras unidas por la articulación G, con apoyos articulados en A y B. Abajo, la subestructura AG aislada: las dos componentes de enlace pasan por G y no generan momento respecto de ese punto.'), g => {
  const k = triarticulado(0, 10), i = triarticulado(10, 260); entero(g, k); flecha(g, [130, 10], [130, 54], 'fp'); texto(g, 140, 26, 'P', 'tp', 'start'); texto(g, 200, 44, 'G'); texto(g, 38, 164, 'A', 'tn', 'end'); texto(g, 362, 164, 'B', 'tn', 'start');
  barra(g, [i.A, i.E, i.G]); flecha(g, [140, 262], [140, 304], 'fp'); texto(g, 130, 278, 'P', 'tp', 'end'); flecha(g, [262, 310], [218, 310], 'fu'); texto(g, 268, 315, 'H_G', 'tu', 'start'); flecha(g, [210, 362], [210, 318], 'fu'); texto(g, 220, 360, 'V_G', 'tu', 'start');
  g.pon('nudos', monigoteSVG([210, 305], -1)); articulacion(g, i.G); texto(g, 226, 298, 'G', 'tn', 'start'); flecha(g, [22, 410], [62, 410], 'fr'); texto(g, 34, 400, 'H_A', 'tr'); flecha(g, [70, 456], [70, 418], 'fr'); texto(g, 80, 450, 'V_A', 'tr', 'start'); articulacion(g, i.A); texto(g, 84, 408, 'A', 'tn', 'start');
  texto(g, 222, 392, t('Las dos pasan por G:'), 'tl', 'start'); texto(g, 222, 411, t('su brazo es nulo'), 'tl', 'start');
});
const contornos = () => marco(246, t('El mismo conjunto con dos contornos. El del conjunto rodea las dos subestructuras y no corta la articulación G. El parcial rodea solo la subestructura AG y la corta en G.'), g => {
  dibuja(g, 'M46 64H188Q200 64 200 76V94Q200 106 188 106H94Q82 106 82 118V178Q82 190 70 190H46Q34 190 34 178V76Q34 64 46 64Z', 'parcial', 'fondo'); entero(g, triarticulado(0, 36));
  dibuja(g, 'M28 42H372Q386 42 386 56V178Q386 192 372 192H28Q14 192 14 178V56Q14 42 28 42Z', 'corte', 'cotas'); texto(g, 216, 78, 'G', 'tn', 'start'); texto(g, 200, 30, t('Conjunto: la unión G queda dentro'), 'tl');
  texto(g, 94, 128, t('Subestructura AG:'), 'tl', 'start'); texto(g, 94, 147, t('el contorno corta en G'), 'tl', 'start'); texto(g, 60, 238, 'A'); texto(g, 340, 238, 'B');
});
export const croquis = { conjunto, contorno, vinculos, accion, bielas, polea, cable, articulado, contornos };
