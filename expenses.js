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
import { respaldarDatoDanado } from './datos-danados.js';
import { LIMITE_MONTO, LIMITE_MONTO_TEXTO, aCentavos } from './dinero.js';

const STORAGE_KEY = 'gastos.v1';

function generarId() {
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

function leerMovimientos() {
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

function guardarMovimientos(movimientos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movimientos));
}

// Los efectos de banco devuelven null si no se pueden aplicar y pueden lanzar
// si falla la escritura en localStorage. Estos helpers los envuelven para que
// los flujos de registrar y actualizar puedan comprobar el resultado y
// deshacer la operación si algo falla a mitad (sin quedar datos a medias).
function aplicarEfectoBancoSeguro(banco, tipo, monto) {
  try {
    return aplicarEfectoBanco(banco, tipo, monto);
  } catch (error) {
    console.error('Zent: no se pudo actualizar el saldo del banco.', error);
    return null;
  }
}

function revertirEfectoBancoSeguro(banco, tipo, monto) {
  try {
    return revertirEfectoBanco(banco, tipo, monto);
  } catch (error) {
    console.error('Zent: no se pudo devolver el saldo del banco.', error);
    return null;
  }
}

// Validaciones compartidas entre registrar y editar movimientos.
function validarTipoMovimiento(tipo) {
  if (tipo !== 'gasto' && tipo !== 'ingreso') {
    throw new Error('El tipo debe ser gasto o ingreso.');
  }
}

function validarMontoMovimiento(monto) {
  const valor = Number(monto);

  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error('El monto debe ser un número mayor que cero.');
  }

  if (valor > LIMITE_MONTO) {
    throw new Error(`El monto no puede superar los $${LIMITE_MONTO_TEXTO}.`);
  }

  return valor;
}

function validarFechaMovimiento(fecha) {
  const fechaMovimiento = new Date(fecha);

  if (Number.isNaN(fechaMovimiento.getTime())) {
    throw new Error('La fecha no es válida.');
  }

  return fechaMovimiento;
}

// Un gasto no puede superar el saldo disponible del banco seleccionado.
// ajusteCentavos permite evaluar una edición sin contar el efecto del movimiento original.
function validarSaldoGasto(banco, montoCentavos, ajusteCentavos = 0) {
  const saldoDisponibleCentavos =
    aCentavos(obtenerSaldoBanco(banco)) - totalApartadoCentavosBanco(banco) + ajusteCentavos;

  if (montoCentavos > Math.max(0, saldoDisponibleCentavos)) {
    throw new Error(
      'No se puede ingresar ese gasto: supera el saldo disponible en el banco seleccionado.'
    );
  }
}

function normalizarCamposMovimiento({
  tipo,
  montoCentavos,
  fechaMovimiento,
  descripcion,
  icono,
  categoria,
  banco,
}) {
  return {
    tipo,
    montoCentavos,
    fecha: fechaMovimiento.toISOString(),
    descripcion: typeof descripcion === 'string' ? descripcion.trim() : '',
    icono: obtenerIcono(icono) ? icono : '',
    categoria: typeof categoria === 'string' ? categoria.trim() : '',
    banco,
  };
}

// Forma pública de un movimiento: el monto se expone en pesos para las vistas
// y consumidores; en localStorage se guarda en centavos enteros (montoCentavos).
function aMovimientoPublico(movimiento) {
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
