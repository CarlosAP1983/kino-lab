/**
 * KINO LAB — Interfaz y animación de la tómbola.
 *
 * Organización: estado → interfaz → extracción → eventos → movimiento → inicio.
 * El formato, los nombres y los comentarios cambian; el comportamiento se conserva.
 * Los identificadores HTML y las propiedades de las bolillas se mantienen compatibles.
 */

// 1. Lógica de selección y análisis de datos (archivo core.js).
import {
  choose as seleccionarNumero,
  frequencies as calcularFrecuencias,
  filterRows as filtrarSorteos
} from './core.js';

const obtenerElemento = (identificador) => document.getElementById(identificador);
const lienzo = obtenerElemento('drum');
const contexto = lienzo.getContext('2d');

// 2. Estado compartido de la aplicación.
let historial = [];
let sorteosFiltrados = [];
let frecuencias = Array(26).fill(1);
let modo = 'uniform';
let numerosExtraidos = [];
let numerosDisponibles = [];
let bolillas = [];
let extraccionEnCurso = false;
let identificadorSesion = 0;
let animacionExtraccion = null;
let temporizadorAviso;

const opcionMovimientoReducido = obtenerElemento('reduced');
opcionMovimientoReducido.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;

const formatearNumero = (numero) => String(numero).padStart(2, '0');

/*
 * Muestra un mensaje breve y oculta cualquier aviso anterior.
 */
function mostrarAviso(mensaje) {
  obtenerElemento('toast').textContent = mensaje;
  obtenerElemento('toast').style.opacity = 1;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(
    () => (obtenerElemento('toast').style.opacity = 0),
    2800
  );
}

/*
 * Crea las 25 bolillas con posición y velocidad iniciales.
 * Math.random solo afecta al movimiento visual; la selección se realiza en core.js.
 */
function inicializarBolillas() {
  bolillas = Array.from({ length: 25 }, (_, indice) => {
    const angulo = indice * 2.39996;
    const distanciaAlCentro = 75 + Math.sqrt(indice / 24) * 87;

    return {
      n: indice + 1,
      x: 200 + Math.cos(angulo) * distanciaAlCentro,
      y: 200 + Math.sin(angulo) * distanciaAlCentro,
      vx: (Math.random() - 0.5) * 90,
      vy: (Math.random() - 0.5) * 90
    };
  });
}

/*
 * Reconstruye las 14 posiciones superiores, conservando el orden de extracción.
 */
function actualizarCasillas() {
  obtenerElemento('slots').replaceChildren(
    ...Array.from({ length: 14 }, (_, indice) => {
      const casilla = document.createElement('div');
      casilla.className = 'slot' + (numerosExtraidos[indice] ? ' filled' : '');
      casilla.textContent = formatearNumero(numerosExtraidos[indice] ?? indice + 1);
      casilla.dataset.index = formatearNumero(indice + 1);
      casilla.setAttribute(
        'aria-label',
        numerosExtraidos[indice]
          ? `Extracción ${indice + 1}: número ${numerosExtraidos[indice]}`
          : `Posición ${indice + 1}, vacía`
      );
      return casilla;
    })
  );
}

/*
 * Actualiza botones, contadores y mensajes según el estado de la sesión.
 */
function actualizarControles() {
  const extraccionIniciada = numerosExtraidos.length > 0 || extraccionEnCurso;

  for (const identificador of ['uniform', 'weighted', 'period']) {
    obtenerElemento(identificador).disabled =
      extraccionIniciada || (identificador !== 'uniform' && !historial.length);
  }

  obtenerElemento('extract').disabled =
    extraccionEnCurso || numerosExtraidos.length === 14;
  obtenerElemento('extract').querySelector('b').textContent =
    numerosExtraidos.length === 14
      ? 'COMPLETO'
      : extraccionEnCurso
        ? 'SALIENDO'
        : 'EXTRAER';
  obtenerElemento('extract').querySelector('small').textContent =
    numerosExtraidos.length === 14
      ? '14 de 14'
      : extraccionEnCurso
        ? 'espera un instante'
        : 'una bolilla';

  obtenerElemento('progress').textContent =
    `${formatearNumero(numerosExtraidos.length)} / 14`;
  obtenerElemento('remaining').textContent = `${numerosDisponibles.length} BOLILLAS`;
  obtenerElemento('machineStatus').textContent =
    numerosExtraidos.length === 14
      ? 'COMPLETADO'
      : extraccionEnCurso
        ? 'EXTRAYENDO'
        : opcionMovimientoReducido.checked
          ? 'EN ESPERA'
          : 'MEZCLANDO';

  obtenerElemento('copy').disabled = obtenerElemento('download').disabled =
    !numerosExtraidos.length || extraccionEnCurso;
  obtenerElemento('resultHint').textContent =
    numerosExtraidos.length === 14
      ? 'Combinación completa · puedes copiarla'
      : extraccionIniciada
        ? 'Continúa extrayendo una bolilla a la vez'
        : 'Pulsa el botón central para comenzar';

  lienzo.setAttribute(
    'aria-label',
    `${numerosDisponibles.length} bolillas disponibles en la tómbola`
  );
}

