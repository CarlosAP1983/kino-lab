# Kino Lab — Aplicación Web y PWA v0.2

Aplicación web progresiva (PWA) independiente, lista para desplegar en un servidor estático HTTPS. No requiere frameworks como Angular, pasos de compilación, base de datos ni claves de Firebase. No incluye autenticación propia: al publicarla en Firebase Hosting queda accesible directamente mediante su URL.

## 1. Ejecución en local

Ubícate en la carpeta del proyecto (por ejemplo, `C:\Users\carlo\Proyectos\kino-pwa`) y ábrela en Visual Studio Code. En la terminal integrada, asegúrate de estar en la raíz donde se encuentran `package.json`, `firebase.json` y la carpeta `public`.

Con Node.js instalado, inicia el servidor local:

```powershell
npm start
```

Abre `http://localhost:8080` en el navegador (no abras `index.html` con doble clic, ya que requiere servidor HTTP). Usa `Ctrl+C` para detenerlo. El proyecto no utiliza dependencias externas, por lo que no hace falta ejecutar `npm install`.

Para correr la suite de pruebas:

```powershell
npm test
```

## 2. Publicar en Firebase Hosting

Crea un proyecto nuevo para Kino Lab en [Firebase Console](https://console.firebase.google.com), separado de GATI (Google Analytics no es necesario). Entra en la sección **Hosting**, completa su configuración inicial si la consola lo solicita y anota el **ID del proyecto** (puede diferir del nombre visible).

> **Nota:** Publicar en Hosting reemplaza el contenido del sitio de destino; asegúrate de usar el ID del proyecto nuevo.

En la terminal, dentro de la carpeta del proyecto:

```powershell
npm install -g firebase-tools
firebase login
firebase projects:list
```

Identifica el proyecto nuevo y reemplaza `TU_ID_DE_PROYECTO` por su ID real:

```powershell
firebase deploy --only hosting --project TU_ID_DE_PROYECTO
```

`firebase.json` ya está configurado, por lo que no es necesario ejecutar `firebase init` ni sobrescribir `public/index.html`. No se incluye `.firebaserc` para evitar despliegues accidentales sobre otro proyecto; indica siempre el destino con `--project`.

## 3. Instalación en dispositivos móviles

- **Android:** abre la dirección HTTPS publicada en Chrome. Pulsa **«Instalar aplicación»** o abre el menú del navegador → **«Instalar aplicación»** / **«Añadir a pantalla de inicio»** según el dispositivo y confirma el diálogo. No requiere Google Play.
- **iPhone / iPad:** abre la dirección en Safari → **Compartir** → **Añadir a pantalla de inicio**. Si aparece la opción **«Abrir como app web»**, déjala activada.

*(Nota: la disponibilidad y el nombre exacto de las opciones dependen de la versión del navegador y del sistema operativo).*

## 4. Funcionamiento sin conexión y actualizaciones

La primera visita requiere conexión a internet. Espera el aviso *«Aplicación lista para usar sin conexión en este dispositivo»*; a partir de ese momento se puede cerrar y abrir sin internet. Si se borra la caché del navegador, será necesario volver a cargarla con conexión. Los enlaces externos siempre requieren red.

Todos los recursos e historial están empaquetados localmente (se eliminaron las fuentes externas para no depender de Google Fonts). El historial es estático y no se actualiza automáticamente desde internet.

Para publicar cambios realizados dentro de `public`:
1. Incrementa la versión de `CACHE` en `public/sw.js` (por ejemplo, de `v0.2.0` a `v0.2.1`).
2. Vuelve a ejecutar el despliegue en Firebase Hosting.
3. Abre la app con conexión para que detecte la nueva versión. Cuando aparezca el aviso de actualización, cierra todas las pestañas o ventanas abiertas de Kino Lab y vuelve a abrirla (la actualización no se fuerza a mitad de una extracción).

## 5. Estructura de archivos

| Archivo | Función |
|---|---|
| `public/index.html` | Estructura y contenido principal |
| `public/style.css` | Estilos y diseño adaptable |
| `public/app.js` | Lógica de interfaz y animaciones |
| `public/core.js` | Algoritmos de selección y cálculo de frecuencias |
| `public/historial.json` | Base con 1.293 sorteos y fuentes |
| `public/manifest.webmanifest` | Metadatos, iconos y configuración de instalación PWA |
| `public/sw.js` | Service Worker para precarga y caché offline |
| `public/pwa.js` | Registro del Service Worker y flujo de instalación |
| `public/icons/` | Iconos PNG de la aplicación |
| `public/requisitos.md` | Especificación inicial del proyecto |
| `firebase.json` | Configuración de Hosting y cabeceras HTTP |
| `server.mjs` | Servidor HTTP estático para desarrollo local |
| `tests.mjs` / `tests-pwa.mjs` | Pruebas automatizadas de lógica y PWA |

**Notas sobre el motor:** la selección uniforme asigna igual probabilidad a las bolillas restantes, mientras que el modo histórico pondera por frecuencias sin reposición (no es *machine learning* ni tiene capacidad predictiva). La base actual es provisional: faltan cinco sorteos y hay dos apartados (`2067` y `3170`) pendientes de contraste oficial.

## 6. Estado y pruebas

- **Verificado en local:** integridad de datos, filtrado por ventanas, selección aleatoria sin sesgo de módulo, intervalos ponderados y simulación de 200 extracciones completas sin repetición (`tests.mjs`), además de validación de manifiesto, precarga, limpieza de cachés antiguas y respuestas offline simuladas (`tests-pwa.mjs`).
- **Pendiente:** probar la instalación y el comportamiento real sin conexión en teléfono físico tras el despliegue en Firebase Hosting.

## Referencias

- https://firebase.google.com/docs/hosting/quickstart
- https://web.dev/learn/pwa/installation