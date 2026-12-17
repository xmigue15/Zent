/**
 * Preferencias y puente con el plugin nativo de notificaciones locales de iOS.
 * Persistencia: localStorage en una clave propia.
 */

export const STORAGE_KEY_NOTIFICACIONES = 'notificaciones.v1';
export const HORA_RECORDATORIO_PREDETERMINADA = '20:00';

const METODOS_PLUGIN = [
  'obtenerEstadoPermiso',
  'solicitarPermiso',
  'programarRecordatorio',
  'cancelarRecordatorio',
  'enviarPrueba',
  'abrirAjustes',
];

const ESTADOS_PERMISO = ['granted', 'denied', 'prompt'];
const ERROR_SIN_PLUGIN = 'Las notificaciones solo están disponibles en la app de iPhone.';

function normalizarPreferencias(datos) {
  const hora = validarHoraRecordatorio(datos && datos.hora) || HORA_RECORDATORIO_PREDETERMINADA;
  return {
    activo: Boolean(datos && datos.activo === true),
    hora,
  };
}

function normalizarEstadoPermiso(valor) {
  const estado = valor && typeof valor.estado === 'string' ? valor.estado : valor;
  return ESTADOS_PERMISO.includes(estado) ? estado : 'denied';
}

export function validarHoraRecordatorio(valor) {
  if (typeof valor !== 'string') {
    return '';
  }

  const coincidencia = /^(\d{1,2}):(\d{2})$/.exec(valor.trim());
  if (!coincidencia) {
    return '';
  }

  const hora = Number(coincidencia[1]);
  const minuto = Number(coincidencia[2]);
  if (!Number.isInteger(hora) || !Number.isInteger(minuto) || hora < 0 || hora > 23 || minuto < 0 || minuto > 59) {
    return '';
  }

  return `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`;
}

export function obtenerPreferenciasRecordatorio() {
  try {
    const crudo = localStorage.getItem(STORAGE_KEY_NOTIFICACIONES);
    if (!crudo) {
      return { activo: false, hora: HORA_RECORDATORIO_PREDETERMINADA };
    }

    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      return { activo: false, hora: HORA_RECORDATORIO_PREDETERMINADA };
    }

    return normalizarPreferencias(datos);
  } catch (error) {
    return { activo: false, hora: HORA_RECORDATORIO_PREDETERMINADA };
  }
}

export function guardarPreferenciasRecordatorio(preferencias) {
  const hora = validarHoraRecordatorio(preferencias && preferencias.hora);
  if (!hora) {
    throw new Error('La hora del recordatorio no es válida.');
  }

  const limpio = {
    activo: Boolean(preferencias && preferencias.activo === true),
    hora,
  };

  try {
    localStorage.setItem(STORAGE_KEY_NOTIFICACIONES, JSON.stringify(limpio));
  } catch (error) {
    throw new Error('No se pudo guardar la configuración del recordatorio.');
  }

  return limpio;
}

export function obtenerPluginNotificaciones() {
  try {
    const capacitor = globalThis.Capacitor;
    const plugin = capacitor && capacitor.Plugins && capacitor.Plugins.ZentNotificaciones;
    return plugin && typeof plugin === 'object' ? plugin : null;
  } catch (error) {
    return null;
  }
}

export function notificacionesNativasDisponibles() {
  const plugin = obtenerPluginNotificaciones();
  if (!plugin) {
    return false;
  }

  return METODOS_PLUGIN.every((metodo) => typeof plugin[metodo] === 'function');
}

function exigirPlugin() {
  if (!notificacionesNativasDisponibles()) {
    throw new Error(ERROR_SIN_PLUGIN);
  }

  return obtenerPluginNotificaciones();
}

export async function obtenerEstadoPermisoNotificaciones() {
  const plugin = obtenerPluginNotificaciones();
  if (!plugin || !notificacionesNativasDisponibles()) {
    return 'unsupported';
  }

  const resultado = await plugin.obtenerEstadoPermiso();
  return normalizarEstadoPermiso(resultado);
}

export async function solicitarPermisoNotificaciones() {
  const plugin = exigirPlugin();
  const resultado = await plugin.solicitarPermiso();
  return normalizarEstadoPermiso(resultado);
}

export async function programarRecordatorioDiario(hora) {
  const horaValida = validarHoraRecordatorio(hora);
  if (!horaValida) {
    throw new Error('La hora del recordatorio no es válida.');
  }

  const plugin = exigirPlugin();
  const [horas, minutos] = horaValida.split(':').map(Number);
  await plugin.programarRecordatorio({ hora: horas, minuto: minutos });
  return horaValida;
}

export async function cancelarRecordatorioDiario() {
  const plugin = exigirPlugin();
  await plugin.cancelarRecordatorio();
}

export async function enviarNotificacionPrueba() {
  const plugin = exigirPlugin();
  await plugin.enviarPrueba();
}

export async function abrirAjustesNotificaciones() {
  const plugin = exigirPlugin();
  await plugin.abrirAjustes();
}
