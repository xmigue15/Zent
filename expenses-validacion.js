/**
 * Validaciones y efectos de banco compartidos al registrar y editar movimientos.
 */

import { obtenerIcono } from './iconos.js';
import {
  aplicarEfectoBanco,
  revertirEfectoBanco,
  obtenerSaldoBanco,
} from './bancos.js';
import { totalApartadoCentavosBanco } from './metas.js';
import { LIMITE_MONTO, LIMITE_MONTO_TEXTO, aCentavos } from './dinero.js';

// Los efectos de banco devuelven null si no se pueden aplicar y pueden lanzar
// si falla la escritura en localStorage. Estos helpers los envuelven para que
// los flujos de registrar y actualizar puedan comprobar el resultado y
// deshacer la operación si algo falla a mitad (sin quedar datos a medias).
export function aplicarEfectoBancoSeguro(banco, tipo, monto) {
  try {
    return aplicarEfectoBanco(banco, tipo, monto);
  } catch (error) {
    console.error('Zent: no se pudo actualizar el saldo del banco.', error);
    return null;
  }
}

export function revertirEfectoBancoSeguro(banco, tipo, monto) {
  try {
    return revertirEfectoBanco(banco, tipo, monto);
  } catch (error) {
    console.error('Zent: no se pudo devolver el saldo del banco.', error);
    return null;
  }
}

// Validaciones compartidas entre registrar y editar movimientos.
export function validarTipoMovimiento(tipo) {
  if (tipo !== 'gasto' && tipo !== 'ingreso') {
    throw new Error('El tipo debe ser gasto o ingreso.');
  }
}

export function validarMontoMovimiento(monto) {
  const valor = Number(monto);

  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error('El monto debe ser un número mayor que cero.');
  }

  if (valor > LIMITE_MONTO) {
    throw new Error(`El monto no puede superar los $${LIMITE_MONTO_TEXTO}.`);
  }

  return valor;
}

export function validarFechaMovimiento(fecha) {
  const fechaMovimiento = new Date(fecha);

  if (Number.isNaN(fechaMovimiento.getTime())) {
    throw new Error('La fecha no es válida.');
  }

  return fechaMovimiento;
}

// Un gasto no puede superar el saldo disponible del banco seleccionado.
// ajusteCentavos permite evaluar una edición sin contar el efecto del movimiento original.
export function validarSaldoGasto(banco, montoCentavos, ajusteCentavos = 0) {
  const saldoDisponibleCentavos =
    aCentavos(obtenerSaldoBanco(banco)) - totalApartadoCentavosBanco(banco) + ajusteCentavos;

  if (montoCentavos > Math.max(0, saldoDisponibleCentavos)) {
    throw new Error(
      'No se puede ingresar ese gasto: supera el saldo disponible en el banco seleccionado.'
    );
  }
}

export function normalizarCamposMovimiento({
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
