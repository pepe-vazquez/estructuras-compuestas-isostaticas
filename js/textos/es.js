// Frases de la explicación, escritas en castellano y traducidas con t. Las ecuaciones no están aquí: se generan con los datos.
import { t } from '../i18n.js';
import { fmt } from '../comun/numeros.js';
import { alternativa, con, conDe, conEn, conPor, lista, sinArticulo } from './gramatica.js';
export { lista, sinArticulo };

/** Grupos de ejercicios, en el orden en que se ofrecen. */
export const grupos = () => ({ prototipo: t('Bielas y tirantes'), cables: t('Cables y poleas'), celosias: t('Celosías con pórticos y ménsulas'), carritos: t('Carritos'), rotulas: t('Rótulas, bielas y deslizadera') });

/** «1 incógnita», «3 incógnitas». */
export const plural = (n, s, p) => `${n} ${t(n === 1 ? s : p)}`;
export const incognitas = n => plural(n, 'incógnita', 'incógnitas');

export const parte = S => ({ completa: t('la estructura completa'), cuerpo: null, celosia: S.varias ? con('la', S.nombre) : t('la celosía'), nudo: con('el', S.nombre), cable: con('el', S.nombre), corte: con('el', S.nombre), 'corte-cable': con('el', S.nombre) }[S.tipo] || con(S.art, S.nombre));

/** «en el pórtico», «en la celosía»… */
export const en = S => conEn(parte(S), S.tipo === 'nudo');
/** «del pórtico», «de la celosía»… */
export const de = S => conDe(parte(S));
/** «por el pórtico», «por la celosía»… */
const por = S => conPor(parte(S));
export const caminoSigue = S => t`El camino de clase sigue ${por(S)}.`;
/** Ecuaciones útiles, las que todavía dan información nueva (criterio 3.2). Es la única fuente del recuento que se lee. */
export function utiles(b, corto = false) {
  if (b.rango === b.ecuaciones) return plural(b.ecuaciones, 'ecuación', 'ecuaciones');
  if (!b.rango) return corto ? t('ninguna útil') : t('ninguna ecuación útil');
  const q = corto ? plural(b.rango, 'útil', 'útiles') : plural(b.rango, 'ecuación útil', 'ecuaciones útiles');
  return b.empezado ? (b.rango === 1 ? t`queda ${q}` : t`quedan ${q}`) : b.rango < b.inc.length ? t`solo ${q}` : q;
}
/** Lo que se puede elegir en el ejercicio. Los nudos y los cortes no son subestructuras (docs/criterios.md). */
const hay = sol => ({ nudo: sol.lista.some(S => S.tipo === 'nudo'), corte: sol.lista.some(S => S.tipo.startsWith('corte')) });
export const elige = sol => { const { nudo, corte } = hay(sol); return t`Elige ${alternativa([t('subestructura'), ...(nudo ? [t('nudo')] : []), ...(corte ? [t('corte')] : [])])}`; };
export const alSenalar = () => t('Pasa el ratón por una caja para ver sus fuerzas.');
export const comoElegir = sol => { const { nudo, corte } = hay(sol); return t`Pulsa en el dibujo ${alternativa([t('la estructura completa'), t('una subestructura'), ...(nudo ? [t('un nudo')] : []), ...(corte ? [t('un corte')] : [])])}. Busca una opción con tantas ecuaciones útiles como incógnitas, o con una ecuación en la que solo quede una. Una ecuación es útil si todavía da información nueva.`; };

