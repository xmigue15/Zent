/**
 * Pantalla de Recordatorio diario dentro de Ajustes.
 * La persistencia y el plugin nativo viven en notificaciones.js.
 */

import {
  HORA_RECORDATORIO_PREDETERMINADA,
  validarHoraRecordatorio,
  obtenerPreferenciasRecordatorio,
  guardarPreferenciasRecordatorio,
  notificacionesNativasDisponibles,
  obtenerEstadoPermisoNotificaciones,
  solicitarPermisoNotificaciones,
  programarRecordatorioDiario,
  cancelarRecordatorioDiario,
  enviarNotificacionPrueba,
  abrirAjustesNotificaciones,
} from './notificaciones.js';

const ajustesRecordatorioActivo = document.querySelector('#ajustes-recordatorio-activo');
const ajustesRecordatorioHora = document.querySelector('#ajustes-recordatorio-hora');
const ajustesRecordatorioResumen = document.querySelector('#ajustes-recordatorio-resumen');
const botonProbarRecordatorio = document.querySelector('#ajustes-recordatorio-probar');
const botonAbrirAjustesNotificaciones = document.querySelector(
  '#ajustes-recordatorio-abrir-ajustes'
);
const ajustesRecordatorioMensaje = document.querySelector('#ajustes-recordatorio-mensaje');

let dialogoAjustes = null;
let inicializada = false;
let ajustesRecordatorioPreferencias = obtenerPreferenciasRecordatorio();
let ajustesRecordatorioProcesando = false;
let ajustesRecordatorioPermiso = 'unsupported';

function obtenerMensajeErrorRecordatorio(error) {
  const mensaje = error && typeof error.message === 'string' ? error.message.trim() : '';
  return mensaje || 'No se pudo actualizar el recordatorio. Inténtalo de nuevo.';
}

function mostrarMensajeRecordatorio(texto = '', esError = false) {
  ajustesRecordatorioMensaje.textContent = texto;
  ajustesRecordatorioMensaje.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function sincronizarControlesRecordatorio() {
  const nativo = notificacionesNativasDisponibles();
  ajustesRecordatorioPreferencias = obtenerPreferenciasRecordatorio();
  ajustesRecordatorioHora.value = ajustesRecordatorioPreferencias.hora;
  ajustesRecordatorioActivo.checked = nativo ? ajustesRecordatorioPreferencias.activo : false;
  if (!nativo) {
    ajustesRecordatorioPermiso = 'unsupported';
  }
}

function actualizarControlesRecordatorio() {
  const nativo = notificacionesNativasDisponibles();
  const { activo, hora } = ajustesRecordatorioPreferencias;
  let resumen = 'Desactivado';

  if (!nativo) {
    resumen = 'Solo disponible en la app de iPhone';
  } else if (activo) {
    resumen =
      ajustesRecordatorioPermiso === 'denied'
        ? 'Permiso desactivado en Ajustes de iOS'
        : `Todos los días a las ${hora}`;
  }

  ajustesRecordatorioResumen.textContent = resumen;

  const bloqueado = !nativo || ajustesRecordatorioProcesando;
  ajustesRecordatorioActivo.disabled = bloqueado;
  ajustesRecordatorioHora.disabled = bloqueado;
  botonProbarRecordatorio.disabled = bloqueado;
  botonAbrirAjustesNotificaciones.hidden = !nativo || ajustesRecordatorioPermiso !== 'denied';
}

async function refrescarPermisoRecordatorio() {
  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioPermiso = 'unsupported';
    actualizarControlesRecordatorio();
    return 'unsupported';
  }

  try {
    ajustesRecordatorioPermiso = await obtenerEstadoPermisoNotificaciones();
    if (ajustesRecordatorioPermiso === 'granted' && ajustesRecordatorioPreferencias.activo) {
      try {
        await programarRecordatorioDiario(ajustesRecordatorioPreferencias.hora);
      } catch (errorProgramar) {
        console.error('Zent: no se pudo programar el recordatorio diario.', errorProgramar);
      }
    }
  } catch (error) {
    console.error('Zent: no se pudo comprobar el permiso de notificaciones.', error);
    // Se conserva el último estado conocido y se reintenta en la siguiente acción.
  }

  actualizarControlesRecordatorio();
  return ajustesRecordatorioPermiso;
}