/*
 * Cancela la animación pendiente y crea una sesión nueva.
 * El identificador impide que una extracción anterior agregue resultados después del reinicio.
 */
function reiniciarExtraccion() {
  identificadorSesion++;

  if (animacionExtraccion) {
    animacionExtraccion.cancel();
    animacionExtraccion = null;
  }

  document.querySelectorAll('.flying-ball').forEach((evento) => evento.remove());
  extraccionEnCurso = false;
  numerosExtraidos = [];
  numerosDisponibles = Array.from({ length: 25 }, (_, indice) => indice + 1);

  inicializarBolillas();
  actualizarCasillas();
  actualizarControles();
  dibujarFrecuencias();
}

/*
 * Dibuja las frecuencias del período seleccionado.
 * La escala gráfica llega al 80 %; la referencia visual está en 56 % (14 / 25).
 */
function dibujarFrecuencias() {
  const cantidadSorteos = sorteosFiltrados.length;

  obtenerElemento('bars').replaceChildren(
    ...Array.from({ length: 25 }, (_, indice) => {
      const numero = indice + 1;
      const porcentaje = cantidadSorteos
        ? (100 * frecuencias[numero]) / cantidadSorteos
        : 0;
      const fila = document.createElement('div');
      fila.className = 'bar-row' + (numerosExtraidos.includes(numero) ? ' picked' : '');
      fila.title = `Número ${formatearNumero(numero)}: ${frecuencias[numero]} apariciones en ${cantidadSorteos} sorteos (${porcentaje.toFixed(1)} %)`;
      fila.innerHTML = `<span class="bar-num">${formatearNumero(numero)}</span><div class="bar-track"><div class="bar-fill" style="width:${(porcentaje / 80) * 100}%"></div></div><span class="bar-percent">${cantidadSorteos ? porcentaje.toFixed(1) + '%' : '—'}</span>`;
      return fila;
    })
  );
}

/*
 * Filtra el historial, recalcula las frecuencias y muestra las fechas utilizadas.
 */
function actualizarPeriodo() {
  sorteosFiltrados = filtrarSorteos(historial, obtenerElemento('period').value);
  frecuencias = calcularFrecuencias(sorteosFiltrados);

  obtenerElemento('count').textContent = sorteosFiltrados.length.toLocaleString('es-CL');
  obtenerElemento('range').textContent = sorteosFiltrados.length
    ? `${sorteosFiltrados[0].date.split('-').reverse().join('/')} — ${sorteosFiltrados.at(-1).date.split('-').reverse().join('/')}`
    : 'Sin datos';

  dibujarFrecuencias();
}

/*
 * Permite cambiar el método únicamente antes de iniciar una extracción.
 */
function cambiarModo(nuevoModo) {
  if (extraccionEnCurso || numerosExtraidos.length) {
    return;
  }

  modo = nuevoModo;

  for (const identificadorBoton of ['uniform', 'weighted']) {
    obtenerElemento(identificadorBoton).classList.toggle(
      'selected',
      identificadorBoton === nuevoModo
    );
    obtenerElemento(identificadorBoton).setAttribute(
      'aria-pressed',
      String(identificadorBoton === nuevoModo)
    );
  }

  obtenerElemento('modeLabel').textContent =
    nuevoModo === 'uniform' ? 'MODO UNIFORME' : 'MODO HISTÓRICO';
  obtenerElemento('methodText').textContent =
    nuevoModo === 'uniform'
      ? 'Cada bolilla disponible tiene la misma probabilidad de salir. Se usa aleatoriedad criptográfica del navegador.'
      : 'El peso es la cantidad de apariciones históricas. Se elige entre las bolillas restantes proporcionalmente a ese peso. No implica ventaja predictiva.';
}

/*
 * Selecciona un número, anima su salida y lo agrega a los resultados.
 * async/await permite esperar la animación sin bloquear la página.
 */