/** Por qué se elige esta ecuación: qué incógnitas quedan fuera y cuál queda. */
export function porque(p, S, desconocidas) {
  const z = p.e.nulos || [];
  return (z.length ? (z.length > 1 ? t`${lista(z)} valen 0 y no intervienen.` : t`${lista(z)} vale 0 y no interviene.`) + ' ' : '') + motivo(p, S, desconocidas);
}
function motivo(p, S, desconocidas) {
  const e = p.e, fuera = desconocidas.filter(i => !e.terminos.some(q => q.f.inc === i));
  if (p.tipo === 'relacion') return t('Quedan dos incógnitas. Esta ecuación da una en función de la otra, y se sustituye en la siguiente.');
  if (e.tipo === 'M') {
    const f = lista(fuera);
    if (S.tipo === 'corte-cable' && !S.corte.bajo) return t`La tracción del cable en ${e.centro} pasa por ${e.centro} y no genera momento. Solo queda ${p.incognita}.`;
    return (!fuera.length ? t`En esta ecuación solo queda por conocer ${p.incognita}.` : fuera.length > 1 ? t`${f} pasan por ${e.centro} y no generan momento. Solo queda ${p.incognita}.` : t`${f} pasa por ${e.centro} y no genera momento. Solo queda ${p.incognita}.`) + directas(e);
  }
  const h = e.tipo === 'Fx';
  if (e.terminos.length === 1) return e.nulos?.length ? (h ? t`Solo queda ${p.incognita} en horizontal.` : t`Solo queda ${p.incognita} en vertical.`) : h ? t('No hay ninguna otra fuerza horizontal.') : t('No hay ninguna otra fuerza vertical.');
  return h ? t`En horizontal solo queda por conocer ${p.incognita}.` : t`En vertical solo queda por conocer ${p.incognita}.`;
}

export const simetria = p => (p.tipo === 'relacion' && p.igual ? t('El nudo es simétrico: las dos bielas trabajan igual.') : '');

/** Qué significa el resultado. dos: las dos barras de una sustitución trabajan igual. */
export function lectura(d, v, dos = false) {
  if (d.tipo === 'axil') return v === 0 ? t('La barra no trabaja.') : v > 0 ? (dos ? t('Las dos trabajan a tracción.') : t('A tracción.')) : dos ? t('Las dos trabajan a compresión: el signo negativo indica que empujan.') : t('A compresión: el signo negativo indica que la barra empuja.');
  if (v === 0) return '';
  if (d.tipo === 'momento') return v < 0 ? t('El signo negativo indica que gira en sentido horario, al contrario de lo supuesto.') : '';
  if (d.biela) return v > 0 ? t`La biela ${d.biela} trabaja a compresión: solo transmite fuerza según su eje.` : t`La biela ${d.biela} trabaja a tracción: solo transmite fuerza según su eje.`;
  if (v < 0) return d.eje === 'r' ? t('El signo negativo indica que actúa en sentido contrario al supuesto.') : d.eje === 'x' ? t('El signo negativo indica que actúa en sentido contrario al supuesto: hacia la izquierda.') : t('El signo negativo indica que actúa en sentido contrario al supuesto: hacia abajo.');
  return '';
}

/** Lo mismo en dos palabras, para la lista de resultados. */
export const estado = (d, v) => (v === 0 ? t('nula') : d.tipo === 'axil' ? (v > 0 ? t('tracción') : t('compresión')) : d.tipo === 'carga' ? t('carga buscada') : d.tipo === 'momento' ? (v > 0 ? t('antihorario') : t('horario')) : d.tipo === 'union' ? (d.carrito ? t`carrito en ${d.punto}` : t`unión en ${d.punto}`) : d.eje === 'r' ? (d.biela ? t`según la biela ${d.biela}` : d.segun ? t`según ${d.segun}` : t('perpendicular al plano')) : d.dato === 'Hc' ? t('horizontal del cable') : d.eje === 'x' ? (v > 0 ? t('hacia la derecha') : t('hacia la izquierda')) : v > 0 ? t('hacia arriba') : t('hacia abajo'));

