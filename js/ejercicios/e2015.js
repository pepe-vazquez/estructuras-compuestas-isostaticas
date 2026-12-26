export default {
  id: '2015', titulo: '2015 · Barras y cable parabólico', resumen: 'Triángulo de barras y cable de 35,00 m', grupo: 'cables',
  enunciado: 'La estructura está formada por las barras AB, BC y CA y por el cable parabólico CD. Q es la carga por metro horizontal del cable. J es su punto más bajo, 2,50 m por debajo de C y de D.',
  puntos: { A: [0, 0], B: [6, 0], C: [3, -4], J: [null, -6.5], D: [38, -4] },
  piezas: [{ puntos: ['A', 'B'] }, { puntos: ['B', 'C'] }, { puntos: ['A', 'C'] }, { id: 'cable', clase: 'cable', puntos: ['C', 'J', 'D'], bajo: 'J', nombre: 'cable CD', art: 'el' }],
  apoyos: [{ punto: 'A', tipo: 'movil', giro: 180 }, { punto: 'B', tipo: 'fijo', giro: 180 }, { punto: 'D', tipo: 'fijo', giro: 180 }],
  cargas: [{ tipo: 'repartida', nombre: 'Q', pieza: 'cable', desde: 'C', hasta: 'D', q: 2.5, medida: 'proyeccion', debajo: true }],
  partes: [{ id: 'celosia', pieza: 'AB', nombre: 'celosía ABC', art: 'la' }],
  nudos: ['A', 'C'],
  separa: { cable: [2, 0] },
  cotas: { arriba: [0, 6], abajo: [3, 38], sueltas: [{ de: 'C', a: 'A', x: -4.5 }, { de: 'J', a: 'D', x: 43 }] },
  preguntas: [
    { id: '1', texto: 'Reacciones del cable en C y D.', pide: ['H_c', 'V_D', 'V_C'] },
    { id: '2', texto: 'Esfuerzo máximo que soporta el cable y esfuerzo en su punto más bajo.', cable: 'cable' },
    { id: '4', texto: 'Reacciones en los apoyos A y B.', pide: ['Ay', 'Bx', 'By'], final: true },
    { id: '5', texto: 'Axiles de las barras, por el método de los nudos, como en clase.', pide: ['N_AC', 'N_AB', 'N_BC'] },
  ],
  camino: ['cable-der:M:D', 'cable-der:Fy', 'cable-izq:Fy', 'celosia:M:B', 'celosia:Fx', 'celosia:Fy', 'nudo-A:Fy', 'nudo-A:Fx', 'nudo-C:Fx'],
};
