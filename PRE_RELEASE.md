# Revisión previa a la publicación · Rain Keyboard

**Registro de revisión para 1.0.0.** El titular informó una prueba local satisfactoria. La matriz completa de dispositivos sigue pendiente. Base revisada: sitio 8c0d1ef y GitHub ed19bdf. Esta revisión combina inspección de código, pruebas de lógica con dobles de navegador y una comparación local de los eventos del detector. No certifica compatibilidad con dispositivos reales.

## Hallazgos y plan

P0 indica exposición de datos o bloqueo general. P1 indica pérdida de trabajo o fallo de una función principal. P2 afecta usabilidad o precisión. P3 afecta mantenimiento. No se detectó un P0 en el alcance revisado.

| ID | Prioridad y estado | Cómo provocarlo e impacto | Acción y criterio de cierre |
| --- | --- | --- | --- |
| R1 | P1 · corregido en código | Guardar A en memoria, iniciar B y forzar un fallo de MediaRecorder. A quedaba inaccesible. | Reemplazar A solo al recibir B válido. Probado con fallo de inicio simulado. Verificar error de codificación y clip vacío en móvil. |
| R2 | P1 · mitigado | Grabar una sesión larga. Los fragmentos crecen en memoria y el navegador puede cerrar la pestaña. | Detener al recibir el bloque que llegue a 180 s o 96 MiB. El umbral puede excederse si el navegador demora eventos. Medir memoria y reproducir el resultado en dos teléfonos. Para sesiones largas, diseñar escritura incremental. |
| R3 | P1 · corregido en código | Detener mientras se activa el audio o cambiar de fuente con un permiso pendiente. Podía aparecer una solicitud tardía o reactivarse la simulación. Al volver del historial podía quedar el indicador activo sin cámara. | Invalidar operaciones antiguas, liberar pistas tardías y detener al abandonar. Probar bloqueo de pantalla, regreso por historial y denegación. |
| R4 | P1 · mitigado | Iniciar en modo Original y girar el teléfono durante la captura. Si cambian las dimensiones de origen el lienzo puede cambiar de tamaño. Posible clip cortado o deformado según el codificador. | Se fijó el tamaño al iniciar y se recorta el centro al girar. Probar giro y exportación real. Si cambia el encuadre, recalibrar la franja. |
| R5 | P2 · mitigado | Mover un objeto brillante sobre varias teclas en el mismo fotograma. El barrido por columnas favorece el orden de izquierda a derecha y puede producir arpegios artificiales. | El arpegiador procesa los disparos simultáneos por intensidad y alterna empates. Prueba sintética incluida. El orden físico dentro de un fotograma es desconocido. |
| R6 | P2 · mitigado | Usar solo teclado o lector de pantalla. Los extremos de la línea dependen del arrastre en el lienzo. | Se agregaron cuatro controles de rango nativos en Detección. Falta probar con lector de pantalla. |
| R7 | P2 · mitigado | Cambiar idioma mientras hay un archivo cargado. Las etiquetas dinámicas, la grabación y las notas podrían quedar en idiomas distintos. | Actualizar en vivo sin recargar y comprobar guía, paneles, notas, mensajes, ajustes y exportación en ES/EN. Errores nativos pueden seguir el idioma del navegador. |
| R8 | P3 · pendiente | Cambiar el texto fuente en español sin actualizar la traducción. El diccionario usa cadenas literales. | Migrar a claves estables y validar cobertura en CI antes de añadir otro idioma. |

## Orden de salida

1. Ejecutar `node --test tests/preflight.cjs` desde la raíz. Añadir fallos reproducidos como pruebas. Mantener privados los archivos de prueba personales.
2. En Safari móvil y Chrome Android, probar cámara autorizada y denegada, simulación y MP4 local desde carga limpia. Verificar R1–R4. Abrir el archivo exportado fuera del navegador y comprobar imagen, piano, duración y ausencia de micrófono. Registrar versión del navegador y resultado.
3. En escritorio y pantalla chica probar R5–R7, orientación, zoom, selector automático con es-UY, en-US y un idioma sin soporte, preferencia manual y almacenamiento bloqueado. Verificar que el video no se reinicia al cambiar idioma.
4. Revisar licencia, historial público previsto y permisos. Crear una etiqueta de versión tras las pruebas. Publicar el repositorio y el sitio solo por decisión del titular. Una publicación no cambia la visibilidad de la otra.

## Límites de la evidencia

El video privado de 138 fotogramas se comparó en dos orientaciones con cuatro configuraciones por orientación. Coincidieron zona, instante e intensidad de cada evento respecto del detector de referencia. Esto prueba equivalencia, no precisión física ni FPS. No se distribuye el video de prueba. Las pruebas de Node no evalúan CSS, hardware, permisos reales ni codecs.
