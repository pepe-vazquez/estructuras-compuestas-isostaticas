// Cómo se escribe una ecuación: planteada, resuelta o resuelta por sustitución
// junto con otra. Devuelve texto HTML; no guarda ni cambia nada.
import { html, esc } from '../dibujo/svg.js';
import { unidadDe } from '../comun/numeros.js';
import { t } from '../i18n.js';
import * as tx from '../textos/es.js';

export const mayus = s => s[0].toUpperCase() + s.slice(1);
export const eq = (s, cls = '') => `<div class="eq ${cls}">${html(s).replace(/⟦/g, '<mark>').replace(/⟧/g, '</mark>')}</div>`;
export const parteCorta = S => (S.tipo === 'completa' ? t('estructura completa') : S.tipo === 'corte' ? t`corte ${S.corte.join(', ')}` : S.tipo === 'corte-cable' ? t`cable cortado en ${S.corte.punto}, ${tx.lado(S.corte.lado === 'izq')}` : S.nombre);
export const nombreParte = S => mayus(S.tipo === 'corte' ? t`corte ${S.corte.join(', ')}: ${tx.lado(S.id.endsWith('izq'))}` : parteCorta(S));
export const sinCero = s => s.replace(' = 0', '');

/** Por qué se usa la ecuación p. e0: lo que se sabía antes de ella. */
export function porque(M, p, e0) {
  const S = p.e.solido, val = i => (e0.valores.has(i) ? e0.valores.get(i) : null), q = [...new Set(S.fuerzas.filter(f => f.inc && val(f.inc) !== 0).map(f => f.inc))];
  return tx.porque(p, S, q);
}
const lectura = (M, p, dos = false) => { const d = M.sol.inc.get(p.incognita); return d ? tx.lectura(d, p.valor, dos) : ''; };
const conUnidad = p => p.despeje + (p.valor ? ' ' + unidadDe(p.incognita) : '');
const plegado = (M, clave, cuerpo) => `<details class="ops" data-k="${esc(clave)}" ${M.abiertos.has(clave) ? 'open' : ''}><summary>${t('Mira las operaciones')}</summary>${cuerpo}</details>`;

/** Con letras y, si ya hay algo conocido, con números. */
export const planteada = p => eq(p.letras) + (p.numeros !== p.letras ? eq(p.numeros) : '');

export function resuelta(M, p, e0) {
  const l = p.letras === `${p.incognita} = 0` ? '' : planteada(p), ops = p.operada !== p.numeros && p.operada !== conUnidad(p) ? plegado(M, 'op' + p.id, eq(p.operada)) : '', nota = lectura(M, p);
  return `<p>${html(porque(M, p, e0))}</p>${l}${ops}<div class="res">${html(conUnidad(p))}</div>${nota ? `<p class="lee">${html(nota)}</p>` : ''}`;
}
const paso = (s, c) => `<li><p><b>${html(s)}</b></p>${c}</li>`;
/** Primera mitad de una sustitución entre dos subestructuras: se despeja una incógnita y todavía no hay valor. */
export const despejada = (M, a) => `<p>${html(t`Tiene dos incógnitas, ${tx.lista([a.incognita, a.de])}. Se despeja ${a.incognita} para sustituirla en otra ecuación que tenga esas mismas dos.`)}</p>${planteada(a)}${a.aislada ? eq(a.aislada) : ''}<div class="res">${html(a.despeje)}</div>`;
/** Relaciones abiertas que de verdad se sustituyen en la ecuación b: su incógnita aparece en ella. */
export const sustituidasEn = (rels, b) => rels.filter(a => b.e.terminos.some(q => q.f.inc === a.incognita));
/** Segunda mitad: rels son las relaciones abiertas; b, la ecuación en la que se sustituyen; e0, lo que se sabía antes.
 *  Si b da su incógnita sin sustituir nada, el valor se lleva después a la relación. */
