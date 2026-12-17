/**
 * Núcleo funcional de la app de gastos e ingresos.
 * Persistencia: localStorage.
 * Sin interfaz.
 */

import { obtenerIcono } from './iconos.js';
import {
  normalizarBanco,
  aplicarEfectoBanco,
  revertirEfectoBanco,
  obtenerSaldoBanco,
} from './bancos.js';
import { totalApartadoCentavosBanco } from './metas.js';

const STORAGE_KEY = 'gastos.v1';

function generarId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizar(movimiento) {
  return {
    id: movimiento.id,
    tipo: movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto',
    monto: movimiento.monto,
    fecha: movimiento.fecha,
    descripcion:
      typeof movimiento.descripcion === 'string' ? movimiento.descripcion.trim() : '',
    icono: obtenerIcono(movimiento.icono) ? movimiento.icono : '',
    categoria: typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '',
    banco: normalizarBanco(movimiento.banco),
  };
}

function leerMovimientos() {
  const crudo = localStorage.getItem(STORAGE_KEY);
  if (!crudo) return [];

  try {
    const datos = JSON.parse(crudo);
    return Array.isArray(datos) ? datos.map(normalizar) : [];
  } catch {
    return [];
  }
}

function guardarMovimientos(movimientos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movimientos));
}

const LIMITE_MONTO = 900_000_000;

function registrarMovimiento(
  tipo,
  monto,
  fecha = new Date(),
  descripcion = '',
  icono = '',
  categoria = '',
  banco = ''
) {
  if (tipo !== 'gasto' && tipo !== 'ingreso') {
    throw new Error('El tipo debe ser gasto o ingreso.');
  }

  const valor = Number(monto);
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error('El monto debe ser un número mayor que cero.');
  }

  if (valor > LIMITE_MONTO) {
    throw new Error('El monto no puede superar los $900.000.000.');
  }

  const fechaMovimiento = new Date(fecha);
  if (Number.isNaN(fechaMovimiento.getTime())) {
    throw new Error('La fecha no es válida.');
  }

  const montoCentavos = Math.round(valor * 100);
  const movimientos = leerMovimientos();
  const bancoValido = normalizarBanco(banco);

  if (!bancoValido) {
    throw new Error('Selecciona un banco para registrar el movimiento.');
  }

  // Un gasto no puede superar el saldo disponible del banco seleccionado.
  if (tipo === 'gasto') {
    const saldoDisponibleCentavos =
      Math.round(obtenerSaldoBanco(bancoValido) * 100) - totalApartadoCentavosBanco(bancoValido);

    if (montoCentavos > Math.max(0, saldoDisponibleCentavos)) {
      throw new Error(
        'No se puede ingresar ese gasto: supera el saldo disponible en el banco seleccionado.'
      );
    }
  }

  const movimiento = {
    id: generarId(),
    tipo,
    monto: montoCentavos / 100,
    fecha: fechaMovimiento.toISOString(),
    descripcion: typeof descripcion === 'string' ? descripcion.trim() : '',
    icono: obtenerIcono(icono) ? icono : '',
    categoria: typeof categoria === 'string' ? categoria.trim() : '',
    banco: bancoValido,
  };

  movimientos.push(movimiento);
  guardarMovimientos(movimientos);

  // El banco es independiente del saldo total: solo mueve el saldo propio del banco.
  if (bancoValido) {
    aplicarEfectoBanco(bancoValido, tipo, movimiento.monto);
  }

  return movimiento;
}

/**
 * Registra un gasto.
 * @param {number|string} monto Monto, mayor que cero.
 * @param {Date|string|number} [fecha] Fecha. Por defecto, ahora.
 * @param {string} [descripcion] Descripción o nota.
 * @param {string} [icono] Id de un ícono del catálogo local; si no existe, se guarda sin ícono.
 * @param {string} [categoria] Nombre de la categoría seleccionada; si no se indica, se guarda vacío.
 * @param {string} [banco] Nombre de un banco válido; si no se indica, se guarda vacío y no altera saldos de bancos.
 * @returns {{id: string, tipo: 'gasto', monto: number, fecha: string, descripcion: string, icono: string, categoria: string, banco: string}}
 * @throws {Error} Si el gasto supera el total de dinero disponible.
 */
