# Rain Keyboard 1.0.0

[Live test](https://piano-de-lluvia-sdw4mu.bichopragmatico.chatgpt.site) · [MIT](LICENSE)

Play the rain with a camera, a local video or simulated drops. Each hit drives the piano or a single arpeggio step. Choose between twelve scales, adjust the detection band by touch or keyboard, and record the canvas with synthesized audio. English and Spanish are included.

Convertí la lluvia en notas con la cámara, un video local o la simulación. Cada gota toca el piano o mueve un paso del arpegio. Incluye doce escalas, calibración táctil y por teclado, grabación de imagen con audio sintetizado e interfaz en español e inglés.

## Final checks / Ajustes finales

- Simultaneous arpeggio hits use signal strength and alternate ties. Los disparos simultáneos del arpegiador se ordenan por intensidad y alternan los empates.
- Fine adjustment sliders support keyboard input. Los controles de ajuste mantienen la franja dentro de la imagen.
- Local processing, no microphone. El instrumento no envía las imágenes a un servidor.

## Limitations / Límites

Use HTTPS or localhost. Recording depends on browser codecs and stops around three minutes or 96 MiB. Motion and lighting can cause false triggers. The device matrix is incomplete. See [PRE_RELEASE.md](PRE_RELEASE.md).

Usá HTTPS o localhost. El formato depende del navegador. La grabación se detiene cerca de los tres minutos o 96 MiB. La luz y el movimiento pueden generar falsas detecciones. Quedan pruebas en dispositivos reales.
