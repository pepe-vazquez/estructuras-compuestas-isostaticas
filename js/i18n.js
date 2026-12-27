// Idiomas: castellano (el de origen), galego e English, con el mismo criterio que Articuladas y Cables:
//   · al abrir: ?lang=xx en la dirección; si no, la elección guardada en este navegador; si no, el
//     idioma del navegador, si está admitido; si no, inglés. La elección manual se guarda;
//   · selector en la cabecera, un botón por idioma;
//   · coma decimal en castellano y gallego, punto en inglés.
// Los textos se escriben en castellano en el código y se traducen con t('texto en castellano') o
// t`texto con ${valor}`, que busca «texto con {0}». Los diccionarios están en js/idiomas: la clave es
// el texto en castellano. Si falta una clave, se muestra el castellano.
// Para añadir un idioma: copia js/idiomas/en.js, traduce los valores y añádelo a IDIOMAS y a DIC. Los
// artículos y las contracciones están en js/textos/gramatica.js.
import gl from './idiomas/gl.js';
import en from './idiomas/en.js';

export const IDIOMAS = {
  es: { nombre: 'Español', html: 'es', dec: ',' },
  gl: { nombre: 'Galego', html: 'gl', dec: ',' },
  en: { nombre: 'English', html: 'en', dec: '.' },
};
export const DIC = { gl, en };
const CLAVE = 'compuestas-idioma', doc = globalThis.document;

function inicial() {
  try { const q = new URLSearchParams(location.search).get('lang'); if (q && Object.hasOwn(IDIOMAS, q)) return q; } catch { /* sin dirección */ }
  try { const s = localStorage.getItem(CLAVE); if (s && Object.hasOwn(IDIOMAS, s)) return s; } catch { /* sin memoria */ }
  for (const l of (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']).map(x => String(x).slice(0, 2).toLowerCase())) {
    if (Object.hasOwn(IDIOMAS, l)) return l;
    if (l === 'ca' || l === 'eu') return 'es';
  }
  return 'en';
}
let L = doc ? inicial() : 'es';

export const lang = () => L;
export const dec = () => IDIOMAS[L].dec;
export function t(s, ...a) {
  if (Array.isArray(s)) s = s.reduce((q, v, i) => `${q}{${i - 1}}${v}`);
  const v = L !== 'es' && Object.hasOwn(DIC[L], s) ? DIC[L][s] : s;
  return a.length ? v.replace(/\{(\d+)\}/g, (m, i) => (a[i] != null ? a[i] : m)) : v;
}

// --- textos fijos de la página ---
// Con data-t se traduce todo el contenido de un elemento, con sus etiquetas. Además, los textos sueltos y los
// atributos title, aria-label y alt. Lo que está dentro de data-no-t lo escribe la aplicación.
const ORIG = new WeakMap(), ATR = ['title', 'aria-label', 'alt'], conocido = s => Object.values(DIC).some(d => Object.hasOwn(d, s));
function aplicar() {
  doc.querySelectorAll('body [data-t]').forEach(e => { if (!ORIG.has(e)) ORIG.set(e, e.innerHTML.trim()); const h = t(ORIG.get(e)); if (e.innerHTML !== h) e.innerHTML = h; });
  doc.querySelectorAll(ATR.map(a => `body [${a}]`).join()).forEach(e => {
    if (e.parentElement.closest('[data-no-t],[data-t]')) return;
    let o = ORIG.get(e); if (!o) ORIG.set(e, o = Object.fromEntries(ATR.filter(a => e.hasAttribute(a)).map(a => [a, e.getAttribute(a)])));
    for (const a in o) e.setAttribute(a, t(o[a]));
  });
  const w = doc.createTreeWalker(doc.body, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.parentElement.closest('[data-t],[data-no-t],script,style')) continue;
    if (!ORIG.has(n)) { const s = n.nodeValue.trim(); ORIG.set(n, s && conocido(s) ? s : null); }
    const o = ORIG.get(n); if (o) n.nodeValue = n.nodeValue.replace(n.nodeValue.trim(), () => t(o));
  }
}
const avisos = [];
export const alCambiar = f => avisos.push(f);
function pintar() {
  doc.documentElement.lang = IDIOMAS[L].html; if (!ORIG.has(doc)) ORIG.set(doc, doc.title); doc.title = t(ORIG.get(doc)); aplicar();
  doc.querySelectorAll('#lsw button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === L)));
  for (const [v, s] of [['--ver', t('Mira')], ['--ocultar', t('Oculta')]]) doc.documentElement.style.setProperty(v, JSON.stringify(s)); // los escribe la hoja de estilo
}
export function setLang(l) {
  if (!Object.hasOwn(IDIOMAS, l) || l === L) return;
  L = l; if (!doc) return;
  try { localStorage.setItem(CLAVE, l); } catch { /* sin memoria */ }
  pintar(); avisos.forEach(f => f());
}
/** Monta el selector de la cabecera y traduce los textos fijos. */
export function iniciarIdiomas(caja) {
  for (const l in IDIOMAS) { const b = doc.createElement('button'); Object.assign(b, { type: 'button', lang: IDIOMAS[l].html, textContent: l.toUpperCase(), title: IDIOMAS[l].nombre }); b.dataset.lang = l; b.addEventListener('click', () => setLang(l)); caja.append(b); }
  pintar();
}
