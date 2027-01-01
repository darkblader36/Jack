# Formato de guion de Jack

1. **Gancho:** "¿Cómo se (hace tal cosa)?"
2. **Presentación:** "Soy Jack, y tú, un peligro con herramientas."
3. **Pasos** con información y burlas al espectador.
4. **Error común + frase:** "Si pensabas que esto se hacía así, pues no, está muy mal. No te pases de turboestúpido." Nunca suelta la frase sin el comentario previo.
5. **Suscripción cómica**, distinta en cada video.
6. **Cierre en bucle:** "Y ahora ya sabes," enlaza con el gancho del inicio.

**Grabación del bucle:** se graba de corrido "Soy Jack... Y ahora ya sabes, ¿cómo se (tal cosa)?" y la pregunta final se corta y se mueve al principio. Así la entonación es continua de verdad.

## Episodio de prueba: destapar un lavabo

¿Cómo se destapa un lavabo? Soy Jack, y tú, un peligro con herramientas.

Paso uno: pon una cubeta debajo del lavabo. Debajo, no a un lado. Ya te estoy viendo.

Paso dos: afloja con la mano las dos tuercas del tubo curvo. Se llama céspol. Y sí, eso que sale de ahí es tu pelo. Con razón te estás quedando pelón.

Ahora, si pensabas que esto se arreglaba vaciándole media botella de sosa y rezando, pues no, está muy mal. No te pases de turboestúpido.

Paso tres: lava el tubo, revisa que el empaque esté en su lugar, aprieta con la mano y abre la llave. Si no gotea, felicidades, ya eres más útil que tu cuñado.

Suscríbete para seguir aprendiendo, que el plomero ya se compró camioneta con tu dinero. Y ahora ya sabes,

## Voces (ElevenLabs, modelo eleven_v4)

- Manolo: `RuxZbr5XLmqJDwa00WGZ`
- Brian: `PyiXdGfy8z7Qvqtx4ruL`

## Tono aprobado desde el video 01
- Voz Brian, más sarcástico y con más insultos (cerebro de tortilla, animal, genio, baboso, princesa).
- Duración 2 a 3 minutos (menos de 180 s). La cámara enseña cada paso y cada herramienta sale con su nombre.
- Interacción: medidor INÚTIL de 100 a 0 %, pregunta A/B/C con cuenta atrás, contador, "comenta en qué paso te atoraste".

## Cómo rehacer un video (carpeta `videos/01-lavabo`)
`audio/voz.py` (voz) → `audio/env.py` (boca) → `audio/mezcla.py` (música y efectos) → `node render.js video` → `sh montar.sh`.
Los dibujos y tiempos están en `escena.js`. Hace falta `npm i` en `personaje/`. Los .wav no se guardan: los generan los scripts.

## Reglas fijas para todos los videos

1. **"Comenta en qué paso te atoraste, para burlarme con precisión."** Va en todos los videos, antes de la invitación a suscribirse.
2. **Herramienta mencionada = herramienta usada.** Todo lo que sale en la lista se tiene que ver trabajando en un paso, con el mismo dibujo y con su nombre en pantalla. Si no se usa, sale de la lista. Antes de renderizar se llena una tabla como esta y se revisa cada segundo en imagen.

### Video 02: el baño que no deja de tirar agua

| Herramienta | Dónde se usa | Segundo |
|---|---|---|
| Guantes | Paso 1, se los pone y los trae el resto del tutorial | 0:59 |
| Colorante | Paso 1, diez gotas en el tanque (y otra vez en el paso 5) | 1:08 y 2:26 |
| Regla | Paso 2, mide 2.5 cm bajo la punta del rebosadero | 1:28 |
| Desarmador | Paso 2, gira el tornillo del flotador | 1:34 |
| Esponja | Paso 4, talla el borde donde asienta el sapo | 2:12 |
| Sapo nuevo | Paso 4, se instala | 2:17 |

### Video 03: el hoyo en la pared

| Herramienta | Dónde se usa | Segundo |
|---|---|---|
| Cúter | Paso 2, corta el papel levantado | 1:20 |
| Parche de malla | Paso 3, se pega centrado, 3 cm más por lado | 1:32 |
| Pasta para resanar | Paso 4, tres capas delgadas | 1:46 y 1:57 |
| Espátula | Paso 4, aplasta la pasta contra la malla | 1:48 y 1:57 |
| Cubrebocas | Paso 5, Jack se lo pone y lo trae puesto | 2:08 |
| Lija del 150 | Paso 5, en círculos | 2:11 y 2:18 |
| Sellador | Paso 6, una mano | 2:23 |
| Rodillo y pintura | Paso 6, dos manos | 2:29 |

El texto completo que dice Jack está en `videos/03-hoyo/audio/guion.txt`.

### Video 04: el sarro de la regadera

| Herramienta | Dónde se usa | Segundo |
|---|---|---|
| Vinagre blanco | Paso 2, llena la bolsa hasta la mitad | 1:16 |
| Bolsa de plástico | Paso 2, cubre la regadera | 1:18 |
| Liga | Paso 2, amarra la bolsa con varias vueltas | 1:21 |
| Cepillo de dientes viejo | Pasos 4 y 5, talla los hoyitos y la mallita | 1:42 y 2:06 |
| Palillo | Paso 4, destapa el hoyito necio | 1:45 |
| Llave perica | Pasos 5 y 6, desenrosca y da el apretón final | 2:02 y 2:15 |
| Trapo | Pasos 5 y 6, protege la tuerca y seca | 2:03 y 2:26 |
| Cinta de teflón | Paso 6, cinco vueltas hacia la derecha | 2:11 y 2:22 |

Avisos de seguridad que no se quitan: nunca juntar cloro con vinagre, 30 minutos máximo si es dorada, negra o mate, y no tocar la eléctrica.

### Video 05: ¿Cómo se destapa el baño sin inundar la casa?

| Herramienta | Dónde se usa | Segundo |
|---|---|---|
| Guantes | Paso 2, se los pone y los trae hasta tirarlos | 1:08 |
| Periódico | Paso 2, tapiza el piso | 1:09 |
| Cubeta | Pasos 2, 3 y 6: saca agua, echa agua caliente y hace la prueba | 1:12, 1:22 y 2:02 |
| Jabón para trastes | Paso 3, un buen chorro | 1:21 |
| Destapacaños | Paso 4, uno suave, quince fuertes y jalón | 1:38 |
| Guía para baño | Paso 5, gira a la derecha y jala | 1:52 |
| Bolsa de basura | Paso 6, guarda periódico y guantes | 2:14 |

Avisos de seguridad que no se quitan: no bombear si ya se echó sosa, agua caliente pero NO hirviendo, y llamar al plomero si sale por la coladera.

## Cómo se arma un video nuevo

`videos/comun/` tiene el motor compartido (personaje, títulos, subtítulos, medidor, tarjetas). Cada video solo lleva su `escena.js`, su `audio/` y su `montar.sh`:

```
node videos/comun/render.js videos/02-bano still 1 5 10   # cuadros de prueba (carpeta OUT)
python videos/02-bano/audio/mezcla.py                     # música, efectos y voz
node videos/comun/render.js videos/02-bano video && sh videos/02-bano/montar.sh
```
