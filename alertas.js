/**
 * Avisos locales de presupuestos, movimientos recurrentes y metas.
 * Deduplica avisos en localStorage para no repetirlos en cada renderizado.
 */

import { obtenerMovimientos } from './expenses.js';
import { obtenerCategorias } from './categorias.js';
import { calcularPresupuestosDelMes } from './presupuestos.js';
import {
  alertasNativasDisponibles,
  obtenerEstadoPermisoNotificaciones,
  obtenerPreferenciasRecordatorio,
  enviarNotificacionAlerta,
} from './notificaciones.js';
import { formatearMonto } from './formato.js';
import { nombreVisibleBanco } from './bancos-ui.js';
import { obtenerMetas, calcularAporteSugeridoMeta } from './metas.js';

export const STORAGE_KEY_ALERTAS = 'alertas.v1';

let colaAlertas = Promise.resolve();
let procesandoAlertasPresupuestos = false;
let procesandoAlertasMetas = false;

function estadoVacio() {
  return { presupuestos: {}, recurrentes: {}, metas: { completadas: {}, fechas: {} } };
}

function leerEstadoAlertas() {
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

function guardarEstadoAlertas(estado) {
  try {
    localStorage.setItem(STORAGE_KEY_ALERTAS, JSON.stringify(estado));
  } catch (error) {
    // Si no se puede guardar, la próxima comprobación podría repetir el aviso.
  }
}

export function limpiarEstadoAlertas() {
  try {
    localStorage.removeItem(STORAGE_KEY_ALERTAS);
  } catch (error) {
    // Sin acción.
  }
}

function encolarAlerta(tarea) {
  const resultado = colaAlertas.then(tarea, tarea);
  colaAlertas = resultado.catch(() => {});
  return resultado;
}

function claveMes(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  return `${anio}-${mes}`;
}

function sanitizarIdAlerta(texto) {
  const limpio = String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return limpio.slice(0, 48) || 'elemento';
}

async function permisoConcedidoParaAlertas() {
  if (!alertasNativasDisponibles()) {
    return false;
  }

  try {
    const permiso = await obtenerEstadoPermisoNotificaciones();
    return permiso === 'granted';
  } catch (error) {
    return false;
  }
}

function mensajePresupuesto(entrada, nivel) {
  const gastado = formatearMonto(entrada.gastadoCentavos / 100);
  const limite = formatearMonto(entrada.limiteCentavos / 100);

  if (nivel >= 100) {
    const excesoCentavos = Number(entrada.excesoCentavos) || 0;

    if (excesoCentavos <= 0) {
      return {
        titulo: 'Presupuesto alcanzado',
        cuerpo: `Alcanzaste el límite de tu presupuesto de ${entrada.nombre} (${gastado} de ${limite}).`,
      };
    }

    const exceso = formatearMonto(excesoCentavos / 100);
    return {
      titulo: 'Presupuesto superado',
      cuerpo: `Superaste el presupuesto de ${entrada.nombre} por ${exceso} (${gastado} de ${limite}).`,
    };
  }

  return {
    titulo: 'Presupuesto en riesgo',
    cuerpo: `Has usado el ${entrada.porcentaje} % de tu presupuesto de ${entrada.nombre} (${gastado} de ${limite}).`,
  };
}

function podarAlertasRecurrentes(estado) {
  const claves = Object.keys(estado.recurrentes);
  if (claves.length <= 150) {
    return false;
  }

  const sobrantes = claves.length - 150;
  for (let i = 0; i < sobrantes; i += 1) {
    delete estado.recurrentes[claves[i]];
  }
  return true;
}

async function procesarAlertasPresupuestosInterno(fecha) {
  const prefs = obtenerPreferenciasRecordatorio();
  if (!prefs.alertasActivas || !(await permisoConcedidoParaAlertas())) {
    return 0;
  }

  const movimientos = obtenerMovimientos();
  const categorias = obtenerCategorias('gasto');
  const entradas = calcularPresupuestosDelMes(movimientos, categorias, fecha);
  const estado = leerEstadoAlertas();
  const mes = claveMes(fecha);
  let cambioEstado = false;

  for (const clave of Object.keys(estado.presupuestos)) {
    if (!clave.startsWith(`${mes}|`)) {
      delete estado.presupuestos[clave];
      cambioEstado = true;
    }
  }

  let enviadas = 0;

  for (const entrada of entradas) {
    const nivel = entrada.estado === 'excedido' ? 100 : entrada.estado === 'riesgo' ? 80 : 0;
    if (!nivel) {
      continue;
    }

    const claveEstado = `${mes}|${entrada.clave}`;
    const notificado = Number(estado.presupuestos[claveEstado]) || 0;
    if (nivel <= notificado) {
      continue;
    }

    const { titulo, cuerpo } = mensajePresupuesto(entrada, nivel);
    const identificador = `presupuesto-${mes}-${sanitizarIdAlerta(entrada.clave)}-${nivel}`;

    try {
      await enviarNotificacionAlerta({ identificador, titulo, cuerpo });
    } catch (error) {
      break;
    }

    estado.presupuestos[claveEstado] = nivel;
    guardarEstadoAlertas(estado);
    cambioEstado = false;
    enviadas += 1;
  }

  if (cambioEstado) {
    guardarEstadoAlertas(estado);
  }

  return enviadas;
}

export function procesarAlertasPresupuestos({ fecha = new Date() } = {}) {
  if (procesandoAlertasPresupuestos) {
    return Promise.resolve(0);
  }

  procesandoAlertasPresupuestos = true;
  const fechaConsulta = fecha instanceof Date && !Number.isNaN(fecha.getTime()) ? fecha : new Date();

  return encolarAlerta(() => procesarAlertasPresupuestosInterno(fechaConsulta))
    .catch(() => 0)
    .finally(() => {
      procesandoAlertasPresupuestos = false;
    });
}

function cuerpoRecurrente(evento) {
  const regla = evento.regla || {};
  const nombre =
    typeof regla.nombre === 'string' && regla.nombre.trim()
      ? regla.nombre.trim()
      : regla.categoria || (regla.tipo === 'ingreso' ? 'Ingreso recurrente' : 'Gasto recurrente');
  const monto = formatearMonto(Number.isFinite(Number(regla.monto)) ? Number(regla.monto) : 0);
  const bancoVisible = nombreVisibleBanco(regla.banco) || regla.banco || 'tu banco';
  const fecha = evento.fecha || regla.proximaFecha || '';

  if (evento.tipo === 'registrado') {
    const tipo = regla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';
    return {
      titulo: 'Movimiento recurrente registrado',
      cuerpo: `${nombre}: ${tipo.toLowerCase()} de ${monto} en ${bancoVisible}.`,
      fecha,
    };
  }

  const motivo =
    typeof evento.motivo === 'string' && evento.motivo.trim()
      ? evento.motivo.trim()
      : 'Revisa el saldo disponible del banco.';
  return {
    titulo: 'Movimiento recurrente pendiente',
    cuerpo: `No se pudo registrar ${nombre} (${monto}) en ${bancoVisible}. ${motivo}`,
    fecha,
  };
}

async function notificarEventosRecurrentesInterno(eventos) {
  if (!Array.isArray(eventos) || eventos.length === 0) {
    return 0;
  }

  const prefs = obtenerPreferenciasRecordatorio();
  if (!prefs.alertasActivas || !(await permisoConcedidoParaAlertas())) {
    return 0;
  }

  const estado = leerEstadoAlertas();
  let enviadas = 0;

  for (const evento of eventos) {
    if (!evento || !evento.regla || !evento.regla.id) {
      continue;
    }

    const tipo = evento.tipo === 'pendiente' ? 'pendiente' : 'registrado';
    const mensaje = cuerpoRecurrente({ ...evento, tipo });
    if (!mensaje.fecha) {
      continue;
    }

    const clave = `${tipo}|${evento.regla.id}|${mensaje.fecha}`;
    if (estado.recurrentes[clave]) {
      continue;
    }

    const identificador = `recurrente-${tipo}-${sanitizarIdAlerta(evento.regla.id)}-${sanitizarIdAlerta(mensaje.fecha)}`;
    try {
      await enviarNotificacionAlerta({
        identificador,
        titulo: mensaje.titulo,
        cuerpo: mensaje.cuerpo,
      });
    } catch (error) {
      break;
    }

    estado.recurrentes[clave] = true;
    guardarEstadoAlertas(estado);
    enviadas += 1;
  }

  if (podarAlertasRecurrentes(estado)) {
    guardarEstadoAlertas(estado);
  }

  return enviadas;
}

export function notificarEventosRecurrentes(eventos = []) {
  return encolarAlerta(() => notificarEventosRecurrentesInterno(eventos)).catch(() => 0);
}


function podarAlertasMetas(estado) {
  let cambio = false;
  for (const campo of ['completadas', 'fechas']) {
    const claves = Object.keys(estado.metas[campo]);
    if (claves.length > 150) {
      for (const clave of claves.slice(0, claves.length - 150)) {
        delete estado.metas[campo][clave];
      }
      cambio = true;
    }
  }
  return cambio;
}

function cuerpoMetaFecha(meta, calc) {
  const faltante = formatearMonto(calc.faltanteCentavos / 100);
  if (calc.diasRestantes === 0) {
    return `Tu meta "${meta.nombre}" vence hoy. Te faltan ${faltante}.`;
  }
  const dias = calc.diasRestantes === 1 ? 'falta 1 día' : `faltan ${calc.diasRestantes} días`;
  return `Tu meta "${meta.nombre}" vence el ${calc.fechaLimiteTexto} (${dias}). Te faltan ${faltante}.`;
}

async function procesarAlertasMetasInterno(fecha) {
  const prefs = obtenerPreferenciasRecordatorio();
  if (!prefs.alertasActivas || !(await permisoConcedidoParaAlertas())) {
    return 0;
  }

  const metas = obtenerMetas();
  const estado = leerEstadoAlertas();
  let enviadas = 0;

  for (const meta of metas) {
    const completada = meta.objetivoCentavos > 0 && meta.apartadoCentavos >= meta.objetivoCentavos;

    if (completada) {
      if (!estado.metas.completadas[meta.id]) {
        try {
          await enviarNotificacionAlerta({
            identificador: `meta-completada-${sanitizarIdAlerta(meta.id)}`,
            titulo: 'Meta completada',
            cuerpo: `Completaste tu meta "${meta.nombre}".`,
          });
        } catch (error) {
          break;
        }
        estado.metas.completadas[meta.id] = true;
        guardarEstadoAlertas(estado);
        enviadas += 1;
      }
      continue;
    }

    const calc = calcularAporteSugeridoMeta(meta, fecha);
    if (!calc || calc.completada || calc.vencida || calc.diasRestantes < 0 || calc.diasRestantes > 7) {
      continue;
    }

    const clave = `${meta.id}|${calc.fechaLimite}`;
    if (estado.metas.fechas[clave]) {
      continue;
    }

    try {
      await enviarNotificacionAlerta({
        identificador: `meta-fecha-${sanitizarIdAlerta(meta.id)}-${sanitizarIdAlerta(calc.fechaLimite)}`,
        titulo: 'Meta cerca de su fecha límite',
        cuerpo: cuerpoMetaFecha(meta, calc),
      });
    } catch (error) {
      break;
    }
    estado.metas.fechas[clave] = true;
    guardarEstadoAlertas(estado);
    enviadas += 1;
  }

  if (podarAlertasMetas(estado)) {
    guardarEstadoAlertas(estado);
  }

  return enviadas;
}

export function procesarAlertasMetas({ fecha = new Date() } = {}) {
  if (procesandoAlertasMetas) {
    return Promise.resolve(0);
  }
  procesandoAlertasMetas = true;
  const fechaValida = fecha instanceof Date && !Number.isNaN(fecha.getTime()) ? fecha : new Date();
  return encolarAlerta(() => procesarAlertasMetasInterno(fechaValida))
    .catch(() => 0)
    .finally(() => {
      procesandoAlertasMetas = false;
    });
}
