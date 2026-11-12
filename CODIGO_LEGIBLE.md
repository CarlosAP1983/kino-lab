# Código de la tómbola ordenado para estudiar

## Aplicar en tu proyecto

1. Guarda una copia de tu public/app.js actual.
2. Sustituye public/app.js por el incluido en este paquete.
3. Si estás usando la versión PWA v0.2 entregada en esta conversación, sustituye también public/sw.js por el incluido. Solo cambia la versión de su caché a v0.2.1 para que pueda descargar el app.js actualizado. Si ya modificaste tu service worker, conserva tu archivo y aumenta su propia versión CACHE a un valor nuevo.
4. Con npm.cmd start en ejecución, abre la página con internet. Cierra todas las pestañas y ventanas de Kino Lab y vuelve a abrirla para activar la actualización. El botón Reiniciar extracción no limpia la caché de la PWA.

No necesitas cambiar core.js, index.html ni style.css. Estos archivos se mantienen compatibles. Este paquete es una actualización de los archivos indicados, no la aplicación completa. La versión alojada en ChatGPT no se modificó.

## Qué cambió

- Formato con sangría, espacios y una declaración por línea.
- Nombres descriptivos en español para variables y funciones.
- Comentarios que explican la intención de cada función.
- Llaves explícitas en condicionales y bucles donde faltaban.
- Los IDs de HTML, propiedades de objetos, textos y métodos externos se mantienen.

## Cómo leer el código

| Parte | Qué debes entender |
|---|---|
| import | Trae de core.js las funciones que seleccionan y analizan números. Se usan alias en español. |
| Estado compartido | Guarda el historial, los números disponibles, los extraídos y si hay una animación activa. |
| actualizarCasillas | Dibuja la fila superior. |
| actualizarControles | Activa o desactiva botones y actualiza los contadores. |
| extraerBolilla | Selecciona un número, espera la animación y agrega el resultado. |
| reiniciarExtraccion | Cancela lo pendiente y devuelve las 25 bolillas. |
| actualizarPeriodo | Calcula las frecuencias del período elegido. |
| Eventos | Conectan cada clic y tecla con su función. |
| animarTombola | Mueve y dibuja las bolillas, sin decidir cuál será seleccionada. |
| fetch al final | Carga historial.json al iniciar. |

Comienza estudiando el estado, actualizarControles, reiniciarExtraccion y extraerBolilla. Después revisa el movimiento: contiene geometría y choques, por eso es la parte más larga.

Las propiedades breves de una bolilla se conservan por compatibilidad: n = número; x/y = posición; vx/vy = velocidad horizontal/vertical. Math.random solo afecta al movimiento visual; la elección numérica usa la función importada desde core.js.

## Verificación

El código se analizó como módulo JavaScript. Se compararon las estructuras sintácticas antes y después normalizando los nombres de variables, la separación de declaraciones y las llaves añadidas; coincidieron. Esta comprobación respalda que la refactorización no cambió la lógica. No se repitió una prueba visual en navegador para esta actualización.
