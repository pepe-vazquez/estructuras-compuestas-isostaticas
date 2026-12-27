// Sólidos libres: cada parte que se puede aislar, con todas las fuerzas que
// recibe. Una incógnita positiva actúa en el sentido «u» de su flecha.
import { resta, unidad, norma, fmt, fmtL, esCero, limpia } from '../comun/numeros.js';
import { t } from '../i18n.js';
import { con, conDe } from '../textos/gramatica.js';
import { enlaza, resultantes, trozos } from '../modelo/cargas.js';

const X = [1, 0], Y = [0, 1], op = u => [-u[0] || 0, -u[1] || 0];

/** Lista de sólidos del ejercicio y catálogo de sus incógnitas. */
export function solidos(m) {
  const { ej } = m, inc = new Map(), S = [];
  const nueva = (id, d) => { inc.set(id, { id, ...d, ...inc.get(id) }); return id; };
  const esAxil = z => z.incognita || 'N_' + z.id;
  const eje = u => (esCero(u[0]) ? 'y' : esCero(u[1]) ? 'x' : null);

  // --- fuerzas elementales ---
  const reaccion = (k, e) => ({ inc: nueva(k + e, { tipo: 'reaccion', punto: k, eje: e }), nombre: k + e, punto: k, p: m.pos(k), u: e === 'x' ? X : Y, clase: 'reaccion' });
  /** Reacción de dirección conocida: apoyo que rueda sobre un plano inclinado, guía o biela al suelo. u: sentido positivo. */
  const dirigida = (k, u, extra = {}) => { const e = eje(u); return e ? { ...reaccion(k, e), ...extra } : { inc: nueva('R_' + k, { tipo: 'reaccion', punto: k, eje: 'r', u, ...(extra.biela ? { biela: extra.biela } : {}), ...(extra.segun ? { segun: extra.segun } : {}) }), nombre: 'R_' + k, punto: k, p: m.pos(k), u, clase: 'reaccion', ...extra }; };
  const momento = k => ({ inc: nueva('M_' + k, { tipo: 'momento', punto: k }), nombre: 'M_' + k, punto: k, p: m.pos(k), u: [0, 0], momento: 1, clase: 'reaccion' });
  const deAngulo = g => { const r = (g * Math.PI) / 180; return [limpia(Math.cos(r)), limpia(Math.sin(r))]; };
  /** Biela inclinada cuyo apoyo se sustituye por una sola reacción, según la biela. */
  const alSuelo = (z, k) => { const a = m.apoyo(k), o = z.puntos.find(p => p !== k); return a?.comoBiela ? { u: unidad(resta(m.pos(o), m.pos(k))), alt: m.pos(o) } : null; };
  const reacciones = k => {
    const a = m.apoyo(k); if (!a) return [];
    if (a.tipo === 'empotramiento') return [reaccion(k, 'x'), reaccion(k, 'y'), momento(k)];
    if (a.tipo === 'guia') return [dirigida(k, deAngulo(a.dir), { segun: a.segun }), momento(k)];
    if (a.tipo === 'movil') return [dirigida(k, deAngulo(a.dir ?? 90))];
    if (a.comoBiela) { const z = m.sueltas.find(q => q.puntos.includes(k)), s = alSuelo(z, k); return [dirigida(k, s.u, { biela: z.id, alt: s.alt })]; }
    const b = m.sueltas.filter(z => z.puntos.includes(k));
    // Apoyo al final de una sola biela vertical u horizontal: la reacción lleva su dirección
    if (a.tipo === 'fijo' && b.length === 1 && !m.deParte(k).length) {
      const o = b[0].puntos.find(p => p !== k), e = eje(unidad(resta(m.pos(o), m.pos(k))));
      if (e) return [reaccion(k, e)];
    }
    if (m.cables.some(c => c.puntos.includes(k)) && !m.deParte(k).length) return m.cables.filter(c => c.puntos.includes(k)).flatMap(c => extremoCable(c, k, 'reaccion'));
    return [reaccion(k, 'x'), reaccion(k, 'y')];
  };
  const axil = (z, k) => { // sobre lo que hay en k: positiva si la barra tira de k (tracción)
    const o = z.puntos.find(p => p !== k), u = unidad(resta(m.pos(o), m.pos(k)));
    const a = m.apoyo(o), e = eje(u);
    // tracción que da el enunciado, la misma a los dos lados de una polea sin rozamiento
    if (z.dato) return { nombre: z.dato.nombre, simb: z.dato.nombre, num: fmt(z.dato.valor), valor: z.dato.valor, punto: k, otro: o, p: m.pos(k), alt: m.pos(o), u, clase: 'union', biela: z.id, axil: true };
    if (alSuelo(z, o)) return { ...dirigida(o, alSuelo(z, o).u, { biela: z.id, alt: m.pos(o) }), punto: k, p: m.pos(k), clase: 'union' };
    if (z.clase === 'barra' && a && !m.deParte(o).length && e) { // biela al suelo: su fuerza es la reacción
      return { inc: nueva(o + e, { tipo: 'reaccion', punto: o, eje: e, biela: z.id }), nombre: o + e, punto: k, p: m.pos(k), u: e === 'x' ? X : Y, clase: 'union', biela: z.id };
    }
    return { inc: nueva(esAxil(z), { tipo: 'axil', pieza: z.id }), nombre: esAxil(z), punto: k, otro: o, p: m.pos(k), alt: m.pos(o), u, clase: 'union', biela: z.id, axil: true };
  };
  const union = (k, parte) => { // articulación entre dos partes: positiva sobre la que se aísla antes
    const [a] = m.deParte(k).sort((p, q) => orden(p) - orden(q)), sg = parte.id === a.id ? 1 : -1;
    const c = m.contacto(k);
    return (c ? [c.eje] : ['x', 'y']).map(e => ({ inc: nueva(k + e, { tipo: 'union', punto: k, eje: e, parte: a.id, ...(c ? { carrito: true } : {}) }), nombre: k + e, punto: k, p: m.pos(k), u: (e === 'x' ? X : Y).map(c => c * sg || 0), clase: 'union' }));
  };
  const orden = p => { const i = (ej.partes || []).findIndex(d => d.id === p.id); return i < 0 ? 99 : i; };
  const extremoCable = (c, k, clase) => { // fuerzas SOBRE el cable en su extremo
    const izq = k === c.puntos[0], n = `V_${k}`;
    return [{ inc: nueva('H_c', { tipo: 'cable', pieza: c.id, dato: 'Hc' }), nombre: 'H_c', punto: k, p: m.pos(k), u: izq ? op(X) : X, clase },
      { inc: nueva(n, { tipo: 'cable', pieza: c.id, dato: izq ? 'VA' : 'VE' }), nombre: n, punto: k, p: m.pos(k), u: Y, clase }];
  };
  const puntual = c => c.incognita ? { inc: nueva(c.nombre, { tipo: 'carga', punto: c.punto }), nombre: c.nombre, punto: c.punto, p: m.pos(c.punto), u: unidad(c.F), clase: 'carga' }
    : { nombre: c.nombre, punto: c.punto, p: m.pos(c.punto), u: unidad(c.F), valor: norma(c.F), simb: c.simb || c.nombre, num: c.num || fmt(norma(c.F)), clase: 'carga' };
  const repartida = r => ({ nombre: `${r.carga.nombre} · ${fmtL(r.L)}`, p: r.centro, u: r.u, valor: r.total, simb: `${r.carga.nombre} · ${fmtL(r.L)}`, num: `${fmt(r.carga.q)} · ${fmtL(r.L)}`,
    clase: 'carga', reparto: r });
  const aplicado = c => ({ nombre: c.nombre, punto: c.punto, p: m.pos(c.punto), u: [0, 0], momento: Math.sign(c.M), valor: Math.abs(c.M), simb: c.nombre, num: fmt(Math.abs(c.M)), clase: 'carga' });
  const cargasDe = (piezas, puntos, parte) => { const q = enlaza(m, ej.cargas.filter(c => c.tipo === 'repartida' && piezas.includes(c.pieza)).flatMap(c => resultantes(m, c)));
    return ej.cargas.flatMap(c => c.tipo === 'momento' ? (piezas.includes(c.pieza) && puntos.includes(c.punto) ? [aplicado(c)] : []) : c.tipo === 'puntual' ? (puntos.includes(c.punto) && !(c.en && parte && c.en !== parte) ? [puntual(c)] : []) : q.filter(r => r.carga === c).map(repartida)); };

  /** Fuerzas que llegan a una parte desde fuera: apoyos, articulaciones, bielas y cables. */
  const interior = (z, parte) => z.puntos.every(k => parte.puntos.includes(k)); // cable o biela con los dos extremos en la misma parte: no es una fuerza exterior
  const externas = (parte) => parte.puntos.flatMap(k => [
    ...(m.apoyo(k) ? reacciones(k) : []),
    ...(m.deParte(k).length > 1 ? union(k, parte) : []),
    ...m.sueltas.filter(z => z.puntos.includes(k) && !interior(z, parte)).map(z => axil(z, k)),
    ...m.cables.filter(c => c.puntos.includes(k)).flatMap(c => extremoCable(c, k, 'union').map(f => ({ ...f, u: op(f.u) }))),
  ]);

  // --- estructura completa ---
  const cableInt = m.cables.flatMap(c => c.puntos);
  const todos = Object.keys(ej.puntos);
  S.push({ id: 'completa', tipo: 'completa', nombre: t('estructura completa'), piezas: m.piezas.map(z => z.id), puntos: todos,
    fuerzas: [...ej.apoyos.flatMap(a => reacciones(a.punto)), ...cargasDe(m.piezas.map(z => z.id), todos)],
    centros: todos.filter(k => ej.puntos[k][1] != null && ej.puntos[k][0] != null) });
  // --- partes ---
  for (const p of m.partes) { const dentro = m.sueltas.filter(z => interior(z, p)); S.push({ id: p.id, tipo: p.tipo, nombre: p.nombre, titulo: p.titulo, piezas: [...p.piezas, ...dentro.map(z => z.id)], puntos: p.puntos, centros: p.puntos,
    internas: dentro.flatMap(z => z.puntos.map(k => axil(z, k))), fuerzas: [...externas(p), ...cargasDe(p.piezas, p.puntos, p.id)] }); }
  // --- cables ---
  for (const c of m.cables) {
    const A = c.puntos[0], B = c.puntos.at(-1), D = c.conocido, iD = c.puntos.indexOf(D), ext = k => extremoCable(c, k, m.apoyo(k) && !m.deParte(k).length ? 'reaccion' : 'union');
    // cargas puntuales y péndolas que llegan a cada punto, y carga por metro horizontal
    const en = k => [...ej.cargas.filter(q => q.tipo === 'puntual' && q.punto === k).map(puntual), ...m.sueltas.filter(z => z.puntos.includes(k)).map(z => axil(z, k))];
    const reparto = ks => ej.cargas.filter(q => q.tipo === 'repartida' && q.pieza === c.id).flatMap(q => (ks ? trozos(m, q).filter(r => ks.includes(r.a) && ks.includes(r.b)) : resultantes(m, q))).map(repartida);
    S.push({ id: c.id, tipo: 'cable', corteEn: { punto: D, bajo: !!c.bajo }, nombre: c.nombre, piezas: [c.id], puntos: c.puntos, centros: c.bajo ? [A, B] : [A, D, B],
      fuerzas: [...ext(A), ...ext(B), ...c.puntos.slice(1, -1).flatMap(en), ...reparto()] });
    for (const lado of ['izq', 'der']) { // el alumno puede quedarse con cualquiera de los dos lados (Pepe, 26-12-2026)
      const izq = lado === 'izq', ks = izq ? c.puntos.slice(0, iD + 1) : c.puntos.slice(iD), fin = izq ? A : B, nombre = izq ? t`lado izquierdo del cable cortado en ${D}` : t`lado derecho del cable cortado en ${D}`;
      const corte = { punto: D, lado, bajo: !!c.bajo, sig: c.puntos[izq ? iD + 1 : iD - 1] };
      // En el punto más bajo la tracción es horizontal y vale H_c: sirven las tres ecuaciones.
      // En otro punto se corta junto a su carga, sin incluirla; las fuerzas del corte pasan por él: solo tiene sentido ΣM
      const tira = c.bajo ? [{ inc: 'H_c', nombre: 'H_c', punto: D, p: m.pos(D), u: izq ? X : op(X), clase: 'union' }] : [];
      S.push({ id: `${c.id}-${lado}`, tipo: 'corte-cable', nombre, piezas: [c.id], puntos: ks, centros: c.bajo ? [D, fin] : [D], soloMomentos: !c.bajo, corte,
        fuerzas: [...ext(fin), ...tira, ...ks.slice(1, izq ? -1 : undefined).filter(k => k !== D && k !== fin).flatMap(en), ...(c.bajo ? reparto(ks) : [])] });
    }
  }
  // --- nudos sueltos y nudos que pide el ejercicio ---
  const enNudo = k => { const bs = m.bielas.filter(z => z.puntos.includes(k)); return [...(m.apoyo(k) ? reacciones(k) : []), ...bs.map(z => axil(z, k)),
    ...m.cables.filter(c => c.puntos.includes(k)).flatMap(c => extremoCable(c, k, 'union').map(f => ({ ...f, u: op(f.u) }))),
    ...(m.deParte(k).length > 1 ? union(k, m.celosias.find(c => c.puntos.includes(k))) : []), ...ej.cargas.filter(c => c.tipo === 'puntual' && c.punto === k).map(puntual)]; };
  for (const k of [...m.nudosLibres, ...(ej.nudos || [])]) S.push({ id: 'nudo-' + k, tipo: 'nudo', nombre: t`nudo ${k}`, piezas: m.bielas.filter(z => z.puntos.includes(k)).map(z => z.id), puntos: [k], centros: [], fuerzas: enNudo(k) });
  // --- cortes de Ritter en la celosía ---
  for (const corte of ej.cortes || []) {
    const c = m.celosias.find(q => corte.every(b => q.piezas.includes(b))); if (!c) throw new Error(`${ej.id}: corte ${corte} fuera de la celosía`);
    const resto = c.piezas.filter(b => !corte.includes(b)).map(m.pieza);
    const lado = new Map(); let n = 0;
    for (const k of c.puntos) if (!lado.has(k)) { const cola = [k]; lado.set(k, n); while (cola.length) { const a = cola.pop(); for (const z of resto) if (z.puntos.includes(a)) for (const b of z.puntos) if (!lado.has(b)) { lado.set(b, n); cola.push(b); } } n++; }
    if (n !== 2 || corte.some(b => lado.get(m.pieza(b).puntos[0]) === lado.get(m.pieza(b).puntos[1]))) throw new Error(`${ej.id}: el corte ${corte} no separa la celosía en dos partes`);
    const cx = g => { const q = c.puntos.filter(k => lado.get(k) === g).map(k => m.pos(k)[0]); return q.reduce((a, b) => a + b, 0) / q.length; };
    for (const g of [0, 1]) {
      const ks = c.puntos.filter(k => lado.get(k) === g), pz = resto.filter(z => ks.includes(z.puntos[0])).map(z => z.id), izq = cx(g) < cx(1 - g), suya = con('la', c.nombre);
      S.push({ id: `corte-${corte.join('-')}-${izq ? 'izq' : 'der'}`, tipo: 'corte', nombre: izq ? t`lado izquierdo ${conDe(suya)}, corte por ${corte.join(', ')}` : t`lado derecho ${conDe(suya)}, corte por ${corte.join(', ')}`, corte, padre: c.id, celosia: m.celosias.length > 1 ? suya : t('la celosía'), piezas: pz, puntos: ks, centros: c.puntos,
        fuerzas: [...corte.map(b => axil(m.pieza(b), m.pieza(b).puntos.find(k => ks.includes(k)))), ...externas({ ...c, puntos: ks }), ...cargasDe(pz, ks, c.id)] });
    }
  }
  for (const s of S) { s.nota = ej.notas?.[s.id] || ''; s.varias = m.celosias.length > 1; }
  return { lista: S, inc, por: id => S.find(s => s.id === id), externas, trozos: c => trozos(m, c), cableInt };
}