export function registrarGasto(
  monto,
  fecha = new Date(),
  descripcion = '',
  icono = '',
  categoria = '',
  banco = ''
) {
  return registrarMovimiento('gasto', monto, fecha, descripcion, icono, categoria, banco);
}

/**
 * Registra un ingreso.
 * @param {number|string} monto Monto, mayor que cero.
 * @param {Date|string|number} [fecha] Fecha. Por defecto, ahora.
 * @param {string} [descripcion] Descripción o nota.
 * @param {string} [icono] Id de un ícono del catálogo local; si no existe, se guarda sin ícono.
 * @param {string} [categoria] Nombre de la categoría seleccionada; si no se indica, se guarda vacío.
 * @param {string} [banco] Nombre de un banco válido; si no se indica, se guarda vacío y no altera saldos de bancos.
 * @returns {{id: string, tipo: 'ingreso', monto: number, fecha: string, descripcion: string, icono: string, categoria: string, banco: string}}
 */
export function registrarIngreso(
  monto,
  fecha = new Date(),
  descripcion = '',
  icono = '',
  categoria = '',
  banco = ''
) {
  return registrarMovimiento('ingreso', monto, fecha, descripcion, icono, categoria, banco);
}

/**
 * Actualiza un movimiento existente conservando su id.
 * La regla de saldo disponible para gastos se evalúa sin el movimiento original.
 * Revierte el efecto del banco anterior (si tenía) y aplica el del nuevo estado.
 * @param {string} id Id del movimiento a editar.
 * @param {{tipo: 'gasto'|'ingreso', monto: number|string, fecha?: Date|string|number, descripcion?: string, icono?: string, categoria?: string, banco?: string}} datos
 * @returns {{id: string, tipo: 'gasto'|'ingreso', monto: number, fecha: string, descripcion: string, icono: string, categoria: string, banco: string}}
 * @throws {Error} Si el movimiento no existe, si los datos no son válidos o si el gasto supera el total de dinero disponible.
 */
export function actualizarMovimiento(id, datos = {}) {
  const movimientos = leerMovimientos();
  const indice = movimientos.findIndex((movimiento) => movimiento.id === id);

  if (indice === -1) {
    throw new Error('No se encontró el movimiento que quieres editar.');
  }

  const original = movimientos[indice];
  const {
    tipo,
    monto,
    fecha,
    descripcion = original.descripcion,
    icono = original.icono,
    categoria = original.categoria,
    banco = original.banco,
  } = datos;

  if (tipo !== 'gasto' && tipo !== 'ingreso') {
    throw new Error('El tipo debe ser gasto o ingreso.');
  }

  const valor = Number(monto);
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error('El monto debe ser un número mayor que cero.');
  }

  if (valor > LIMITE_MONTO) {
    throw new Error('El monto no puede superar los $900.000.000.');
  }

  const fechaMovimiento = new Date(fecha === undefined ? original.fecha : fecha);
  if (Number.isNaN(fechaMovimiento.getTime())) {
    throw new Error('La fecha no es válida.');
  }

  const montoCentavos = Math.round(valor * 100);
  const bancoValido = normalizarBanco(banco);

  if (!bancoValido) {
    throw new Error('Selecciona un banco para guardar el movimiento.');
  }

  // Un gasto no puede superar el saldo disponible del banco seleccionado
  // después de revertir el efecto del movimiento original.
  if (tipo === 'gasto') {
    const montoOriginalCentavos = Math.round(Number(original.monto) * 100);
    const efectoOriginal = original.tipo === 'ingreso' ? 1 : -1;
    let saldoDisponibleCentavos =
      Math.round(obtenerSaldoBanco(bancoValido) * 100) - totalApartadoCentavosBanco(bancoValido);

    if (bancoValido === original.banco) {
      saldoDisponibleCentavos -= efectoOriginal * montoOriginalCentavos;
    }

    if (montoCentavos > Math.max(0, saldoDisponibleCentavos)) {
      throw new Error(
        'No se puede ingresar ese gasto: supera el saldo disponible en el banco seleccionado.'
      );
    }
  }

  const actualizado = {
    id: original.id,
    tipo,
    monto: montoCentavos / 100,
    fecha: fechaMovimiento.toISOString(),
    descripcion: typeof descripcion === 'string' ? descripcion.trim() : '',
    icono: obtenerIcono(icono) ? icono : '',
    categoria: typeof categoria === 'string' ? categoria.trim() : '',
    banco: bancoValido,
  };

  movimientos[indice] = actualizado;
  guardarMovimientos(movimientos);

  if (original.banco) {
    revertirEfectoBanco(original.banco, original.tipo, original.monto);
  }

  if (actualizado.banco) {
    aplicarEfectoBanco(actualizado.banco, actualizado.tipo, actualizado.monto);
  }

  return actualizado;
}

