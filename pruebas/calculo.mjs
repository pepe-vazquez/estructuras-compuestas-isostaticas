// Valores, ecuaciones escritas, leyes, caminos y contraste de los dos cálculos.
import fs from 'node:fs';
import { REF, ejercicios, monta, leyesDe, ok, cerca, fin, lee, tamano } from './comun.mjs';
import * as tx from '../js/textos/es.js';
import { contrastar } from '../js/contraste.js';
import { puntoBajo, tramosCable } from '../js/didactica/cable.js';
import { descenso, polea, tension } from '../js/didactica/poleas.js';
import { coste, mejorCamino } from '../js/didactica/camino.js';
import { esquemaLey } from '../js/dibujo/tramo.js';
import { solidoLibre, estructura } from '../js/dibujo/esquema.js';
import { diagrama } from '../js/dibujo/diagramas.js';

// Datos del enunciado, tecleados aquí aparte
const DATOS = { 1984: { q: 20, P: 30 }, 2023: { q: 2, P: 10 }, 1996: { q: 2, P: 10 }, 2025: { q: 20, P_1: 4, P_2: 8, P_3: 10 },
  '1984-carrito': { q: 2 }, 1985: { q: 2 }, 1988: { q: 6, P: 16 }, '1984-puente': { q: 10, P_1: 50, P_2: 50 }, 2000: { q: 3, P: 5, M: 4 }, '2002-a': { q_1: 5, q_2: 30 }, '2002-quebrada': { q: 2, P_1: 3, P_2: 2 },
  2006: { q_1: 10, q_2: 5, P_1: 100, P_2: 100 }, '2007-rotula': { q: 2, P: 10 }, '2007-celosia': { q: 2, P: 10 }, 2020: { q: 2, P_1: 4, P_2: 10 }, soporte: { P_1: 4, P_2: 5 }, '1988-arco': { q_1: 4, q_2: 3 }, 2022: { q_1: 2, q_2: 1, P_1: 10, P_2: 20 }, 2024: { q: 5, P: 2 },
  '2024-control': { T: 10, P: 10 }, 'portico-polea': { q: 30, T: 4, P: 4 }, mastil: { T: 10 }, 2005: { P: 7.5, P_1: 11, P_2: 11 }, 2017: { q: 30, M: 30, P_1: 10, P_2: 3, P_3: 6 }, '2000-colgada': { p: 2 }, 2015: { Q: 2.5 }, '2024-celosia': { Q: 5 }, 'dos-celosias': { q: 2, P: 10 } };
const ORDEN = { // apartado 6 del pliego
  1984: 'T Ax Ay ~ N_DE Dx Dy Fx Fy', 2023: 'Ax N_DE Ay Ix Iy Fy', 1996: 'Ax By Ay T Gx Gy N_KL N_HL N_HG N_KH N_IL N_LG', 2025: 'V_A H_c Hy Ix Iy' /* cinco ecuaciones: V_E no hace falta */,
  '1984-carrito': 'By Dx Dy R_A Cx Cy', 1985: 'Dx By Dy R_E Ax Ay', 1988: 'Gx Cy Gy Dx Ax Ay Ex Ey M_E', '1984-puente': 'Dx Cy Dy Gx Gy M_G Hx Hy M_H', 2000: '~ R_F M_E', '2002-a': 'Ax Ey Ay Dy By Cy Cx Dx Bx', '2002-quebrada': 'Ax Cx Cy Gx Gy M_G',
  2006: '~ Jy Ax Ay', '2007-rotula': 'Ey Fx Ax Ay', '2007-celosia': '~ Ay Ix Iy N_EG N_DF N_EF', 2020: 'N_DE Hx Hy Ax Ay M_A Kx Ky M_K N_EF N_EG N_FG N_GH', soporte: 'N_DF N_EG N_EF N_AD Ix Iy M_I',
  '1988-arco': 'Ax By Ay Fy Dy Dx Fx Hx Hy N_EF N_CF N_CE N_BC N_DE N_BE N_BD N_AD N_AB', 2022: 'Ex Ay Ey N_FH N_GH N_CF N_FG N_CG N_DG', 2024: 'R_E Fx Fy',
  '2024-control': '~ N_DE Ax Ay M_A', 'portico-polea': 'Ax Ay M_A', mastil: 'T_BC P Ex Ey M_E', 2005: 'V_D H_c V_G Ax By Ay', 2017: '~ H_c V_A ~ Hy Gx Gy Kx Ky', '2000-colgada': 'T_CI T_BF V_D H_c V_A', 2015: 'H_c V_D V_C Ay Bx By N_AC N_AB N_BC',
  '2024-celosia': 'Ax By Ay H_c V_G V_H N_EG N_CG N_AC N_CE N_AF N_EK', 'dos-celosias': 'H_c V_F V_G Ay Bx By Kx Rx Ry N_CE N_BD N_CD N_GP N_GH N_HP N_PQ N_HQ N_HI' };
// Barras que solo aparecen al elegir otro camino; nudos K y M a mano
const OTRAS = { 1996: { N_JK: 100 / 3, N_LM: 100 / 3, N_GI: -Math.hypot(20, 100 / 3), N_JH: -10 / Math.sin(Math.atan(0.3)), N_IM: -Math.hypot(20, 100 / 3) } };
const abs0 = v => (Math.abs(v) < 1e-9 ? 0 : v);