export function sustituida(M, rels, b, e0) {
  const usa = sustituidasEn(rels, b);
  if (!usa.length) return `${resuelta(M, b, e0)}<p>${html(b.arrastra.length > 1 ? t`${tx.lista(b.arrastra.map(q => q.inc))} ya estaban en función de ${b.incognita}. Con ese valor se obtienen:` : t`${b.arrastra[0].inc} ya estaba en función de ${b.incognita}. Con ese valor se obtiene:`)}</p>${b.arrastra.map(q => `<div class="res">${html(q.texto + (q.valor ? ' ' + unidadDe(q.inc) : ''))}</div>`).join('')}`;
  const us = usa.map(a => a.incognita), tb = sinCero(b.titulo), x = b.incognita, a = usa[0], nota = lectura(M, b), dos = usa.length > 1;
  const propia = b.e.terminos.some(q => q.f.inc === x); // si no, x solo entra al sustituir
  return `<ol class="sus">${[
    paso(dos ? t`${tb} tiene dos incógnitas, ${tx.lista(us)}, que ya están en función de ${x}.` : !propia ? t`${tb} tiene una incógnita, ${us[0]}, que ya está en función de ${x}.` : t`${tb} tiene dos incógnitas, ${tx.lista([us[0], x])}, las mismas que ${sinCero(a.titulo)} ${tx.en(a.e.solido)}.`, `${planteada({ ...b, numeros: b.previa })}${usa.map(q => `<div class="res">${html(q.despeje)}</div>`).join('')}`),
    paso(dos ? t`Se sustituyen ${tx.lista(us)}.` : t`Donde pone ${us[0]} se escribe ${a.despeje.split(' = ').slice(1).join(' = ')}.`, eq(b.sustituida)),
    paso(t`Ahora ${tb} solo tiene una incógnita. Se despeja ${x}.`, `${b.operada !== b.numeros ? plegado(M, 'op' + b.id, eq(b.operada)) : ''}<div class="res">${html(conUnidad(b))}</div>${nota ? `<p class="lee">${html(nota)}</p>` : ''}`),
    paso(b.arrastra.length > 1 ? t`Con ese valor se obtienen ${tx.lista(b.arrastra.map(q => q.inc))}.` : t`Con ese valor se obtiene ${b.arrastra[0].inc}.`, b.arrastra.map(q => `<div class="res">${html(q.texto + (q.valor ? ' ' + unidadDe(q.inc) : ''))}</div>`).join('')),
  ].join('')}</ol>`;
}
/** a: ecuación de la que se despeja; b: ecuación en la que se sustituye. */
export function sustitucion(M, a, b) {
  const ta = sinCero(a.titulo), tb = sinCero(b.titulo), u = a.incognita, x = b.incognita, vuelta = b.arrastra.find(q => q.inc === u), d = M.sol.inc.get(x), dos = Math.sign(b.valor) === Math.sign(vuelta.valor) && d?.tipo === 'axil', nota = lectura(M, b, dos);
  return `<ol class="sus">${[
    paso(t`Se combinan ${tx.lista([ta, tb])}, que tienen las mismas dos incógnitas: ${tx.lista([u, x])}.`, `<div class="par"><span>${html(ta)}</span>${eq(a.letras)}<span>${html(tb)}</span>${eq(b.letras)}</div>`),
    paso(t`De ${ta} se despeja ${u}.`, `${a.aislada ? eq(a.aislada) : ''}<div class="res">${html(a.despeje)}</div>${tx.simetria(a) ? `<p class="lee">${html(tx.simetria(a))}</p>` : ''}`),
    paso(t`En ${tb}, donde pone ${u} se escribe ${a.despeje.split(' = ').slice(1).join(' = ')}.`, `${b.previa !== b.letras ? eq(b.previa) : ''}${eq(b.sustituida)}`),
    paso(t`Ahora ${tb} solo tiene una incógnita. Se despeja ${x}.`, `${b.operada !== b.numeros ? plegado(M, 'op' + b.id, eq(b.operada)) : ''}<div class="res">${html(conUnidad(b))}</div>`),
    paso(t`Se vuelve a ${ta} con ese valor.`, `<div class="res">${html(vuelta.texto + (vuelta.valor ? ' kN' : ''))}</div>${nota ? `<p class="lee">${html(nota)}</p>` : ''}`),
  ].join('')}</ol>`;
}
