# rain-keyboard
Kinda literally a rain keyboard

[**Live test**](https://piano-de-lluvia-sdw4mu.bichopragmatico.chatgpt.site) · [1.0.0](CHANGELOG.md) · [MIT](LICENSE) · [Contributing / Contribuir](CONTRIBUTING.md) · [Revisión y plan de salida](PRE_RELEASE.md)

## Rain Keyboard

Turn raindrops into live piano notes in your browser. Start with **Simulate**, then try a local video or a camera. No microphone, backend, external samples or build step. Run from the project root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [localhost:8000](http://localhost:8000). Fine-tune the detection line with the sliders under Detection. The language selector at the bottom follows the first supported browser language, falling back to English. A manual choice is stored locally when available. Use HTTPS for remote camera access. Recording captures the instrument canvas and piano; it stops at the first data block reaching 3 minutes or 96 MiB. Save your clip before recording again.

## Piano de lluvia

Las gotas que cruzan una franja ajustable disparan notas de piano. La imagen se procesa en el navegador y el sonido se genera con Web Audio. No hace falta instalar paquetes, compilar ni configurar claves.

### Ejecutar en la notebook

Con Git y Python 3 instalados, desde una terminal con acceso a este repositorio privado:

```sh
git clone https://github.com/MarzioCuello/rain-keyboard.git
cd rain-keyboard
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

En Windows podés reemplazar `python3` por `py`. Abrí [localhost:8000](http://localhost:8000) en la misma notebook. Para detener el servidor, usá Ctrl+C.

### Idioma, grabación y pruebas

El selector de abajo permite elegir español, inglés o el primer idioma compatible del navegador. Si ninguno coincide, se usa inglés. La preferencia se guarda localmente si el navegador lo permite. Guardá tu clip antes de grabar otro. La grabación se detiene en el primer bloque que alcance 3 minutos o 96 MiB.

Run tests / Correr pruebas con Node 22+:

```sh
node --test tests/preflight.cjs
```

Optional CI / Integración continua opcional: copy `preflight.example.yml` to `.github/workflows/preflight.yml` to enable GitHub Actions.

### Probar y editar

1. Tocá **Simular** y comprobá que las gotas iluminen teclas y suenen. También podés tocar el teclado.
2. En **Detección → Ajuste fino de la línea** podés mover los extremos con teclado. En **Instrumento**, elegí tonalidad, escala y extensión. En **Arpegiador**, cada detección avanza un paso según la dirección de las últimas dos notas. Una tecla repetida conserva el paso.
3. Para usar **Cámara**, permití el acceso y alineá la franja debajo del toldo. Para usarla desde otro dispositivo, serví la carpeta `dist` por HTTPS. El servidor local de arriba solo acepta conexiones desde la notebook.
4. **Abrir video** reproduce un archivo local sin su audio original. **Grabación** captura el lienzo y el piano en los navegadores compatibles.
5. Editá directamente los archivos en `dist/` y recargá el navegador. Esa carpeta contiene el código fuente.

| Archivo | Función |
| --- | --- |
| `dist/index.html` | Estructura, controles y estilos base |
| `dist/aero.css` | Aspecto visual y diseño adaptable |
| `dist/app.js` | Cámara, detección, síntesis, dibujo y grabación |
| `dist/arp.js` | Arpegiador reactivo y límites de octava |
| `dist/i18n.js` | Idiomas y preferencias locales |
| `dist/player.js` | Reproductor local y secciones desplegables |

Los ocho commits de importación corresponden a las versiones del proyecto original. Esta copia no sincroniza automáticamente los cambios con el sitio publicado.
