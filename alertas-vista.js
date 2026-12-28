/**
 * Sección de Ajustes para activar los avisos de presupuestos y recurrentes.
 * La preferencia vive en notificaciones.v1 y la lógica de avisos en alertas.js.
 */

import {
  alertasNativasDisponibles,
  obtenerEstadoPermisoNotificaciones,
  obtenerPreferenciasRecordatorio,
  guardarPreferenciasRecordatorio,
  solicitarPermisoNotificaciones,
  abrirAjustesNotificaciones,
} from './notificaciones.js';
import { procesarAlertasPresupuestos, procesarAlertasMetas, manejarErrorAvisos } from './alertas.js';

const ajustesAlertasActivo = document.querySelector('#ajustes-alertas-activo');
const ajustesAlertasResumen = document.querySelector('#ajustes-alertas-resumen');
const botonAbrirAjustesAlertas = document.querySelector('#ajustes-alertas-abrir-ajustes');
const ajustesAlertasMensaje = document.querySelector('#ajustes-alertas-mensaje');

let dialogoAjustes = null;
let inicializada = false;
let preferenciasAlertas = obtenerPreferenciasRecordatorio();
let procesandoAlertas = false;
let permisoAlertas = 'unsupported';

function obtenerMensajeErrorAlertas(error) {
  const mensaje = error && typeof error.message === 'string' ? error.message.trim() : '';
  return mensaje || 'No se pudo actualizar la configuración de avisos.';
}

function mostrarMensajeAlertas(texto = '', esError = false) {
  ajustesAlertasMensaje.textContent = texto;
  ajustesAlertasMensaje.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function sincronizarControlesAlertas() {
  const nativo = alertasNativasDisponibles();
  preferenciasAlertas = obtenerPreferenciasRecordatorio();
  ajustesAlertasActivo.checked = nativo ? preferenciasAlertas.alertasActivas : false;
  if (!nativo) {
    permisoAlertas = 'unsupported';
  }
}

function actualizarControlesAlertas() {
  const nativo = alertasNativasDisponibles();
  const activo = preferenciasAlertas.alertasActivas;
  let resumen = 'Desactivado';

  if (!nativo) {
    resumen = 'Solo disponible en la app de iPhone';
  } else if (procesandoAlertas) {
    resumen = 'Comprobando…';
  } else if (activo) {
    resumen =
      permisoAlertas === 'denied'
        ? 'Permiso desactivado en Ajustes de iOS'
        : 'Activados';
  }

  ajustesAlertasResumen.textContent = resumen;
  ajustesAlertasActivo.disabled = !nativo || procesandoAlertas;
  botonAbrirAjustesAlertas.hidden = !nativo || permisoAlertas !== 'denied';
}

async function refrescarPermisoAlertas() {
  if (!alertasNativasDisponibles()) {
    permisoAlertas = 'unsupported';
    actualizarControlesAlertas();
    return 'unsupported';
  }

  try {
    permisoAlertas = await obtenerEstadoPermisoNotificaciones();
  } catch (error) {
    // Se conserva el último estado conocido.
  }

  actualizarControlesAlertas();
  return permisoAlertas;
}

export function inicializarAlertasAjustes() {
  sincronizarControlesAlertas();
  mostrarMensajeAlertas('');
  actualizarControlesAlertas();
  if (alertasNativasDisponibles()) {
    refrescarPermisoAlertas();
  }
}

export function limpiarAlertasAjustes() {
  mostrarMensajeAlertas('');
}

async function manejarCambioAlertasActivo() {
  if (procesandoAlertas) {
    ajustesAlertasActivo.checked = preferenciasAlertas.alertasActivas;
    return;
  }

  if (!alertasNativasDisponibles()) {
    ajustesAlertasActivo.checked = false;
    actualizarControlesAlertas();
    return;
  }

  const activar = ajustesAlertasActivo.checked;
  procesandoAlertas = true;
  mostrarMensajeAlertas('');
  actualizarControlesAlertas();

  try {
    if (activar) {
      let permiso = await obtenerEstadoPermisoNotificaciones();
      if (permiso === 'prompt') {
        permiso = await solicitarPermisoNotificaciones();
      }
      permisoAlertas = permiso;

      if (permiso !== 'granted') {
        ajustesAlertasActivo.checked = false;
        mostrarMensajeAlertas(
          'Activa las notificaciones para Zent en los Ajustes de iOS.',
          true
        );
        return;
      }

      preferenciasAlertas = guardarPreferenciasRecordatorio({
        ...obtenerPreferenciasRecordatorio(),
        alertasActivas: true,
      });
      ajustesAlertasActivo.checked = true;
      mostrarMensajeAlertas('Avisos automáticos activados.');
      procesarAlertasPresupuestos().catch(manejarErrorAvisos);
      procesarAlertasMetas().catch(manejarErrorAvisos);
    } else {
      preferenciasAlertas = guardarPreferenciasRecordatorio({
        ...obtenerPreferenciasRecordatorio(),
        alertasActivas: false,
      });
      ajustesAlertasActivo.checked = false;
      mostrarMensajeAlertas('Avisos automáticos desactivados.');
    }
  } catch (error) {
    ajustesAlertasActivo.checked = preferenciasAlertas.alertasActivas;
    mostrarMensajeAlertas(obtenerMensajeErrorAlertas(error), true);
  } finally {
    procesandoAlertas = false;
    actualizarControlesAlertas();
  }
}

async function manejarAbrirAjustesAlertas() {
  try {
    await abrirAjustesNotificaciones();
  } catch (error) {
    mostrarMensajeAlertas(obtenerMensajeErrorAlertas(error), true);
  }
}

export function inicializarVistaAlertas({ dialogoAjustes: dialogo } = {}) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  dialogoAjustes = dialogo || null;

  ajustesAlertasActivo.addEventListener('change', manejarCambioAlertasActivo);
  botonAbrirAjustesAlertas.addEventListener('click', manejarAbrirAjustesAlertas);

  document.addEventListener('visibilitychange', () => {
    if (
      !document.hidden &&
      dialogoAjustes &&
      dialogoAjustes.open &&
      !dialogoAjustes.classList.contains('cerrando')
    ) {
      refrescarPermisoAlertas();
    }
  });

  sincronizarControlesAlertas();
  actualizarControlesAlertas();
}
