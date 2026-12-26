// Del ejercicio (puntos, piezas, uniones, apoyos y acciones) a las partes que
// se pueden aislar. El comportamiento (parte rígida, biela, celosía) se deduce:
// no se guarda, y así no puede contradecir al dibujo.
import { resta, norma, unidad, cruz, esCero } from '../comun/numeros.js';
import { vertice } from './cable.js';

const clave = (a, b) => [a, b].sort().join('|');

export function preparar(ej) {
  const P = ej.puntos, err = m => { throw new Error(`${ej.id}: ${m}`); };
  const bajos = new Map(), pos = k => (bajos.has(k) ? bajos.get(k) : P[k] ? [P[k][0], P[k][1] ?? P[k][2]] : err(`no existe el punto ${k}`));
  const piezas = ej.piezas.map(z => ({ clase: 'barra', ...z, id: z.id || z.puntos.join('') }));
  if (new Set(piezas.map(z => z.id)).size !== piezas.length) err('hay dos piezas con el mismo nombre');
  for (const z of piezas) if (z.bajo) { z.conocido = z.bajo; bajos.set(z.bajo, vertice(pos(z.puntos[0]), pos(z.puntos.at(-1)), P[z.bajo][1])); } // cable parabólico
  piezas.forEach(z => z.puntos.forEach(pos));
  const cargada = z => ej.cargas.some(c => c.tipo !== 'puntual' && c.pieza === z.id);
  const soldada = z => (ej.soldados || []).some(s => s.piezas.includes(z.id));
  const empotrada = z => ej.apoyos.some(a => a.tipo === 'empotramiento' && z.puntos.includes(a.punto));

  // Tramos rectos de barra, en el sentido en que se recorre la pieza
  const tramos = [];
  for (const z of piezas) if (z.clase !== 'cable') for (let i = 1; i < z.puntos.length; i++) {
    const a = z.puntos[i - 1], b = z.puntos[i], d = resta(pos(b), pos(a));
    tramos.push({ id: a + b, a, b, pieza: z.id, L: norma(d), t: unidad(d) });
  }
  // Biela biarticulada: recta, articulada en los dos extremos y sin cargas en ella
  const bielas = piezas.filter(z => z.clase !== 'cable' && z.puntos.length === 2 && !cargada(z) && !soldada(z) && !empotrada(z));
  const rigidas = piezas.filter(z => z.clase === 'barra' && !bielas.includes(z));
  const cables = piezas.filter(z => z.clase === 'cable');

  // Cuerpos rígidos: piezas a flexión soldadas entre sí
  const cuerpos = [];
  for (const z of rigidas) {
    const s = (ej.soldados || []).filter(x => x.piezas.includes(z.id)).flatMap(x => x.piezas);
    const c = cuerpos.filter(q => q.piezas.some(id => s.includes(id)));
    const nuevo = { tipo: 'cuerpo', piezas: [z.id, ...c.flatMap(q => q.piezas)] };
    c.forEach(q => cuerpos.splice(cuerpos.indexOf(q), 1)); cuerpos.push(nuevo);
  }
  // Celosías: se parte de un triángulo de bielas y se añaden nudos con dos barras no alineadas
  const libres = new Set(bielas.filter(z => z.clase === 'barra' && !(ej.sueltas || []).includes(z.id))); // «sueltas»: barras que se quieren ver cortadas
  const hay = new Map([...libres].map(z => [clave(...z.puntos), z]));
  const barra = (a, b) => { const z = hay.get(clave(a, b)); return z && libres.has(z) ? z : null; };
  const alineados = (a, b, c) => esCero(cruz(unidad(resta(pos(b), pos(a))), unidad(resta(pos(c), pos(a)))));
  const celosias = [], nudosB = [...new Set([...libres].flatMap(z => z.puntos))];
  for (const z of [...libres]) {
    if (!libres.has(z)) continue;
    const [a, b] = z.puntos, c = nudosB.find(k => k !== a && k !== b && barra(a, k) && barra(b, k) && !alineados(k, a, b));
    if (!c) continue;
    const N = new Set([a, b, c]);
    for (let sigue = true; sigue;) {
      sigue = false;
      for (const k of nudosB) if (!N.has(k)) {
        const v = [...N].filter(n => barra(k, n));
        if (v.some((p, i) => v.slice(i + 1).some(q => !alineados(k, p, q)))) { N.add(k); sigue = true; }
      }
    }
    const suyas = [...libres].filter(x => x.puntos.every(k => N.has(k)));
    suyas.forEach(x => libres.delete(x));
    celosias.push({ tipo: 'celosia', piezas: suyas.map(x => x.id) });
  }
  const sueltas = bielas.filter(z => !celosias.some(c => c.piezas.includes(z.id)));

  const partes = [...cuerpos, ...celosias];
  for (const p of partes) {
    p.puntos = [...new Set(p.piezas.flatMap(id => piezas.find(z => z.id === id).puntos))];
    const dado = (ej.partes || []).find(d => p.piezas.includes(d.pieza));
    p.id = dado?.id || p.piezas[0]; p.nombre = dado?.nombre || p.id; p.titulo = dado?.titulo || p.nombre;
  }
  const deParte = k => partes.filter(p => p.puntos.includes(k));
  // Nudos libres: solo llegan bielas y tirantes, sin apoyo
  const nudosLibres = [...new Set(sueltas.flatMap(z => z.puntos))]
    .filter(k => !deParte(k).length && !ej.apoyos.some(a => a.punto === k) && !cables.some(c => c.puntos.includes(k)));

  // C-16: una carga situada en una articulación va con una sola de las dos partes; el ejercicio dice con cuál («en»)
  for (const x of [...ej.cargas.filter(c => c.tipo === 'puntual' && !c.en), ...ej.apoyos])
    if (deParte(x.punto).length > 1) err(`carga o apoyo sobre la articulación ${x.punto}: hay que decir con qué parte va`);
  // Carritos entre dos partes: solo transmiten la fuerza perpendicular a la rodadura
  const contacto = k => (ej.contactos || []).find(c => c.punto === k);
  for (const c of ej.contactos || []) if (deParte(c.punto).length !== 2 || !partes.some(p => p.id === c.de)) err(`contacto mal definido en ${c.punto}`);

  return { ej, pos, piezas, tramos, bielas, sueltas, cuerpos, celosias, cables, partes, deParte, contacto, nudosLibres,
    pieza: id => piezas.find(z => z.id === id), apoyo: k => ej.apoyos.find(a => a.punto === k),
    tramo: id => tramos.find(t => t.id === id),
    // el cable se dibuja a trazos mientras quede algún punto suyo sin altura conocida
    formaLibre: cables.some(c => !c.bajo && c.puntos.some(k => P[k][1] == null)) };
}