async function extraerBolilla() {
  if (extraccionEnCurso || numerosExtraidos.length >= 14) {
    return;
  }

  extraccionEnCurso = true;
  const sesionAlIniciar = identificadorSesion;
  actualizarControles();

  let numeroElegido;
  try {
    numeroElegido = seleccionarNumero(numerosDisponibles, modo, frecuencias);
  } catch (error) {
    extraccionEnCurso = false;
    actualizarControles();
    mostrarAviso('No se pudo seleccionar una bolilla. Revisa los datos.');
    return;
  }

  const bolillaElegida = bolillas.find((bolilla) => bolilla.n === numeroElegido);
  const limitesLienzo = lienzo.getBoundingClientRect();
  const limitesDestino =
    obtenerElemento('slots').children[numerosExtraidos.length].getBoundingClientRect();

  numerosDisponibles = numerosDisponibles.filter((numero) => numero !== numeroElegido);
  bolillas = bolillas.filter((numero) => numero.n !== numeroElegido);

  const elementoAnimado = document.createElement('div');
  elementoAnimado.className = 'flying-ball';
  elementoAnimado.textContent = formatearNumero(numeroElegido);

  const tamanoBolilla = (34 * limitesLienzo.width) / 400;
  elementoAnimado.style.cssText = `left:${limitesLienzo.left + (bolillaElegida.x * limitesLienzo.width) / 400 - tamanoBolilla / 2}px;top:${limitesLienzo.top + (bolillaElegida.y * limitesLienzo.height) / 400 - tamanoBolilla / 2}px;width:${tamanoBolilla}px;height:${tamanoBolilla}px;font-size:${tamanoBolilla * 0.48}px`;
  document.body.append(elementoAnimado);

  const posicionInicialX =
    limitesLienzo.left +
    (bolillaElegida.x * limitesLienzo.width) / 400 -
    tamanoBolilla / 2;
  const posicionInicialY =
    limitesLienzo.top +
    (bolillaElegida.y * limitesLienzo.height) / 400 -
    tamanoBolilla / 2;
  const desplazamientoX = limitesDestino.left - posicionInicialX;
  const desplazamientoY = limitesDestino.top - posicionInicialY;

  animacionExtraccion = elementoAnimado.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      {
        transform: `translate(${desplazamientoX * 0.35}px,${Math.min(desplazamientoY * 0.45, -80)}px) scale(1.5)`,
        opacity: 1,
        offset: 0.4
      },
      {
        transform: `translate(${desplazamientoX}px,${desplazamientoY}px) scale(${limitesDestino.width / tamanoBolilla})`,
        transformOrigin: 'top left',
        opacity: 1
      }
    ],
    {
      duration: opcionMovimientoReducido.checked ? 120 : 1050,
      easing: 'cubic-bezier(.3,.1,.2,1)',
      fill: 'forwards'
    }
  );

  try {
    await animacionExtraccion.finished;
  } catch {}
  elementoAnimado.remove();

  if (sesionAlIniciar !== identificadorSesion) {
    return;
  }

  animacionExtraccion = null;
  numerosExtraidos.push(numeroElegido);
  extraccionEnCurso = false;
  actualizarCasillas();
  actualizarControles();
  dibujarFrecuencias();

  obtenerElemento('announcement').textContent =
    `Número ${numeroElegido} extraído. ${numerosExtraidos.length} de 14.${numerosExtraidos.length === 14 ? ' Combinación completa.' : ''}`;
}

obtenerElemento('extract').addEventListener('click', extraerBolilla);

obtenerElemento('reset').addEventListener('click', () => {
  reiniciarExtraccion();
  obtenerElemento('announcement').textContent =
    'Extracción reiniciada. 25 bolillas disponibles.';
});

obtenerElemento('uniform').addEventListener('click', () => cambiarModo('uniform'));
obtenerElemento('weighted').addEventListener('click', () => cambiarModo('weighted'));
obtenerElemento('period').addEventListener('change', actualizarPeriodo);
opcionMovimientoReducido.addEventListener('change', actualizarControles);

document.addEventListener('keydown', (evento) => {
  if (
    evento.key === 'Enter' &&
    !evento.repeat &&
    !['BUTTON', 'SELECT', 'INPUT', 'A', 'TEXTAREA'].includes(
      document.activeElement.tagName
    ) &&
    !obtenerElemento('playView').hidden
  ) {
    evento.preventDefault();
    extraerBolilla();
  }
});

