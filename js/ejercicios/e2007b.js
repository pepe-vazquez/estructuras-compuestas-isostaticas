export default {
  id: '2007-rotula', titulo: '2007 · Pórtico con barra inclinada y rótula', resumen: 'Pórtico, barra inclinada y rótula', grupo: 'rotulas',
  enunciado: 'La viga ABCD y la barra inclinada CF forman una sola pieza. En D se une con una articulación a la barra DE. A es un apoyo fijo, el apoyo E rueda en horizontal y el apoyo F rueda sobre una pared vertical.',
  puntos: { A: [0, 6], B: [2, 6], C: [4, 6], D: [9, 6], E: [12, 6], F: [0, 0] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C', 'D'] }, { id: 'puntal', puntos: ['F', 'C'] }, { id: 'barra', puntos: ['D', 'E'] }],
  soldados: [{ punto: 'C', piezas: ['viga', 'puntal'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo', giro: -90 }, { punto: 'F', tipo: 'movil', dir: 0 }, { punto: 'E', tipo: 'movil' }],
  cargas: [{ tipo: 'puntual', nombre: 'P', punto: 'B', F: [0, -10] }, { tipo: 'repartida', nombre: 'q', pieza: 'viga', desde: 'C', hasta: 'D', q: 2, medida: 'barra' }, { tipo: 'repartida', nombre: 'q', pieza: 'barra', desde: 'D', hasta: 'E', q: 2, medida: 'barra' }],
  partes: [{ id: 'barra', pieza: 'barra', nombre: 'barra DE', art: 'la' }, { id: 'viga', pieza: 'viga', nombre: 'pórtico ABCDF', art: 'el' }],
  separa: { barra: [1.6, 0] },
  cotas: { abajo: [0, 2, 4, 9, 12], derecha: [0, 6] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en A, E y F, y su comprobación.', pide: ['Ey', 'Fx', 'Ax', 'Ay'], final: true },
    { id: 'b', texto: 'Diagramas de flectores, cortantes y axiles.', leyes: ['AB', 'BC', 'CD', 'DE', 'FC'] },
  ],
  camino: ['barra:M:D', 'completa:M:A', 'completa:Fx', 'completa:Fy'],
};
