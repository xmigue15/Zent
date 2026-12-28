/**
 * Alta y edición de movimientos (gastos e ingresos).
 */

import { normalizarBanco } from './bancos.js';
import { aCentavos } from './dinero.js';
import {
  aMovimientoPublico,
  generarId,
  guardarMovimientos,
  leerMovimientos,
} from './expenses-almacen.js';
import {
  aplicarEfectoBancoSeguro,
  normalizarCamposMovimiento,
  revertirEfectoBancoSeguro,
  validarFechaMovimiento,
  validarMontoMovimiento,
  validarSaldoGasto,
  validarTipoMovimiento,
} from './expenses-validacion.js';

function registrarMovimiento(
  tipo,
  monto,
  fecha = new Date(),
  descripcion = '',
  icono = '',
  categoria = '',
  banco = '',
  recurrente = null
) {
  validarTipoMovimiento(tipo);

  const valor = validarMontoMovimiento(monto);
  const fechaMovimiento = validarFechaMovimiento(fecha);
  const montoCentavos = aCentavos(valor);
  const movimientos = leerMovimientos();
  const bancoValido = normalizarBanco(banco);

  if (!bancoValido) {
    throw new Error('Selecciona un banco para registrar el movimiento.');
  }

  if (tipo === 'gasto') {
    validarSaldoGasto(bancoValido, montoCentavos);
  }

  const movimiento = {
    id: generarId(),
    ...normalizarCamposMovimiento({
      tipo,
      montoCentavos,
      fechaMovimiento,
      descripcion,
      icono,
      categoria,
      banco: bancoValido,
    }),
  };

  if (
    recurrente &&
    typeof recurrente.id === 'string' &&
    recurrente.id &&
    typeof recurrente.fecha === 'string' &&
    recurrente.fecha
  ) {
    movimiento.recurrenteId = recurrente.id;
    movimiento.recurrenteFecha = recurrente.fecha;
  }

  movimientos.push(movimiento);

  // El banco es independiente del saldo total: solo mueve el saldo propio del banco.
  // El efecto se aplica ANTES de guardar la lista: si no se puede aplicar, no se
  // guarda nada; si luego falla el guardado, se revierte el efecto. Así nunca
  // queda un movimiento sin efecto en el saldo ni un saldo sin movimiento.
  const saldoResultante = aplicarEfectoBancoSeguro(
    bancoValido,
    tipo,
    movimiento.montoCentavos / 100
  );
  if (saldoResultante === null) {
    throw new Error(
      'No se pudo actualizar el saldo del banco. El movimiento no se guardó.'
    );
  }

  try {
    guardarMovimientos(movimientos);
  } catch (error) {
    revertirEfectoBancoSeguro(bancoValido, tipo, movimiento.montoCentavos / 100);
    throw new Error('No se pudo guardar el movimiento. Inténtalo de nuevo.');
  }

  return aMovimientoPublico(movimiento);
}

/**
 * Registra un gasto.
 * @param {number|string} monto Monto, mayor que cero.
 * @param {Date|string|number} [fecha] Fecha. Por defecto, ahora.
 * @param {string} [descripcion] Descripción o nota.
 * @param {string} [icono] Id de un ícono del catálogo local; si no existe, se guarda sin ícono.
 * @param {string} [categoria] Nombre de la categoría seleccionada; si no se indica, se guarda vacío.
 * @param {string} [banco] Nombre de un banco válido; si no se indica, se guarda vacío y no altera saldos de bancos.
 * @param {{id: string, fecha: string}} [recurrente] Regla recurrente que origina el movimiento (id y fecha programada); sirve para no duplicarlo.
 * @returns {{id: string, tipo: 'gasto', monto: number, fecha: string, descripcion: string, icono: string, categoria: string, banco: string}}
 * @throws {Error} Si el gasto supera el total de dinero disponible.
 */
export function registrarGasto(
  monto,
  fecha = new Date(),
  descripcion = '',
  icono = '',
  categoria = '',
  banco = '',
  recurrente = null
) {
  return registrarMovimiento('gasto', monto, fecha, descripcion, icono, categoria, banco, recurrente);
}

