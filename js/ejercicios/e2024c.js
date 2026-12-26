export default {
  id: '2024-control', titulo: 'Control de noviembre de 2024 · Pórtico con polea', resumen: 'Ménsula, dos bielas y polea colgada', grupo: 'cables',
  enunciado: 'El pórtico ABCD está empotrado en A. De las bielas DE y EF cuelga, en E, una polea sin rozamiento. El cable que pasa por ella está anclado en el suelo, en G, y sostiene por el otro lado un peso P = 10 kN.',
  puntos: { A: [0, 0], B: [0, 4], C: [1, 4], D: [3, 7], E: [5, 4], F: [7, 7] },
  piezas: [{ id: 'portico', puntos: ['A', 'B', 'C', 'D'] }, { puntos: ['D', 'E'] }, { puntos: ['E', 'F'] }],
  apoyos: [{ punto: 'A', tipo: 'empotramiento' }, { punto: 'F', tipo: 'fijo', giro: 90 }],
  // la polea reparte la misma tracción a los dos lados: tira de E con T + P
  cargas: [{ tipo: 'puntual', nombre: 'T + P', simb: '(T + P)', num: '(10 + 10)', punto: 'E', F: [0, -20], polea: true }],
  poleas: [{ punto: 'E', cuelga: true, ancla: 'G', peso: 'P = 10 kN' }],
  notas: { 'nudo-E': 'El cable pasa por la polea sin rozamiento, así que tira lo mismo por los dos lados: T = P = 10 kN. La polea tira de E con la suma, T + P = 20 kN.' },
  partes: [{ id: 'portico', pieza: 'portico', nombre: 'pórtico ABCD', art: 'el' }],
  separa: { portico: [-1.2, 0] },
  cotas: { abajo: [0, 1, 3, 5, 7], izquierda: [0, 4, 7] },
  preguntas: [
    { id: 'a', texto: 'Esfuerzos en las bielas DE y EF.', pide: ['N_DE', 'N_EF'] },
    { id: 'b', texto: 'Reacciones de vínculo en A.', pide: ['Ax', 'Ay', 'M_A'], final: true },
    { id: 'c', texto: 'Leyes y diagramas de esfuerzos del pórtico.', leyes: ['AB', 'BC', 'CD'] },
  ],
  camino: ['nudo-E:Fx~', 'nudo-E:Fy', 'portico:Fx', 'portico:Fy', 'portico:M:A'],
};
