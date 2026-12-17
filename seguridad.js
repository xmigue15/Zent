/**
 * Preferencias y puente con el plugin nativo de bloqueo con Face ID de iOS.
 * Persistencia: localStorage en una clave propia del dispositivo.
 */

export const STORAGE_KEY_SEGURIDAD = 'seguridad.v1';

const METODOS_PLUGIN = ['obtenerEstado', 'autenticar'];
const BIOMETRIAS_VALIDAS = ['faceID', 'touchID', 'none', 'unknown'];
const ERROR_SIN_PLUGIN = 'Face ID solo está disponible en la app de iPhone.';
const MOTIVO_PREDETERMINADO = 'Desbloquea Zent para ver tus finanzas.';

function normalizarPreferencias(datos) {
  return {
    faceIdActivo: Boolean(datos && datos.faceIdActivo === true),
  };
}

export function obtenerPreferenciasSeguridad() {
  try {
    const crudo = localStorage.getItem(STORAGE_KEY_SEGURIDAD);
    if (!crudo) {
      return { faceIdActivo: false };
    }

    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      return { faceIdActivo: false };
    }

    return normalizarPreferencias(datos);
  } catch (error) {
    return { faceIdActivo: false };
  }
}

export function guardarPreferenciasSeguridad(preferencias) {
  const limpio = normalizarPreferencias(preferencias);

  try {
    localStorage.setItem(STORAGE_KEY_SEGURIDAD, JSON.stringify(limpio));
  } catch (error) {
    throw new Error('No se pudo guardar la configuración del bloqueo con Face ID.');
  }

  return limpio;
}

export function obtenerPluginSeguridad() {
  try {
    const capacitor = globalThis.Capacitor;
    const plugin = capacitor && capacitor.Plugins && capacitor.Plugins.ZentSeguridad;
    return plugin && typeof plugin === 'object' ? plugin : null;
  } catch (error) {
    return null;
  }
}

export function seguridadNativaDisponible() {
  const plugin = obtenerPluginSeguridad();
  if (!plugin) {
    return false;
  }

  return METODOS_PLUGIN.every((metodo) => typeof plugin[metodo] === 'function');
}

function exigirPlugin() {
  if (!seguridadNativaDisponible()) {
    throw new Error(ERROR_SIN_PLUGIN);
  }

  return obtenerPluginSeguridad();
}

export async function consultarEstadoBiometria() {
  const plugin = obtenerPluginSeguridad();
  if (!plugin || !seguridadNativaDisponible()) {
    return {
      disponible: false,
      biometria: 'unsupported',
      motivo: ERROR_SIN_PLUGIN,
    };
  }

  const resultado = await plugin.obtenerEstado();
  const datos = resultado && typeof resultado === 'object' ? resultado : {};
  const biometria = BIOMETRIAS_VALIDAS.includes(datos.biometria) ? datos.biometria : 'unknown';

  return {
    disponible: datos.disponible === true,
    biometria,
    motivo: typeof datos.motivo === 'string' ? datos.motivo : '',
  };
}

export async function autenticarConFaceId(motivo = MOTIVO_PREDETERMINADO) {
  const plugin = exigirPlugin();
  const texto = typeof motivo === 'string' && motivo.trim() ? motivo.trim() : MOTIVO_PREDETERMINADO;
  const resultado = await plugin.autenticar({ motivo: texto });
  return !(resultado && resultado.autenticado === false);
}

export function esCancelacionFaceId(error) {
  if (!error) {
    return false;
  }

  const codigo = error.code || error.codigo || '';
  return codigo === 'CANCELADO' || codigo === 'USER_CANCELED' || error.name === 'AbortError';
}