/** Texto del redondeo: la suma da cero con todos los decimales, la unidad es la suya y una reacción equivocada no se da por buena. */
function resto(id, q, S, e, R, fuerzas) {
  const t = tx.comprobacion(q), M = q.e.tipo === 'M', n = `${id} ${q.e.id}: «${t}»`;
  ok(q.exacta && t.endsWith('as operaciones son correctas.') && !/reacciones son correctas/.test(t), `${n} no cuadra con todos los decimales`);
  if (q.resto) { const [, s, ud, p, mayor] = t.match(/^La suma da (−?[\d,]+) (kN·m|kN), (?:un|menos del) ([\d,]+) % del? .*?\(([\d,]+) kN/) || [];
    ok(ud === (M ? 'kN·m' : 'kN') && t.includes(M ? 'momento' : 'fuerza mayor') && !(!M && /momento|distancia/.test(t)), `${n} unidad`); ok(/[1-9]/.test(p || ''), `${n} porcentaje nulo`);
    const z = v => +v.replace('−', '-').replace(',', '.'); cerca(z(p), Math.max(0.01, (Math.abs(z(s)) / z(mayor)) * 100), 0.006, `${n} porcentaje`); }
  const neto = i => q.e.terminos.reduce((s, x) => s + (x.f.inc === i ? x.k : 0), 0), i = q.e.terminos.map(x => x.f.inc).find(i => i && Math.abs(neto(i)) > 1e-6); if (!i) return; // entra dos veces y se anula
  const mal = { ...e, valores: new Map(e.valores).set(i, e.valores.get(i) * 1.01) }, w = R.comprobar(S, mal, { fuerzas });
  ok(!w || !w.e.terminos.some(x => x.f.inc === i) || (!w.exacta && !tx.comprobacion(w).includes('correctas')), `${n} da por buena una reacción equivocada`);
}

function ecuacion(id, p, vals) {
  const tol = 0.012 * tamano(p.e, vals) + 0.02;
  cerca(lee(p.letras.replace(' = 0', ''), vals), 0, tol, `${id} ${p.id} con letras`);
  cerca(lee(p.numeros.replace(' = 0', ''), vals), 0, tol, `${id} ${p.id} con números`);
  cerca(lee(p.operada.replace(' = 0', ''), vals), 0, tol, `${id} ${p.id} operada`);
  const d = p.despeje.split(' = ').slice(1); for (const s of d) cerca(lee(s, vals), vals[p.despeje.split(' = ')[0]], 0.02 + 0.012 * Math.abs(vals[p.incognita] || 0), `${id} ${p.id} despeje`);
  ok(!/(sen|cos) (90|0|180)°/.test(p.letras + p.numeros + p.operada), `${id} ${p.id}: seno o coseno innecesario`);
  ok(!/· 0(?![,\d])|(^|[ (])0 ·/.test(p.letras + ' ' + p.numeros), `${id} ${p.id}: término nulo escrito`);
}

for (const ej of ejercicios) {
  const id = ej.id, X = monta(ej), { m, sol, R, L, comp } = X, r = REF[id], ref = Object.fromEntries(Object.entries(r.incognitas).map(([k, v]) => [k, abs0(v)])), vals = { ...ref, ...OTRAS[id], ...r.otras, ...DATOS[id] };
  ok(id === '2000-colgada' ? comp.diagnostico === 'mecanismo' && comp.compatible : comp.diagnostico === 'isostatica', id + ' isostática'); // la pieza colgada puede oscilar, pero está en equilibrio
  const e = R.rehacer(ej.camino), pideC = [...e.valores.keys()], v = i => (e.valores.has(i) ? e.valores.get(i) : null);
  // valores frente a las referencias y orden del pliego
  for (const [k, w] of Object.entries(ref).filter(([k]) => ORDEN[id].split(' ').includes(k) || (k === 'N_EF' && !['2024-celosia', '2024-control'].includes(id)))) { ok(v(k) != null, `${id} ${k} no se obtiene`); cerca(v(k), w, 1e-6 * Math.max(1, Math.abs(w)), `${id} ${k}`); }
  ok([...e.valores.keys()].every(k => k in ref), `${id}: incógnita sin referencia`);
  ok(e.pasos.map(p => (p.tipo === 'relacion' ? '~' : p.incognita)).join(' ') === ORDEN[id], `${id}: orden ${e.pasos.map(p => (p.tipo === 'relacion' ? '~' : p.incognita)).join(' ')}`);
  const cargas = sol.por('completa').fuerzas.filter(f => !f.inc); cerca(cargas.reduce((a, f) => a + f.valor, 0), Object.values(r.cargas).reduce((a, b) => a + b, 0), 1e-9, id + ' suma de cargas');
  // ecuaciones escritas y dibujo de cada paso
  let ant = R.vacio(); e.pasos.forEach((p, i) => {
    ecuacion(id, p, vals); const va = k => (p.antes.has(k) ? p.antes.get(k) : null);
    const g = solidoLibre(m, p.e.solido, { ec: p.e, valor: va, ancho: 560 }).svg;
    for (const t of p.e.terminos) if (t.arm) ok(new RegExp(`class="tc"[^>]*>${t.arm.d.toFixed(2).replace('.', ',')}<`).test(g), `${id} ${p.id}: falta la cota ${t.arm.d}`);
    const nc = new Set(p.e.terminos.filter(t => t.arm).map(t => t.arm.eje + (t.arm.eje === 'b' ? t.arm.p.map(c => c.toFixed(4)) : t.arm.p[t.arm.eje === 'h' ? 0 : 1].toFixed(4)))).size; ok((g.match(/class="ct bz"/g) || []).length === nc, `${id} ${p.id}: cotas de más o de menos`);
    // lo que aún no se conoce no sale con número
    for (const f of p.e.solido.fuerzas) if (f.inc && va(f.inc) == null) ok(!new RegExp(`${f.inc.replace('_', '')} = `).test(g.replace(/<[^>]+>/g, '')), `${id} ${p.id}: se adelanta ${f.inc}`);
  });
  const verComp = [sol.por('completa'), ...sol.lista.filter(S => ['cuerpo', 'celosia', 'cable'].includes(S.tipo))], delBajo = { 'dos-celosias': ['F', 'G'] }[id] || [], puntosDe = s => new Set([...delBajo, ...s.pasos.map(p => p.id.split(':')).filter(q => q[1] === 'M').map(q => q[2])]);
  ok(verComp.some(S => R.comprobar(S, e)), `${id}: sin comprobación`); ok(ej.preguntas.some(q => q.final), `${id}: no enseña la comprobación`);
  for (const f of [false, true]) for (const S of verComp) { const q = R.comprobar(S, e, { fuerzas: f }); if (q) resto(id, q, S, e, R, f); }
  for (const S of sol.lista) { const q = R.comprobar(S, e); if (q) { ok(!puntosDe(e).has(q.e.id.split(':')[2]), `${id} comprobación en un punto ya usado: ${q.e.id}`); ok(Math.abs(q.resto) < Math.max(0.12, 0.0006 * tamano(q.e, vals)), `${id} comprobación ${S.id} ${q.resto}`); cerca(lee(q.numeros), q.resto, 0.006, `${id} comprobación ${S.id}`); } }
  // lo que el alumno puede leer en el dibujo: brazos horizontales o verticales con dos decimales y ángulos con la horizontal (Pepe, 25-12-2026)
  const metros = t => (t.match(/(?<![\d,])\d+(,\d+)?(?!\d)/g) || []).every(n => /,\d\d$/.test(n)), grado = u => ((Math.atan2(Math.abs(u[1]), Math.abs(u[0])) * 180) / Math.PI);
  for (const S of sol.lista) for (const q of R.posibles(S)) for (const t of q.terminos) if (t.arm) { const O = m.pos(q.centro), r = [t.arm.p[0] - O[0], t.arm.p[1] - O[1]], perp = Math.abs(r[0] * t.f.u[0] + r[1] * t.f.u[1]) < 1e-9, L0 = Math.hypot(...r);
    // directa solo si una barra (no un cable) une en línea recta el centro con la fuerza y la fuerza es perpendicular a ella
    const sobre = p => S.piezas.map(i => m.pieza(i)).some(z => z.clase === 'barra' && z.puntos.slice(1).some((k, i) => { const a = m.pos(z.puntos[i]), b = m.pos(k), D = (x, y) => Math.hypot(x[0] - y[0], x[1] - y[1]); return Math.abs(D(p, a) + D(p, b) - D(a, b)) < 1e-9; }));
    const w0 = r[0] * t.f.u[0] + r[1] * t.f.u[1], pie = [0, 1].map(i => t.arm.p[i] - w0 * t.f.u[i]), sabido = [t.f.p, ...S.puntos.map(k => m.pos(k))].some(p => Math.hypot(p[0] - pie[0], p[1] - pie[1]) < 1e-9);
    const directa = sabido && [0, 0.02, 0.25, 0.5, 0.75, 0.98, 1].every(w => sobre([O[0] + (pie[0] - O[0]) * w, O[1] + (pie[1] - O[1]) * w]));
    if (t.trig) ok(t.arm.p === t.f.p && t.f.p.every((c, i) => !t.f.punto || t.f.reparto || Math.abs(c - m.pos(t.f.punto)[i]) < 1e-9), `${id} ${q.id}: componentes fuera del punto de aplicación`);
    if (t.f.u[0] && t.f.u[1]) ok(directa === (t.arm.eje === 'b'), `${id} ${q.id}: ${directa ? 'distancia directa sin usar' : 'distancia que no es directa'}`);
    if (t.arm.eje === 'b') { ok(perp && Math.abs(L0 - t.arm.d) < 1e-9 && !t.trig, `${id} ${q.id}: distancia sobre la barra mal medida`); continue; }
    const j = t.arm.eje === 'h' ? 0 : 1; ok(['h', 'v'].includes(t.arm.eje) && Math.abs(Math.abs(t.arm.p[j] - O[j]) - t.arm.d) < 1e-9, `${id} ${q.id}: brazo que no es horizontal ni vertical`); if (t.f.u[0] && t.f.u[1]) ok(!!t.trig && Math.abs((t.trig[1] * 180) / Math.PI - grado(t.f.u)) < 1e-9, `${id} ${q.id}: fuerza inclinada sin proyectar`); }
  for (const l of leyesDe(ej).map(t => L.ley(t, v))) { const angs = [l.angulo && (l.angulo * 180) / Math.PI, ...l.lado.fuerzas.filter(f => !f.momento).map(f => grado(f.u)), ...l.lado.cargas.map(c => grado(c.u))];
    for (const k of ['N', 'V', 'Mf']) for (const [, a] of l.esfuerzos[k].letras.matchAll(/(?:sen|cos) ([\d,]+)°/g)) ok(angs.some(w => w && Math.abs(w - +a.replace(',', '.')) < 0.006), `${id} ${l.id}: ángulo ${a}° que no se conoce`);
    for (const d of l.dib) for (const b of [d.brazo, ...(d.brazos || []).map(z => z.txt)]) ok(metros(b.replace(/(sen|cos) [\d,]+°|\/ 2/g, '')), `${id} ${l.id}: brazo ${b} sin dos decimales`);
    for (const f of l.dib.filter(d => d.brazos)) ok(f.ejes && f.par && f.per, `${id} ${l.id}: ${f.letra} se dibuja sin sus componentes`); }
  { const g = estructura(m, { ancho: 640 }).svg + sol.lista.map(S => { const q = R.comprobar(S, e); return q ? solidoLibre(m, S, { ec: q.dibujo, valor: v, ancho: 560 }).svg : ''; }).join(''); for (const [, t] of g.matchAll(/class="tc"[^>]*>([^<]*)</g)) ok(/°$|^x$|[a-zé]{3}/.test(t) || /^\d+,\d\d$/.test(t), `${id}: cota «${t}» sin dos decimales`); }
  // leyes frente a las referencias, texto incluido
  const ls = leyesDe(ej).map(t => L.ley(t, v));
  for (const l of ls) {
    const k = l.tramo.L, F = r.esfuerzos[l.id]; ok(!!F, `${id} ${l.id} sin referencia`);
    for (const [s, N, V, M] of F) {
      const a = l.enS(s); cerca(a.N, N, 1e-6, `${id} ${l.id} N(${s})`); cerca(a.V, V, 1e-6, `${id} ${l.id} V(${s})`); cerca(a.Mf, M, 1e-5, `${id} ${l.id} Mf(${s})`);
      const u = l.origen ? s : k - s, w = { ...vals, x: u, 'x′': u };
      for (const [q, t] of [['N', N], ['V', V], ['Mf', M]]) for (const c of ['letras', 'numeros', 'simple']) cerca(lee(l.esfuerzos[q][c], w), t, 0.025 + 0.012 * (Math.abs(t) + (q === 'Mf' ? 130 : 45) * (id === '2025' ? 1 : 0.5)), `${id} ${l.id} ${q} ${c} en ${s}`);
    }
    const h = 1e-4; for (const f of [0.2, 0.5, 0.8]) cerca((l.enS(k * f + h).Mf - l.enS(k * f - h).Mf) / (2 * h), -l.enS(k * f).V, 1e-5, `${id} ${l.id} dMf/dx = −V`);
    if (l.ext != null) cerca(l.esfuerzos.V.en(l.ext), 0, 1e-9, `${id} ${l.id} extremo`);
    esquemaLey(m, l, { valor: v });
  }
  for (const mag of ['N', 'V', 'Mf']) { const g = diagrama(m, ls, mag).svg, max = Math.max(...ls.flatMap(l => [0, .25, .5, .75, 1].map(f => Math.abs(l.enS(l.tramo.L * f)[mag])))); ok(max < 1e-9 || /class="sig/.test(g), `${id} ${mag}: sin signo en el diagrama`); }
  if (r.tension) { const q = polea(m, 'cable', v), t = tension(m, 'cable', v), d = descenso(m, 'cable', v, 35); cerca(q.x, r.polea[0], 1e-6, 'polea, x'); cerca(q.y, r.polea[1], 1e-6, 'polea, y'); cerca(t.s, r.tension, 1e-6, 'tensión'); cerca(d.baja, r.descenso, 1e-6, 'descenso');
    for (const l of [q.lineas.t, q.lineas.fx[1], q.lineas.fy[1], q.lineas.r, t.lineas.a.replace(' mm²', '').replace('π', '3,14159'), t.lineas.s.replace(' MPa', ''), d.lineas.h, d.lineas.v, d.lineas.fy[1], d.lineas.m[1]]) { const [x, y] = l.split(' = ').slice(-2); cerca(lee(x), lee(y), 0.012, 'línea ' + l); } }
  if (r.x) { const b = puntoBajo(m, 'cable'), q = 2, H = ref.H_c; cerca(b.x, r.x, 1e-9, 'punto más bajo'); for (const k of ['izq', 'der']) cerca(lee(b.lineas[k].replace(' = 0', ''), { H_c: H, q, x: r.x }), 0, 1e-6, 'punto más bajo, ' + k); for (const k of ['divide', 'raiz', 'x']) { const l = b.lineas[k].replace(/√([\d,]+)/g, '√($1)').split(' = ').map((t, i) => (k === 'x' && !i ? t : t.replace(/x/g, String(r.x))));  for (let i = 1; i < l.length; i++) cerca(lee(l[i - 1], { x: r.x }), lee(l[i], { x: r.x }), 0.001 + (k === 'x' ? 0.01 : 0), 'punto más bajo, ' + k); } }
  if (m.cables[0]?.bajo) { const c = tramosCable(m, 'cable', v), z = m.cables[0].puntos; for (const [i, k] of [[0, z[0]], [1, z.at(-1)]]) { cerca(c.extremos[i].T, Math.hypot(ref.H_c, ref['V_' + k]), 1e-9, `${id} T en ${k}`); const l = c.extremos[i].lineaT.numeros.split(' = '); cerca(lee(l[1]), lee(l[2]), 0.012, `${id} línea T ${k}`); } }
  if (r.cable) { const c = tramosCable(m, 'cable', v);
    for (const f of c.filas) { const [T, a] = r.cable[f.a + f.b]; cerca(f.T, T, 1e-6, `T ${f.a}${f.b}`); cerca((f.ang * 180) / Math.PI, a, 1e-6, `ángulo ${f.a}${f.b}`);
      const dcha = s => s.split(' = '); const n = dcha(f.lineaT.numeros); cerca(lee(n[1]), lee(n[2]), 0.012, 'línea T ' + f.a); const b = dcha(f.lineaB); cerca(lee(b[0]), lee(b[1]), 0.012, 'línea desnivel ' + f.a);
      const V = dcha(f.lineaV.numeros); if (V.length > 2) cerca(lee(V[1]), lee(V[2]), 0.011, 'línea V ' + f.a); }
    for (const [k, p] of Object.entries(r.forma)) cerca(c.forma[k][1], p[1], 1e-6, `altura de ${k}`); }
  // contraste: coincide, detecta un motor falseado y funciona sin motor
  ok(contrastar(m, sol, comp, e.valores, ls).length === 0, `${id}: los dos cálculos no coinciden`);
  for (const k of e.valores.keys()) { const c = new Map(e.valores); c.set(k, c.get(k) + 0.01); ok(contrastar(m, sol, comp, c, []).length > 0, `${id}: no detecta ${k} falseado`); }
  const falso = { ...comp, esfuerzos: (t, s) => { const q = comp.esfuerzos(t, s); return { ...q, V: q.V + 0.01 }; } }; ok(contrastar(m, sol, falso, e.valores, ls).length === ls.length, `${id}: no detecta leyes falseadas`);
  ok(contrastar(m, sol, null, e.valores, ls).length === 0, id + ' sin motor');
  // caminos al azar: cualquier orden válido llega a los mismos valores y cada ecuación escrita es correcta
  let semilla = 7; const azar = n => (semilla = (semilla * 16807) % 2147483647) % n;
  const todas = sol.lista.flatMap(S => R.posibles(S)).map(q => q.id);
  for (let n = 0; n < 25; n++) { let s = R.vacio(); for (let i = 0; i < 40; i++) { const ps = todas.map(q => R.plantear(q, s)).filter(p => p.tipo === 'resuelve'); if (!ps.length) break; const p = ps[azar(ps.length)]; if (n < 8) ecuacion(id, p, vals); s = R.aplicar(p.id, s).est; }
    for (const [k, w] of s.valores) cerca(w, vals[k] ?? NaN, 1e-6, `${id} camino al azar, ${k}`); ok(contrastar(m, sol, comp, s.valores).length === 0, `${id}: camino al azar no coincide`); }
  // la comprobación nunca repite un punto, elija lo que elija el alumno; si los gasta todos, usa una suma de fuerzas sin plantear
  for (let n = 0; n < 60; n++) { let ids = []; for (let i = azar(12); i > 0; i--) { const s = R.rehacer(ids), ps = todas.filter(q => (n % 2 ? q.includes(':M:') : true) && R.plantear(q, s).tipo === 'resuelve'); if (!ps.length) break; ids.push(ps[azar(ps.length)]); }
    const s = R.rehacer(R.completar(ids, ej.camino, pideC)), hechas = new Set(s.pasos.map(p => p.id)), us = puntosDe(s), a = verComp.map(S => R.comprobar(S, s)).filter(Boolean), b = a.length ? a : verComp.map(S => R.comprobar(S, s, { fuerzas: true })).filter(Boolean);
    ok(b.length > 0, `${id}: sin comprobación con ${ids}`);
    for (const q of b) { ok(q.exacta, `${id} ${q.e.id}: no da cero con todos los decimales con ${ids}`); const [, t, k] = q.e.id.split(':'); ok(t === 'M' ? !us.has(k) : !hechas.has(q.e.id), `${id}: ${q.e.id} ya usada con ${ids}`); ok(Math.abs(q.resto) < Math.max(0.12, 0.0012 * tamano(q.e, vals)), `${id} ${q.e.id}: resto ${q.resto}`); cerca(lee(q.numeros), q.resto, 0.006, `${id} ${q.e.id} con ${ids}`); } }
  // sustitución: cualquier pareja de ecuaciones de una parte con las mismas dos incógnitas da los valores correctos y se escribe bien
  let parejas = 0; for (let i = 0; i <= ej.camino.length; i++) { const s = R.rehacer(ej.camino.slice(0, i)); if (s.rel.size) continue;
    for (const S of sol.lista) { const ids = R.posibles(S).map(q => q.id); for (const a of ids) for (const b of ids) { if (a === b || R.pareja([a, b], s)?.[0] !== a) continue; parejas++;
      const t = R.aplicar(b, R.aplicar(a, s, { relacionar: true }).est), [p, q] = t.est.pasos.slice(-2), tol = 0.03 * tamano(p.e, vals) + 0.03 * tamano(q.e, vals) + 0.05;
      for (const u of p.incognitas || [p.incognita]) cerca(t.est.valores.get(u) ?? NaN, vals[u], 1e-6, `${id} sustitución ${a} y ${b}, ${u}`);
      if (p.aislada) { const [x, y] = p.aislada.split(' = '); cerca(lee(x, vals), lee(y, vals), tol, `${id} ${a}: despejada`); } cerca(lee(q.sustituida.replace(/[⟦⟧]/g, '').replace(' = 0', ''), vals), 0, tol, `${id} ${b}: sustituida`); } } }
  ok(id !== '1984' || parejas > 0, `${id}: ninguna pareja`);
  // cada parte: las incógnitas y ecuaciones que se anuncian y si de verdad se puede resolver entera
  for (let i = 0; i <= ej.camino.length; i++) { const s = R.rehacer(ej.camino.slice(0, i)); if (s.rel.size) continue; for (const S of sol.lista) { const b = R.balance(S, s); ok(b.rango <= b.ecuaciones && (b.entera ? b.inc.length <= b.ecuaciones : true), `${id} ${S.id}: balance`); ok(b.suelta === R.posibles(S).some(q => R.plantear(q.id, s).tipo === 'resuelve'), `${id} ${S.id}: ecuación suelta`); } }
  // a mitad de camino se elige otra ecuación: se conserva lo resuelto y se termina bien
  for (let i = 0; i < ej.camino.length; i++) { const base = ej.camino.slice(0, i), s = R.rehacer(base); if (s.rel.size) continue; const otra = todas.find(q => q !== ej.camino[i] && R.plantear(q, s).tipo === 'resuelve'); if (!otra) continue;
    const t = R.rehacer(R.completar([...base, otra], ej.camino, pideC)); for (const k of pideC) cerca(t.valores.get(k) ?? NaN, ref[k], 1e-6, `${id} con ${otra}, ${k}`); for (const [k, w] of s.valores) ok(t.valores.get(k) === w, `${id}: se pierde ${k}`); }
  // dos incógnitas repartidas entre dos subestructuras: se despeja una, se sustituye en la otra parte y se termina bien
  { const s = R.vacio(); for (const q of todas) if (R.socia(q, s)) { const t = R.rehacer(R.completar([q + '~'], ej.camino, pideC)); ok(!t.rel.size, `${id} ${q}: la relación no se cierra`); for (const k of pideC) cerca(t.valores.get(k) ?? NaN, ref[k], 1e-6, `${id} desde ${q}, ${k}`);
    const w = t.pasos[1], tol = 0.03 * tamano(w.e, vals) + 0.05; if (w.sustituida) cerca(lee(w.sustituida.replace(/[⟦⟧]/g, '').replace(' = 0', ''), vals), 0, tol, `${id} ${w.id}: sustituida`); } }
  // una sola pregunta
  for (const q of ej.preguntas) { const pide = [...(q.pide || []), ...(q.leyes || []).flatMap(t => L.necesita(t, v))]; const t = R.rehacer(R.completar([], ej.camino, pide)); ok(pide.every(k => t.valores.has(k)), `${id} ${q.id}: no se resuelve sola`); for (const x of q.leyes || []) ok(!L.ley(x, i => t.valores.get(i)).falta, `${id} ${q.id}: falta algo para ${x}`); }
  const pide = [...new Set(ej.preguntas.flatMap(q => [...(q.pide || []), ...(q.leyes || []).flatMap(t => L.necesita(t, v))]))], c1 = coste(R, ej.camino).coste, b = mejorCamino(R, sol.lista, pide);
  // solo se sustituye en clase si no hay camino que lo evite, salvo en 1984, donde el pliego lo pide
  ok(id === '1984' || (c1[0] > 0) === (b === null), `${id}: sustitución que se podía evitar`); if (b) ok(c1[1] <= coste(R, b).coste[1], `${id}: ecuaciones de más`);
  console.log(`  ${id}: camino de clase [sistemas, ecuaciones, términos, cambios] = ${c1}; ${b ? `el más corto = ${coste(R, b).coste}: ${b.join(' ')}` : 'no hay ninguno sin sustituir'}`);
  // traslación, escala y orden de creación
  const k = 1.7, ej2 = structuredClone(ej); for (const p of Object.keys(ej2.puntos)) ej2.puntos[p] = ej2.puntos[p].map((w, i) => (w == null ? w : w * k + (i ? 3 : -5)));
  for (const c of ej2.cargas) { if (c.tipo === 'repartida') c.q /= k; if (c.tipo === 'momento') c.M *= k; }
  const kk = i => (i.startsWith('M_') ? k : 1); // los momentos crecen con la escala
  const ej3 = structuredClone(ej); ej3.puntos = Object.fromEntries(Object.entries(ej3.puntos).reverse()); ej3.piezas.reverse(); ej3.cargas.reverse(); ej3.apoyos.reverse();
  for (const [nom, q, z] of [['trasladado y escalado', ej2, k], ['creado en otro orden', ej3, 1]]) { const Y = monta(q), t = Y.R.rehacer(q.camino), vv = i => t.valores.get(i);
    for (const i of pideC) cerca(vv(i) ?? NaN, ref[i] * (z === 1 ? 1 : kk(i)), 1e-6, `${id} ${nom}, ${i}`);
    const l2 = leyesDe(q).map(x => Y.L.ley(x, vv)); ls.forEach((l, i) => cerca(l2[i].enS(l2[i].tramo.L * 0.3).Mf, z * l.enS(l.tramo.L * 0.3).Mf, 1e-5, `${id} ${nom}, Mf ${l.id}`)); ok(contrastar(Y.m, Y.sol, Y.comp, t.valores, l2).length === 0, `${id} ${nom}: contraste`); }
  // mecanismo e hiperestática
  const meca = structuredClone(ej); meca.apoyos = meca.apoyos.slice(1); const hip = structuredClone(ej), donde = { 1984: 'B', 2023: 'C', 1996: 'F', 2025: 'F', '1984-carrito': 'B', 1985: 'C', 1988: 'B', '1984-puente': 'A', 2000: 'C', '2002-a': 'F', '2002-quebrada': 'B', 2006: 'E', '2007-rotula': 'C', '2007-celosia': 'B', 2020: 'B', soporte: 'A', '1988-arco': 'E', 2022: 'B', 2024: 'C', '2024-control': 'C', 'portico-polea': 'C', mastil: 'G', 2005: 'C', 2017: 'F', '2000-colgada': 'G', 2015: 'C', '2024-celosia': 'K', 'dos-celosias': 'C' }[id]; if (id === '1984-carrito') hip.apoyos[0] = { punto: 'A', tipo: 'fijo' }; else hip.apoyos.push({ punto: donde, tipo: 'movil' });
  for (const [q, d] of [[meca, 'mecanismo'], [hip, 'hiperestatica']]) { let x; try { x = monta(q).comp.diagnostico; } catch (z) { x = 'error ' + z.message; } ok(String(x.tipo || x).startsWith(id === '2000-colgada' && q === hip ? 'mixta' : d), `${id}: esperaba ${d} y da ${JSON.stringify(x)}`); }
  estructura(m, { ancho: 640 });
}
// capas: el método de clase y el dibujo no conocen el motor completo, ni al revés
const imp = (d, no) => fs.readdirSync(new URL(`../js/${d}/`, import.meta.url)).forEach(f => { const s = fs.readFileSync(new URL(`../js/${d}/${f}`, import.meta.url), 'utf8'); for (const n of no) ok(!new RegExp(`from '[^']*${n}`).test(s), `${d}/${f} importa ${n}`); });
imp('didactica', ['motor/', 'dibujo/', 'contraste']); imp('motor', ['didactica/', 'dibujo/']); imp('dibujo', ['motor/', 'contraste']); imp('modelo', ['motor/', 'didactica/', 'dibujo/']); imp('textos', ['motor/', 'didactica/']);
{ // colores del enunciado: la biela GH de 2025, conocida por su reacción, trabaja a compresión
  const { axiles } = await import('../js/dibujo/resultados.js'), { default: e25 } = await import('../js/ejercicios/e2025.js'), { preparar } = await import('../js/modelo/estructura.js'), { solidos } = await import('../js/didactica/solidos.js'), { crearResolucion } = await import('../js/didactica/resolucion.js'), m = preparar(e25), s = solidos(m), a = axiles(m, s, crearResolucion(m, s).rehacer(e25.camino).valores);
  ok(a.length === 1 && a[0].pieza === 'GH' && Math.abs(a[0].v + 17.5965) < 0.01, 'axil de GH en el enunciado');
}
// Elecciones razonables: desde cualquier orden, lo planteado se puede seguir y se llega al final.
// En los cables, se empieza por el completo y se sigue por cualquiera de los dos lados del punto conocido (Pepe, 26-12-2026).
for (const ej of ejercicios) {
  const { sol, R } = monta(ej), id = ej.id, pide = [...new Set(ej.preguntas.flatMap(q => q.pide || []))], todas = sol.lista.flatMap(S => R.posibles(S).map(e => e.id));
  const acaba = (ids, txt) => { const e = R.rehacer(R.completar(ids, ej.camino, pide)); ok(!e.rel.size && pide.every(i => e.valores.has(i)), `${id}: ${txt} no llega al final (${ids})`); for (const [i, v] of e.valores) if (i in REF[id].incognitas) cerca(v, REF[id].incognitas[i], 1e-6, `${id} ${i} con ${ids}`); };
  const abre = (ids, q) => { const e = R.rehacer(ids), p = R.plantear(q, e); return p.tipo === 'resuelve' ? q : p.tipo === 'dos' && R.socia(q, e) ? q + '~' : null; };
  for (const q of todas) { const a = abre([], q); if (a) for (const r of todas) { const b = r !== q && abre([a], r); if (b) acaba([a, b], 'esa elección'); } }
  // si hacen falta antes las cargas del cable (2000), se parte de ellas; si una de las dos incógnitas sale sola en otra parte, se dice cuál y se resuelve antes
  const inicio = ej.camino.slice(0, ej.camino.findIndex(q => q.startsWith('cable'))), sigue = (ids, q) => { const a = abre(ids, q); if (a) return [...ids, a]; const e = R.rehacer(ids), d = R.directa(R.plantear(q, e), e, ej.camino), b = d && abre([...ids, d.id], q); return b ? [...ids, d.id, b] : null; };
  for (const S of sol.lista.filter(S => S.tipo === 'cable' && !S.corteEn.bajo)) for (const q of R.posibles(S).filter(q => q.tipo === 'M' && q.centro !== S.corteEn.punto)) for (const lado of ['izq', 'der']) {
    const c = `${S.id}-${lado}:M:${S.corteEn.punto}`, a = sigue(inicio, q.id), b = a && sigue(a, c), d = sigue(inicio, c);
    ok(b, `${id}: tras ${q.id} no se puede seguir por ${c}`); ok(d, `${id}: no se puede empezar por ${c}`); if (b) acaba(b, 'el cable'); if (d) acaba(d, 'el cable'); }
}
// Recuento de ecuaciones útiles (criterio 3.2). El número que se lee se compara con el rango de una matriz que se
// monta aquí con las fuerzas del sólido y momentos en un punto ajeno a la estructura, sin usar las ecuaciones de la aplicación.
const rango = A => { A = A.map(f => [...f]); let r = 0; for (let c = 0; c < (A[0]?.length || 0) && r < A.length; c++) { let p = r; for (let i = r; i < A.length; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; if (Math.abs(A[p][c]) < 1e-8) continue; [A[r], A[p]] = [A[p], A[r]];
  for (let i = r + 1; i < A.length; i++) { const k = A[i][c] / A[r][c]; for (let j = c; j < A[i].length; j++) A[i][j] -= k * A[r][j]; } r++; } return r; };
function quedan(m, S, s) {
  const O = S.soloMomentos ? m.pos(S.centros[0]) : [-3.7, 2.9], real = i => (s.rel.has(i) ? s.rel.get(i).de : i), F = S.fuerzas.filter(f => f.inc && !s.valores.has(f.inc)), inc = [...new Set(F.map(f => real(f.inc)))];
  const fila = g => inc.map(i => F.filter(f => real(f.inc) === i).reduce((a, f) => a + g(f) * (s.rel.has(f.inc) ? s.rel.get(f.inc).k : 1), 0)), M = fila(f => f.momento || (f.p[0] - O[0]) * f.u[1] - (f.p[1] - O[1]) * f.u[0]);
  return { inc, n: rango(S.soloMomentos ? [M] : S.tipo === 'nudo' ? [fila(f => f.u[0]), fila(f => f.u[1])] : [fila(f => f.u[0]), fila(f => f.u[1]), M]) };
}
for (const ej of ejercicios) {
  const { m, sol, R } = monta(ej), id = ej.id, todas = sol.lista.flatMap(S => R.posibles(S)).map(q => q.id); let semilla = 23; const azar = n => (semilla = (semilla * 16807) % 2147483647) % n;
  const mira = ids => { const s = R.rehacer(ids);
    for (const S of sol.lista) { const b = R.balance(S, s), q = quedan(m, S, s); if (!b.inc.length) continue; const t = tx.utiles(b), corto = tx.utiles(b, true), lee = x => (/ninguna/.test(x) ? 0 : +x.match(/\d/)[0]), J = tx.juzgaParte(S, b, false, null).texto;
      ok(b.inc.length === q.inc.length && lee(t) === q.n && lee(corto) === q.n, `${id} ${S.id} con ${ids}: dice «${t}» y quedan ${q.n}`);
      ok(q.n === b.ecuaciones || /útil/.test(t), `${id} ${S.id}: no dice que solo ${q.n} son útiles`); ok(!/queda/.test(t) || ids.length > 0, `${id} ${S.id}: «${t}» antes de empezar`);
      ok(/se puede resolver por completo/.test(J) && !/no se puede resolver por completo/.test(J) ? q.n === b.inc.length : q.n < b.inc.length, `${id} ${S.id} con ${ids}: «${J}» con ${b.inc.length} incógnitas y ${q.n} útiles`); }
    // una ecuación ya usada no se presenta como comprobación; otra que ya no aporta nada, sí, pero solo de las operaciones
    for (const z of todas) { const p = R.plantear(z, s); if (p.tipo !== 'contenida') continue; const ya = ids.some(i => i.replace('~', '') === z), t = tx.juzgaEcuacion(p, p.e.solido, R.balance(p.e.solido, s), false, '').texto; ok(ya ? /ya se ha usado/.test(t) && /ni sirve para comprobar/.test(t) : /comprobar las operaciones/.test(t), `${id} ${z} con ${ids}: «${t}»`); } };
  for (let i = 0; i <= ej.camino.length; i++) mira(ej.camino.slice(0, i));
  for (let n = 0; n < 12; n++) { const ids = []; for (let i = 0; i < 9; i++) { const s = R.rehacer(ids), una = todas.filter(q => R.plantear(q, s).tipo === 'resuelve'), dos = i < 4 ? todas.filter(q => R.plantear(q, s).tipo === 'dos' && R.socia(q, s)) : [], q = dos.length && (azar(2) || !una.length) ? dos[azar(dos.length)] + '~' : una[azar(una.length)]; if (!q) break; ids.push(q); mira([...ids]); } }
}
{ // 1985 (Pepe, 26-12-2026): al despejar Ax en la viga quedan 3 incógnitas y 2 ecuaciones útiles
  const { sol, R } = monta(ejercicios.find(e => e.id === '1985')), S = sol.por('viga'), n = ids => { const b = R.balance(S, R.rehacer(ids)); return `${b.inc.length} incógnitas, ${tx.utiles(b)}`; };
  ok(n([]) === '4 incógnitas, 3 ecuaciones', '1985, al empezar: ' + n([])); ok(n(['viga:Fx~']) === '3 incógnitas, quedan 2 ecuaciones útiles', '1985, tras el despeje: ' + n(['viga:Fx~']));
}
// criterio 5.14 (Pepe, 27-12-2026): en el camino de clase se toman momentos donde quedan menos incógnitas en la ecuación
for (const e of ejercicios) { const { ej, sol, R } = monta(e); ej.camino.forEach((q, i) => { const [s, t, c] = q.replace('~', '').split(':'); if (t !== 'M') return; const est = R.rehacer(ej.camino.slice(0, i)), n = k => { const p = R.plantear(`${s}:M:${k}`, est); return p.incognitas?.length ?? (p.tipo === 'resuelve' ? 1 : 0); };
  ok(n(c) === Math.min(...sol.por(s).centros.map(n).filter(Boolean)), `${ej.id}: en ${q} hay un punto de momentos con menos incógnitas`); }); }
fin('Cálculo');
