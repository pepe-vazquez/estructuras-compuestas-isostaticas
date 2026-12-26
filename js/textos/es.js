// Textos en castellano. Las ecuaciones no están aquí: se generan con los datos.
import { fmt } from '../comun/numeros.js';

/** Grupos de ejercicios, en el orden en que se ofrecen. */
export const grupos = { prototipo: 'Bielas y tirantes', cables: 'Cables y poleas', celosias: 'Celosías con pórticos y ménsulas', carritos: 'Carritos', rotulas: 'Rótulas, bielas y deslizadera' };

export const lista = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${/^[iI]/.test(l.at(-1)) ? 'e' : 'y'} ${l.at(-1)}`);
const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const con = (art, n) => (art ? `${art} ${n}` : n);

export const parte = S => ({ completa: 'la estructura completa', cuerpo: null, celosia: S.varias ? con('la', S.nombre) : 'la celosía', nudo: 'el ' + S.nombre, cable: 'el ' + S.nombre, corte: 'el ' + S.nombre, 'corte-cable': 'el ' + S.nombre }[S.tipo] || con(S.art, S.nombre));

/** «en el pórtico», «en la celosía»… */
export const en = S => `en ${parte(S)}`;
/** «del pórtico», «de la celosía»… */
export const de = S => `de ${parte(S)}`.replace(/^de el /, 'del ');
/** Ecuaciones útiles, las que todavía dan información nueva (criterio 3.2). Es la única fuente del recuento que se lee. */
export function utiles(b, corto = false) {
  if (b.rango === b.ecuaciones) return plural(b.ecuaciones, 'ecuación', 'ecuaciones');
  if (!b.rango) return corto ? 'ninguna útil' : 'ninguna ecuación útil';
  const verbo = b.empezado ? (b.rango === 1 ? 'queda ' : 'quedan ') : b.rango < b.inc.length ? 'solo ' : '';
  return `${verbo}${corto ? plural(b.rango, 'útil', 'útiles') : plural(b.rango, 'ecuación útil', 'ecuaciones útiles')}`;
}
/** Lo que se puede elegir en el ejercicio. Los nudos y los cortes no son subestructuras (docs/criterios.md). */
const clases = sol => ['subestructura', ...(sol.lista.some(S => S.tipo === 'nudo') ? ['nudo'] : []), ...(sol.lista.some(S => S.tipo.startsWith('corte')) ? ['corte'] : [])];
export const opciones = sol => { const l = clases(sol); return l.length > 1 ? `${l.slice(0, -1).join(', ')} o ${l.at(-1)}` : l[0]; };
export const alSenalar = 'Pasa el ratón por una caja para ver sus fuerzas.';
export const comoElegir = sol => { const l = ['la estructura completa', ...clases(sol).map(c => (c === 'subestructura' ? 'una ' : 'un ') + c)]; return `Pulsa en el dibujo ${l.slice(0, -1).join(', ')} o ${l.at(-1)}. Busca una opción con tantas ecuaciones útiles como incógnitas, o con una ecuación en la que solo quede una. Una ecuación es útil si todavía da información nueva.`; };

const quien = i => ({ reaccion: 'la reacción', union: 'la fuerza de unión', cable: 'la fuerza', axil: 'el esfuerzo' })[i];

/** Por qué se elige esta ecuación: qué incógnitas quedan fuera y cuál queda. */
export function porque(p, S, desconocidas) {
  const z = p.e.nulos || [];
  return (z.length ? `${lista(z)} ${z.length > 1 ? 'valen' : 'vale'} 0 y no ${z.length > 1 ? 'intervienen' : 'interviene'}. ` : '') + motivo(p, S, desconocidas);
}
function motivo(p, S, desconocidas) {
  const e = p.e, fuera = desconocidas.filter(i => !e.terminos.some(t => t.f.inc === i));
  if (p.tipo === 'relacion') return `Quedan dos incógnitas. Esta ecuación da una en función de la otra, y se sustituye en la siguiente.`;
  if (e.tipo === 'M') {
    const f = lista(fuera);
    if (S.tipo === 'corte-cable' && !S.corte.bajo) return `La tracción del cable en ${e.centro} pasa por ${e.centro} y no genera momento. Solo queda ${p.incognita}.`;
    return (fuera.length ? `${f} ${fuera.length > 1 ? 'pasan' : 'pasa'} por ${e.centro} y no ${fuera.length > 1 ? 'generan' : 'genera'} momento. Solo queda ${p.incognita}.` : `En esta ecuación solo queda por conocer ${p.incognita}.`) + directas(e);
  }
  const eje = e.tipo === 'Fx' ? 'horizontal' : 'vertical';
  if (e.terminos.length === 1) return e.nulos?.length ? `Solo queda ${p.incognita} en ${eje}.` : `No hay ninguna otra fuerza ${eje}.`;
  return `En ${eje} solo queda por conocer ${p.incognita}.`;
}

export const simetria = p => (p.tipo === 'relacion' && p.igual ? 'El nudo es simétrico: las dos bielas trabajan igual.' : '');

/** Qué significa el resultado. */
export function lectura(d, v) {
  if (d.tipo === 'axil') return v === 0 ? 'La barra no trabaja.' : v > 0 ? 'A tracción.' : 'A compresión: el signo negativo indica que la barra empuja.';
  if (v === 0) return '';
  if (d.tipo === 'momento') return v < 0 ? 'El signo negativo indica que gira en sentido horario, al contrario de lo supuesto.' : '';
  if (d.biela) return `La biela ${d.biela} trabaja a ${v > 0 ? 'compresión' : 'tracción'}: solo transmite fuerza según su eje.`;
  if (v < 0) return `El signo negativo indica que actúa en sentido contrario al supuesto${d.eje === 'r' ? '.' : ': '}${d.eje === 'r' ? '' : d.eje === 'x' ? 'hacia la izquierda.' : 'hacia abajo.'}`;
  return '';
}

/** Lo mismo en dos palabras, para la lista de resultados. */
export const estado = (d, v) => (v === 0 ? 'nula' : d.tipo === 'axil' ? (v > 0 ? 'tracción' : 'compresión') : d.tipo === 'carga' ? 'carga buscada' : d.tipo === 'momento' ? (v > 0 ? 'antihorario' : 'horario') : d.tipo === 'union' ? `${d.carrito ? 'carrito' : 'unión'} en ${d.punto}` : d.eje === 'r' ? (d.biela ? `según la biela ${d.biela}` : d.segun ? `según ${d.segun}` : 'perpendicular al plano') : d.dato === 'Hc' ? 'horizontal del cable' : d.eje === 'x' ? (v > 0 ? 'hacia la derecha' : 'hacia la izquierda') : v > 0 ? 'hacia arriba' : 'hacia abajo');

/** Qué parte se aísla, sin contar todavía sus incógnitas. */
export const seAisla = S => (S.tipo === 'corte' ? `Se corta ${S.celosia} por ${lista(S.corte)} y se toma el ${S.nombre.split(' de la')[0]}. Las barras cortadas se suponen a tracción.` : S.tipo === 'corte-cable' ? corteCable(S) : S.tipo === 'completa' ? 'Se toma la estructura completa.' : `Se aísla ${parte(S)}.`) + (S.nota ? ' ' + S.nota : '');
const corteCable = S => `Se corta el cable en ${S.corte.punto} y se toma el lado ${S.corte.lado === 'izq' ? 'izquierdo' : 'derecho'}. ${S.corte.bajo ? `En ${S.corte.punto}, su punto más bajo, el cable es horizontal: su tracción es H_c.` : `Se corta ahí porque su flecha es conocida. La fuerza del corte pasa por ${S.corte.punto} y no genera momento: ΣM_${S.corte.punto} con un solo lado da la ecuación que falta.`}`;
/** Qué hacer cuando el cable completo ya no da más. */
export const faltaCable = c => (c.bajo ? `corta el cable en ${c.punto}, su punto más bajo, y quédate con un solo lado, el izquierdo o el derecho` : `corta el cable en ${c.punto}, donde se conoce la flecha, y toma momentos en ${c.punto} con un solo lado, el izquierdo o el derecho`);

/** Respuesta a lo elegido. b: balance de incógnitas; clase: es la del camino de clase; otra: la que conviene. */
export function juzgaParte(S, b, clase, otra, despeja = null, rel = new Map()) {
  const n = b.inc.length, q = plural(n, 'incógnita', 'incógnitas'), ec = b.rango === b.ecuaciones ? plural(b.rango, 'ecuación', 'ecuaciones') : plural(b.rango, 'ecuación útil', 'ecuaciones útiles'), y = otra ? parte(otra) : '';
  if (!n) return { bien: false, texto: `Aquí ya no queda ninguna incógnita: solo serviría para comprobar.${y ? ` Conviene aislar ahora ${y}.` : ''}` };
  if (b.entera) return { bien: true, texto: `${clase ? 'Buena elección' : 'También vale'}: tiene ${q} (${lista(b.inc)}${[...rel].map(([u, r]) => (b.inc.includes(r.de) && S.fuerzas.some(f => f.inc === u) ? `; ${u} ya está en función de ${r.de}` : '')).join('')}) y ${ec}, así que se puede resolver por completo.${clase || !y ? '' : ` El camino de clase sigue por ${y}.`}` };
  if (S.tipo === 'cable' && n - b.rango === 1) {
    const t = `Tiene ${q} (${lista(b.inc)}), pero el cable completo ${b.rango ? `solo da ${plural(b.rango, 'ecuación independiente', 'ecuaciones independientes')}` : 'ya no da ninguna ecuación nueva'}. Para conseguir la que falta, ${faltaCable(S.corteEn)}.`;
    return despeja || b.suelta ? { bien: true, texto: `${clase ? 'Buena elección' : 'También vale'} para empezar. ${t} Antes, busca aquí ${b.suelta ? 'una ecuación con una sola incógnita' : 'una ecuación con dos incógnitas y despeja una en función de la otra'}.` } : { bien: false, texto: t };
  }
  const t = `Tiene ${q} (${lista(b.inc)}) y ${b.rango === b.ecuaciones ? `solo ${ec} de equilibrio` : !b.rango ? 'ninguna ecuación útil' : b.empezado ? `solo ${b.rango === 1 ? 'queda' : 'quedan'} ${ec}` : `solo ${ec}`}: así no se puede resolver por completo.${yaUsadas(b)}`;
  if (despeja) return { bien: true, texto: `${t} Aun así ${clase ? 'es buena elección' : 'vale'}: hay una ecuación con solo dos incógnitas, ${lista(despeja.incognitas)}. Una se despeja en función de la otra y se sustituye después. Búscala.` };
  if (b.suelta) return { bien: clase, texto: `${t} ${clase ? 'Aun así es buena elección, porque hay una ecuación con una sola incógnita. Búscala.' : `Aun así, alguna ecuación suelta da un valor.${y ? ` El camino de clase sigue por ${y}.` : ''}`}` };
  return { bien: false, texto: `${t}${y ? ` Conviene aislar antes ${y}.` : ''}` };
}
/** Por qué quedan menos ecuaciones: las que ya se han utilizado en ese sólido. */
const yaUsadas = b => { const l = [...new Set(b.usadas)]; return l.length && b.rango < b.ecuaciones ? ` ${lista(l)} ya se ${l.length > 1 ? 'han' : 'ha'} usado y no ${l.length > 1 ? 'dan' : 'da'} nada nuevo.` : ''; };
/** Respuesta a la ecuación elegida, antes de resolverla. */
export function juzgaEcuacion(p, S, b, clase, porque, socio = null, rel = new Map(), directa = null) {
  if (p.tipo === 'resuelve') return { bien: true, texto: `${clase ? 'Buena elección' : 'También vale'}. ${porque}` };
  if (p.tipo === 'vacia' || p.tipo === 'contenida') return { bien: false, texto: respuestas[p.tipo](p, S) };
  const n = p.incognitas.length, t = `Es correcta, pero tiene ${n} incógnitas: ${lista(p.incognitas)}. Sola no se puede resolver.`;
  if (socio && rel.size) { const [[u, r]] = rel, v = p.incognitas.find(i => i !== r.de); return { bien: true, texto: `${t} Pero ${u} ya está en función de ${r.de}: si aquí se despeja ${v}, también en función de ${r.de}, las dos se sustituyen en una ecuación ${de(socio)}.` }; }
  if (socio) return { bien: true, texto: `${t} Pero ${en(socio)} hay otra ecuación con esas mismas dos: aquí se despeja una y allí se sustituye.` };
  if (b.suelta) return { bien: false, texto: `${t} Pero ${en(S)} hay otra ecuación con una sola incógnita: búscala.` };
  if (n === 2 && b.entera && b.inc.length === 2) return { bien: clase, texto: `${t} Con otra ecuación que tenga esas mismas dos se resuelve por sustitución.` };
  if (directa) return { bien: false, texto: `${t} Pero ${directa.incognita} se obtiene directamente con ${directa.titulo.replace(' = 0', '')} ${en(directa.e.solido)}. Resuélvela allí y vuelve aquí.` };
  if (S.tipo === 'cable' && b.inc.length - b.rango === 1) return { bien: false, texto: `${t} ${p.e.centro === S.corteEn.punto ? `Con el cable completo entran los dos lados y ΣM_${p.e.centro} no aporta nada nuevo. Sirve si se corta el cable en ${p.e.centro} y se toma un solo lado.` : `La ecuación que falta no está en el cable completo: sale al cortarlo en ${S.corteEn.punto}.`}` };
  return { bien: false, texto: `${t} Hay que conocer antes alguna de ellas aislando otra cosa.` };
}

export const acciones = (S, est, sol) => {
  const l = S.fuerzas.filter(f => f.clase === 'union' && f.inc && est.valores.get(f.inc) && est.pasos.some(p => p.incognita === f.inc && p.e.solido.id !== S.id && ['cuerpo', 'celosia', 'cable', 'corte-cable'].includes(p.e.solido.tipo))).map(f => f.inc);
  return l.length && ['cuerpo', 'celosia'].includes(S.tipo) ? `Por acción y reacción, ${lista([...new Set(l)])} ${new Set(l).size > 1 ? 'actúan' : 'actúa'} sobre ${parte(S)} con el sentido contrario al que ${new Set(l).size > 1 ? 'tienen' : 'tiene'} en la otra subestructura.` : '';
};

const respuestas = {
  vacia: (p, S) => `En ${parte(S)} no hay ninguna fuerza que intervenga en ${p.titulo}. Esta ecuación no aporta nada.`,
  contenida: p => (p.repetida ? 'Esta ecuación ya se ha usado. Al sustituir en ella lo que se obtuvo, siempre da cero: ni aporta nada nuevo ni sirve para comprobar.'
    : 'La ecuación es correcta, pero no aporta nada nuevo: se deduce de las ya usadas. Solo sirve para comprobar las operaciones.'),
};
/** Nombre de cada resultado que se muestra después de las ecuaciones. */
export const resultados = { inicial: 'el sólido libre inicial', final: 'el sólido libre final', cable: 'las tracciones del cable', bajo: 'la posición del punto más bajo', polea: 'la reacción de la polea', tension: 'la tensión en el cable', descenso: 'el descenso del apoyo', nulas: 'las barras que no trabajan', ley: a => `el tramo ${a}`, dia: 'los diagramas' };
/** Lado en el que se dibuja cada signo. l: tramos con su dirección; el positivo queda a la derecha de la marcha. */
export const lados = l => {
  const vert = z => Math.abs(z.t[0]) < 0.01, lado = z => (vert(z) ? (z.t[1] > 0 ? 'a la derecha' : 'a la izquierda') : z.t[0] > 0 ? 'por debajo' : 'por arriba'), otros = [...new Set(l.map(lado))].filter(s => s !== 'por debajo');
  if (!otros.length) return 'Los positivos (⊕) se dibujan por debajo y los negativos (⊖), por arriba.';
  return `Los positivos (⊕) se dibujan ${[...(l.some(z => lado(z) === 'por debajo') ? ['por debajo'] : []), ...otros.map(s => `${s} en ${lista(l.filter(z => lado(z) === s).map(z => z.id))}`)].join('; ')}. Los negativos (⊖), en el lado contrario.`;
};
export const conQueSeComprueba = puntos => (puntos ? 'Se comprueba con momentos en puntos que no se han utilizado:' : 'Ya se han tomado momentos en todos los puntos, así que se comprueba con sumas de fuerzas que no se han utilizado:');
/** Qué demuestra la comprobación y qué no (criterio 5.13). */
export const alcanceComprobacion = 'Esta comprobación detecta errores en las operaciones, no en el planteamiento. Si en tu cuaderno te dejas una carga en todas las ecuaciones, la suma también da cero.';
export function comprobacion(q) {
  if (!q.exacta) return 'La suma no da cero: hay que revisar las reacciones.';
  if (q.resto === 0) return 'La suma da cero: las operaciones son correctas.';
  const M = q.e.tipo === 'M', ud = M ? 'kN·m' : 'kN', p = (Math.abs(q.resto) / q.mayor) * 100;
  return `La suma da ${fmt(q.resto)} ${ud}, ${p < 0.01 ? 'menos del 0,01' : `un ${fmt(p)}`} % ${M ? 'del momento mayor' : 'de la fuerza mayor'} (${fmt(q.mayor)} ${ud}). Se debe a escribir ${M ? 'las distancias y las fuerzas' : 'las fuerzas'} con dos decimales: con todos los decimales da cero. Las operaciones son correctas.`;
}
/** Distancias medidas sobre una barra: por qué no hace falta proyectar. */
export const directas = e => e.terminos.filter(t => t.arm?.eje === 'b').map(t => ` ${t.f.inc || t.f.nombre} es perpendicular a la barra que la une con ${e.centro}: su distancia se mide sobre la barra.`).join('');