export const lado = izq => (izq ? t('lado izquierdo') : t('lado derecho'));
/** Qué parte se aísla, sin contar todavía sus incógnitas. */
export const seAisla = S => (S.tipo === 'corte' ? t`Se corta ${S.celosia} por ${lista(S.corte)} y se toma ${con('el', lado(S.id.endsWith('izq')))}. Las barras cortadas se suponen a tracción.` : S.tipo === 'corte-cable' ? corteCable(S) : S.tipo === 'completa' ? t('Se toma la estructura completa.') : t`Se aísla ${parte(S)}.`) + (S.nota ? ' ' + S.nota : '');
const corteCable = S => { const k = S.corte.punto; return `${t`Se corta el cable en ${k} y se toma ${con('el', lado(S.corte.lado === 'izq'))}.`} ${S.corte.bajo ? t`En ${k}, su punto más bajo, el cable es horizontal: su tracción es H_c.` : t`Se corta ahí porque su flecha es conocida. La fuerza del corte pasa por ${k} y no genera momento: ΣM_${k} con un solo lado da la ecuación que falta.`}`; };
/** Qué hacer cuando el cable completo ya no da más. */
export const faltaCable = c => (c.bajo ? t`corta el cable en ${c.punto}, su punto más bajo, y quédate con un solo lado, el izquierdo o el derecho` : t`corta el cable en ${c.punto}, donde se conoce la flecha, y toma momentos en ${c.punto} con un solo lado, el izquierdo o el derecho`);

