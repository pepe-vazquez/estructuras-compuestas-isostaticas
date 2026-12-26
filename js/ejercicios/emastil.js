const s60 = Math.sqrt(3) / 2, t60 = Math.sqrt(3);
export default {
  id: 'mastil', titulo: 'Mástil con polea', resumen: 'Mástil empotrado, cable, polea y carga incógnita', grupo: 'cables',
  enunciado: 'El mástil EGA está empotrado en E y lleva soldado el brazo GF. Un cable arranca fijo en F, pasa por la polea sin rozamiento A y llega hasta C. Del punto B del cable cuelga un peso P. La tracción del cable en F es T = 10 kN.',
  puntos: { E: [0, 0], G: [0, 4], A: [0, 13], F: [-4.5 * s60, 6.25], B: [5, 13 - 5 / t60], C: [9, 13 - 1 / t60] },
  piezas: [{ id: 'mastil', puntos: ['E', 'G', 'A'] }, { id: 'brazo', puntos: ['F', 'G'] },
    { clase: 'tirante', puntos: ['F', 'A'], dato: { nombre: 'T', valor: 10 } }, { clase: 'tirante', puntos: ['A', 'B'], dato: { nombre: 'T', valor: 10 } }, { clase: 'tirante', puntos: ['B', 'C'], incognita: 'T_BC' }],
  soldados: [{ punto: 'G', piezas: ['mastil', 'brazo'] }],
  apoyos: [{ punto: 'E', tipo: 'empotramiento' }, { punto: 'C', tipo: 'fijo', giro: 90 }],
  cargas: [{ tipo: 'puntual', nombre: 'P', punto: 'B', F: [0, -1], incognita: true }],
  poleas: [{ punto: 'A' }],
  notas: { 'nudo-B': 'La polea A no tiene rozamiento: la tracción de AB es la misma que la de FA, T = 10 kN.', mastil: 'El tramo FA del cable tiene sus dos extremos en el mástil: es una fuerza interior y no aparece. Desde fuera solo tira el tramo AB, con T = 10 kN.' },
  partes: [{ id: 'mastil', pieza: 'mastil', nombre: 'mástil con su brazo', art: 'el' }],
  separa: { mastil: [-1.5, 0] },
  cotas: { arriba: [0, 5, 9], derecha: [0, 4, 13], angulos: [{ en: 'A', de: 'G', a: 'B' }, { en: 'A', de: 'F', a: 'G' }, { en: 'G', de: 'A', a: 'F' }, { en: 'C', de: 'B', a: 'abajo' }] },
  preguntas: [
    { id: '1', texto: 'Valor de P para que la tracción del cable en F valga 10 kN.', pide: ['P'] },
    { id: '2', texto: 'Diagramas de solicitaciones, sin incluir el cable.', pide: ['Ex', 'Ey', 'M_E'], final: true, leyes: ['FG', 'GA', 'EG'] },
    { id: '3', texto: 'Axil en el tramo BC.', pide: ['T_BC'] },
  ],
  camino: ['nudo-B:Fx', 'nudo-B:Fy', 'mastil:Fx', 'mastil:Fy', 'mastil:M:E'],
};
