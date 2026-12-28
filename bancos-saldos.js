/**
 * Saldos por banco: lectura/escritura, efectos de movimientos y transferencias.
 * Los saldos se guardan en centavos para evitar errores de redondeo.
 */

import {
  BANCOS,
  STORAGE_KEY,
  crearSaldosVacios,
  esIdPersonalizado,
} from './bancos-base.js';
import {
  normalizarBanco,
  leerPersonalizados,
  guardarPersonalizados,
  leerEliminados,
  obtenerBancosActivos,
} from './bancos-registro.js';
import { validarMontoSaldoInicial } from './bancos-personalizados.js';
import { respaldarDatoDanado } from './datos-danados.js';
import { aCentavos, calcularCuatroPorMilCentavos } from './dinero.js';

// Los saldos se guardan en centavos (enteros) para evitar errores de redondeo.
function leerSaldosCentavos() {
  const saldos = crearSaldosVacios();
  const crudo = localStorage.getItem(STORAGE_KEY);
  if (!crudo) return saldos;

  let datos = null;
  try {
    datos = JSON.parse(crudo);
  } catch {
    datos = null;
  }

  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    respaldarDatoDanado(STORAGE_KEY, crudo);
    return saldos;
  }

  let hayValoresInvalidos = false;
  for (const banco of BANCOS) {
    const valor = datos[banco];
    if (valor === undefined) continue;

    const centavos = Math.round(valor);
    if (typeof valor !== 'number' || !Number.isSafeInteger(centavos)) {
      hayValoresInvalidos = true;
      continue;
    }
    saldos[banco] = centavos;
  }

  if (hayValoresInvalidos) {
    respaldarDatoDanado(STORAGE_KEY, crudo);
  }

  return saldos;
}

function guardarSaldosCentavos(saldos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saldos));
}

/**
 * Devuelve el saldo actual de un banco en unidades monetarias.
 * @param {unknown} banco Nombre del banco.
 * @returns {number} Saldo del banco; 0 si el banco no es válido o no tiene saldo.
 */
export function obtenerSaldoBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return 0;
  if (esIdPersonalizado(nombre)) {
    return (leerPersonalizados().find((item) => item.id === nombre)?.saldoCentavos || 0) / 100;
  }
  return leerSaldosCentavos()[nombre] / 100;
}

/**
 * Devuelve la suma de los saldos de los bancos activos (incluye ceros y negativos).
 * Los bancos eliminados no suman.
 * @returns {number} Saldo total de los bancos activos en unidades monetarias.
 */
export function obtenerTotalBancos() {
  const saldos = leerSaldosCentavos();
  const eliminados = leerEliminados();
  let totalCentavos = 0;

  for (const banco of BANCOS) {
    if (eliminados.includes(banco)) continue;
    totalCentavos += saldos[banco];
  }

  for (const banco of leerPersonalizados()) {
    if (!banco.eliminado) totalCentavos += banco.saldoCentavos;
  }

  return totalCentavos / 100;
}

/**
 * Asigna el saldo actual de un banco (saldo inicial), reemplazando el que tenía.
 * No crea movimientos ni modifica los totales de Ingresos/Gastos.
 * @param {unknown} banco Nombre del banco.
 * @param {number|string} monto Nuevo saldo actual; 0 o mayor.
 * @returns {number} Saldo asignado al banco.
 * @throws {Error} Si el banco no es válido o el importe está vacío, no es numérico o es negativo.
 */
export function establecerSaldoBanco(banco, monto) {
  const nombre = normalizarBanco(banco);
  if (!nombre) {
    throw new Error('El banco seleccionado no es válido.');
  }

  const montoCentavos = validarMontoSaldoInicial(monto);

  if (esIdPersonalizado(nombre)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombre);
    if (indice === -1) {
      throw new Error('El banco seleccionado no es válido.');
    }
    personalizados[indice].saldoCentavos = montoCentavos;
    guardarPersonalizados(personalizados);
    return montoCentavos / 100;
  }

  const saldos = leerSaldosCentavos();
  saldos[nombre] = montoCentavos;
  guardarSaldosCentavos(saldos);
  return saldos[nombre] / 100;
}