/** Respuesta a lo elegido. b: balance de incógnitas; clase: es la del camino de clase; otra: la que conviene. */
export function juzgaParte(S, b, clase, otra, despeja = null, rel = new Map()) {
  const n = b.inc.length, i = incognitas(n), l = lista(b.inc), ec = b.rango === b.ecuaciones ? plural(b.rango, 'ecuación', 'ecuaciones') : plural(b.rango, 'ecuación útil', 'ecuaciones útiles');
  const sigue = otra ? ' ' + caminoSigue(otra) : '';
  if (!n) return { bien: false, texto: t('Aquí ya no queda ninguna incógnita: solo serviría para comprobar.') + (otra ? ' ' + t`Conviene aislar ahora ${parte(otra)}.` : '') };
  if (b.entera) { const q = l + [...rel].map(([u, r]) => (b.inc.includes(r.de) && S.fuerzas.some(f => f.inc === u) ? '; ' + t`${u} ya está en función de ${r.de}` : '')).join('');
    return { bien: true, texto: (clase ? t`Buena elección: tiene ${i} (${q}) y ${ec}, así que se puede resolver por completo.` : t`También vale: tiene ${i} (${q}) y ${ec}, así que se puede resolver por completo.`) + (clase ? '' : sigue) }; }
  if (S.tipo === 'cable' && n - b.rango === 1) {
    const q = `${b.rango ? t`Tiene ${i} (${l}), pero el cable completo solo da ${plural(b.rango, 'ecuación independiente', 'ecuaciones independientes')}.` : t`Tiene ${i} (${l}), pero el cable completo ya no da ninguna ecuación nueva.`} ${t`Para conseguir la que falta, ${faltaCable(S.corteEn)}.`}`;
    return despeja || b.suelta ? { bien: true, texto: `${clase ? t('Buena elección para empezar.') : t('También vale para empezar.')} ${q} ${b.suelta ? t('Antes, busca aquí una ecuación con una sola incógnita.') : t('Antes, busca aquí una ecuación con dos incógnitas y despeja una en función de la otra.')}` } : { bien: false, texto: q };
  }
  const q = (b.rango === b.ecuaciones ? t`Tiene ${i} (${l}) y solo ${ec} de equilibrio: así no se puede resolver por completo.` : !b.rango ? t`Tiene ${i} (${l}) y ninguna ecuación útil: así no se puede resolver por completo.`
    : !b.empezado ? t`Tiene ${i} (${l}) y solo ${ec}: así no se puede resolver por completo.` : b.rango === 1 ? t`Tiene ${i} (${l}) y solo queda ${ec}: así no se puede resolver por completo.` : t`Tiene ${i} (${l}) y solo quedan ${ec}: así no se puede resolver por completo.`) + yaUsadas(b);
  if (despeja) { const d = lista(despeja.incognitas); return { bien: true, texto: `${q} ${clase ? t`Aun así es buena elección: hay una ecuación con solo dos incógnitas, ${d}. Una se despeja en función de la otra y se sustituye después. Búscala.` : t`Aun así vale: hay una ecuación con solo dos incógnitas, ${d}. Una se despeja en función de la otra y se sustituye después. Búscala.`}` }; }
  if (b.suelta) return { bien: clase, texto: `${q} ${clase ? t('Aun así es buena elección, porque hay una ecuación con una sola incógnita. Búscala.') : t('Aun así, alguna ecuación suelta da un valor.') + sigue}` };
  return { bien: false, texto: q + (otra ? ' ' + t`Conviene aislar antes ${parte(otra)}.` : '') };
}
/** Por qué quedan menos ecuaciones: las que ya se han utilizado en ese sólido. */
const yaUsadas = b => { const l = [...new Set(b.usadas)]; return l.length && b.rango < b.ecuaciones ? ' ' + (l.length > 1 ? t`${lista(l)} ya se han usado y no dan nada nuevo.` : t`${lista(l)} ya se ha usado y no da nada nuevo.`) : ''; };
/** Respuesta a la ecuación elegida, antes de resolverla. */
export function juzgaEcuacion(p, S, b, clase, porque, socio = null, rel = new Map(), directa = null) {
  if (p.tipo === 'resuelve') return { bien: true, texto: `${clase ? t('Buena elección.') : t('También vale.')} ${porque}` };
  if (p.tipo === 'vacia' || p.tipo === 'contenida') return { bien: false, texto: respuestas[p.tipo](p, S) };
  const n = p.incognitas.length, q = t`Es correcta, pero tiene ${n} incógnitas: ${lista(p.incognitas)}. Sola no se puede resolver.`, mas = (bien, s) => ({ bien, texto: `${q} ${s}` });
  if (socio && rel.size) { const [[u, r]] = rel, v = p.incognitas.find(i => i !== r.de); return mas(true, t`Pero ${u} ya está en función de ${r.de}: si aquí se despeja ${v}, también en función de ${r.de}, las dos se sustituyen en una ecuación ${de(socio)}.`); }
  if (socio) return mas(true, t`Pero ${en(socio)} hay otra ecuación con esas mismas dos: aquí se despeja una y allí se sustituye.`);
  if (b.suelta) return mas(false, t`Pero ${en(S)} hay otra ecuación con una sola incógnita: búscala.`);
  if (n === 2 && b.entera && b.inc.length === 2) return mas(clase, t('Con otra ecuación que tenga esas mismas dos se resuelve por sustitución.'));
  if (directa) return mas(false, t`Pero ${directa.incognita} se obtiene directamente con ${directa.titulo.replace(' = 0', '')} ${en(directa.e.solido)}. Resuélvela allí y vuelve aquí.`);
  if (S.tipo === 'cable' && b.inc.length - b.rango === 1) { const k = p.e.centro; return mas(false, k === S.corteEn.punto ? t`Con el cable completo entran los dos lados y ΣM_${k} no aporta nada nuevo. Sirve si se corta el cable en ${k} y se toma un solo lado.` : t`La ecuación que falta no está en el cable completo: sale al cortarlo en ${S.corteEn.punto}.`); }
  return mas(false, t('Hay que conocer antes alguna de ellas aislando otra cosa.'));
}

export const acciones = (S, est, sol) => {
  const l = [...new Set(S.fuerzas.filter(f => f.clase === 'union' && f.inc && est.valores.get(f.inc) && est.pasos.some(p => p.incognita === f.inc && p.e.solido.id !== S.id && ['cuerpo', 'celosia', 'cable', 'corte-cable'].includes(p.e.solido.tipo))).map(f => f.inc))];
  if (!l.length || !['cuerpo', 'celosia'].includes(S.tipo)) return '';
  return l.length > 1 ? t`Por acción y reacción, ${lista(l)} actúan sobre ${parte(S)} con el sentido contrario al que tienen en la otra subestructura.` : t`Por acción y reacción, ${lista(l)} actúa sobre ${parte(S)} con el sentido contrario al que tiene en la otra subestructura.`;
};

