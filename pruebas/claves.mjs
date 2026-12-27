// Textos que hay que traducir: los que pasan por t en el código, los de los ejercicios y los fijos de index.html.
import fs from 'node:fs';
import ejercicios from '../js/ejercicios/indice.js';
import { textosDe } from '../js/textos/ejercicios.js';

export const raiz = new URL('../', import.meta.url);
export const archivos = (d = 'js/') => fs.readdirSync(new URL(d, raiz), { withFileTypes: true }).flatMap(f => (f.isDirectory() ? archivos(`${d}${f.name}/`) : f.name.endsWith('.js') ? [d + f.name] : []));
const lee = f => fs.readFileSync(new URL(f, raiz), 'utf8');

/** Lee la cadena o la plantilla que empieza en i. Devuelve el texto, con sus huecos numerados, y dónde acaba. */
export function cadena(s, i) {
  const c = s[i]; let out = '', n = 0;
  for (i++; s[i] !== c; i++) {
    if (s[i] === '\\') out += s[++i];
    else if (c === '`' && s[i] === '$' && s[i + 1] === '{') { let p = 1; for (i += 2; p; i++) { if ('\'"`'.includes(s[i])) i = cadena(s, i).fin; else if (s[i] === '{') p++; else if (s[i] === '}') p--; } i--; out += `{${n++}}`; }
    else out += s[i];
  }
  return { texto: out, fin: i };
}
/** Claves que un archivo pide con t, con el nombre con que la importa, y con plural y ths, que la llaman. */
export function clavesDe(f) {
  const s = lee(f), out = [], nombre = s.match(/import \{[^}]*?\bt(?: as (\w+))?\b[^}]*\} from '[^']*i18n\.js'/); if (!nombre) return out;
  const t = nombre[1] || 't';
  for (const m of s.matchAll(new RegExp(`(?<![\\w.$])${t}(?:\`|\\(')`, 'g'))) out.push(cadena(s, m.index + m[0].length - 1).texto);
  for (const m of s.matchAll(/\bplural\([\w.]+, '([^']+)', '([^']+)'\)/g)) out.push(m[1], m[2]);
  for (const m of s.matchAll(/\bths\(('[^)]*\)?'(?:, '[^']*')*)\)/g)) for (const q of m[1].matchAll(/'([^']*)'/g)) out.push(q[1]);
  return out;
}
/** Textos fijos de la página: el título, los elementos con data-t, los textos sueltos y los atributos. */
export function clavesPagina() {
  let h = lee('index.html').replace(/<!--[\s\S]*?-->/g, ''); const out = [h.match(/<title>(.*?)<\/title>/)[1]]; h = h.slice(h.indexOf('<body>'));
  h = h.replace(/<p [^>]*\bdata-t>([\s\S]*?)<\/p>/g, (_, q) => { out.push(q.trim()); return ''; });
  for (const m of h.matchAll(/ (?:title|aria-label|alt)="([^"]+)"/g)) out.push(m[1]);
  h = h.replace(/(<[^>]*\bdata-no-t[^>]*>)[^<]*/g, '$1').replace(/<script[\s\S]*?<\/script>/g, '');
  for (const m of h.matchAll(/>([^<]+)/g)) if (/[a-záéíóú]{2}/.test(m[1])) out.push(m[1].trim());
  return out;
}
const PROPIOS = [/^v\d/, /^(ETSAC|Universidade da Coruña|Fab Academy: .*|Pepe Vázquez-Rodríguez © \d+)$/]; // no se traducen
export const claves = () => new Set([...archivos().flatMap(clavesDe), ...ejercicios.flatMap(textosDe), ...clavesPagina(), 'Mira', 'Oculta'].filter(k => !PROPIOS.some(r => r.test(k))));
if (process.argv[1]?.endsWith('claves.mjs')) for (const k of claves()) console.log(JSON.stringify(k));