async function asegurarPermisoRecordatorio() {
  let permiso = await obtenerEstadoPermisoNotificaciones();
  if (permiso === 'prompt') {
    permiso = await solicitarPermisoNotificaciones();
  }

  ajustesRecordatorioPermiso = permiso;
  actualizarControlesRecordatorio();
  return permiso;
}

export function inicializarRecordatorioAjustes() {
  sincronizarControlesRecordatorio();
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();
  if (notificacionesNativasDisponibles()) {
    refrescarPermisoRecordatorio();
  }
}

export function limpiarRecordatorioAjustes() {
  mostrarMensajeRecordatorio('');
}

async function manejarCambioRecordatorioActivo() {
  if (ajustesRecordatorioProcesando) {
    ajustesRecordatorioActivo.checked = ajustesRecordatorioPreferencias.activo;
    return;
  }

  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioActivo.checked = false;
    actualizarControlesRecordatorio();
    return;
  }

  const activar = ajustesRecordatorioActivo.checked;
  ajustesRecordatorioProcesando = true;
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();

  try {
    if (activar) {
      const permiso = await asegurarPermisoRecordatorio();
      if (permiso !== 'granted') {
        ajustesRecordatorioActivo.checked = false;
        mostrarMensajeRecordatorio('Activa las notificaciones para Zent en los Ajustes de iOS.', true);
        return;
      }

      const hora =
        validarHoraRecordatorio(ajustesRecordatorioHora.value) || HORA_RECORDATORIO_PREDETERMINADA;
      ajustesRecordatorioHora.value = hora;
      await programarRecordatorioDiario(hora);
      ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: true, hora });
      ajustesRecordatorioActivo.checked = true;
      mostrarMensajeRecordatorio(`Recordatorio activado para las ${hora}.`);
    } else {
      await cancelarRecordatorioDiario();
      const hora =
        validarHoraRecordatorio(ajustesRecordatorioHora.value) || ajustesRecordatorioPreferencias.hora;
      ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: false, hora });
      ajustesRecordatorioActivo.checked = false;
      mostrarMensajeRecordatorio('Recordatorio desactivado.');
    }
  } catch (error) {
    if (activar) {
      ajustesRecordatorioActivo.checked = false;
      try {
        await cancelarRecordatorioDiario();
      } catch (errorCancelar) {
        console.error('Zent: no se pudo cancelar el recordatorio tras un error.', errorCancelar);
      }
    } else {
      ajustesRecordatorioActivo.checked = ajustesRecordatorioPreferencias.activo;
      try {
        await programarRecordatorioDiario(ajustesRecordatorioPreferencias.hora);
      } catch (errorProgramar) {
        console.error('Zent: no se pudo restaurar el recordatorio tras un error.', errorProgramar);
      }
    }
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  } finally {
    ajustesRecordatorioProcesando = false;
    actualizarControlesRecordatorio();
  }
}