const mayus = s => s[0].toUpperCase() + s.slice(1);
const respuestas = {
  vacia: (p, S) => mayus(t`${en(S)} no hay ninguna fuerza que intervenga en ${p.titulo}. Esta ecuación no aporta nada.`),
  contenida: p => (p.repetida ? t('Esta ecuación ya se ha usado. Al sustituir en ella lo que se obtuvo, siempre da cero: ni aporta nada nuevo ni sirve para comprobar.')
    : t('La ecuación es correcta, pero no aporta nada nuevo: se deduce de las ya usadas. Solo sirve para comprobar las operaciones.')),
};
/** Nombre de cada resultado que se muestra después de las ecuaciones. a: su tramo o su pieza. */
export const resultado = (tipo, a) => ({ inicial: () => t('el sólido libre inicial'), final: () => t('el sólido libre final'), cable: () => t('las tracciones del cable'), bajo: () => t('la posición del punto más bajo'), polea: () => t('la reacción de la polea'), tension: () => t('la tensión en el cable'), descenso: () => t('el descenso del apoyo'), nulas: () => t('las barras que no trabajan'), ley: () => t`el tramo ${a}`, dia: () => t('los diagramas') })[tipo]();
/** Lado en el que se dibuja cada signo. l: tramos con su dirección; el positivo queda a la derecha de la marcha. */
export const lados = l => {
  const vert = z => Math.abs(z.t[0]) < 0.01, donde = z => (vert(z) ? (z.t[1] > 0 ? 'der' : 'izq') : z.t[0] > 0 ? 'abajo' : 'arriba'), otros = [...new Set(l.map(donde))].filter(s => s !== 'abajo');
  if (!otros.length) return t('Los positivos (⊕) se dibujan por debajo y los negativos (⊖), por arriba.');
  const frase = { der: s => t`a la derecha en ${s}`, izq: s => t`a la izquierda en ${s}`, arriba: s => t`por arriba en ${s}` };
  return t`Los positivos (⊕) se dibujan ${[...(l.some(z => donde(z) === 'abajo') ? [t('por debajo')] : []), ...otros.map(s => frase[s](lista(l.filter(z => donde(z) === s).map(z => z.id))))].join('; ')}. Los negativos (⊖), en el lado contrario.`;
};
export const conQueSeComprueba = puntos => (puntos ? t('Se comprueba con momentos en puntos que no se han utilizado:') : t('Ya se han tomado momentos en todos los puntos, así que se comprueba con sumas de fuerzas que no se han utilizado:'));
/** Qué demuestra la comprobación y qué no (criterio 5.13). */
export const alcanceComprobacion = () => t('Esta comprobación detecta errores en las operaciones, no en el planteamiento. Si en tu cuaderno te dejas una carga en todas las ecuaciones, la suma también da cero.');
export function comprobacion(q) {
  if (!q.exacta) return t('La suma no da cero: hay que revisar las reacciones.');
  if (q.resto === 0) return t('La suma da cero: las operaciones son correctas.');
  const p = (Math.abs(q.resto) / q.mayor) * 100, r = fmt(q.resto), k = fmt(q.mayor), poco = p < 0.01 ? t('menos del 0,01') : t`un ${fmt(p)}`;
  return q.e.tipo === 'M' ? t`La suma da ${r} kN·m, ${poco} % del momento mayor (${k} kN·m). Se debe a escribir las distancias y las fuerzas con dos decimales: con todos los decimales da cero. Las operaciones son correctas.`
    : t`La suma da ${r} kN, ${poco} % de la fuerza mayor (${k} kN). Se debe a escribir las fuerzas con dos decimales: con todos los decimales da cero. Las operaciones son correctas.`;
}
/** Distancias medidas sobre una barra: por qué no hace falta proyectar. */
export const directas = e => e.terminos.filter(q => q.arm?.eje === 'b').map(q => ' ' + t`${q.f.inc || q.f.nombre} es perpendicular a la barra que la une con ${e.centro}: su distancia se mide sobre la barra.`).join('');
