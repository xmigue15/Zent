/**
 * Pantalla de bloqueo opcional con Face ID y su interruptor en Ajustes.
 * La persistencia y el plugin nativo viven en seguridad.js.
 */

import {
  obtenerPreferenciasSeguridad,
  guardarPreferenciasSeguridad,
  seguridadNativaDisponible,
  consultarEstadoBiometria,
  autenticarConFaceId,
  esCancelacionFaceId,
} from './seguridad.js';

const dialogoBloqueo = document.querySelector('#dialogo-bloqueo');
const bloqueoTitulo = document.querySelector('#bloqueo-titulo');
const bloqueoMensaje = document.querySelector('#bloqueo-mensaje');
const botonDesbloquearFaceId = document.querySelector('#boton-desbloquear-faceid');
const ajustesFaceIdActivo = document.querySelector('#ajustes-faceid-activo');
const ajustesFaceIdResumen = document.querySelector('#ajustes-faceid-resumen');
const ajustesFaceIdMensaje = document.querySelector('#ajustes-faceid-mensaje');

let preferenciasSeguridad = obtenerPreferenciasSeguridad();
let bloqueoFaceIdActivo = false;
let autenticacionFaceIdEnCurso = false;
let ajustesFaceIdProcesando = false;
let inicializada = false;

function mostrarMensajeBloqueoFaceId(texto = '', esError = false) {
  if (!bloqueoMensaje) {
    return;
  }
  bloqueoMensaje.textContent = texto;
  bloqueoMensaje.classList.toggle('bloqueo-mensaje-error', Boolean(esError && texto));
}

function actualizarBotonDesbloqueoFaceId() {
  if (!botonDesbloquearFaceId) {
    return;
  }
  botonDesbloquearFaceId.disabled = autenticacionFaceIdEnCurso;
  botonDesbloquearFaceId.textContent = autenticacionFaceIdEnCurso
    ? 'Comprobando…'
    : 'Desbloquear con Face ID';
}

function mostrarPantallaBloqueo() {
  if (!dialogoBloqueo) {
    return;
  }

  bloqueoFaceIdActivo = true;
  document.documentElement.classList.add('bloqueo-faceid-activo');
  document.body.classList.add('bloqueo-faceid-activo');
  if (!dialogoBloqueo.open) {
    dialogoBloqueo.showModal();
    if (bloqueoTitulo) {
      bloqueoTitulo.focus({ preventScroll: true });
    }
  }
  actualizarBotonDesbloqueoFaceId();
}

function desbloquearAplicacion() {
  bloqueoFaceIdActivo = false;
  document.documentElement.classList.remove('bloqueo-faceid-activo');
  document.body.classList.remove('bloqueo-faceid-activo');
  if (dialogoBloqueo && dialogoBloqueo.open) {
    dialogoBloqueo.close('desbloqueado');
  }
  mostrarMensajeBloqueoFaceId('');
  actualizarBotonDesbloqueoFaceId();
}

async function solicitarDesbloqueoFaceId() {
  if (!bloqueoFaceIdActivo || autenticacionFaceIdEnCurso || document.hidden) {
    return;
  }

  if (!seguridadNativaDisponible()) {
    mostrarMensajeBloqueoFaceId('Face ID solo está disponible en la app de iPhone.', true);
    return;
  }

  autenticacionFaceIdEnCurso = true;
  mostrarMensajeBloqueoFaceId('');
  actualizarBotonDesbloqueoFaceId();

  try {
    await autenticarConFaceId('Desbloquea Zent para ver tus finanzas.');
    if (bloqueoFaceIdActivo) {
      desbloquearAplicacion();
    }
  } catch (error) {
    if (esCancelacionFaceId(error)) {
      mostrarMensajeBloqueoFaceId('Desbloqueo cancelado. Toca el botón para intentarlo de nuevo.', false);
    } else {
      mostrarMensajeBloqueoFaceId(
        (error && error.message) || 'No se pudo verificar tu identidad. Inténtalo de nuevo.',
        true
      );
    }
  } finally {
    autenticacionFaceIdEnCurso = false;
    actualizarBotonDesbloqueoFaceId();
  }
}