function ajustarSaldoBanco(banco, signo, monto) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return null;

  const valor = Number(monto);
  if (!Number.isFinite(valor) || valor < 0) return null;

  const montoCentavos = aCentavos(valor);
  if (!Number.isSafeInteger(montoCentavos)) return null;

  if (esIdPersonalizado(nombre)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombre);
    if (indice === -1) return null;
    const nuevoSaldo = personalizados[indice].saldoCentavos + signo * montoCentavos;
    if (!Number.isSafeInteger(nuevoSaldo)) return null;
    personalizados[indice].saldoCentavos = nuevoSaldo;
    guardarPersonalizados(personalizados);
    return nuevoSaldo / 100;
  }

  const saldos = leerSaldosCentavos();
  const nuevoSaldo = saldos[nombre] + signo * montoCentavos;
  if (!Number.isSafeInteger(nuevoSaldo)) return null;

  saldos[nombre] = nuevoSaldo;
  guardarSaldosCentavos(saldos);
  return nuevoSaldo / 100;
}

/**
 * Aplica el efecto de un movimiento al saldo del banco: un ingreso suma y un gasto resta.
 * Sin banco válido no hace nada.
 * @param {unknown} banco Nombre del banco.
 * @param {'gasto'|'ingreso'} tipo Tipo de movimiento.
 * @param {number} monto Monto del movimiento.
 * @returns {number|null} Saldo resultante, o null si no se aplicó.
 */
export function aplicarEfectoBanco(banco, tipo, monto) {
  if (tipo !== 'ingreso' && tipo !== 'gasto') return null;
  return ajustarSaldoBanco(banco, tipo === 'ingreso' ? 1 : -1, monto);
}

/**
 * Revierte el efecto de un movimiento eliminado: un gasto suma (se devuelve lo restado)
 * y un ingreso resta. Sin banco válido no hace nada.
 * @param {unknown} banco Nombre del banco.
 * @param {'gasto'|'ingreso'} tipo Tipo de movimiento.
 * @param {number} monto Monto del movimiento.
 * @returns {number|null} Saldo resultante, o null si no se revirtió.
 */
export function revertirEfectoBanco(banco, tipo, monto) {
  if (tipo !== 'ingreso' && tipo !== 'gasto') return null;
  return ajustarSaldoBanco(banco, tipo === 'ingreso' ? -1 : 1, monto);
}


/**
 * Transfiere saldo entre dos bancos activos sin crear movimientos.
 * Con 4x1000, el banco de origen paga además el 0,4 % del monto base
 * (redondeado a centavos); el destino recibe el monto base y el total
 * de los bancos disminuye por el impuesto.
 */
export function transferirSaldoBancos(origen, destino, monto, opciones = {}) {
  const origenValido = normalizarBanco(origen);
  const destinoValido = normalizarBanco(destino);
  const activos = obtenerBancosActivos();

  if (!origenValido || !activos.includes(origenValido)) {
    throw new Error('Selecciona un banco de origen válido.');
  }

  if (!destinoValido || !activos.includes(destinoValido)) {
    throw new Error('Selecciona un banco de destino válido.');
  }

  if (origenValido === destinoValido) {
    throw new Error('El banco de origen y el banco de destino deben ser diferentes.');
  }

  const valor = Number(monto);
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error('El monto a transferir debe ser mayor que cero.');
  }

  const montoCentavos = aCentavos(valor);
  if (!Number.isSafeInteger(montoCentavos) || montoCentavos <= 0) {
    throw new Error('El monto a transferir debe ser mayor que cero.');
  }

  const aplicarCuatroPorMil = Boolean(opciones && opciones.cuatroPorMil === true);
  const cuatroPorMilCentavos = aplicarCuatroPorMil
    ? calcularCuatroPorMilCentavos(montoCentavos)
    : 0;
  const totalDebitoCentavos = montoCentavos + cuatroPorMilCentavos;

  const saldoOrigenCentavos = aCentavos(obtenerSaldoBanco(origenValido));
  if (totalDebitoCentavos > Math.max(0, saldoOrigenCentavos)) {
    throw new Error('No hay saldo suficiente en el banco de origen.');
  }

  const montoBase = montoCentavos / 100;
  const debitocentavos = totalDebitoCentavos / 100;
  const saldoOrigen = ajustarSaldoBanco(origenValido, -1, debitocentavos);
  if (saldoOrigen === null) {
    throw new Error('No se pudo actualizar el saldo del banco de origen.');
  }

  const saldoDestino = ajustarSaldoBanco(destinoValido, 1, montoBase);
  if (saldoDestino === null) {
    ajustarSaldoBanco(origenValido, 1, debitocentavos);
    throw new Error('No se pudo actualizar el saldo del banco de destino.');
  }

  return {
    origen: origenValido,
    destino: destinoValido,
    monto: montoBase,
    cuatroPorMil: cuatroPorMilCentavos / 100,
    totalDebitado: debitocentavos,
    saldoOrigen,
    saldoDestino,
  };
}
