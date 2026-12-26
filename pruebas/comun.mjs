// Utilidades de las pruebas: montaje de un ejercicio y lectura numérica de lo que se escribe.
import fs from 'node:fs';
import EJ from '../js/ejercicios/indice.js';
import { preparar } from '../js/modelo/estructura.js';
import { solidos } from '../js/didactica/solidos.js';
import { crearResolucion } from '../js/didactica/resolucion.js';
import { crearLeyes } from '../js/didactica/leyes.js';
import { resolverCompleto } from '../js/motor/completo.js';

export const REF = JSON.parse(fs.readFileSync(new URL('./referencias.json', import.meta.url)));
export const ejercicios = EJ;
export function monta(ej) { const m = preparar(ej), sol = solidos(m), R = crearResolucion(m, sol); return { ej, m, sol, R, L: crearLeyes(m, sol), comp: resolverCompleto(m) }; }
export const leyesDe = ej => [...new Set(ej.preguntas.flatMap(q => q.leyes || []))];

let bien = 0; const mal = [];
export const ok = (c, txt) => { if (c) bien++; else { mal.push(txt); } };
export const cerca = (a, b, tol, txt) => ok(Math.abs(a - b) <= tol, `${txt}: ${a} frente a ${b}`);
export function fin(nombre) { console.log(`${nombre}: ${bien} comprobaciones bien, ${mal.length} mal`); mal.slice(0, 40).forEach(t => console.log('  ✗', t)); process.exitCode = mal.length ? 1 : 0; }

/** Calcula el valor de una expresión tal como se escribe en la pantalla. */
export function lee(txt, vals = {}) {
  let s = txt.replace(/,/g, '.').replace(/−/g, '-').replace(/[A-Z][A-Za-z]*(?:_[A-Za-z0-9]+)?|q(?:_[0-9])?|p|x′|x(?!′)/g, n => { if (!(n in vals)) throw new Error('símbolo sin valor: ' + n + ' en ' + txt); return `(${vals[n]})`; });
  s = s.replace(/·/g, '*').replace(/(\([^()]*\)|[\d.]+)²/g, '($1*$1)').replace(/(sen|cos|tan) ([\d.]+)°/g, (_, f, a) => `Math.${{ sen: 'sin', cos: 'cos', tan: 'tan' }[f]}(${a}*Math.PI/180)`).replace(/√/g, 'Math.sqrt');
  if (/[^\d\s.()+\-*/MathsincoqrtPIae]/.test(s)) throw new Error('no se entiende: ' + txt + ' -> ' + s);
  return Function(`"use strict";return (${s})`)();
}
/** Suma de los valores absolutos de los términos: da la tolerancia por el redondeo de brazos y ángulos. */
export const tamano = (e, vals) => e.terminos.reduce((a, t) => a + Math.abs(t.k * (t.f.inc ? vals[t.f.inc] : t.f.valor)), 0);
