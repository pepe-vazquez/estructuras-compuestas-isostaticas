// Reúne la aplicación en un único HTML que se abre con doble clic, sin servidor.
// Uso: node herramientas/un-archivo.mjs   (descarga esbuild con npx; la aplicación no lo necesita)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), lee = f => fs.readFileSync(raiz + f, 'utf8');
const js = execFileSync('npx', ['--yes', 'esbuild@0.25.0', raiz + 'js/principal.js', '--bundle', '--format=iife', '--charset=utf8', '--target=es2020'], { encoding: 'utf8', maxBuffer: 1e8 });
if (/<\/script/i.test(js)) throw new Error('el código contiene un cierre de script');
const html = lee('index.html').replace('<link rel="stylesheet" href="css/estilo.css">', () => `<style>\n${lee('css/estilo.css')}</style>`).replace('<script async src="js/disponibilidad.js"></script>', () => `<script>\n${lee('js/disponibilidad.js')}</script>`).replace('<script type="module" src="js/principal.js"></script>', () => `<script>\n${js}</script>`);
const uno = html.replace(/<link rel="(apple-touch-icon|manifest)".*\n/g, '').replace(/(src|href)="(img\/[^"]+)"/g, (_, a, f) => `${a}="data:image/png;base64,${fs.readFileSync(raiz + f).toString('base64')}"`);
if (/src="(js|img)|href="(css|img)/.test(uno)) throw new Error('queda algún archivo sin incluir');
fs.mkdirSync(raiz + 'entrega', { recursive: true }); fs.writeFileSync(raiz + 'entrega/estructuras-compuestas.html', uno);
console.log('entrega/estructuras-compuestas.html', uno.length, 'caracteres');
