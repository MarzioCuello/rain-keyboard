# rain-keyboard
Kinda literally a rain keyboard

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

### Probar y editar

1. Tocá **Simular** y comprobá que las gotas iluminen teclas y suenen. También podés tocar el teclado.
2. En **Instrumento**, elegí tonalidad, escala y extensión. En **Arpegiador**, cada detección avanza un paso según la dirección de las últimas dos notas. Una tecla repetida conserva el paso.
3. Para usar **Cámara**, permití el acceso y alineá la franja debajo del toldo. Para usarla desde otro dispositivo, serví la carpeta `dist` por HTTPS. El servidor local de arriba solo acepta conexiones desde la notebook.
4. **Abrir video** reproduce un archivo local sin su audio original. **Grabación** captura el lienzo y el piano en los navegadores compatibles.
5. Editá directamente los archivos en `dist/` y recargá el navegador. Esa carpeta contiene el código fuente.

| Archivo | Función |
| --- | --- |
| `dist/index.html` | Estructura, controles y estilos base |
| `dist/aero.css` | Aspecto visual y diseño adaptable |
| `dist/app.js` | Cámara, detección, síntesis, dibujo y grabación |
| `dist/arp.js` | Arpegiador reactivo y límites de octava |
| `dist/player.js` | Reproductor local y secciones desplegables |

Los ocho commits de importación corresponden a las versiones del proyecto original. Esta copia no sincroniza automáticamente los cambios con el sitio publicado.