/**
 * Devuelve todos los movimientos, del más reciente al más antiguo.
 * @returns {Array<{id: string, tipo: 'gasto'|'ingreso', monto: number, fecha: string, descripcion: string, icono: string, categoria: string, banco: string}>}
 */
export function obtenerMovimientos() {
  return leerMovimientos()
    .map((movimiento, indice) => ({ movimiento, indice }))
    .sort((a, b) => {
      const diferencia = new Date(b.movimiento.fecha) - new Date(a.movimiento.fecha);
      return diferencia !== 0 ? diferencia : b.indice - a.indice;
    })
    .map(({ movimiento }) => movimiento);
}

/**
 * Devuelve solo los gastos, del más reciente al más antiguo.
 * @returns {Array<{id: string, tipo: 'gasto', monto: number, fecha: string, descripcion: string}>}
 */
export function obtenerGastos() {
  return obtenerMovimientos().filter((movimiento) => movimiento.tipo === 'gasto');
}

function sumar(movimientos) {
  const centavos = movimientos.reduce(
    (total, movimiento) => total + Math.round(movimiento.monto * 100),
    0
  );
  return centavos / 100;
}

function calcularSaldoCentavos(movimientos) {
  return movimientos.reduce((total, movimiento) => {
    const signo = movimiento.tipo === 'ingreso' ? 1 : -1;
    return total + signo * Math.round(movimiento.monto * 100);
  }, 0);
}

/**
 * Suma todos los gastos registrados.
 * @returns {number} Total de gastos en unidades monetarias.
 */
export function obtenerTotal() {
  return sumar(obtenerGastos());
}

/**
 * Devuelve el dinero disponible: ingresos menos gastos.
 * @returns {number} Saldo en unidades monetarias.
 */
export function obtenerBalance() {
  return calcularSaldoCentavos(leerMovimientos()) / 100;
}

/**
 * Elimina un movimiento por su id. Si tenía banco, revierte su efecto en el saldo de ese banco.
 * @param {string} id Id del movimiento.
 * @returns {boolean} `true` si se eliminó; `false` si no existía.
 */
export function eliminarMovimiento(id) {
  const movimientos = leerMovimientos();
  const eliminado = movimientos.find((movimiento) => movimiento.id === id);

  if (!eliminado) {
    return false;
  }

  const restantes = movimientos.filter((movimiento) => movimiento.id !== id);
  guardarMovimientos(restantes);

  if (eliminado.banco) {
    revertirEfectoBanco(eliminado.banco, eliminado.tipo, eliminado.monto);
  }

  return true;
}