obtenerElemento('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(
      numerosExtraidos.map(formatearNumero).join(' · ')
    );
    mostrarAviso('Combinación copiada en orden de extracción');
  } catch {
    mostrarAviso('No se pudo copiar. Usa la descarga CSV.');
  }
});

obtenerElemento('download').addEventListener('click', () => {
  const filasCSV = [
    'posicion,numero,metodo,periodo,sorteos_referencia',
    ...numerosExtraidos.map(
      (numero, indice) =>
        `${indice + 1},${numero},${modo},${obtenerElemento('period').value},${sorteosFiltrados.length}`
    )
  ];
  const urlDescarga = URL.createObjectURL(
    new Blob(['\ufeff' + filasCSV.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  );
  const enlace = document.createElement('a');
  enlace.href = urlDescarga;
  enlace.download = 'kino_combinacion.csv';
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(urlDescarga), 1000);
});

/*
 * Alterna entre la tómbola y la información del proyecto.
 */
function cambiarVista(vista) {
  obtenerElemento('playView').hidden = vista !== 'play';
  obtenerElemento('dataView').hidden = vista !== 'data';
  document
    .querySelectorAll('.nav')
    .forEach((boton) => boton.classList.toggle('active', boton.dataset.view === vista));

  if (vista === 'play') {
    requestAnimationFrame(ajustarResolucionLienzo);
  }
}

document
  .querySelectorAll('[data-view]')
  .forEach((boton) =>
    boton.addEventListener('click', () => cambiarVista(boton.dataset.view))
  );

obtenerElemento('auditLink').addEventListener('click', () => {
  cambiarVista('data');
  window.scrollTo({
    top: 0,
    behavior: opcionMovimientoReducido.checked ? 'instant' : 'smooth'
  });
});

/*
 * Ajusta la nitidez del canvas a la pantalla.
 * Las coordenadas de la simulación siguen usando un área lógica de 400 × 400.
 */
function ajustarResolucionLienzo() {
  const escalaPantalla = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = 400 * escalaPantalla;
  lienzo.height = 400 * escalaPantalla;
  contexto.setTransform(escalaPantalla, 0, 0, escalaPantalla, 0, 0);
}

window.addEventListener('resize', ajustarResolucionLienzo);
ajustarResolucionLienzo();

let tiempoAnterior = 0;

/*
 * Bucle visual: mueve las bolillas, resuelve choques y vuelve a dibujar.
 * Las propiedades n, x, y, vx y vy significan número, posición y velocidad.
 */
function animarTombola(tiempoActual) {
  const segundosTranscurridos = Math.min(
    (tiempoActual - tiempoAnterior) / 1000 || 0.016,
    0.025
  );
  tiempoAnterior = tiempoActual;

  if (!opcionMovimientoReducido.checked && !obtenerElemento('playView').hidden) {
    for (const bolilla of bolillas) {
      const distanciaHorizontal = bolilla.x - 200;
      const distanciaVertical = bolilla.y - 200;

      bolilla.vx +=
        (-distanciaVertical * 0.13 + Math.sin(tiempoActual / 750 + bolilla.n) * 45) *
        segundosTranscurridos;
      bolilla.vy += (distanciaHorizontal * 0.13 + 65) * segundosTranscurridos;

      const velocidad = Math.hypot(bolilla.vx, bolilla.vy);
      if (velocidad > 150) {
        bolilla.vx *= 150 / velocidad;
        bolilla.vy *= 150 / velocidad;
      }

      bolilla.x += bolilla.vx * segundosTranscurridos;
      bolilla.y += bolilla.vy * segundosTranscurridos;
    }

    for (let pasada = 0; pasada < 2; pasada++) {
      for (let indiceBolilla = 0; indiceBolilla < bolillas.length; indiceBolilla++) {
        const bolilla = bolillas[indiceBolilla];

        for (
          let indiceOtraBolilla = indiceBolilla + 1;
          indiceOtraBolilla < bolillas.length;
          indiceOtraBolilla++
        ) {
          const otraBolilla = bolillas[indiceOtraBolilla];
          const distanciaHorizontal = otraBolilla.x - bolilla.x;
          const distanciaVertical = otraBolilla.y - bolilla.y;
          const distancia = Math.hypot(distanciaHorizontal, distanciaVertical) || 0.01;

          if (distancia < 35) {
            const direccionX = distanciaHorizontal / distancia;
            const direccionY = distanciaVertical / distancia;
            const separacion = (35 - distancia) / 2;

            bolilla.x -= direccionX * separacion;
            bolilla.y -= direccionY * separacion;
            otraBolilla.x += direccionX * separacion;
            otraBolilla.y += direccionY * separacion;

            const velocidadRelativa =
              (otraBolilla.vx - bolilla.vx) * direccionX +
              (otraBolilla.vy - bolilla.vy) * direccionY;

            if (velocidadRelativa < 0) {
              bolilla.vx += velocidadRelativa * direccionX * 0.85;
              bolilla.vy += velocidadRelativa * direccionY * 0.85;
              otraBolilla.vx -= velocidadRelativa * direccionX * 0.85;
              otraBolilla.vy -= velocidadRelativa * direccionY * 0.85;
            }
          }
        }

        const distanciaHorizontal = bolilla.x - 200;
        const distanciaVertical = bolilla.y - 200;
        const distancia = Math.hypot(distanciaHorizontal, distanciaVertical) || 1;
        const radioExterior = 180;

        if (distancia > radioExterior) {
          const direccionX = distanciaHorizontal / distancia;
          const direccionY = distanciaVertical / distancia;

          bolilla.x = 200 + direccionX * radioExterior;
          bolilla.y = 200 + direccionY * radioExterior;

          const velocidadEnDireccionNormal =
            bolilla.vx * direccionX + bolilla.vy * direccionY;

          if (velocidadEnDireccionNormal > 0) {
            bolilla.vx -= 1.8 * velocidadEnDireccionNormal * direccionX;
            bolilla.vy -= 1.8 * velocidadEnDireccionNormal * direccionY;
          }
        } else if (distancia < 78) {
          const direccionX = distanciaHorizontal / distancia;
          const direccionY = distanciaVertical / distancia;

          bolilla.x = 200 + direccionX * 78;
          bolilla.y = 200 + direccionY * 78;

          const velocidadEnDireccionNormal =
            bolilla.vx * direccionX + bolilla.vy * direccionY;

          if (velocidadEnDireccionNormal < 0) {
            bolilla.vx -= 1.8 * velocidadEnDireccionNormal * direccionX;
            bolilla.vy -= 1.8 * velocidadEnDireccionNormal * direccionY;
          }
        }
      }
    }
  }

  contexto.clearRect(0, 0, 400, 400);

  const brilloFondo = contexto.createRadialGradient(130, 90, 10, 200, 200, 200);
  brilloFondo.addColorStop(0, '#6b9e8610');
  brilloFondo.addColorStop(1, '#0b1f2900');
  contexto.fillStyle = brilloFondo;
  contexto.fillRect(0, 0, 400, 400);

  for (const bolilla of bolillas) {
    const degradadoBolilla = contexto.createRadialGradient(
      bolilla.x - 6,
      bolilla.y - 8,
      1,
      bolilla.x,
      bolilla.y,
      18
    );
    degradadoBolilla.addColorStop(0, '#fff2d5');
    degradadoBolilla.addColorStop(0.5, '#e9d7a8');
    degradadoBolilla.addColorStop(1, '#b6a374');

    contexto.shadowColor = '#00101080';
    contexto.shadowBlur = 8;
    contexto.shadowOffsetY = 3;
    contexto.fillStyle = degradadoBolilla;
    contexto.beginPath();
    contexto.arc(bolilla.x, bolilla.y, 17, 0, Math.PI * 2);
    contexto.fill();

    contexto.shadowBlur = 0;
    contexto.shadowOffsetY = 0;
    contexto.fillStyle = '#253830';
    contexto.font = '700 13px "DM Sans",sans-serif';
    contexto.textAlign = 'center';
    contexto.textBaseline = 'middle';
    contexto.fillText(formatearNumero(bolilla.n), bolilla.x, bolilla.y + 0.5);
  }

  requestAnimationFrame(animarTombola);
}

reiniciarExtraccion();
requestAnimationFrame(animarTombola);

fetch('historial.json')
  .then((respuesta) => {
    if (!respuesta.ok) {
      throw Error('Datos no disponibles');
    }
    return respuesta.json();
  })
  .then((respuesta) => {
    historial = respuesta;
    actualizarPeriodo();
    actualizarControles();
  })
  .catch(() => {
    obtenerElemento('count').textContent = 'No disponible';
    obtenerElemento('range').textContent = 'Error al cargar';
    obtenerElemento('bars').textContent =
      'No se pudo cargar el historial. El modo uniforme sigue disponible.';
    actualizarControles();
    mostrarAviso('Historial no disponible; puedes usar el modo uniforme.');
  });