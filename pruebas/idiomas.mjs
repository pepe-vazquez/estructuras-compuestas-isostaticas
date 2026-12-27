// Idiomas: que no falte ni sobre ningún texto en los diccionarios, que cada traducción conserve los huecos, las
// etiquetas y los números, y que las frases que se componen con artículos y contracciones salgan bien.
import fs from 'node:fs';
import { DIC, IDIOMAS, lang, setLang, t } from '../js/i18n.js';
import { fmt, fmtL } from '../js/comun/numeros.js';
import { con, conDe, conEn, conPor, lista } from '../js/textos/gramatica.js';
import { archivos, claves, raiz } from './claves.mjs';

let bien = 0, mal = 0; const ok = (c, s) => { if (c) bien++; else { mal++; console.log('MAL', s); } }, igual = (a, b) => ok(a === b, `«${a}» y se esperaba «${b}»`);
const K = claves(), junta = l => l.sort().join(' '), huecos = s => junta([...new Set(s.match(/\{\d+\}/g) || [])]), etiquetas = s => junta(s.replace(/ title="[^"]*"/g, '').match(/<[^>]+>/g) || []);
const numeros = s => junta(s.replace(/\{\d+\}|<[^>]+>/g, '').match(/\d+(?:[.,]\d+)?/g)?.map(x => x.replace(',', '.')) || []), nombres = s => junta(s.replace(/<[^>]+>/g, '').match(/\b(?:[A-Z]{2,}|[A-Z](?=[ ,.;:)]))/g)?.filter(x => !['A', 'I', 'E', 'O', 'DCEACA'].includes(x)) || []);
ok(K.size > 500, `solo se han encontrado ${K.size} textos`);
for (const [l, D] of Object.entries(DIC)) {
  for (const k of K) if (!Object.hasOwn(D, k)) ok(false, `${l}: falta «${k}»`);
  for (const [k, v] of Object.entries(D)) {
    ok(K.has(k), `${l}: sobra «${k}»`); ok(v && v === v.trim(), `${l}: «${k}» está vacío o empieza o acaba en espacio`);
    ok(huecos(k) === huecos(v), `${l}: huecos distintos en «${v}»`); ok(etiquetas(k) === etiquetas(v), `${l}: etiquetas distintas en «${v}»`);
    ok(numeros(k) === numeros(v.replace(/ \(Physical Foundations.*?\)/, '')), `${l}: números distintos en «${v}»`); ok(nombres(k) === nombres(v), `${l}: nudos o barras distintos en «${v}»: ${nombres(k)} / ${nombres(v)}`);
    ok(!/  /.test(v) && /[.:?]$/.test(k) === /[.:?]$/.test(v) && k.includes(' · ') === v.includes(' · '), `${l}: puntuación de «${v}»`);
    if (IDIOMAS[l].dec === '.') { ok(!/\d,\d/.test(v), `${l}: coma decimal en «${v}»`); ok(!/[áéíóúñ¿¡]/i.test(v.replace(/Vázquez-Rodríguez|A Coruña|da Coruña|Fundamentos Físicos/g, '')), `${l}: «${v}»`); }
    else ok(!/\d\.\d/.test(v), `${l}: punto decimal en «${v}»`);
    ok(!/(?<![A-Za-z])[A-Z][xy](?![A-Za-z])/.test(v) || /(?<![A-Za-z])[A-Z][xy](?![A-Za-z])/.test(k), `${l}: una palabra de «${v}» se vería con subíndice`);
  }
}
// Ningún texto en castellano se escribe sin pasar por t: se buscan frases con tilde o con espacio fuera de las llamadas
for (const f of archivos().filter(q => !/idiomas\/|ejercicios\/|disponibilidad|i18n/.test(q))) {
  const s = fs.readFileSync(new URL(f, raiz), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/new Error\([^\n]*/g, '');
  for (const m of s.matchAll(/>([A-ZÁÉÍÓÚ¿][a-záéíóúñ]+[^<$`']*)</g)) ok(/^Mf \(/.test(m[1]), `${f}: «${m[1]}» no pasa por t`);
}
// números, artículos y contracciones
const en = (l, f) => { setLang(l); f(); setLang('es'); };
igual(fmt(1234.5), '1234,50'); igual(conDe(con('el', 'nudo E')), 'del nudo E'); igual(lista(['Fx', 'Iy']), 'Fx e Iy');
en('gl', () => { igual(fmtL(4), '4,00'); igual(conDe(con('la', 'viga AB')), 'da viga AB'); igual(conEn(con('el', 'nó E'), true), 'no nó E'); igual(conPor(con('la', 'celosía')), 'pola celosía'); igual(lista(['A', 'I']), 'A e I'); });
en('en', () => { igual(fmtL(4), '4.00'); igual(con('la', 'beam AB'), 'beam AB'); igual(con('la', 'truss'), 'the truss'); igual(con('el', 'left side of the cable cut at D'), 'the left side of the cable cut at D'); igual(conEn(con('el', 'joint E'), true), 'at joint E'); igual(conEn(con('el', 'left side of the cable cut at D')), 'on the left side of the cable cut at D'); igual(t`nudo ${'E'}`, 'joint E'); igual(t('texto sin traducir'), 'texto sin traducir'); });
igual(lang(), 'es');
console.log(`Idiomas: ${K.size} textos, ${bien} comprobaciones bien, ${mal} mal`); if (mal) process.exit(1);
