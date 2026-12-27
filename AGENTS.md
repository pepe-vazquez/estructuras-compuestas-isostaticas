# Cómo trabajar en este proyecto

1. Lee el documento único de criterios de la asignatura (https://claude.ai/artifact/Fo8baz9xDjwCBiwHHAUVG3; copia en `/mnt/project-files/criterios/criterios.md`) y `docs/criterios.md`, que tiene lo propio de esta aplicación, antes de tocar cálculo, ecuaciones o dibujos. Los criterios son de clase y no se cambian sin que lo pida Pepe.
2. Es una aplicación independiente. No se modifican desde aquí las otras aplicaciones de la asignatura.
3. JavaScript nativo con módulos y SVG, sin dependencias. Unas 400 líneas por archivo como máximo.
4. `js/didactica` no puede leer `js/motor`, ni al revés. Solo `js/contraste.js` conoce los dos.
5. Los valores de referencia de un ejercicio nuevo se calculan aparte, en `pruebas/referencias.py`, con los datos tecleados del enunciado.
6. Después de cada cambio: `node pruebas/calculo.mjs`, `node pruebas/idiomas.mjs`, `node herramientas/un-archivo.mjs`, `node pruebas/navegador.cjs`, `node pruebas/senalar.cjs`, `node pruebas/contraste.cjs` y `node pruebas/idiomas.cjs`. No se entrega nada con una prueba en rojo, y se miran los dibujos.
7. Los textos van en castellano y en `js/textos/es.js` cuando son frases de la explicación. Todo lo que se lee pasa por `t` (`js/i18n.js`) con la frase entera, sin componerla a trozos, y se traduce en `js/idiomas/gl.js` y `en.js`, que pueden pasar de las 400 líneas.
8. El monigote es común a todas las aplicaciones de la asignatura: se copia tal cual, no se redibuja.
9. El encabezado y el pie son comunes a las aplicaciones de la asignatura: mismas clases y mismos textos. No se cambian solo aquí.
10. Cada entrega se anota en `docs/cambios.md`.
