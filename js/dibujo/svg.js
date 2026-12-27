// Piezas básicas del dibujo: textos con subíndices, flechas, extensión de lo
// dibujado y colocación de rótulos sin que se pisen.
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = v => Math.round(v * 10) / 10;
export { esc, r1 };

const SUB = /([A-ZΣ][A-Z]?|q)_([A-Za-z0-9]+)|(?<![A-Za-z])([A-Z])([xy])(?![A-Za-z])/g;
/** «N_DE» y «Ay» llevan subíndice; el resto se deja igual. */
const junto = s => s.replace(/ · /g, '\u00a0·\u00a0').replace(/(sen|sin|cos|tan) (?=\d)/g, '$1\u00a0').replace(/(\d) (kN|m)(?![a-zñ])/g, '$1\u00a0$2').replace(/ \/ (?=[\d(])/g, '\u00a0/\u00a0').replace(/ ([+−]) /g, ' $1\u00a0').replace(/ = (?=−?\d+(?:[.,]\d+)?$)/, '\u00a0=\u00a0').replace(/\([^()]{1,30}\)/g, t => t.replace(/ /g, '\u00a0'));
export const html = s => esc(junto(String(s))).replace(SUB, (_, a, b, c, d) => `${a || c}<sub>${b || d}</sub>`);
export const tspan = s => esc(s).replace(SUB, (_, a, b, c, d) => `${a || c}<tspan class="sb" dy="4">${b || d}</tspan><tspan dy="-4">\u200b</tspan>`);
/** Longitud en caracteres de ancho fijo (el subíndice va al 75 %). */
export const largo = s => { let n = 0; const t = String(s).replace(SUB, (_, a, b, c, d) => { n += (a || c).length + 0.75 * (b || d).length; return ''; }); return n + t.length; };
/** Lectura para lectores de pantalla. */
export const llano = s => String(s).replace(/_/g, ' ');

const TAM = 13.5, CAR = 0.602;
export class Lienzo {
  constructor() { this.capas = { fondo: [], barras: [], cotas: [], fuerzas: [], nudos: [], textos: [] }; this.ext = [1e9, 1e9, -1e9, -1e9]; this.cajas = []; this.lineas = []; this.pend = []; this.puntos = null; }
  toca(...ps) { for (const [x, y] of ps) { this.ext[0] = Math.min(this.ext[0], x); this.ext[1] = Math.min(this.ext[1], y); this.ext[2] = Math.max(this.ext[2], x); this.ext[3] = Math.max(this.ext[3], y); } }
  pon(capa, s) { this.capas[capa].push(s); }
  linea(capa, a, b, cls, obst = 1) { this.pon(capa, `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" class="${cls}"/>`); this.toca(a, b); if (obst) this.lineas.push([a, b, obst]); }
  flecha(capa, a, b, cls, h = 9) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], c = [b[0] - u[0] * h, b[1] - u[1] * h], w = h * 0.42;
    this.pon(capa, `<g class="${cls}"><line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(c[0])}" y2="${r1(c[1])}"/><path d="M${r1(b[0])} ${r1(b[1])}L${r1(c[0] + n[0] * w)} ${r1(c[1] + n[1] * w)}L${r1(c[0] - n[0] * w)} ${r1(c[1] - n[1] * w)}Z"/></g>`);
    this.toca(a, b); this.lineas.push([a, b, 3]);
  }
  caja(x0, y0, x1, y1) { this.cajas.push([x0, y0, x1, y1]); this.toca([x0, y0], [x1, y1]); }
  /** Rótulo aplazado: se coloca al final, cuando ya se conocen todos los obstáculos. prio: menor = antes. */
  rotulo(txt, p0, { cls = '', dir = null, sep = 8, prio = 5, tam = TAM, tira = 5, corto = null } = {}) { this.pend.push({ txt, ps: Array.isArray(p0[0]) ? p0 : [p0], cls, dir, sep, prio, tam, tira, corto }); }
  _coste(c, aire = 0) {
    let s = 0; const a = 2;
    for (const q of this.cajas) { const w = Math.min(c[2], q[2]) - Math.max(c[0], q[0]) + 3 * a, h = Math.min(c[3], q[3]) - Math.max(c[1], q[1]) + a; if (w > 0 && h > 0) s += 40 + w * h; }
    const x0 = c[0] - 4 - aire, y0 = c[1] - 1 - aire, x1 = c[2] + 4 + aire, y1 = c[3] + 1 + aire;
    for (const [p, q, k] of this.lineas) { if ((p[0] < x0 && q[0] < x0) || (p[0] > x1 && q[0] > x1) || (p[1] < y0 && q[1] < y0) || (p[1] > y1 && q[1] > y1)) continue; const l = dentro(p, q, [c[0] - 4 - aire, c[1] - 1 - aire, c[2] + 4 + aire, c[3] + 1 + aire]); if (l > 0) s += k * (10 + l); }
    return s;
  }
  coloca() {
    const L = this.pend.sort((a, b) => a.prio - b.prio), D = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]], D2 = [...D, [1, 0.4], [1, -0.4], [-1, 0.4], [-1, -0.4], [0.6, 1], [-0.6, 1], [0.6, -1], [-0.6, -1]];
    // la letra de un nudo no puede quedar más cerca de otro nudo que del suyo (this.puntos: todos los nudos, en el enunciado)
    const ajena = (p, x, y) => { const d = Math.hypot(x - p[0], y - p[1]); return this.puntos.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 1 && Math.hypot(x - q[0], y - q[1]) < d * 1.15) ? 60 : 0; };
    const mejor = t => { // si con el texto entero pisa algo, se prueba con el corto
      const a = sitio(t); if (!t.corto || a.s <= 14) return a; const b = sitio({ ...t, txt: t.corto }); return b.s < a.s - 10 ? { ...b, txt: t.corto } : a;
    };
    const sitio = t => {
      const w = largo(t.txt) * CAR * t.tam, h = t.tam * 1.12, letra = t.cls.startsWith('tn'), aire = letra ? 2.5 : 0, suya = letra && this.puntos; let m = null;
      for (const [ip, p] of t.ps.entries()) for (const r of [t.sep, t.sep + 5, t.sep + 11, t.sep + 18, t.sep + 28, ...(suya ? [t.sep + 23] : [])]) for (const d of suya ? D2 : D) {
        const cx = p[0] + d[0] * (d[1] ? r * 0.7 + w / 2 : r + w / 2), cy = p[1] + d[1] * (r * (d[0] ? 0.7 : 1) + h / 2);
        const pr = t.dir ? (1 - (d[0] * t.dir[0] + d[1] * t.dir[1]) / (Math.hypot(...d) * (Math.hypot(...t.dir) || 1))) * t.tira : 0, base = (r - t.sep) * (suya ? 1.8 : 1.1) + (suya ? ajena(p, cx, cy) : 0) + pr + ip + (p[2] || 0); // p[2]: sitio de reserva, solo si los otros están ocupados
        if (m && base >= m.s) continue;
        const c = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], s = this._coste(c, aire) + base;
        if (!m || s < m.s) m = { s, c, cx, cy };
      }
      return m;
    };
    const quita = t => this.cajas.splice(this.cajas.indexOf(t.r.c), 1), da = t => { t.r = mejor(t); this.cajas.push(t.r.c); };
    L.forEach(da);
    // Si uno ha quedado mal, se prueba a colocarlo antes que cada vecino y se acepta si mejora el conjunto
    for (const t of L) for (const u of L) if (u !== t && t.r.s > 14 && (t.r.s > 40 || !(t.cls + u.cls).includes('tn')) && Math.abs(u.r.cx - t.r.cx) < 160 && Math.abs(u.r.cy - t.r.cy) < 60) {
      const r0 = [t.r, u.r]; quita(t); quita(u); da(t); da(u);
      if (t.r.s + u.r.s > r0[0].s + r0[1].s - 1) { quita(t); quita(u); [t.r, u.r] = r0; this.cajas.push(t.r.c, u.r.c); }
    }
    for (const t of L) { const { c, cx, cy } = t.r; this.toca([c[0], c[1]], [c[2], c[3]]);
      this.pon('textos', `<text x="${r1(cx)}" y="${r1(cy + t.tam * 0.35)}" text-anchor="middle" class="${t.cls}"${t.tam !== TAM ? ` style="font-size:${t.tam}px"` : ''}>${tspan(t.r.txt || t.txt)}</text>`); }
    this.pend = [];
  }
  svg(alt, cls = '') {
    this.coloca(); const m = 8, [x, y, X, Y] = this.ext, w = X - x + 2 * m, h = Y - y + 2 * m;
    return { ancho: w, alto: h, svg: `<svg class="esq ${cls}" viewBox="${r1(x - m)} ${r1(y - m)} ${r1(w)} ${r1(h)}" width="${r1(w)}" height="${r1(h)}" role="img" aria-label="${esc(llano(alt))}">${Object.entries(this.capas).map(([k, l]) => `<g class="c-${k}">${l.join('')}</g>`).join('')}</svg>` };
  }
}
// Longitud del segmento pq dentro de la caja c (Liang–Barsky)
function dentro(p, q, c) {
  let t0 = 0, t1 = 1; const d = [q[0] - p[0], q[1] - p[1]];
  for (const [e, f] of [[-d[0], p[0] - c[0]], [d[0], c[2] - p[0]], [-d[1], p[1] - c[1]], [d[1], c[3] - p[1]]]) {
    if (Math.abs(e) < 1e-9) { if (f < 0) return 0; } else { const r = f / e; if (e < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
  }
  return t1 > t0 ? (t1 - t0) * Math.hypot(...d) : 0;
}
/** Dibuja con la mayor escala que quepa en el ancho disponible (los textos no cambian de tamaño). */
export function ajustar(ancho, mundo, pinta, { altoMax = 430, minimo = 13, margen = 120 } = {}) {
  minimo = Math.min(minimo, 380 / Math.max(...mundo, 1)); // las estructuras de muchos metros no se alargan
  if (ancho < 380 && ancho > 200) ancho *= 1.2; // en el móvil se dibuja algo mayor y se reduce al ancho de la pantalla
  let k = Math.min((ancho - margen) / Math.max(mundo[0], 0.5), altoMax / Math.max(mundo[1], 0.5), 110), out;
  for (let i = 0; i < 6; i++) { k = Math.max(k, minimo); out = pinta(k); if (out.ancho <= ancho || k <= minimo) break; k *= Math.max(0.6, (ancho - (out.ancho - mundo[0] * k)) / Math.max(mundo[0] * k, 1)); }
  return out;
}
