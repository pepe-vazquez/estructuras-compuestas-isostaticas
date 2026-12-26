export default {
  id: '2025', titulo: '2025 · Cable, pórtico y biela', resumen: 'Cable con tres cargas, pórtico y biela', grupo: 'cables',
  enunciado: 'El cable ABCDE se ancla en A y se une en E al pórtico IEFG, articulado en I y apoyado en G sobre la biela GH. El punto D queda 4,00 m por debajo de E. La altura de B y la de C son consecuencia del equilibrio.',
  // B y C: altura desconocida; el tercer número solo sirve para el croquis inicial
  puntos: { A: [0, 4.5], B: [2, null, 3.61], C: [7, null, 1.39], D: [9, 0.5], E: [13, 4.5], I: [13, 0], F: [15, 5], G: [17, 5.5], H: [17, 2] },
  piezas: [{ id: 'cable', clase: 'cable', puntos: ['A', 'B', 'C', 'D', 'E'], conocido: 'D', nombre: 'cable ABCDE', art: 'el' }, { id: 'portico', puntos: ['I', 'E', 'F', 'G'] }, { puntos: ['G', 'H'] }],
  apoyos: [{ punto: 'A', tipo: 'fijo', giro: -90 }, { punto: 'I', tipo: 'fijo' }, { punto: 'H', tipo: 'fijo' }],
  cargas: [{ tipo: 'puntual', nombre: 'P_1', punto: 'B', F: [0, -4] }, { tipo: 'puntual', nombre: 'P_2', punto: 'C', F: [0, -8] }, { tipo: 'puntual', nombre: 'P_3', punto: 'D', F: [0, -10] },
    { tipo: 'repartida', nombre: 'q', pieza: 'portico', desde: 'F', hasta: 'G', q: 20, medida: 'barra' }],
  partes: [{ id: 'portico', pieza: 'portico', nombre: 'pórtico IEFG', art: 'el' }],
  separa: { portico: [2.6, 0] }, // cuánto se aparta cada subestructura en el dibujo donde se elige
  cotas: { abajo: [0, 2, 7, 9, 13, 15, 17], izquierda: [0, 4.5], derecha: [0, 2, 4.5, 5.5], sueltas: [{ de: 'D', a: 'E', x: 11.4 }] },
  preguntas: [
    { id: 'a', texto: 'Sólido libre inicial: geometría, fuerzas y reacciones.', inicial: true },
    { id: 'b', texto: 'Reacciones de vínculo en A, H e I. Sólido libre final con las reacciones comprobadas.', pide: ['V_A', 'H_c', 'Hy', 'Ix', 'Iy'], final: true },
    { id: 'c', texto: 'Tracción en cada tramo del cable ABCDE y ángulo que forma con la horizontal.', cable: 'cable' },
    { id: 'd', texto: 'Leyes y diagramas de esfuerzos del pórtico: tramos IE, EF, FG y GH.', leyes: ['IE', 'EF', 'FG', 'GH'] },
  ],
  camino: ['cable:M:E', 'cable-izq:M:D', 'portico:M:I', 'portico:Fx', 'completa:Fy'],
};
