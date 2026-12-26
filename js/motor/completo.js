// Motor completo: plantea a la vez el equilibrio de todos los nudos y barras.
// Sirve para diagnosticar y para contrastar. No escribe explicaciones y la
// resolución paso a paso no lee nunca sus valores.
import { resta, norma } from '../comun/numeros.js';

function gauss(A, b) {
  const n = A[0].length, M = A.map((f, i) => [...f, b[i]]), piv = []; let r = 0;
  for (let c = 0; c < n && r < M.length; c++) {
    let p = r; for (let i = r + 1; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (Math.abs(M[p][c]) < 1e-10) continue;
    [M[r], M[p]] = [M[p], M[r]];
    for (let i = 0; i < M.length; i++) if (i !== r) { const k = M[i][c] / M[r][c]; if (k) for (let j = c; j <= n; j++) M[i][j] -= k * M[r][j]; }
    piv.push(c); r++;
  }
  const x = Array(n).fill(0); piv.forEach((c, i) => { x[c] = M[i][n] / M[i][c]; });
  return { x, rango: r, compatible: M.slice(r).every(f => Math.abs(f[n]) < 1e-6) };
}

export function resolverCompleto(m) {
  const { ej } = m, idx = new Map(), v = k => { if (!idx.has(k)) idx.set(k, idx.size); return idx.get(k); };
  // Longitud característica: hace que el diagnóstico no dependa de la unidad de longitud
  const xs = Object.keys(ej.puntos).map(m.pos), Lc = Math.max(1e-9, ...xs.map(p => norma(resta(p, xs[0])))) / 3;
  const ec = [], nudo = {}, giro = {};
  const suma = (o, k, s) => { o[k] = (o[k] || 0) + s; };
  const N = k => (nudo[k] ??= { x: { c: 0 }, y: { c: 0 } });
  // en un carrito, las piezas de la parte que rueda tienen su propio nudo
  const NP = (k, id) => { const c = (ej.contactos || []).find(q => q.punto === k); return N(c && m.partes.find(p => p.id === c.de).piezas.includes(id) ? k + '*' : k); };
  const biela = new Set(m.bielas.map(z => z.id));
  const grupo = (k, id) => { const s = (ej.soldados || []).find(x => x.punto === k && x.piezas.includes(id)); return s ? s.piezas[0] : id; };
  const G = (k, id) => (giro[k + '/' + grupo(k, id)] ??= { c: 0 });

  for (const t of m.tramos) {
    const [c, s] = t.t, z = m.pieza(t.pieza);
    // carga por metro de barra en este tramo, con sus dos componentes
    let q = [0, 0];
    for (const g of ej.cargas) if (g.tipo === 'repartida' && g.pieza === t.pieza) {
      const i = z.puntos.indexOf(t.a);
      if (i >= z.puntos.indexOf(g.desde) && i < z.puntos.indexOf(g.hasta)) { const w = g.medida === 'proyeccion' ? g.q * Math.abs(c) : g.q, u = g.dir || [0, -1], h = Math.hypot(...u); q = [q[0] + (w * u[0]) / h, q[1] + (w * u[1]) / h]; }
    }
    const qt = q[0] * c + q[1] * s, qn = q[1] * c - q[0] * s; t.q = [qt, qn];
    const n = v('N' + t.id), w = v('V' + t.id), mm = v('M' + t.id), L = t.L;
    // El tramo tira de sus nudos con los esfuerzos de cada extremo (convenio de clase)
    const A = NP(t.a, t.pieza), B = NP(t.b, t.pieza);
    suma(A.x, n, c); suma(A.x, w, -s); suma(A.y, n, s); suma(A.y, w, c);
    // en b:  N₁ = N − qt·L,  V₁ = V − qn·L,  M₁ = M − V·L + qn·L²/2
    suma(B.x, n, -c); suma(B.x, w, s); suma(B.y, n, -s); suma(B.y, w, -c);
    B.x.c += qt * L * c - qn * L * s; B.y.c += qt * L * s + qn * L * c;
    const ga = G(t.a, t.pieza), gb = G(t.b, t.pieza);
    suma(ga, mm, 1 / Lc); suma(gb, mm, -1 / Lc); suma(gb, w, L / Lc); gb.c -= (qn * L * L) / 2 / Lc;
  }
  // Cable con cargas verticales. Incógnitas: componente horizontal, vertical en cada extremo y Q, lo que
  // cada punto intermedio (con carga o con una péndola) hace sobre él
  const interior = new Set(m.cables.flatMap(z => z.puntos.slice(1, -1)));
  for (const z of m.cables) {
    const h = v('H' + z.id), a = v('VA' + z.id), b = v('VB' + z.id), A = z.puntos[0], B = z.puntos.at(-1), pA = m.pos(A), pB = m.pos(B), l = pB[0] - pA[0];
    const w = ej.cargas.filter(c => c.tipo === 'repartida' && c.pieza === z.id).reduce((s, c) => s + c.q, 0), g = [];
    for (const k of z.puntos.slice(1, -1)) if (ej.cargas.some(c => c.tipo === 'puntual' && c.punto === k) || m.bielas.some(q => q.puntos.includes(k))) { const i = v('Q' + z.id + k); suma(N(k).y, i, -1); g.push([m.pos(k)[0], i]); }
    // punto conocido; si es el más bajo de la parábola, su abscisa sale de (fA − fB)·x² − 2·fA·l·x + fA·l² = 0
    let D = m.pos(z.conocido); if (z.bajo) { const fA = pA[1] - D[1], fB = pB[1] - D[1]; D = [pA[0] + (Math.abs(fA - fB) < 1e-12 ? l / 2 : (2 * fA * l - Math.sqrt(4 * fA * fB) * l) / (2 * (fA - fB))), D[1]]; }
    const fila = (o, x0, s) => { for (const [x, i] of g) if (x < x0 || x0 === pB[0]) suma(o, i, s(x)); return o; };
    ec.push([fila({ [a]: 1, [b]: 1 }, pB[0], () => 1), w * l]);
    ec.push([fila({ [a]: -l / Lc, [h]: (pA[1] - pB[1]) / Lc }, pB[0], x => (x - pB[0]) / Lc), (-w * l * l) / 2 / Lc]);
    const d = D[0] - pA[0]; ec.push([fila({ [a]: -d / Lc, [h]: (pA[1] - D[1]) / Lc }, D[0], x => (x - D[0]) / Lc), (-w * d * d) / 2 / Lc]);
    suma(N(A).x, h, 1); suma(N(A).y, a, -1); suma(N(B).x, h, -1); suma(N(B).y, b, -1);
  }
  for (const z of m.piezas) if (z.dato) ec.push([{ [v('N' + m.tramos.find(t => t.pieza === z.id).id)]: 1 }, z.dato.valor]); // tracción conocida
  for (const c of ej.cargas) if (c.tipo === 'puntual') { const n = N(c.punto); if (c.incognita) { const i = v('F' + c.punto), L = Math.hypot(...c.F); suma(n.x, i, c.F[0] / L); suma(n.y, i, c.F[1] / L); } else { n.x.c += c.F[0]; n.y.c += c.F[1]; } }
  for (const c of ej.cargas) if (c.tipo === 'momento') G(c.punto, c.pieza).c += c.M / Lc;
  for (const c of ej.contactos || []) { const i = v('C' + c.punto); suma(N(c.punto + '*')[c.eje], i, 1); suma(N(c.punto)[c.eje], i, -1); }
  for (const a of ej.apoyos) {
    const gm = () => Object.keys(giro).filter(k => k.startsWith(a.punto + '/')).forEach(k => suma(giro[k], v('R' + a.punto + 'm'), 1 / Lc));
    if (a.tipo === 'guia' || (a.tipo === 'movil' && (a.dir ?? 90) !== 90)) { const r = (a.dir * Math.PI) / 180, i = v('R' + a.punto + 'r'); suma(N(a.punto).x, i, Math.cos(r)); suma(N(a.punto).y, i, Math.sin(r)); if (a.tipo === 'guia') gm(); continue; }
    if (a.tipo !== 'movil') suma(N(a.punto).x, v('R' + a.punto + 'x'), 1);
    suma(N(a.punto).y, v('R' + a.punto + 'y'), 1);
    if (a.tipo === 'empotramiento') gm();
  }
  for (const k of interior) if (nudo[k] && Object.keys(nudo[k].x).length === 1) delete nudo[k].x; // en horizontal, el cable no pide nada a ese punto
  for (const o of [...Object.values(nudo).flatMap(n => [n.x, n.y]).filter(Boolean), ...Object.values(giro)]) { const { c, ...r } = o; ec.push([r, -c]); }

  const nI = idx.size, A = ec.map(([o]) => { const f = Array(nI).fill(0); for (const k in o) f[k] = o[k]; return f; });
  const { x, rango, compatible } = gauss(A, ec.map(e => e[1])), val = k => x[idx.get(k)];
  const diagnostico = rango < ec.length && rango < nI ? 'mixta' : rango < ec.length ? 'mecanismo' : rango < nI ? 'hiperestatica' : 'isostatica';

  const esfuerzos = (id, s) => {
    const t = m.tramo(id), n = val('N' + id), w = val('V' + id), mo = val('M' + id), [qt, qn] = t.q;
    return { N: n - qt * s, V: w - qn * s, M: mo - w * s + (qn * s * s) / 2 };
  };
  /** Fuerza que recibe una parte en un punto por su unión con otras piezas. */
  const accionEn = (parte, k) => {
    const F = [0, 0];
    for (const t of m.tramos) if (parte.piezas.includes(t.pieza) && (t.a === k || t.b === k)) {
      const [c, s] = t.t, e = esfuerzos(t.id, t.a === k ? 0 : t.L), g = t.a === k ? -1 : 1;
      F[0] += g * (e.N * c - e.V * s); F[1] += g * (e.N * s + e.V * c);
    }
    for (const c of ej.cargas) if (c.tipo === 'puntual' && c.punto === k && !(c.en && c.en !== parte.id)) { F[0] -= c.F[0]; F[1] -= c.F[1]; }
    return F;
  };
  return { diagnostico, compatible, sobran: nI - rango, faltan: ec.length - rango, esfuerzos, accionEn,
    reaccion: (k, e, u) => { const R = q => (idx.has('R' + k + q) ? val('R' + k + q) : 0); if (idx.has('R' + k + 'r') && e !== 'm') return R('r') * (u ? 1 : e === 'x' ? Math.sign(Math.round(Math.cos((m.apoyo(k).dir * Math.PI) / 180))) : 1); return u ? R('x') * u[0] + R('y') * u[1] : R(e); }, axil: z => esfuerzos(z, 0).N,
    cable: id => ({ Hc: val('H' + id), VA: val('VA' + id), VE: val('VB' + id) }), carga: k => val('F' + k), biela: id => biela.has(id) };
}
