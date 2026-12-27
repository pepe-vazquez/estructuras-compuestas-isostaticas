// La ventana con el motor completo falseado (debe ocultar la resolución) y sin él (debe funcionar igual).
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), raiz = path.resolve(__dirname, '..');
const tipo = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
(async () => {
  let cambia = s => s; const srv = http.createServer((q, r) => { const f = path.join(raiz, path.normalize(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } let s = fs.readFileSync(f, 'utf8'); if (f.endsWith('principal.js')) s = cambia(s); r.writeHead(200, { 'content-type': tipo[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' }); r.end(s); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${srv.address().port}/index.html`, b = await chromium.launch(); let mal = 0;
  const IDS = process.argv.length > 2 ? process.argv.slice(2) : ['1984', '2023', '1996', '2025', '2020', '2022', '2007-celosia', 'soporte', '1988-arco', '1984-carrito', '1985', '1988', '1984-puente', '2000', '2002-a', '2002-quebrada', '2006', '2007-rotula', '2024', '2024-control', 'portico-polea', 'mastil', '2005', '2017', '2000-colgada', '2015', '2024-celosia', 'dos-celosias'];
  const casos = [['normal', s => s, true], ['sin motor', s => s.replace('{ motor: resolverCompleto }', '{}'), true],
    ['falseado', s => s.replace('{ motor: resolverCompleto }', '{ motor: m => { const c = resolverCompleto(m); return { ...c, reaccion: (...a) => c.reaccion(...a) * 1.001 + 0.01, cable: z => ({ ...c.cable(z), Hc: c.cable(z).Hc * 1.001 }) }; } }'), false],
    ['que falla', s => s.replace('{ motor: resolverCompleto }', '{ motor: m => { const c = resolverCompleto(m); return { ...c, reaccion: () => { throw new Error(); }, cable: () => { throw new Error(); } }; } }'), false]];
  for (const [n, f, ve] of casos) { cambia = f; for (const id of IDS) { const p = await (await b.newContext({ locale: 'es-ES' })).newPage(); await p.route(/fonts/, r => r.abort()); await p.goto(url + '#' + id); await p.click('#todo');
    const bien = ve ? await p.isVisible('#fin') && !await p.isVisible('#fallo') : await p.isVisible('#fallo') && await p.locator('.paso').count() === 0; if (!bien) { mal++; console.log('  ✗', n, id); } await p.close(); } }
  await b.close(); srv.close(); console.log(`Contraste en la ventana: ${casos.length * IDS.length - mal} bien, ${mal} mal`); process.exitCode = mal ? 1 : 0;
})();
