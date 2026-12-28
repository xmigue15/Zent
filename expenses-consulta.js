/**
 * Consultas, totales y eliminación de movimientos.
 */

import { revertirEfectoBanco } from './bancos.js';
import {
  aMovimientoPublico,
  guardarMovimientos,
  leerMovimientos,
} from './expenses-almacen.js';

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
    .map(({ movimiento }) => aMovimientoPublico(movimiento));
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
    (total, movimiento) => total + movimiento.montoCentavos,
    0
  );
  return centavos / 100;
}

function calcularSaldoCentavos(movimientos) {
  return movimientos.reduce((total, movimiento) => {
    const signo = movimiento.tipo === 'ingreso' ? 1 : -1;
    return total + signo * movimiento.montoCentavos;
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
    revertirEfectoBanco(eliminado.banco, eliminado.tipo, eliminado.montoCentavos / 100);
  }

  return true;
}
