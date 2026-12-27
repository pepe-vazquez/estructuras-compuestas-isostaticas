// Diagramas de N, V y Mf sobre las barras. Positivos por dentro (en vigas, por
// debajo) y negativos por fuera (C-10 a C-13): las piezas se recorren de modo
// que el interior queda a la derecha de la marcha.
import { fmt } from '../comun/numeros.js';
import { t as tx } from '../i18n.js';
import { Lienzo, ajustar, r1 } from './svg.js';
import { mapa } from './figuras.js';
import { simbolo } from './esquema.js';

export function diagrama(m, leyes, mag, { ancho = 620 } = {}) {
  const ks = [...new Set(leyes.flatMap(l => [l.tramo.a, l.tramo.b]))], P = ks.map(m.pos), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const mundo = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)], cls = { N: 'dN', V: 'dV', Mf: 'dM' }[mag], uni = mag === 'Mf' ? 'kN·m' : 'kN';
  const mx = Math.max(...leyes.flatMap(l => Array.from({ length: 21 }, (_, i) => Math.abs(l.enS((l.tramo.L * i) / 20)[mag]))));
  return ajustar(ancho, mundo, k => {
    const g = new Lienzo(), T = mapa(k), e = mx < 1e-9 ? 0 : Math.min(64, 0.3 * Math.max(...leyes.map(l => l.tramo.L)) * k + 22) / mx, puestos = [], signos = [];
    const rot = (p, v, d, ex, al = [0, 0], mas = []) => { const s = fmt(v); if (puestos.some(q => q.s === s && Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 14)) return; puestos.push({ s, p }); g.rotulo(s, [[p[0] + al[0], p[1] + al[1]], p, ...mas], { tira: 9, cls: 'tv ' + cls, dir: d, sep: ex ? 5 : 4, prio: 1, tam: 13.5 }); };
    for (const l of leyes) {
      const { tramo: t } = l, A = T(m.pos(t.a)), B = T(m.pos(t.b)), dentro = [t.t[1], t.t[0]]; // lado de los positivos, en pantalla
      g.linea('barras', A, B, 'bd', 3);
      const n = 48, V = Array.from({ length: n + 1 }, (_, i) => l.enS((t.L * i) / n)[mag]);
      const en = (i, v) => { const f = i / n; return [A[0] + (B[0] - A[0]) * f + dentro[0] * v * e, A[1] + (B[1] - A[1]) * f + dentro[1] * v * e]; };
      if (V.every(v => Math.abs(v) < 1e-9)) continue;
      // un trozo por cada signo, con su símbolo
      const cort = [0]; for (let i = 0; i < n; i++) if (V[i] * V[i + 1] < 0) cort.push(i + V[i] / (V[i] - V[i + 1])); else if (i && Math.abs(V[i]) < 1e-9 && V[i - 1] * V[i + 1] < 0) cort.push(i); cort.push(n);
      for (let j = 1; j < cort.length; j++) {
        const [i0, i1] = [cort[j - 1], cort[j]], pts = []; const val = i => { const a = Math.floor(i), f = i - a; return f ? V[a] * (1 - f) + V[a + 1] * f : V[a]; };
        for (let i = i0; i <= i1 + 1e-9; i = i === i1 ? i1 + 1 : Math.min(Math.floor(i) + 1, i1)) pts.push(en(i, Math.abs(i - i0) < 1e-9 && j > 1 || Math.abs(i - i1) < 1e-9 && j < cort.length - 1 ? 0 : val(i)));
        const sg = Math.sign(V.slice(Math.ceil(i0), Math.floor(i1) + 1).reduce((a, b) => a + b, 0)), f0 = en(i0, 0), f1 = en(i1, 0);
        g.pon('fondo', `<path class="${cls} ${sg > 0 ? 'pos' : 'neg'}" d="M${r1(f0[0])} ${r1(f0[1])}${pts.map(p => `L${r1(p[0])} ${r1(p[1])}`).join('')}L${r1(f1[0])} ${r1(f1[1])}Z"/>`);
        const lp = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]), nr = Math.max(1, Math.round(lp / 11)); for (let r = 1; r < nr; r++) { const i = i0 + ((i1 - i0) * r) / nr, a = en(i, 0), b = en(i, val(i)); g.pon('fondo', `<line class="ray ${cls}" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`); }
        pts.forEach((p, i) => { g.toca(p); if (i) g.lineas.push([pts[i - 1], p, 1]); });
        // símbolo dentro de la mancha, en su punto más ancho
        let im = i0, vm = 0; for (let i = i0; i <= i1; i += (i1 - i0) / 20) { const q = Math.abs(val(i)) * (1 - 0.55 * Math.abs((i - i0) / (i1 - i0) - 0.5) * 2); if (q > vm) { vm = q; im = i; } }
        const alto = Math.abs(val(im)) * e, c = alto > 20 && lp > 24 ? en(im, val(im) / 2) : en(im, val(im) + (sg * 12) / e);
        if (signos.some(q => q.sg === sg && Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) < 17)) continue; signos.push({ sg, c }); // uno basta para dos manchas seguidas del mismo signo
        g.pon('nudos', `<g class="sig ${cls}"><circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="7.5"/><path d="M${r1(c[0] - 4)} ${r1(c[1])}h8${sg > 0 ? `M${r1(c[0])} ${r1(c[1] - 4)}v8` : ''}"/></g>`); g.caja(c[0] - 8, c[1] - 8, c[0] + 8, c[1] + 8);
      }
      const d = v => [dentro[0] * Math.sign(v) || 0.01, dentro[1] * Math.sign(v) || 0.01];
      for (const i of [0, n]) if (Math.abs(V[i]) > 5e-3) { const w = (i ? -10 : 10) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1); rot(en(i, V[i]), V[i], d(V[i]), false, [(B[0] - A[0]) * w, (B[1] - A[1]) * w], Math.abs(V[0] - V[n]) < 1e-6 ? [Math.abs(i - n / 4), Math.abs(i - n / 2)].map(j => [...en(j, V[i]), 25]) : []); } // un poco hacia dentro, junto a su propia mancha
      if (mag === 'Mf' && l.ext != null) { const s = l.origen ? l.ext : t.L - l.ext, v = l.enS(s).Mf, i = (s / t.L) * n; rot(en(i, v), v, d(v), true); g.pon('nudos', `<circle class="mx ${cls}" cx="${r1(en(i, v)[0])}" cy="${r1(en(i, v)[1])}" r="3"/>`); }
    }
    const c = ks.reduce((a, q) => { const p = T(m.pos(q)); return [a[0] + p[0] / ks.length, a[1] + p[1] / ks.length]; }, [0, 0]);
    for (const q of ks) { const p = T(m.pos(q)); g.dibujadas = new Set(); simbolo(g, m, q, T, k => m.pos(k)); g.rotulo(q, p, { cls: 'tn', dir: [p[0] - c[0] || 0.1, p[1] - c[1] || 0.1], sep: 6, prio: 2, tam: 14 }); }
    return g.svg(tx`Diagrama de ${mag} en ${uni}. ${leyes.map(l => { const v = [l.id, fmt(l.enS(0)[mag]), fmt(l.enS(l.tramo.L)[mag])]; return mag === 'Mf' && l.ext != null ? tx`${v[0]}: de ${v[1]} a ${v[2]}, extremo ${fmt(l.esfuerzos.Mf.en(l.ext))}` : tx`${v[0]}: de ${v[1]} a ${v[2]}`; }).join('; ')}`, 'dia');
  }, { altoMax: 300, margen: 190, minimo: Math.max(13, Math.min(66 / Math.min(...leyes.map(l => l.tramo.L)), 300 / Math.max(mundo[0], 0.5))) });
}
