# Make your own Rain Keyboard / Creá tu versión

Fork the repository, clone your fork, then create a branch with `git switch -c my-instrument`.
Serve `dist/` on localhost as described in the README. No bundler, keys, external samples or framework required.

Hacé un fork, clonalo y creá tu rama con `git switch -c mi-instrumento`. Usá el servidor local del README. Los archivos de `dist/` son el código fuente.

| Change / Cambio | Start here / Empezá acá |
| --- | --- |
| Piano timbre / Timbre | `playNote` in `dist/app.js`. Each partial specifies frequency ratio, gain and decay. Start at low volume. |
| New scale / Nueva escala | `modes` in `app.js`, both scale menus in `index.html`, and the English name in `i18n.js`. Intervals are semitones from the root, without repeating the octave. |
| Drop detection / Detección | `bandPlan` and `analyze` in `app.js`. Invalidate the cached band when changing geometry. |
| Arpeggio / Arpegio | `dist/arp.js`. One event plays one note. Keep the range and repeat tests passing. |
| Visual style / Estilo | `dist/aero.css` and base styles in `index.html`. Test short portrait screens and landscape. |
| Translation / Idioma | `dist/i18n.js`. Preserve option values, translate visible labels and accessible names. |
| Video / Panels | `dist/player.js`. Check first load, pause, seek, stop and close. |

## Before submitting / Antes de enviar

- Run `node --test tests/preflight.cjs` with Node 22 or newer. No npm install required.
- Test simulation, audio, both languages and the affected controls in a real browser. Include browser, OS, steps and expected vs actual results in your PR.
- Probá la simulación, ambos idiomas y los controles afectados. Incluí navegador, sistema operativo, pasos y resultado esperado y observado.
- Use synthetic examples. Keep private recordings, credentials and hosting metadata out of commits. No subas videos personales ni claves.
- Publish only `dist/` on an HTTPS static host. Keep the MIT license with any distribution. Hosting and GitHub are independent.

## Reporting problems / Reportes

Use a GitHub issue for reproducible non-sensitive bugs if issues are enabled. For a privacy or security concern contact the maintainer privately before publishing any details. No compartas imágenes sensibles en reportes públicos.
