# Kino Lab — Código completo y PWA v0.2

Aplicación independiente de ChatGPT, lista para un servidor estático HTTPS. No necesita Angular, compilación, base de datos ni claves Firebase. Esta entrega no tiene autenticación propia: al publicarla en Firebase Hosting será accesible mediante su dirección web.

## 1. Probar en tu computador

Extrae el ZIP en una carpeta nueva, por ejemplo `C:\Users\carlo\Proyectos\kino-pwa`. Abre esa carpeta en Visual Studio Code. En la terminal integrada debes estar donde aparecen package.json, firebase.json y public.

Con Node.js instalado, ejecuta:

```powershell
npm start
```

Abre http://localhost:8080. No abras index.html con doble clic: necesita un servidor. Ctrl+C detiene el servidor. No se necesita npm install: no hay dependencias.

Pruebas:

```powershell
npm test
```

## 2. Publicar en Firebase Hosting

Crea un proyecto nuevo para Kino Lab en https://console.firebase.google.com, separado de GATI. Google Analytics no es necesario. Entra en Hosting y completa su configuración inicial si la consola la solicita. Anota el ID del proyecto, que puede diferir del nombre visible.

Publicar Hosting reemplaza el contenido del sitio de destino; usa el ID del proyecto nuevo.

En la terminal de la carpeta del proyecto:

```powershell
npm install -g firebase-tools
firebase login
firebase projects:list
```

Identifica tu proyecto nuevo. Sustituye TU_ID_DE_PROYECTO en el siguiente comando por su ID real:

```powershell
firebase deploy --only hosting --project TU_ID_DE_PROYECTO
```

firebase.json ya está configurado: no hace falta firebase init ni reemplazar public/index.html. No se incluye .firebaserc para no asociarlo a un proyecto anterior. Indica siempre el destino con --project.

Al finalizar, Firebase mostrará la dirección de Hosting. La publicación en tu cuenta no se ha realizado: estos pasos los ejecutarás en tu computador.

## 3. Instalar en el teléfono

**Android:** abre la dirección HTTPS publicada en Chrome. Pulsa «Instalar aplicación» o usa el menú del navegador → «Instalar aplicación» / «Añadir a pantalla de inicio», según el dispositivo. Confirma el diálogo si aparece. No necesitas Google Play para este método.

**iPhone/iPad:** abre la dirección en Safari → Compartir → Añadir a pantalla de inicio. Si aparece «Abrir como app web», actívalo.

La disponibilidad y los nombres de las opciones dependen del navegador y sistema. No es un APK ni una publicación en Google Play o App Store.

## 4. Sin conexión y actualizaciones

La primera visita necesita internet. Espera el aviso «Aplicación lista para usar sin conexión en este dispositivo». Después puedes cerrar y volver a abrirla sin conexión. Si el navegador elimina la caché, necesitarás cargarla nuevamente con internet. Los enlaces externos siempre requieren conexión.

Se incluyen los recursos propios y el historial. Se eliminaron las fuentes externas para no depender de Google Fonts. El historial es estático: no se actualiza desde internet automáticamente.

Después de modificar archivos de public, incrementa CACHE en public/sw.js (por ejemplo v0.2.0 → v0.2.1) y publica otra vez. Visita con conexión para detectar la actualización. Cuando aparezca el aviso, cierra todas las ventanas y pestañas de Kino Lab y vuelve a abrirla. No se fuerza la actualización en mitad de una extracción.

## 5. Archivos principales

| Archivo | Función |
|---|---|
| public/index.html | Estructura y contenido |
| public/style.css | Diseño adaptable |
| public/app.js | Interfaz y animaciones |
| public/core.js | Selección y frecuencias |
| public/historial.json | 1.293 sorteos y fuentes |
| public/manifest.webmanifest | Nombre, iconos y apertura instalada |
| public/sw.js | Precarga y caché sin conexión |
| public/pwa.js | Registro y ayuda de instalación |
| public/icons | Iconos PNG propios |
| public/requisitos.md | Especificación inicial |
| firebase.json | Hosting y cabeceras HTTP |
| server.mjs | Servidor local |
| tests.mjs / tests-pwa.mjs | Pruebas de lógica y PWA |

La selección uniforme da igual probabilidad a las bolillas restantes. El modo histórico pondera por frecuencias sin reposición. No es machine learning ni demuestra ventaja predictiva. La base es provisional: cinco sorteos faltantes y dos apartados (2067 y 3170), con contraste oficial pendiente.

## 6. Verificación y límites

Pasaron pruebas de integridad de datos, filtrado, selección sin sesgo de módulo, intervalos ponderados y 200 combinaciones completas sin repetición. Las pruebas PWA validan manifiesto, recursos de precarga, limpieza acotada de cachés y respuestas offline mediante un service worker simulado.

La interfaz web original fue probada en navegador. Esta entrega PWA no se ha instalado en un teléfono físico ni desplegado en tu Firebase. El funcionamiento offline real y la instalación se comprobarán al publicarla; no se afirma que esas pruebas ya se hayan realizado.

## Referencias oficiales

- https://firebase.google.com/docs/hosting/quickstart
- https://web.dev/learn/pwa/installation

Consultadas el 12 de noviembre de 2026.
