export default {
  id: '2000', titulo: '2000 · Viga quebrada con deslizadera', resumen: 'Biela, deslizadera y momento aplicado', grupo: 'rotulas',
  enunciado: 'La viga quebrada ABCE se apoya en B sobre la biela BF. En E termina en una deslizadera rígida, que impide el giro y se mueve en la perpendicular al tramo CDE: su reacción lleva la dirección de CDE y forma 38,66° con la horizontal. El momento M está aplicado en D, a un tercio de CE.',
  puntos: { A: [0, 8], B: [3, 8], C: [9, 8], D: [9 + 5 / 3, 8 - 4 / 3], E: [14, 4], F: [0, 4] },
  piezas: [{ id: 'viga', puntos: ['A', 'B', 'C', 'D', 'E'] }, { puntos: ['F', 'B'] }],
  apoyos: [{ punto: 'F', tipo: 'fijo', comoBiela: true }, { punto: 'E', tipo: 'guia', segun: 'CDE', dir: (Math.atan2(4, -5) * 180) / Math.PI }],
  cargas: [{ tipo: 'puntual', nombre: 'P', punto: 'A', F: [0, -5] }, { tipo: 'repartida', nombre: 'q', pieza: 'viga', desde: 'B', hasta: 'C', q: 3, medida: 'barra' }, { tipo: 'momento', nombre: 'M', pieza: 'viga', punto: 'D', M: 4 }],
  partes: [{ id: 'viga', pieza: 'viga', nombre: 'viga quebrada ABCE', art: 'la' }],
  cotas: { abajo: [0, 3, 9, 14], izquierda: [4, 8] },
  preguntas: [
    { id: 'a', texto: 'Reacciones de vínculo en E y F, y su comprobación.', pide: ['R_F', 'R_E', 'M_E'], final: true },
    { id: 'b', texto: 'Diagramas de axiles, flectores y cortantes.', leyes: ['AB', 'BC', 'CD', 'DE'] },
  ],
  camino: ['completa:Fx~', 'completa:Fy', 'completa:M:F'],
};
