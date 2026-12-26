export default {
  id: '2000-colgada', titulo: '2000 · Pieza colgada de un cable con polea', resumen: 'Pieza con peso propio, péndolas, cable y polea', grupo: 'cables',
  enunciado: 'El cable ABCDE, de 4 cm de diámetro y peso despreciable, está fijo en A y en E y pasa por la polea sin rozamiento D. De él cuelga la pieza FGHI, sometida a su propio peso, por medio de los cables verticales BF y CI, también sin peso. A está a la misma altura que D. La altura de B es consecuencia del equilibrio.',
  puntos: { A: [0, 0], B: [7, null, -4.6], C: [15, -5], D: [25, 0], F: [7, -7], G: [7, -9], H: [15, -11], I: [15, -7] },
  piezas: [{ id: 'cable', clase: 'cable', puntos: ['A', 'B', 'C', 'D'], conocido: 'C', nombre: 'cable ABCD', art: 'el' }, { id: 'pieza', puntos: ['F', 'G', 'H', 'I'] },
    { clase: 'tirante', puntos: ['B', 'F'], incognita: 'T_BF' }, { clase: 'tirante', puntos: ['C', 'I'], incognita: 'T_CI' }],
  apoyos: [{ punto: 'A', tipo: 'fijo', giro: -90 }, { punto: 'D', tipo: 'fijo' }],
  cargas: [{ tipo: 'repartida', nombre: 'p', pieza: 'pieza', desde: 'F', hasta: 'I', q: 2, medida: 'barra' }],
  poleas: [{ punto: 'D', sigue: 'E', angulo: 60, baja: 6 }],
  notas: { completa: 'El cable se corta en la polea D, y el tramo DE queda fuera.', cable: 'El cable se corta en la polea D: H_c y V_D son las componentes de la tracción de CD.', pieza: 'La pieza cuelga de dos cables verticales. No recibe ninguna fuerza horizontal, y por eso está en equilibrio aunque podría oscilar.' },
  partes: [{ id: 'pieza', pieza: 'pieza', nombre: 'pieza FGHI', art: 'la' }],
  separa: { pieza: [0, -2] },
  vigas: true, // la pieza trabaja como una viga colgada: positivos por debajo
  cotas: { arriba: [0, 7, 15, 25], sueltas: [{ de: 'F', a: 'G', x: 5 }, { de: 'G', a: 'H', x: 5 }, { de: 'C', a: 'D', x: 17.5 }], nivel: [['A', 'D']] },
  diametro: 0.04,
  preguntas: [
    { id: '1', texto: 'Diagramas de axiles, cortantes y flectores de la estructura FGHI, sometida a su propio peso de 2 kN/m.', pide: ['T_CI', 'T_BF'], leyes: ['FG', 'GH', 'HI'] },
    { id: '2', texto: 'Tracciones en el cable: módulos y ángulos.', pide: ['V_D', 'H_c', 'V_A'], final: true, cable: 'cable' },
    { id: '3', texto: 'Reacciones que se producen en la polea D.', necesita: ['V_D', 'H_c'], polea: 'cable' },
    { id: '4', texto: 'Tensión en el cable DE.', necesita: ['V_D', 'H_c'], tension: 'cable' },
    { id: '5', texto: 'Descenso que tendría que sufrir el apoyo A para que la tracción en CD fuese de 35 kN, con C a la misma altura.', necesita: ['T_BF', 'T_CI'], descenso: 'cable', T: 35 },
  ],
  camino: ['pieza:M:F', 'pieza:Fy', 'cable:M:A', 'cable-der:M:C', 'cable:Fy'],
};
