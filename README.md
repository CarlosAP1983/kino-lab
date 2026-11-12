# Kino Lab

Tómbola digital educativa para explorar estadísticas históricas de Kino y generar combinaciones sin repetición.

## Funcionalidades

- 25 bolillas animadas; extracción individual de 14 números sin repetición.
- Selección uniforme o ponderada por frecuencias históricas.
- Estadísticas por período, copia y descarga CSV.
- PWA con iconos y caché para uso sin conexión después de la primera carga.
- Interfaz con código legible y comentarios en español.

## Ejecutar en Windows

Con Node.js instalado, abre la carpeta en VS Code:

```powershell
npm.cmd start
```

Abre http://localhost:8080. No necesita instalar dependencias.

## Pruebas

```powershell
npm.cmd test
```

## Publicar e instalar

Consulta [LEEME_PRIMERO.md](LEEME_PRIMERO.md) para publicar en Firebase Hosting e instalar en el teléfono. Consulta también la [guía del código legible](CODIGO_LEGIBLE.md).

## Datos y limitaciones

1.293 sorteos provisionales (2017–2026), obtenidos de Prensa Digital con enlaces de procedencia en public/historial.json. Cinco sorteos faltantes y dos apartados por datos dudosos. Contraste oficial pendiente.

La ponderación histórica es una simulación, no un predictor. No hay machine learning ni ventaja demostrada para ganar. No incluye apuestas, pagos ni premios. La PWA no se ha probado en un teléfono físico.

## Tecnologías

HTML, CSS, JavaScript, Canvas, Web App Manifest y Service Worker. Sin base de datos ni autenticación propia. Configuración Firebase Hosting incluida, sin claves ni proyecto asociado.
