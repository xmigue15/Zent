/**
 * Almacenamiento y normalización de los movimientos (gastos e ingresos).
 * En localStorage se guarda el monto en centavos (montoCentavos); la API pública lo expone en pesos.
 */

import { obtenerIcono } from './iconos.js';
import { normalizarBanco } from './bancos.js';
import { respaldarDatoDanado } from './datos-danados.js';
import { aCentavos } from './dinero.js';

const STORAGE_KEY = 'gastos.v1';

export function generarId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizar(movimiento) {
  if (!movimiento || typeof movimiento !== 'object') {
    throw new Error('Movimiento inválido.');
  }

  let montoCentavos;
  if (Number.isSafeInteger(movimiento.montoCentavos)) {
    montoCentavos = movimiento.montoCentavos;
  } else if (typeof movimiento.monto === 'number' && Number.isFinite(movimiento.monto)) {
    // Formato anterior: el monto se guardaba en pesos con decimales.
    montoCentavos = aCentavos(movimiento.monto);
  } else {
    throw new Error('Monto inválido.');
  }

  const normalizado = {
    id: movimiento.id,
    tipo: movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto',
    montoCentavos,
    fecha: movimiento.fecha,
    descripcion:
      typeof movimiento.descripcion === 'string' ? movimiento.descripcion.trim() : '',
    icono: obtenerIcono(movimiento.icono) ? movimiento.icono : '',
    categoria: typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '',
    banco: normalizarBanco(movimiento.banco),
  };

  // Datos del recurrente que originó el movimiento (para no duplicarlo si falla el avance de la regla).
  if (typeof movimiento.recurrenteId === 'string' && movimiento.recurrenteId) {
    normalizado.recurrenteId = movimiento.recurrenteId;
  }
  if (typeof movimiento.recurrenteFecha === 'string' && movimiento.recurrenteFecha) {
    normalizado.recurrenteFecha = movimiento.recurrenteFecha;
  }

  return normalizado;
}

export function leerMovimientos() {
  const crudo = localStorage.getItem(STORAGE_KEY);
  if (!crudo) return [];

  let datos = null;
  try {
    datos = JSON.parse(crudo);
  } catch {
    datos = null;
  }

  if (!Array.isArray(datos)) {
    respaldarDatoDanado(STORAGE_KEY, crudo);
    return [];
  }

  let movimientos;
  try {
    movimientos = datos.map(normalizar);
  } catch {
    // Si un elemento no se puede normalizar, el dato completo se trata como dañado.
    respaldarDatoDanado(STORAGE_KEY, crudo);
    return [];
  }

  // Si había algún movimiento en el formato anterior (monto en pesos), se guarda
  // una sola vez en el formato nuevo (montoCentavos) sin tocar el resto de campos.
  const necesitaMigracion = datos.some(
    (dato) =>
      !Number.isSafeInteger(dato.montoCentavos) ||
      Object.prototype.hasOwnProperty.call(dato, 'monto')
  );

  if (necesitaMigracion) {
    try {
      guardarMovimientos(movimientos);
    } catch (error) {
      console.warn('Zent: no se pudieron migrar los movimientos al formato en centavos.', error);
    }
  }

  return movimientos;
}

export function guardarMovimientos(movimientos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movimientos));
}

// Forma pública de un movimiento: el monto se expone en pesos para las vistas
// y consumidores; en localStorage se guarda en centavos enteros (montoCentavos).
export function aMovimientoPublico(movimiento) {
  const publico = {
    id: movimiento.id,
    tipo: movimiento.tipo,
    monto: movimiento.montoCentavos / 100,
    fecha: movimiento.fecha,
    descripcion: movimiento.descripcion,
    icono: movimiento.icono,
    categoria: movimiento.categoria,
    banco: movimiento.banco,
  };

  if (movimiento.recurrenteId && movimiento.recurrenteFecha) {
    publico.recurrenteId = movimiento.recurrenteId;
    publico.recurrenteFecha = movimiento.recurrenteFecha;
  }

  return publico;
}

/**
 * Indica si ya existe un movimiento registrado por una regla recurrente para su fecha programada.
 * Permite que la ejecución de recurrentes no duplique el movimiento si falla el avance de la regla.
 * @param {string} recurrenteId Id de la regla recurrente.
 * @param {string} fecha Fecha programada del movimiento (AAAA-MM-DD).
 * @returns {boolean}
 */
export function existeMovimientoRecurrente(recurrenteId, fecha) {
  if (!recurrenteId || !fecha) {
    return false;
  }

  return leerMovimientos().some(
    (movimiento) =>
      movimiento.recurrenteId === recurrenteId && movimiento.recurrenteFecha === fecha
  );
}
