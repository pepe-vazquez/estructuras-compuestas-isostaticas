export default {
  id: '2005', titulo: '2005-06 · Viga con voladizo y cable', resumen: 'Viga, montante y cable con dos cargas', grupo: 'cables',
  enunciado: 'La viga ABCD está articulada en A y apoyada en B, y lleva soldado el montante CH. Entre D y G hay un cable con dos cargas puntuales, en E y en F.',
  puntos: { A: [0, 1], B: [2, 1], C: [4, 1], D: [8, 1], H: [4, 5], E: [11, 0], F: [14, 0], G: [17, 1] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C', 'D'] }, { id: 'montante', puntos: ['H', 'C'] }, { id: 'cable', clase: 'cable', puntos: ['D', 'E', 'F', 'G'], conocido: 'E', nombre: 'cable DEFG', art: 'el' }],
  soldados: [{ punto: 'C', piezas: ['viga', 'montante'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo', giro: -90 }, { punto: 'B', tipo: 'movil' }, { punto: 'G', tipo: 'fijo', giro: 90 }],
  cargas: [{ tipo: 'puntual', nombre: 'P', punto: 'H', F: [7.5, 0] }, { tipo: 'puntual', nombre: 'P_1', punto: 'E', F: [0, -11] }, { tipo: 'puntual', nombre: 'P_2', punto: 'F', F: [0, -11] }],
  partes: [{ id: 'viga', pieza: 'viga', nombre: 'viga ABCD', art: 'la' }],
  separa: { cable: [2, 0] },
  cotas: { abajo: [0, 2, 4, 8, 11, 14, 17], derecha: [0, 1], izquierda: [1, 5] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de los enlaces, con su sentido de trabajo.', pide: ['V_D', 'H_c', 'V_G', 'Ax', 'By', 'Ay'], final: true },
    { id: 'b', texto: 'Tracción en cada tramo del cable.', cable: 'cable' },
    { id: 'c', texto: 'Solicitaciones de axil, cortante y flector de la viga y del montante.', leyes: ['AB', 'BC', 'CD', 'HC'] },
  ],
  camino: ['cable:M:G', 'cable-izq:M:E', 'cable:Fy', 'viga:Fx', 'viga:M:A', 'viga:Fy'],
};
