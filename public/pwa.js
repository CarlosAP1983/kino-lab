const button = document.getElementById('installApp');
let installPrompt;

function message(text) {
  const toast = document.getElementById('toast');
  toast.textContent = text;
  toast.style.opacity = 1;
  setTimeout(() => toast.style.opacity = 0, 6500);
}

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

if (standalone()) button.hidden = true;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
  button.hidden = false;
  button.textContent = 'Instalar Kino Lab';
});

window.addEventListener('appinstalled', () => {
  installPrompt = null;
  button.hidden = true;
  message('Kino Lab instalada.');
});

button.addEventListener('click', async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    await prompt.userChoice;
    return;
  }

  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  message(
    ios
      ? 'En Safari: Compartir → Añadir a pantalla de inicio.'
      : 'En el menú del navegador busca Instalar aplicación o Añadir a pantalla de inicio. Si no aparece, usa Chrome/Edge y abre la dirección HTTPS publicada.'
  );
});

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker
    .register('./sw.js')
    .then(reg => {
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed') {
            message(
              navigator.serviceWorker.controller
                ? 'Hay una actualización. Cierra todas las ventanas de Kino Lab y vuelve a abrirla para aplicarla.'
                : 'Aplicación lista para usar sin conexión en este dispositivo.'
            );
          }
        });
      });
    })
    .catch(() =>
      message('No se pudo preparar el modo sin conexión. La aplicación sigue disponible con internet.')
    );
}
