**Castellano** · [Galego](README.gl.md) · [English](README.en.md)

# Estructuras compuestas isostáticas

Aplicación docente para resolver a mano, paso a paso, estructuras isostáticas compuestas: barras, celosías, bielas, tirantes y cables. Tiene veintiocho ejercicios, incluidos los de cables cargados y poleas. En castellano, gallego e inglés.

- **Abrir la aplicación:** https://pepe-vazquez.github.io/estructuras-compuestas-isostaticas/
- **Abrir sin instalar nada:** `entrega/estructuras-compuestas.html`, con doble clic.
- **Abrir el código:** desde esta carpeta, `python3 -m http.server` y entrar en `http://localhost:8000`.
- **Generar de nuevo la entrega:** `node herramientas/un-archivo.mjs`.

## Idiomas

- La primera vez, la aplicación se abre en el idioma del navegador: castellano, gallego o inglés. Con otros idiomas, se abre en inglés. Después recuerda el idioma elegido.
- Se puede enlazar directamente a un idioma añadiendo `?lang=es`, `?lang=gl` o `?lang=en` a la dirección. Por ejemplo: https://pepe-vazquez.github.io/estructuras-compuestas-isostaticas/?lang=es
- Los números se escriben con el formato de cada idioma: coma decimal en castellano y gallego, punto decimal en inglés. En inglés, «sen» se escribe «sin».
- Cambiar de idioma no pierde el trabajo en curso.

**Añadir un idioma nuevo.** Las traducciones están en `js/idiomas/`, un archivo por idioma. La clave de cada texto es el propio texto en castellano.

1. Copia `en.js` con el código del idioma nuevo: `pt.js`, `fr.js`…
2. Traduce los valores, nunca las claves.
3. Añade el idioma a `IDIOMAS` y a `DIC` en `js/i18n.js`, y sus artículos y contracciones a `js/textos/gramatica.js`.

`{0}`, `{1}`… son huecos que se rellenan con valores. Si falta alguna traducción, se muestra el texto en castellano. `node pruebas/idiomas.mjs` lista los textos que faltan.

## Pruebas

```
python3 pruebas/referencias.py     # valores de referencia, calculados aparte (necesita numpy)
node pruebas/calculo.mjs           # valores, ecuaciones escritas, cotas, leyes, caminos y contraste
node pruebas/idiomas.mjs           # textos sin traducir, huecos, números y artículos de cada idioma
node pruebas/navegador.cjs [ids]   # la entrega en un navegador (necesita playwright)
node pruebas/senalar.cjs           # las fuerzas que salen al señalar cada opción
node pruebas/contraste.cjs         # qué hace la ventana si los dos cálculos no coinciden
node pruebas/idiomas.cjs [ids]     # los tres idiomas en un navegador, sin perder lo resuelto
```

La documentación está en `docs/`: criterios, arquitectura, plan y cambios. Es una aplicación independiente de las demás de la asignatura y no comparte código con ellas.

Aplicación realizada por Pepe Vázquez-Rodríguez, con Claude (Anthropic) como principal desarrollador y ChatGPT como supervisor del trabajo.

Pepe Vázquez-Rodríguez © 2026. Licencia MIT. Los logotipos institucionales pertenecen a sus respectivos titulares y no están incluidos en esta licencia.
