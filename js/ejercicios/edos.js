export default {
  id: 'dos-celosias', titulo: 'Dos celosías y cable parabólico', resumen: 'Cable con los extremos a distinta altura', grupo: 'cables',
  enunciado: 'Dos celosías están unidas por un cable parabólico entre F y G. La carga q es por metro horizontal del cable. Su punto más bajo, J, queda 2,00 m por debajo de F y 4,00 m por debajo de G; su distancia x a F no se conoce.',
  puntos: { A: [0, 0], B: [2, 0], C: [2, 2], D: [4, 2], E: [4, 4], F: [6, 4], J: [null, 2], G: [12, 6], H: [14, 6], I: [16, 6], K: [18, 6], P: [14, 8], Q: [16, 8], R: [18, 8] },
  piezas: [...'AB AC BC BD CD CE DE DF EF GH GP HP HQ HI PQ IQ IR IK QR KR'.split(' ').map(b => ({ puntos: [...b] })), { id: 'cable', clase: 'cable', puntos: ['F', 'J', 'G'], bajo: 'J', nombre: 'cable FG', art: 'el' }],
  apoyos: [{ punto: 'A', tipo: 'movil' }, { punto: 'B', tipo: 'fijo' }, { punto: 'R', tipo: 'fijo', giro: 90 }, { punto: 'K', tipo: 'movil', dir: 0, giro: 90 }],
  cargas: [{ tipo: 'repartida', nombre: 'q', pieza: 'cable', desde: 'F', hasta: 'G', q: 2, medida: 'proyeccion' }, { tipo: 'puntual', nombre: 'P', punto: 'H', F: [0, -10] }],
  partes: [{ id: 'izq', pieza: 'AB', nombre: 'celosía izquierda', art: 'la' }, { id: 'der', pieza: 'GH', nombre: 'celosía derecha', art: 'la' }],
  nudos: ['G', 'P', 'H'], cortes: [['CE', 'CD', 'BD']],
  separa: { izq: [-1.6, 0], der: [1.6, 0] },
  cotas: { arriba: [0, 2, 4, 6, 12, 14, 16, 18], izquierda: [0, 2, 4, 6, 8], derecha: [2, 6, 8], sueltas: [{ de: 'F', a: 'J', y: 0.7, texto: 'x' }] },
  preguntas: [
    { id: 'a', texto: 'Posición del punto más bajo, fuerzas del cable en F y G y tracción máxima.', bajo: 'cable', pide: ['H_c', 'V_F', 'V_G'], cable: 'cable' },
    { id: 'b', texto: 'Reacciones de vínculo de las dos celosías.', pide: ['Ay', 'Bx', 'By', 'Kx', 'Rx', 'Ry'], final: true },
    { id: 'c', texto: 'Por el método de las secciones, barras a (CE), b (CD) y c (BD).', pide: ['N_CE', 'N_BD', 'N_CD'] },
    { id: 'd', texto: 'Por el método de los nudos, barras 1 (GP), 2 (GH), 3 (HP), 10 (PQ), 4 (HQ) y 8 (HI).', pide: ['N_GP', 'N_GH', 'N_HP', 'N_PQ', 'N_HQ', 'N_HI'] },
  ],
  camino: ['cable-izq:M:F', 'cable-izq:Fy', 'cable-der:Fy', 'izq:M:B', 'izq:Fx', 'izq:Fy', 'der:M:R', 'der:Fx', 'der:Fy', 'corte-CE-CD-BD-der:M:D', 'corte-CE-CD-BD-der:M:C', 'corte-CE-CD-BD-der:Fx', 'nudo-G:Fy', 'nudo-G:Fx', 'nudo-P:Fy', 'nudo-P:Fx', 'nudo-H:Fy', 'nudo-H:Fx'],
};