/**
 * Registra un ingreso.
 * @param {number|string} monto Monto, mayor que cero.
 * @param {Date|string|number} [fecha] Fecha. Por defecto, ahora.
 * @param {string} [descripcion] Descripción o nota.
 * @param {string} [icono] Id de un ícono del catálogo local; si no existe, se guarda sin ícono.
 * @param {string} [categoria] Nombre de la categoría seleccionada; si no se indica, se guarda vacío.
 * @param {string} [banco] Nombre de un banco válido; si no se indica, se guarda vacío y no altera saldos de bancos.
 * @param {{id: string, fecha: string}} [recurrente] Regla recurrente que origina el movimiento (id y fecha programada); sirve para no duplicarlo.
 * @returns {{id: string, tipo: 'ingreso', monto: number, fecha: string, descripcion: string, icono: string, categoria: string, banco: string}}
 */
export function registrarIngreso(
  monto,
  fecha = new Date(),
  descripcion = '',
  icono = '',
  categoria = '',
  banco = '',
  recurrente = null
) {
  return registrarMovimiento('ingreso', monto, fecha, descripcion, icono, categoria, banco, recurrente);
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

  validarTipoMovimiento(tipo);

  const valor = validarMontoMovimiento(monto);
  const fechaMovimiento = validarFechaMovimiento(fecha === undefined ? original.fecha : fecha);
  const montoCentavos = aCentavos(valor);
  const bancoValido = normalizarBanco(banco);

  if (!bancoValido) {
    throw new Error('Selecciona un banco para guardar el movimiento.');
  }

  // Un gasto no puede superar el saldo disponible del banco seleccionado
  // después de revertir el efecto del movimiento original.
  if (tipo === 'gasto') {
    let ajusteCentavos = 0;

    if (bancoValido === original.banco) {
      const montoOriginalCentavos = original.montoCentavos;
      const efectoOriginal = original.tipo === 'ingreso' ? 1 : -1;
      ajusteCentavos = -efectoOriginal * montoOriginalCentavos;
    }

    validarSaldoGasto(bancoValido, montoCentavos, ajusteCentavos);
  }

  const actualizado = {
    id: original.id,
    ...normalizarCamposMovimiento({
      tipo,
      montoCentavos,
      fechaMovimiento,
      descripcion,
      icono,
      categoria,
      banco: bancoValido,
    }),
  };

  if (original.recurrenteId && original.recurrenteFecha) {
    actualizado.recurrenteId = original.recurrenteId;
    actualizado.recurrenteFecha = original.recurrenteFecha;
  }

  movimientos[indice] = actualizado;

  // Se deshace el efecto del banco anterior y se aplica el del nuevo estado
  // antes de guardar la lista. Si alguno falla, se revierte lo hecho y no se
  // guarda nada; si falla el guardado final, se devuelven los saldos a su estado.
  if (original.banco) {
    const saldoRevertido = revertirEfectoBancoSeguro(
      original.banco,
      original.tipo,
      original.montoCentavos / 100
    );
    if (saldoRevertido === null) {
      throw new Error(
        'No se pudo deshacer el efecto del banco anterior. No se guardaron los cambios.'
      );
    }
  }

  if (actualizado.banco) {
    const saldoAplicado = aplicarEfectoBancoSeguro(
      actualizado.banco,
      actualizado.tipo,
      actualizado.montoCentavos / 100
    );
    if (saldoAplicado === null) {
      if (original.banco) {
        aplicarEfectoBancoSeguro(original.banco, original.tipo, original.montoCentavos / 100);
      }
      throw new Error(
        'No se pudo actualizar el saldo del banco. No se guardaron los cambios.'
      );
    }
  }

  try {
    guardarMovimientos(movimientos);
  } catch (error) {
    if (actualizado.banco) {
      revertirEfectoBancoSeguro(
        actualizado.banco,
        actualizado.tipo,
        actualizado.montoCentavos / 100
      );
    }
    if (original.banco) {
      aplicarEfectoBancoSeguro(original.banco, original.tipo, original.montoCentavos / 100);
    }
    throw new Error('No se pudo guardar el movimiento. Inténtalo de nuevo.');
  }

  return aMovimientoPublico(actualizado);
}
