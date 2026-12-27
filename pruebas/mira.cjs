// En cada dibujo: textos contra textos, contra flechas y barras, y fuera del marco
const mira = () => { const out = []; document.querySelectorAll('svg.esq:not(.mini)').forEach(g => { if (!g.getClientRects().length) return;
  const T = [...g.querySelectorAll('.c-textos text')].filter(t => !t.closest('.fz:not(.ve)')).flatMap(t => { const b = t.getBBox(); if (t.classList.contains('largo')) { const M = t.transform.baseVal.consolidate().matrix; return [0.15, 0.5, 0.85].map(f => { const x = b.x + b.width * f, y = b.y + b.height / 2, X = M.a * x + M.c * y + M.e, Y = M.b * x + M.d * y + M.f; return { largo: true, s: t.textContent, x: X - 3, y: Y - 3, X: X + 3, Y: Y + 3 }; }); } return { op: !!t.closest('.op'), s: t.textContent.replace(/\u200b/g, ''), x: b.x + 1, y: b.y + b.height * 0.22, X: b.x + b.width - 1, Y: b.y + b.height * 0.8 }; });
  const V = g.viewBox.baseVal, en = g.closest('.hecho,#mesa')?.querySelector('summary b,h2')?.textContent || 'enunciado';
  T.forEach((a, k) => { if (a.x < V.x || a.y < V.y || a.X > V.x + V.width || a.Y > V.y + V.height) out.push(`${en}: «${a.s}» se sale`);
    for (const b of T.slice(k + 1)) if (a.x < b.X && b.x < a.X && a.y < b.Y && b.y < a.Y && !(a.largo && a.s === b.s)) out.push(`${en}: «${a.s}» pisa «${b.s}»`); });
  const L = [...g.querySelectorAll('.c-fuerzas>g:not(.qa)>line,.c-fondo>g>line,.c-barras>line,.op line:not(.halo):not(.toca):not(.une)')];
  for (const l of L) { const p = ['x1', 'y1', 'x2', 'y2'].map(k => +l.getAttribute(k)); const tras = !!l.closest('.c-barras'); for (const a of T) { if (a.op && tras || a.largo) continue; /* la etiqueta es opaca y tapa la celosía de fondo */ let d = 0; for (let j = 0; j <= 60; j++) { const x = p[0] + ((p[2] - p[0]) * j) / 60, y = p[1] + ((p[3] - p[1]) * j) / 60; if (x > a.x && x < a.X && y > a.y && y < a.Y) d++; } if (d) out.push(`${en}: una línea cruza «${a.s}»`); } }
}); return [...new Set(out)]; };
module.exports = { mira };
