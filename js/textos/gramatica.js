// Lo que cambia de un idioma a otro y no cabe en un diccionario: enumeraciones, artículos y contracciones.
import { lang } from '../i18n.js';

const G = {
  es: { y: s => (/^[iI]/.test(s) ? 'e' : 'y'), o: 'o', articulo: (a, n) => `${a} ${n}`, quita: /^(el|las|los) /,
    de: n => `de ${n}`.replace(/^de el /, 'del '), en: n => `en ${n}`, por: n => `por ${n}` },
  gl: { y: () => 'e', o: 'ou', articulo: (a, n) => `${{ el: 'o', la: 'a' }[a]} ${n}`, quita: /^(o|a|os|as) /,
    de: n => `de ${n}`.replace(/^de (os?|as?) /, 'd$1 '), en: n => `en ${n}`.replace(/^en (os?|as?) /, 'n$1 '), por: n => `por ${n}`.replace(/^por (os?|as?) /, 'pol$1 ') },
  // «beam AB» y «joint E», con su letra, van sin artículo
  en: { y: () => 'and', o: 'or', articulo: (a, n) => (/^(?!.*\bside\b)[a-z ]+ [A-Z]+$/.test(n) ? n : `the ${n}`), quita: /^the /,
    de: n => `of ${n}`, en: (n, nudo) => `${nudo ? 'at' : /^the (left|right) side/.test(n) ? 'on' : 'in'} ${n}`, por: n => `with ${n}` },
};
const g = () => G[lang()] || G.es;
const une = (l, nexo) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${nexo} ${l.at(-1)}`);

/** «A, B y C». */
export const lista = l => une(l, g().y(l.at(-1)));
/** «A, B o C». */
export const alternativa = l => une(l, g().o);
/** art: artículo en castellano, «el» o «la», o nada. */
export const con = (art, n) => (art ? g().articulo(art, n) : n);
export const sinArticulo = s => s.replace(g().quita, '');
export const conDe = n => g().de(n);
export const conEn = (n, nudo) => g().en(n, nudo);
export const conPor = n => g().por(n);
