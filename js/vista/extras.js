// Lo que se obtiene después de las ecuaciones: sólidos libres, cable, leyes y diagramas.
import { puntoBajo, tramosCable } from '../didactica/cable.js';
import { descenso, polea, tension } from '../didactica/poleas.js';
import { preparar } from '../modelo/estructura.js';
import { estructura, solidoLibre } from '../dibujo/esquema.js';
import { esquemaLey } from '../dibujo/tramo.js';
import { diagrama } from '../dibujo/diagramas.js';
import { html } from '../dibujo/svg.js';
import { fmt, fmtL } from '../comun/numeros.js';
import { t as tr } from '../i18n.js';
import * as tx from '../textos/es.js';
import { figura } from './figura.js';
import { eq, mayus, parteCorta } from './ecuaciones.js';

const MAG = () => [['Mf', tr('Momentos flectores'), 'kN·m'], ['V', tr('Esfuerzos cortantes'), 'kN'], ['N', tr('Esfuerzos axiles'), 'kN']];
const fig = figura, sinNombre = s => s.replace(/^[^=]+ = /, ''), dosLineas = s => html(s).replace(/(\s|&nbsp;)=(\s|&nbsp;)/, '<br>= '), val = e => i => (e.valores.has(i) ? e.valores.get(i) : null);