async function manejarCambioHoraRecordatorio() {
  if (ajustesRecordatorioProcesando) {
    ajustesRecordatorioHora.value = ajustesRecordatorioPreferencias.hora;
    return;
  }

  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioHora.value = ajustesRecordatorioPreferencias.hora;
    actualizarControlesRecordatorio();
    return;
  }

  const horaAnterior = ajustesRecordatorioPreferencias.hora;
  const hora = validarHoraRecordatorio(ajustesRecordatorioHora.value);
  if (!hora) {
    ajustesRecordatorioHora.value = horaAnterior;
    mostrarMensajeRecordatorio('Elige una hora válida para el recordatorio.', true);
    return;
  }

  if (!ajustesRecordatorioPreferencias.activo) {
    try {
      ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: false, hora });
      ajustesRecordatorioHora.value = hora;
      mostrarMensajeRecordatorio(`Hora guardada: ${hora}.`);
    } catch (error) {
      ajustesRecordatorioHora.value = horaAnterior;
      mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
    }
    actualizarControlesRecordatorio();
    return;
  }

  ajustesRecordatorioProcesando = true;
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();

  try {
    const permiso = await asegurarPermisoRecordatorio();
    if (permiso !== 'granted') {
      ajustesRecordatorioHora.value = horaAnterior;
      mostrarMensajeRecordatorio('Activa las notificaciones para Zent en los Ajustes de iOS.', true);
      return;
    }

    await programarRecordatorioDiario(hora);
    ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: true, hora });
    ajustesRecordatorioHora.value = hora;
    mostrarMensajeRecordatorio(`Recordatorio actualizado a las ${hora}.`);
  } catch (error) {
    ajustesRecordatorioHora.value = horaAnterior;
    try {
      await programarRecordatorioDiario(horaAnterior);
    } catch (errorRestaurar) {
      console.error('Zent: no se pudo restaurar la hora anterior del recordatorio.', errorRestaurar);
    }
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  } finally {
    ajustesRecordatorioProcesando = false;
    actualizarControlesRecordatorio();
  }
}

async function probarNotificacionRecordatorio() {
  if (ajustesRecordatorioProcesando) {
    return;
  }

  if (!notificacionesNativasDisponibles()) {
    mostrarMensajeRecordatorio('Las notificaciones solo están disponibles en la app de iPhone.', true);
    return;
  }

  ajustesRecordatorioProcesando = true;
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();

  try {
    const permiso = await asegurarPermisoRecordatorio();
    if (permiso !== 'granted') {
      mostrarMensajeRecordatorio('Activa las notificaciones para Zent en los Ajustes de iOS.', true);
      return;
    }

    await enviarNotificacionPrueba();
    mostrarMensajeRecordatorio('Te enviaremos una notificación de prueba en unos segundos.');
  } catch (error) {
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  } finally {
    ajustesRecordatorioProcesando = false;
    actualizarControlesRecordatorio();
  }
}

async function manejarAbrirAjustesRecordatorio() {
  try {
    await abrirAjustesNotificaciones();
  } catch (error) {
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  }
}

async function sincronizarRecordatorioAlIniciar() {
  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioPermiso = 'unsupported';
    actualizarControlesRecordatorio();
    return;
  }

  try {
    const permiso = await obtenerEstadoPermisoNotificaciones();
    ajustesRecordatorioPermiso = permiso;
    if (permiso === 'granted' && ajustesRecordatorioPreferencias.activo) {
      await programarRecordatorioDiario(ajustesRecordatorioPreferencias.hora);
    }
  } catch (error) {
    console.error('Zent: no se pudo programar el recordatorio al iniciar.', error);
  }

  actualizarControlesRecordatorio();
}

export function inicializarVistaRecordatorio({ dialogoAjustes: dialogo } = {}) {
  if (inicializada) {
    return;
  }
  inicializada = true;
  dialogoAjustes = dialogo || null;

  ajustesRecordatorioActivo.addEventListener('change', manejarCambioRecordatorioActivo);
  ajustesRecordatorioHora.addEventListener('change', manejarCambioHoraRecordatorio);
  botonProbarRecordatorio.addEventListener('click', probarNotificacionRecordatorio);
  botonAbrirAjustesNotificaciones.addEventListener('click', manejarAbrirAjustesRecordatorio);

  document.addEventListener('visibilitychange', () => {
    if (
      !document.hidden &&
      dialogoAjustes &&
      dialogoAjustes.open &&
      !dialogoAjustes.classList.contains('cerrando')
    ) {
      refrescarPermisoRecordatorio();
    }
  });

  sincronizarControlesRecordatorio();
  actualizarControlesRecordatorio();
  sincronizarRecordatorioAlIniciar();
}
