# Kino Lab — Especificación v0.1

## Objetivo del cliente
Tómbola virtual con bolillas en movimiento, extracción individual mediante botón central y colocación animada en una fila superior. Explorar estadísticas históricas sin prometer capacidad predictiva.

## Usuario y alcance
Usuario que simula combinaciones de Kino o estudia análisis de datos. 25 bolillas; extracción de 14 distintas. Sin apuestas, cuentas ni premios. Prototipo web nativo con Canvas; migración a Angular prevista, no implementada en esta versión.

## Requisitos funcionales y aceptación
| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RF01 | Mezclar bolillas | Mostrar 25 números del 1 al 25 dentro de una tómbola circular; ofrecer movimiento reducido. |
| RF02 | Extraer | Cada clic válido obtiene exactamente un número disponible. Bloquear el botón durante la animación. |
| RF03 | Animar | La bolilla seleccionada desaparece de la tómbola y se desplaza a la primera posición superior vacía. |
| RF04 | Conservar orden | Mostrar las 14 posiciones en orden de extracción; no ordenar la selección automáticamente. |
| RF05 | Finalizar | Al completar 14 números únicos, desactivar el botón y mostrar combinación completa. |
| RF06 | Reiniciar | Cancelar animación pendiente, limpiar posiciones y restituir 25 números, sin resultados tardíos. |
| RF07 | Elegir método | Uniforme o ponderado por frecuencias; bloquear cambios después de comenzar hasta reiniciar. |
| RF08 | Elegir período | Todo, últimos 300, últimos 100 o desde marzo de 2020; recalcular frecuencias del subconjunto. |
| RF09 | Consultar historial | Mostrar número de sorteos, fechas, frecuencia de cada número y limitaciones. |
| RF10 | Exportar | Copiar selección y descargar CSV en orden de extracción, con método y período. |
| RF11 | Trazabilidad | Ofrecer datos JSON con fuente por sorteo y documentación de auditoría. |

## Requisitos no funcionales
- Interfaz en español, adaptable a escritorio y móvil, botones con foco visible, estados anunciados a lectores de pantalla.
- Aleatoriedad criptográfica del navegador; rechazo de valores para evitar sesgo de módulo. La animación no determina la selección.
- Pesos históricos iguales a conteos de apariciones; muestreo proporcional sin reposición. No se llama machine learning ni predictor.
- No usar cantidades de ganadores como información anticipada del mismo sorteo.
- Datos provisionales: 1.293 registros (2017-10-01 a 2026-11-11). Apartados 2067 y 3170; faltantes 2009, 2039, 2040, 2829 y 3277. Contraste oficial pendiente.
- La base está ordenada numéricamente y no conserva el orden real de extracción histórico.
- Historial estático: no hay actualización automática en esta versión.

## Entregables
Prototipo funcional, especificación, historial usado y pruebas de lógica. El código fuente se conserva con el proyecto.

## Validación
Pruebas automatizadas para integridad del historial, filtrado, selección uniforme sin sesgo de módulo, fronteras de pesos y 200 combinaciones completas sin repetición. La simulación de movimiento no constituye un motor físico certificado.
