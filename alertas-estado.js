/**
 * Estado local, cola y helpers de los avisos automáticos de Zent.
 * Se guarda en localStorage para no repetir avisos ya enviados.
 */

import {
  alertasNativasDisponibles,
  obtenerEstadoPermisoNotificaciones,
} from './notificaciones.js';

export const STORAGE_KEY_ALERTAS = 'alertas.v1';

let colaAlertas = Promise.resolve();

function estadoVacio() {
  return { presupuestos: {}, recurrentes: {}, metas: { completadas: {}, fechas: {} } };
}

export function leerEstadoAlertas() {
  try {
    const crudo = localStorage.getItem(STORAGE_KEY_ALERTAS);
    if (!crudo) {
      return estadoVacio();
    }

    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      return estadoVacio();
    }

    const estado = estadoVacio();

    if (datos.presupuestos && typeof datos.presupuestos === 'object' && !Array.isArray(datos.presupuestos)) {
      for (const [clave, valor] of Object.entries(datos.presupuestos)) {
        const nivel = Number(valor);
        if ((nivel === 80 || nivel === 100) && typeof clave === 'string') {
          estado.presupuestos[clave] = nivel;
        }
      }
    }

    if (datos.recurrentes && typeof datos.recurrentes === 'object' && !Array.isArray(datos.recurrentes)) {
      for (const [clave, valor] of Object.entries(datos.recurrentes)) {
        if (valor === true && typeof clave === 'string') {
          estado.recurrentes[clave] = true;
        }
      }
    }

    if (datos.metas && typeof datos.metas === 'object' && !Array.isArray(datos.metas)) {
      for (const campo of ['completadas', 'fechas']) {
        const origen = datos.metas[campo];
        if (origen && typeof origen === 'object' && !Array.isArray(origen)) {
          for (const [clave, valor] of Object.entries(origen)) {
            if (typeof clave === 'string' && valor === true) {
              estado.metas[campo][clave] = true;
            }
          }
        }
      }
    }

  return estado;
  } catch (error) {
    return estadoVacio();
  }
}

export function guardarEstadoAlertas(estado) {
  try {
    localStorage.setItem(STORAGE_KEY_ALERTAS, JSON.stringify(estado));
  } catch (error) {
    console.error('Zent: no se pudo guardar el estado de los avisos.', error);
  }
}

export function limpiarEstadoAlertas() {
  try {
    localStorage.removeItem(STORAGE_KEY_ALERTAS);
  } catch (error) {
    console.error('Zent: no se pudo limpiar el estado de los avisos.', error);
  }
}

export function encolarAlerta(tarea) {
  const resultado = colaAlertas.then(tarea, tarea);
  colaAlertas = resultado.catch(() => {});
  return resultado;
}

export function claveMes(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${anio}-${mes}`;
}

export function sanitizarIdAlerta(texto) {
  const limpio = String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return limpio.slice(0, 48) || 'elemento';
}

export async function permisoConcedidoParaAlertas() {
  if (!alertasNativasDisponibles()) {
    return false;
  }

  try {
    const permiso = await obtenerEstadoPermisoNotificaciones();
    return permiso === 'granted';
  } catch (error) {
    console.error('Zent: no se pudo comprobar el permiso de notificaciones para los avisos.', error);
    return false;
  }
}
