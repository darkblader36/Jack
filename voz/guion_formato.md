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
