[Castellano](README.md) · **Galego** · [English](README.en.md)

# Estruturas compostas isostáticas

Aplicación docente para resolver a man, paso a paso, estruturas isostáticas compostas: barras, celosías, bielas, tirantes e cables. Ten vinte e oito exercicios, incluídos os de cables cargados e poleas. En castelán, galego e inglés.

- **Abrir a aplicación:** https://pepe-vazquez.github.io/estructuras-compuestas-isostaticas/?lang=gl
- **Abrir sen instalar nada:** `entrega/estructuras-compuestas.html`, con dobre clic.
- **Abrir o código:** desde este cartafol, `python3 -m http.server` e entrar en `http://localhost:8000`.
- **Xerar de novo a entrega:** `node herramientas/un-archivo.mjs`.

## Idiomas

- A primeira vez, a aplicación ábrese no idioma do navegador: castelán, galego ou inglés. Con outros idiomas, ábrese en inglés. Despois lembra o idioma escollido.
- Pódese ligar directamente a un idioma engadindo `?lang=es`, `?lang=gl` ou `?lang=en` ao enderezo. Por exemplo: https://pepe-vazquez.github.io/estructuras-compuestas-isostaticas/?lang=gl
- Os números escríbense co formato de cada idioma: coma decimal en castelán e galego, punto decimal en inglés. En inglés, «sen» escríbese «sin».
- Cambiar de idioma non perde o traballo en curso.

**Engadir un idioma novo.** As traducións están en `js/idiomas/`, un ficheiro por idioma. A clave de cada texto é o propio texto en castelán.

1. Copia `en.js` co código do idioma novo: `pt.js`, `fr.js`…
2. Traduce os valores, nunca as claves.
3. Engade o idioma a `IDIOMAS` e a `DIC` en `js/i18n.js`, e os seus artigos e contraccións a `js/textos/gramatica.js`.

`{0}`, `{1}`… son ocos que se enchen con valores. Se falta algunha tradución, móstrase o texto en castelán. `node pruebas/idiomas.mjs` lista os textos que faltan.

## Probas

```
python3 pruebas/referencias.py     # valores de referencia, calculados á parte (necesita numpy)
node pruebas/calculo.mjs           # valores, ecuacións escritas, cotas, leis, camiños e contraste
node pruebas/idiomas.mjs           # textos sen traducir, ocos, números e artigos de cada idioma
node pruebas/navegador.cjs [ids]   # a entrega nun navegador (necesita playwright)
node pruebas/senalar.cjs           # as forzas que saen ao sinalar cada opción
node pruebas/contraste.cjs         # que fai a xanela se os dous cálculos non coinciden
node pruebas/idiomas.cjs [ids]     # os tres idiomas nun navegador, sen perder o resolto
```

A documentación está en `docs/`, en castelán: criterios, arquitectura, plan e cambios. É unha aplicación independente das demais da materia e non comparte código con elas.

Aplicación realizada por Pepe Vázquez-Rodríguez, con Claude (Anthropic) como principal desenvolvedor e ChatGPT como supervisor do traballo.

Pepe Vázquez-Rodríguez © 2026. Licenza MIT. Os logotipos institucionais pertencen aos seus respectivos titulares e non están incluídos nesta licenza.
