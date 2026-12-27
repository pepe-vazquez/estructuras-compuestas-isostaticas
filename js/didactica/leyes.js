// Leyes de N, V y Mf de un tramo, planteadas en la parte con menos fuerzas.
// Convenio de clase (C-08 y C-09): N a tracción; en la sección que limita la
// parte del origen, V hacia arriba y Mf antihorario. Por eso dMf/dx = −V.
import { resta, fmt, fmtL, fmtPar, fmtAng, limpia, esCero } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';
import { trozos } from '../modelo/cargas.js';
import { une } from './ecuaciones.js';

const lin = (a, b) => [limpia(a), limpia(b)];

export function crearLeyes(m, sol) {
  /** Fuerzas y trozos de carga situados a un lado del tramo. */
  function lado(tr, origen) {
    const z = m.pieza(tr.pieza), cuerpo = m.partes.find(p => p.piezas.includes(tr.pieza));
    const ini = origen ? tr.a : tr.b, ks = new Set([ini]);
    if (!cuerpo) { // biela biarticulada
      const f = m.apoyo(ini) ? sol.por('completa').fuerzas.filter(x => x.punto === ini && x.clase === 'reaccion') : null;
      return f && { puntos: ks, tramos: [], fuerzas: f, cargas: [] };
    }
    const T = m.tramos.filter(t => cuerpo.piezas.includes(t.pieza) && t.id !== tr.id), usados = new Set();
    for (let n = -1; n !== usados.size;) { n = usados.size; for (const t of T) if (!usados.has(t.id) && (ks.has(t.a) || ks.has(t.b))) { usados.add(t.id); ks.add(t.a); ks.add(t.b); } }
    const S = sol.por(cuerpo.id);
    const cargas = m.ej.cargas.filter(c => c.tipo === 'repartida' && cuerpo.piezas.includes(c.pieza)).flatMap(c => trozos(m, c)).filter(r => usados.has(r.tramo));
    return { puntos: ks, tramos: [...usados], fuerzas: [...S.fuerzas.filter(f => !f.reparto && ks.has(f.punto)), ...(S.internas || []).filter(f => ks.has(f.punto) && !ks.has(f.otro))], cargas }; // un cable interior cuenta si queda cortado
  }

  /** Igual, pero sin parar en las articulaciones: toda la estructura que queda a ese lado, con sus reacciones. */
  function ladoEntero(tr, origen) {
    const ini = origen ? tr.a : tr.b, fin = origen ? tr.b : tr.a, ks = new Set([ini]), T = m.tramos.filter(t => t.id !== tr.id), usados = new Set();
    if (m.cables.length || m.piezas.some(z => z.dato)) return null;
    for (let n = -1; n !== usados.size;) { n = usados.size; for (const t of T) if (!usados.has(t.id) && (ks.has(t.a) || ks.has(t.b))) { usados.add(t.id); ks.add(t.a); ks.add(t.b); } }
    if (ks.has(fin) || !m.partes.some(p => p.puntos.every(k => ks.has(k))) || m.celosias.some(c => c.puntos.some(k => ks.has(k)))) return null;
    const cargas = m.ej.cargas.filter(c => c.tipo === 'repartida').flatMap(c => trozos(m, c)).filter(r => usados.has(r.tramo));
    return { puntos: ks, tramos: [...usados], fuerzas: sol.por('completa').fuerzas.filter(f => !f.reparto && ks.has(f.punto)), cargas };
  }
  // Lo que cuesta escribir cada parte: una fuerza inclinada fuera de la recta de la barra entra con dos componentes
  const cuesta = (l, tr, valor) => l.fuerzas.filter(f => !(f.inc && valor(f.inc) === 0)).reduce((s, f) => { const r = resta(f.p, m.pos(tr.a)); return s + (f.u[0] && f.u[1] && !esCero(r[0] * tr.t[1] - r[1] * tr.t[0]) ? 2 : 1); }, l.cargas.length);
  /** Las partes posibles, primero la de menos fuerzas; a igualdad, la del origen del tramo. */
  const partes = (id, valor) => [[true, lado], [false, lado], [true, ladoEntero], [false, ladoEntero]].map(([o, de]) => { const tr = m.tramo(id), l = de(tr, o); return l && { o, l, n: cuesta(l, tr, valor) }; }).filter(Boolean).map((q, i) => ({ ...q, i })).sort((a, b) => a.n - b.n || a.i - b.i);
  const conocida = (op, valor) => op.find(q => q.l.fuerzas.every(f => !f.inc || valor(f.inc) != null)) || op[0];
  /** Ley del tramo. «valor» da cada incógnita; si falta alguna, devuelve la lista de las que faltan. */
  function ley(id, valor) {
    const tr = m.tramo(id), propia = m.ej.cargas.filter(c => c.tipo === 'repartida').flatMap(c => trozos(m, c)).find(r => r.tramo === id);
    const op = partes(id, valor), q0 = conocida(op, valor);
    const { o, l } = q0, menos = op.length > 1 && q0.n < Math.min(...op.filter(q => q.o !== q0.o).map(q => q.n));
    const falta = l.fuerzas.filter(f => f.inc && valor(f.inc) == null).map(f => f.inc); if (falta.length) return { falta };
    const s = o ? 1 : -1, t = tr.t, n = [-t[1], t[0]], O = m.pos(o ? tr.a : tr.b), d = [t[0] * s, t[1] * s];
    const x = o ? 'x' : 'x′', al = Math.atan2(Math.abs(t[1]), Math.abs(t[0]));
    const cs = esCero(t[0]) ? null : esCero(t[1]) ? '' : ` · cos ${fmtAng(al)}`, sn = esCero(t[1]) ? null : esCero(t[0]) ? '' : ` · ${tx('sen')} ${fmtAng(al)}`;
    const N = [], V = [], M = [], dib = []; // dib: lo que se dibuja de cada fuerza, con los mismos textos que la ecuación
    const pelado = q => (/^\([^()]*\)$/.test(q) ? q.slice(1, -1) : q), inclinada = cs && sn;
    const mete = (L, k, letra, num) => { if (k.some(Boolean)) { const g = Math.sign(k.find(Boolean)); L.push({ signo: g, letra, num, k }); } };
    // brazo = |a| ± x·cos: distancia variable desde la fuerza hasta la sección
    const brazo = (a, b, trig) => { const xt = b ? `x${trig}`.replace('x', x) : ''; if (!a) return xt; if (!b) return fmtL(Math.abs(a)); return `(${fmtL(Math.abs(a))} ${a * b > 0 ? '+' : '−'} ${xt})`; };
    // Fuerza F aplicada en p. Una inclinada se descompone antes en horizontal y vertical, con el ángulo que
    // se conoce, el de la fuerza con la horizontal; cada componente se proyecta después con el ángulo α de la
    // barra. Así lo hace el alumno a mano: ni el ángulo entre las dos ni un brazo perpendicular a la fuerza se
    // leen en el dibujo (Pepe, 25-12-2026). Solo se escribe directa la aplicada
    // en la propia barra que va según ella (axil) o a 90° de ella: su brazo es la distancia sobre la barra.
    const fuerza = (p, F, letra, num) => {
      const r = resta(p, O).map(v => limpia(v)), oblicua = F[0] && F[1], v = Math.hypot(...F), u = F.map(q => limpia(q / v)), fi = fmtAng(Math.atan2(Math.abs(F[1]), Math.abs(F[0])));
      const ft = limpia(u[0] * t[0] + u[1] * t[1]), fn = limpia(u[0] * n[0] + u[1] * n[1]), e = F[0] ? 0 : 1, enBarra = oblicua && esCero(r[0] * t[1] - r[1] * t[0]), partida = oblicua && !(enBarra && !(ft && fn));
      const comp = c => (oblicua ? ` · ${c ? tx('sen') : 'cos'} ${fi}` : ''), D = { p, e, u, letra, brazo: '', par: '', per: '' };
      if (partida) for (const c of [0, 1]) {
        const a = c ? sn : cs, b = c ? cs : sn, w = comp(c);
        if (a != null) mete(N, [limpia(-s * F[c] * t[c])], letra + w + a, num + w + a);
        if (b != null) mete(V, [limpia(-s * F[c] * n[c])], letra + w + b, num + w + b);
      } else {
        const cN = !ft ? null : !fn ? '' : e ? sn : cs, cV = !fn ? null : !ft ? '' : e ? cs : sn;
        if (cN != null) mete(N, [-s * v * ft], letra + cN, num + cN);
        if (cV != null) mete(V, [-s * v * fn], letra + cV, num + cV);
        if (cN != null && cV != null) Object.assign(D, { par: letra + cN, per: letra + cV });
      }
      // Mf = −s·ΣM(sección);  ΣM = (rx − dx·x)·Fy − (ry − dy·x)·Fx
      if (enBarra && !ft) D.recta = true;
      if (enBarra && !ft) { // a 90° de la barra y aplicada en ella: el brazo es la propia distancia a lo largo de la barra
        const a0 = limpia(r[0] * d[0] + r[1] * d[1]), q = brazo(a0, -1, ''), g = v * fn * s; mete(M, lin(-s * g * a0, s * g), `${letra} · ${q}`, `${num} · ${q}`); D.brazo = pelado(q); D.eje = 't';
      } else if (!(enBarra && !fn)) for (const c of oblicua ? [1, 0] : [e]) { // la que va por la recta de la barra no genera momento
        const f = F[c], a = c ? r[0] : -r[1], b = limpia(c ? -d[0] : d[1]), q = brazo(a, b, c ? cs : sn), w = comp(c);
        if (a || b) { mete(M, lin(-s * f * a, -s * f * b), `${letra}${w} · ${q}`, `${num}${w} · ${q}`); if (oblicua) (D.brazos ||= []).push({ e: c, txt: pelado(q) }); else D.brazo = pelado(q); }
      }
      if (partida || D.brazos) Object.assign(D, { par: letra + comp(0), per: letra + comp(1), ejes: true }); // se dibujan las dos componentes, horizontal y vertical
      dib.push(D);
    };
    for (const f of l.fuerzas) {
      const v = f.inc ? valor(f.inc) : f.valor; if (v === 0) continue;
      // el signo del término se lee con la incógnita tal como se ha supuesto
      const neg = f.inc && v < 0, i0 = [N.length, V.length, M.length], nom = f.inc || f.simb, num = f.inc ? fmtPar(v) : f.num;
      if (f.momento) { mete(M, [-s * f.momento * v], nom, num); dib.push({ p: f.p, momento: true, letra: nom, brazo: '', par: '', per: '' }); }
      else fuerza(f.p, f.u.map(c => c * v), nom, num);
      if (neg) [N, V, M].forEach((L, j) => L.slice(i0[j]).forEach(q => { q.signo *= -1; }));
    }
    for (const c of l.cargas) fuerza(c.centro, c.u.map(q => q * c.total), `${c.carga.nombre} · ${fmtL(c.L)}`, `${fmt(c.carga.q)} · ${fmtL(c.L)}`);
    if (propia) { // carga repartida en el propio tramo
      const pr = propia.carga.medida === 'proyeccion' && cs, q = propia.carga.q * (pr ? Math.abs(t[0]) : 1), w = pr ? cs : '', nq = propia.carga.nombre, vq = fmt(propia.carga.q), u = propia.u;
      const ft = limpia(u[0] * t[0] + u[1] * t[1]), fn = limpia(u[0] * n[0] + u[1] * n[1]), ver = esCero(u[0]), cN = !ft ? null : !fn ? '' : ver ? sn : cs, cV = !fn ? null : !ft ? '' : ver ? cs : sn;
      if (ft && fn && u[0] && u[1]) throw new Error('carga oblicua sin prever en ' + id);
      if (cN != null) mete(N, [0, -s * q * ft], `${nq} · ${x}${w}${cN}`, `${vq} · ${x}${w}${cN}`);
      if (cV != null) { mete(V, [0, -s * q * fn], `${nq} · ${x}${w}${cV}`, `${vq} · ${x}${w}${cV}`);
        mete(M, [0, 0, (q * fn) / 2], `${nq} · ${x}${w} · ${x}${cV} / 2`, `${vq} · ${x}${w} · ${x}${cV} / 2`); }
      const recto = !ft && u[0] && u[1]; // perpendicular a una barra inclinada: el brazo va a lo largo de la barra
      dib.push({ propia: true, e: ver ? 1 : 0, eje: recto ? 't' : null, u, letra: `${nq} · ${x}${w}`, brazo: cV != null ? `${x}${cV} / 2` : '', par: ft && fn ? `${nq} · ${x}${w}${cN}` : '', per: ft && fn ? `${nq} · ${x}${w}${cV}` : '' });
    }
    const junta = L => [0, 1, 2].map(i => limpia(L.reduce((q, k) => q + (k.k[i] || 0), 0)));
    const texto = (L, c) => une(L.map(q => [q.signo, q[c]]));
    const poli = k => { const v = ['', ` · ${x}`, ` · ${x}²`].map((u, i) => [Math.sign(k[i]), k[i] ? (i && fmt(Math.abs(k[i])) === '1' ? u.slice(3) : fmt(Math.abs(k[i])) + u) : null]).filter(q => q[1]); return une(v); };
    const ev = (k, v) => limpia(k[0] + k[1] * v + k[2] * v * v, 1e3);
    const E = {}; for (const [q, L] of [['N', N], ['V', V], ['Mf', M]]) { const k = junta(L); E[q] = { letras: texto(L, 'letra'), numeros: texto(L, 'num'), simple: poli(k), k, en: v => ev(k, v) }; }
    const xs = [0, tr.L]; let ext = null;
    if (E.V.k[1]) { const x0 = -E.V.k[0] / E.V.k[1]; if (x0 > 1e-6 && x0 < tr.L - 1e-6) { ext = x0; xs.splice(1, 0, x0); } }
    // en función de la distancia al origen del tramo, para dibujar y contrastar
    const enS = v => { const u = o ? v : tr.L - v; return { N: E.N.en(u), V: E.V.en(u), Mf: E.Mf.en(u) }; };
    return { id, tramo: tr, origen: o, desde: o ? tr.a : tr.b, x, lado: l, menos, propia, dib, angulo: inclinada ? al : null, esfuerzos: E, valores: xs.map(v => ({ x: v, N: E.N.en(v), V: E.V.en(v), Mf: E.Mf.en(v), extremo: v === ext })), ext, enS, incognitas: l.fuerzas.filter(f => f.inc).map(f => f.inc) };
  }
  /** Incógnitas que hacen falta para la ley. «valor» da los valores finales, para elegir la misma parte que «ley». */
  const necesita = (id, valor = () => null) => conocida(partes(id, valor), valor).l.fuerzas.filter(f => f.inc).map(f => f.inc);
  return { ley, necesita };
}