function mostrarMensajeFaceIdAjustes(texto = '', esError = false) {
  if (!ajustesFaceIdMensaje) {
    return;
  }
  ajustesFaceIdMensaje.textContent = texto;
  ajustesFaceIdMensaje.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function sincronizarControlesFaceId() {
  if (!ajustesFaceIdActivo) {
    return;
  }

  const nativo = seguridadNativaDisponible();
  if (!ajustesFaceIdProcesando) {
    ajustesFaceIdActivo.checked = nativo && preferenciasSeguridad.faceIdActivo;
  }
  ajustesFaceIdActivo.disabled = !nativo || ajustesFaceIdProcesando;

  if (!ajustesFaceIdResumen) {
    return;
  }

  if (!nativo) {
    ajustesFaceIdResumen.textContent = 'Solo disponible en la app de iPhone';
  } else if (ajustesFaceIdProcesando) {
    ajustesFaceIdResumen.textContent = 'Comprobando…';
  } else {
    ajustesFaceIdResumen.textContent = preferenciasSeguridad.faceIdActivo ? 'Activado' : 'Desactivado';
  }
}

export function inicializarFaceIdAjustes() {
  preferenciasSeguridad = obtenerPreferenciasSeguridad();
  ajustesFaceIdProcesando = false;
  mostrarMensajeFaceIdAjustes('');
  sincronizarControlesFaceId();
}

export function limpiarFaceIdAjustes() {
  ajustesFaceIdProcesando = false;
  mostrarMensajeFaceIdAjustes('');
  sincronizarControlesFaceId();
}

async function manejarCambioFaceIdAjustes() {
  if (!ajustesFaceIdActivo || ajustesFaceIdProcesando) {
    return;
  }

  if (!seguridadNativaDisponible()) {
    sincronizarControlesFaceId();
    mostrarMensajeFaceIdAjustes('Face ID solo está disponible en la app de iPhone.', true);
    return;
  }

  if (autenticacionFaceIdEnCurso) {
    sincronizarControlesFaceId();
    return;
  }

  const quiereActivar = ajustesFaceIdActivo.checked;
  ajustesFaceIdProcesando = true;
  autenticacionFaceIdEnCurso = true;
  sincronizarControlesFaceId();
  mostrarMensajeFaceIdAjustes('');

  try {
    if (quiereActivar) {
      const estado = await consultarEstadoBiometria();
      if (!estado.disponible) {
        throw new Error(estado.motivo || 'Face ID no está disponible en este dispositivo.');
      }
    }

    const motivo = quiereActivar
      ? 'Activa el bloqueo de Zent con Face ID.'
      : 'Confirma tu identidad para desactivar el bloqueo con Face ID.';
    await autenticarConFaceId(motivo);

    preferenciasSeguridad = guardarPreferenciasSeguridad({ faceIdActivo: quiereActivar });
    mostrarMensajeFaceIdAjustes(
      quiereActivar
        ? 'Bloqueo con Face ID activado. Se pedirá al abrir o volver a la app.'
        : 'Bloqueo con Face ID desactivado.',
      false
    );
  } catch (error) {
    if (esCancelacionFaceId(error)) {
      mostrarMensajeFaceIdAjustes(
        quiereActivar ? 'Activación cancelada.' : 'Desactivación cancelada.',
        false
      );
    } else {
      mostrarMensajeFaceIdAjustes(
        (error && error.message) || 'No se pudo verificar tu identidad. Inténtalo de nuevo.',
        true
      );
    }
  } finally {
    autenticacionFaceIdEnCurso = false;
    ajustesFaceIdProcesando = false;
    sincronizarControlesFaceId();
  }
}

function iniciarBloqueoFaceIdAlCargar() {
  preferenciasSeguridad = obtenerPreferenciasSeguridad();
  sincronizarControlesFaceId();

  if (!preferenciasSeguridad.faceIdActivo || !seguridadNativaDisponible()) {
    document.documentElement.classList.remove('bloqueo-faceid-activo');
    document.body.classList.remove('bloqueo-faceid-activo');
    return;
  }

  mostrarPantallaBloqueo();
  solicitarDesbloqueoFaceId();
}

export function inicializarVistaFaceId() {
  if (inicializada) {
    return;
  }
  inicializada = true;

  if (botonDesbloquearFaceId) {
    botonDesbloquearFaceId.addEventListener('click', () => {
      solicitarDesbloqueoFaceId();
    });
  }

  if (dialogoBloqueo) {
    dialogoBloqueo.addEventListener('cancel', (evento) => {
      evento.preventDefault();
    });
    dialogoBloqueo.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
      }
    });
  }

  if (ajustesFaceIdActivo) {
    ajustesFaceIdActivo.addEventListener('change', manejarCambioFaceIdAjustes);
  }

  document.addEventListener('visibilitychange', () => {
    if (!preferenciasSeguridad.faceIdActivo || !seguridadNativaDisponible()) {
      return;
    }

    if (document.hidden) {
      if (!autenticacionFaceIdEnCurso && !bloqueoFaceIdActivo) {
        mostrarMensajeBloqueoFaceId('');
        mostrarPantallaBloqueo();
      }
      return;
    }

    if (bloqueoFaceIdActivo && !autenticacionFaceIdEnCurso) {
      solicitarDesbloqueoFaceId();
    }
  });

  iniciarBloqueoFaceIdAlCargar();
}