/** Cuerpo de un resultado. M: ejercicio abierto; est: estado de la ventana; ancho y anchoT: sitio para los dibujos. */
export function extras(M, est, ancho, anchoT) {
  function cuerpo(x, e) {
    const [t, a] = x.slice(1).split(':'), v = val(e), comp = M.sol.por('completa');
    if (t === 'inicial') { const q = [...new Set(comp.fuerzas.filter(f => f.inc).map(f => f.inc))];
      return `<p>${tr('Se sustituyen los apoyos por sus reacciones, supuestas positivas hacia la derecha y hacia arriba.')} ${html(q.length > 3 ? tr`Hay ${q.length} incógnitas (${tx.lista(q)}) y 3 ecuaciones: la estructura completa no se puede resolver sola y hay que separarla en subestructuras.` : tr`Hay ${q.length} incógnitas (${tx.lista(q)}) y 3 ecuaciones.`)}${M.m.cables.length ? ' ' + html(tr('H_c es la componente horizontal de la tracción del cable, igual en todos sus tramos.')) : ''}</p>${fig(solidoLibre(M.m, comp, { ancho: anchoT() }))}`; }
    if (t === 'final') { const falta = S => S.fuerzas.some(f => f.inc && v(f.inc) == null), libre = falta(comp) ? M.sol.lista.find(S => ['cuerpo', 'celosia'].includes(S.tipo) && !falta(S)) || comp : comp; // si no se piden todas las reacciones, la parte ya resuelta
      const o = solidoLibre(M.m, libre, { valor: v, ancho: anchoT(), real: true, forma: M.forma });
      const partes = [comp, ...M.sol.lista.filter(S => ['cuerpo', 'celosia', 'cable'].includes(S.tipo))], prueba = o => partes.map(S => M.R.comprobar(S, e, o)).filter(Boolean);
      const enPuntos = prueba(), chk = enPuntos.length ? enPuntos : prueba({ fuerzas: true });
      return `<p>${libre === comp ? tr('Cada reacción está dibujada en su sentido real.') : html(tr`${mayus(parteCorta(libre))}: cada fuerza está dibujada en su sentido real.`)}${o.nulas.length ? ` ${html(o.nulas.length > 1 ? tr`${tx.lista(o.nulas)} son nulas.` : tr`${o.nulas[0]} es nula.`)}` : ''}${notaCable(v)}</p>${falta(libre) ? '' : fig(o)}${chk.length ? `<p>${tx.conQueSeComprueba(enPuntos.length > 0)}</p>` : ''}${chk.map(q => `<div class="chk"><div class="txt"><b>${html(mayus(parteCorta(q.solido)))}, ${html(q.titulo.replace(' = 0', ''))}</b>${eq(`${q.numeros} = ${fmt(q.resto)}`)}<p>${html(tx.directas(q.e))} ${tx.comprobacion(q)}</p></div>${fig(solidoLibre(M.m, q.solido, { ec: q.dibujo, valor: v, ancho: Math.min(anchoT(), 560), forma: M.forma }))}</div>`).join('')}${chk.length ? `<p>${tx.alcanceComprobacion()}</p>` : ''}`; }
    if (t === 'cable' && M.m.pieza(a).bajo) return parabola(tramosCable(M.m, a, v));
    if (t === 'cable') { const c = tramosCable(M.m, a, v), z = M.m.pieza(a);
      return `<p>${html(tr`En todos los tramos la componente horizontal es H_c = ${fmt(c.H)} kN. La vertical cambia en cada carga.`)}</p><div class="tab"><table><thead><tr>${ths('Tramo', 'Vertical (kN)', 'Tracción (kN)', 'Ángulo con la horizontal', 'Desnivel (m)')}</tr></thead><tbody>${c.filas.map(f => `<tr><th>${f.a}${f.b}</th><td>${dosLineas(sinNombre(f.lineaV.numeros))}</td><td>${dosLineas(sinNombre(f.lineaT.numeros))}</td><td>${dosLineas(sinNombre(f.lineaA.numeros))}</td><td>${dosLineas(`${f.desc} ${f.lineaB}`)}</td></tr>`).join('')}</tbody></table></div>
        <p>${html(tr`La tracción máxima está en ${c.max.a + c.max.b}: ${fmt(c.max.T)} kN.`)} ${html(formaTexto(c, z))}</p>${fig(estructura(M.m, { ancho: anchoT(), forma: c.forma }))}`; }
    if (t === 'bajo') return masBajo(puntoBajo(M.m, a));
    if (t === 'polea') return enPolea(polea(M.m, a, v));
    if (t === 'tension') return conTension(tension(M.m, a, v));
    if (t === 'descenso') return conDescenso(descenso(M.m, a, v, M.ej.preguntas.find(q => q.descenso === a).T));
    if (t === 'nulas') { const q = M.ej.preguntas.find(z => z.id === a).pide; return `<p>${html(tr`${tx.lista(q)} tienen axil nulo: con esta carga, ${tx.lista(q.map(b => b.slice(2)))} no trabajan.`)}</p>`; }
    if (t === 'ley') { const l = M.L.ley(a, v), T = l.tramo, bi = M.m.bielas.some(z => z.id === T.pieza);
      const fila = (k, u) => { const q = l.esfuerzos[k], s = [q.letras, q.numeros, q.simple].filter((y, i, r) => r.indexOf(y) === i); return `<div class="ley ${{ N: 'dN', V: 'dV', Mf: 'dM' }[k]}">${s.map((y, i) => eq(`${i ? '' : k + ' '}= ${y}${i === s.length - 1 && y !== '0' ? ' ' + u : ''}`)).join('')}</div>`; };
      return `<p>${bi ? tr('Es una biela biarticulada: solo tiene axil.') + ' ' : ''}${html(`${l.menos ? tr`Se corta entre ${T.a} y ${T.b} y se toma el lado de ${l.desde}, que tiene menos fuerzas.` : tr`Se corta entre ${T.a} y ${T.b} y se toma el lado de ${l.desde}.`} ${tr`${l.x} se mide desde ${l.desde}: de ${fmtL(0)} a ${fmtL(T.L)} m.`}`)}${l.origen ? '' : ' ' + tr('Al ser el otro lado, los sentidos positivos de N, V y Mf son los opuestos.')}${html(l.dib.filter(d => d.recta).map(d => ' ' + tr`${d.letra} es perpendicular a la barra ${T.a + T.b}: solo da cortante y flector.`).join(''))}</p><div class="dos"><div class="txt">${fila('N', 'kN')}${fila('V', 'kN')}${fila('Mf', 'kN·m')}
        <div class="tab"><table><thead><tr><th>${l.x} (m)</th><th>N (kN)</th><th>V (kN)</th><th>Mf (kN·m)</th></tr></thead><tbody>${l.valores.map((q, i) => `<tr><td>${fmtL(q.x)}${q.x === 0 ? ` (${l.desde})` : i === l.valores.length - 1 ? ` (${l.origen ? T.b : T.a})` : ' (V = 0)'}</td><td>${fmt(q.N)}</td><td>${fmt(q.V)}</td><td>${fmt(q.Mf)}</td></tr>`).join('')}</tbody></table></div>${l.ext != null ? `<p>${tr`El flector tiene su valor extremo donde V = 0: ${html(l.x)} = ${fmtL(l.ext)} m.`}</p>` : ''}</div>${fig(esquemaLey(M.m, l, { valor: v, ancho: Math.min(ancho(), 480) }), ancho() * 0.94)}</div>`; }
    if (t === 'dia') { const q = M.ej.preguntas.find(z => z.id === a), ls = q.leyes.map(i => M.L.ley(i, v)), k = est.mag || 'Mf', [, nom, u] = MAG().find(z => z[0] === k), portico = !M.ej.vigas && (M.ej.portico || q.leyes.some(i => Math.abs(M.m.tramo(i).t[0]) < 0.01) && M.portico);
      return `<div class="seg" role="group" aria-label="${tr('Diagrama que se muestra')}">${MAG().map(([i, s]) => `<button type="button" data-mag="${i}" aria-pressed="${i === k}">${s}</button>`).join('')}</div><p>${tr`${nom}, en ${u}.`} ${portico ? tr('Los positivos (⊕) se dibujan por dentro del pórtico y los negativos (⊖), por fuera.') : tx.lados(q.leyes.map(i => ({ id: i, t: M.m.tramo(i).t })))}${k === 'Mf' ? ' ' + tr('El diagrama queda siempre en el lado traccionado.') : ''}</p>${ls.every(l => l.valores.every(z => Math.abs(z[k]) < 5e-3)) ? `<p><b>${tr`${nom}: nulos en todos los tramos.`}</b></p>` : ''}${fig(diagrama(M.m, ls, k, { ancho: anchoT() }))}`; }
    return '';
  }
  const notaCable = v => { const c = M.m.cables[0]; if (!c) return ''; const H = v('H_c'), ks = [c.puntos[0], c.puntos.at(-1)].filter(k => M.m.apoyo(k) && !M.m.deParte(k).length); if (!ks.length) return ''; const w = M.sol.lista.flatMap(S => S.fuerzas).find(f => f.biela && f.clase === 'union' && !f.axil);
    return ' ' + ks.map(A => { const i = A === c.puntos[0], V = v(`V_${A}`); if ((M.ej.poleas || []).some(p => p.punto === A)) return html(tr`En ${A} se dibuja la fuerza que la polea hace sobre el tramo ${i ? A + c.puntos[1] : c.puntos.at(-2) + A} del cable. No es la reacción de la polea, que recibe el cable por los dos lados.`); return html(V == null ? tr`En ${A}, la reacción es la del cable: ${`${A}x = ${i ? '−' : ''}H_c = ${fmt(i ? -H : H)} kN`}.` : tr`En ${A}, la reacción es la del cable: ${`${A}x = ${i ? '−' : ''}H_c = ${fmt(i ? -H : H)} kN`}, y ${`${A}y = V_${A} = ${fmt(V)} kN`}.`); }).join(' ') + (w ? ' ' + html(tr`${w.nombre[0]}${w.nombre[1] === 'y' ? 'x' : 'y'} = 0, porque la biela ${w.biela} solo transmite fuerza según su eje.`) : ''); };
  const lin = (...l) => l.map(s => eq(s)).join(''), res = s => `<div class="res">${html(s)}</div>`, ths = (...l) => l.map(s => `<th>${tr(s)}</th>`).join(''), pasos = l => `<ol class="sus">${l.map(([t, c]) => `<li><p><b>${html(t)}</b></p>${c}</li>`).join('')}</ol>`;
  const lado = (c, d) => `<div class="dos"><div class="txt">${c}</div>${fig(d, ancho() * 0.94)}</div>`, corte = q => M.sol.por(q);
  function parabola(c) { const [p, q] = c.extremos;
    return `<p>${html(tr`La carga es vertical, así que la componente horizontal es la misma en todo el cable: H_c = ${fmt(c.H)} kN. La vertical crece desde ${c.bajo}, donde es nula, hasta los extremos.`)}</p>${c.extremos.map(e => `<h4>${html(tr`Extremo ${e.k}`)}</h4>${lin(e.lineaT.letras, `${e.lineaT.numeros} kN`, e.lineaA)}`).join('')}
      <div class="tab"><table><thead><tr>${ths('Punto', 'Horizontal (kN)', 'Vertical (kN)', 'Tracción (kN)', 'Ángulo con la horizontal')}</tr></thead><tbody>${[p, { k: c.bajo, V: 0, T: c.H, ang: 0 }, q].map(e => `<tr><th>${e.k}</th><td>${fmt(c.H)}</td><td>${fmt(e.V)}</td><td>${fmt(e.T)}</td><td>${fmt((e.ang * 180) / Math.PI)}°</td></tr>`).join('')}</tbody></table></div>
      <p>${html(`${c.iguales ? tr`La tracción máxima está en los extremos ${p.k} y ${q.k}: ${fmt(c.max.T)} kN.` : tr`La tracción máxima está en el extremo ${c.max.k}, el más alto: ${fmt(c.max.T)} kN.`} ${tr`La mínima, en el punto más bajo: ${fmt(c.H)} kN.`}`)}</p>`; }
  function masBajo(b) { const L = b.lineas, z = M.m.cables[0].id, dib = S => fig(solidoLibre(M.m, corte(S), { ancho: Math.min(ancho(), 460), cotaX: S.endsWith('izq') ? 'x' : `${fmtL(b.L)} − x` }), ancho() * 0.94);
    return `<p>${html(tr`${b.A} y ${b.B} no están a la misma altura, así que el punto más bajo no queda en el centro. Se llama x a su distancia a ${b.A}. En ${b.J} el cable es horizontal y su tracción es H_c.`)}</p>${pasos([
      [tr`Lado izquierdo: momentos en ${b.A}.`, lin(L.izq) + dib(z + '-izq')], [tr`Lado derecho: momentos en ${b.B}.`, lin(L.der) + dib(z + '-der')],
      [tr('Se divide la segunda ecuación entre la primera. H_c y la carga desaparecen.'), lin(L.divide)], [tr('Se toma la raíz cuadrada y se despeja x.'), lin(L.raiz) + res(L.x + ' m')]])}<p>${html(tr`${b.J} queda a ${fmtL(b.x)} m de ${b.A} y a ${fmtL(b.resto)} m de ${b.B}.`)}</p>`; }
  function enPolea(p) { const L = p.lineas;
    return lado(`<p>${tr('La polea no tiene rozamiento: el cable tira lo mismo por los dos lados.')}</p>${pasos([[tr('Tracción del cable a los dos lados de la polea.'), lin(L.t) + res(L.igual + ' kN')], [tr`${'ΣF_x'} en la polea.`, lin(L.fx[0]) + res(L.fx[1] + ' kN')], [tr`${'ΣF_y'} en la polea.`, lin(L.fy[0]) + res(L.fy[1] + ' kN')]])}<p>${html(tr`El módulo de la reacción es ${L.r} kN.`)}</p>`,
      solidoLibre(M.m, p.solido, { valor: i => p.valores[i] ?? null, ancho: Math.min(ancho(), 460), brazos: false })); }
  const conTension = p => `<p>${html(tr`El tramo ${p.D + p.E} tiene la misma tracción que ${p.C + p.D}, porque la polea no tiene rozamiento.`)}</p>${lin(p.lineas.igual + ' kN')}<p>${tr`La tensión es la tracción dividida entre la sección del cable, un círculo de ${fmt(M.ej.diametro * 100)} cm de diámetro.`}</p>${lin(p.lineas.a)}${res(p.lineas.s)}<p>${html(tr`${p.lineas.n} N son los ${fmt(p.T)} kN; 1 N/mm² es 1 MPa.`)}</p>`;
  function conDescenso(d) { const L = d.lineas, y = M.m.pos(d.A)[1] - d.baja, ej = { ...M.ej, puntos: { ...M.ej.puntos, [d.A]: [M.m.pos(d.A)[0], y] }, cotas: { ...M.ej.cotas, izquierda: [y, M.m.pos(d.D)[1]], nivel: [] } }, m2 = preparar(ej), v2 = i => d.valores[i] ?? null;
    return `<p>${html(tr`${d.C} se mantiene a la misma altura, así que el tramo ${d.C + d.D} conserva su dirección. Las tracciones de las péndolas tampoco cambian. Se llama d a lo que baja ${d.A}.`)}</p>${pasos([[tr`Con ${`T_${d.C}${d.D} = ${fmt(d.T)} kN`}, las componentes en ${d.D} son otras.`, lin(L.h, L.v)], [tr`Cable ${d.z.puntos.join('')}, ${'ΣF_y'}.`, lin(L.fy[0]) + res(L.fy[1] + ' kN')],
      [tr`Cable ${d.z.puntos.join('')}, ΣM_${d.D}. Al bajar ${d.A}, H_c ya genera momento, con brazo d.`, lin(L.m[0]) + res(L.m[1] + ' m')]])}<p>${html(tr`El apoyo ${d.A} tiene que bajar ${fmtL(d.baja)} m.`)}</p>${fig(estructura(m2, { ancho: anchoT(), forma: tramosCable(m2, d.z.id, v2).forma }))}`; }
  function formaTexto(c, z) { const ps = z.puntos.slice(1, -1), D = z.conocido, l = ps.filter(k => k !== D).map(k => { const d = c.forma[k][1] - c.forma[D][1]; return d < 0 ? tr`${k} queda ${fmtL(Math.abs(d))} m por debajo de ${D}` : tr`${k} queda ${fmtL(Math.abs(d))} m por encima de ${D}`; }); return tr`Forma del cable: ${tx.lista(l)}.`; }
  return cuerpo;
}
