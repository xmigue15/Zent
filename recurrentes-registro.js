/**
 * Alta, edición, estado, avance y validación de respaldo de los movimientos recurrentes.
 */

import { LIMITE_MONTO_CENTAVOS, LIMITE_MONTO_TEXTO } from './dinero.js';
import {
  parsearFechaISO,
  calcularSiguienteFechaRecurrente,
} from './recurrentes-fechas.js';
import {
  LIMITE_MONTO_RECURRENTE,
  MAX_NOMBRE_RECURRENTE,
  aRecurrentePublico,
  esCategoriaRecurrenteValida,
  esIconoRecurrenteValido,
  escribirRecurrentes,
  leerRecurrentes,
  normalizarCamposRecurrente,
} from './recurrentes-almacen.js';

function generarIdRecurrente() {
  return `recurrente-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function validarDatosRecurrente(datos) {
  const campos = normalizarCamposRecurrente(datos);

  if (campos.nombre.length > MAX_NOMBRE_RECURRENTE) {
    throw new Error('El nombre del recurrente no puede superar los 60 caracteres.');
  }

  if (!campos.tipo) {
    throw new Error('El tipo del movimiento recurrente no es válido.');
  }

  if (!(campos.montoCentavos > 0)) {
    throw new Error('El monto del recurrente debe ser mayor que cero.');
  }

  if (campos.montoCentavos > LIMITE_MONTO_CENTAVOS) {
    throw new Error(`El monto del recurrente no puede superar $${LIMITE_MONTO_TEXTO}.`);
  }

  if (!campos.banco) {
    throw new Error('Selecciona un banco para el movimiento recurrente.');
  }

  if (!campos.frecuencia) {
    throw new Error('Selecciona una frecuencia válida.');
  }

  if (!campos.proximaFecha) {
    throw new Error('Elige una fecha válida para el próximo movimiento.');
  }

  return {
    nombre: campos.nombre,
    tipo: campos.tipo,
    montoCentavos: campos.montoCentavos,
    icono: campos.icono,
    categoria: campos.categoria,
    banco: campos.banco,
    frecuencia: campos.frecuencia,
    proximaFecha: campos.proximaFecha,
  };
}

export function obtenerRecurrentes() {
  return leerRecurrentes().map(aRecurrentePublico);
}

export function obtenerRecurrente(id) {
  const recurrente = leerRecurrentes().find((entrada) => entrada.id === id);
  return recurrente ? aRecurrentePublico(recurrente) : null;
}

export function crearRecurrente(datos = {}) {
  const validados = validarDatosRecurrente(datos);
  const fecha = parsearFechaISO(validados.proximaFecha);
  const recurrente = {
    id: generarIdRecurrente(),
    ...validados,
    diaMes: fecha.getDate(),
    activo: true,
  };

  const recurrentes = leerRecurrentes();
  recurrentes.unshift(recurrente);
  escribirRecurrentes(recurrentes);
  return aRecurrentePublico(recurrente);
}

export function actualizarRecurrente(id, datos = {}) {
  const recurrentes = leerRecurrentes();
  const indice = recurrentes.findIndex((entrada) => entrada.id === id);

  if (indice === -1) {
    throw new Error('El movimiento recurrente ya no existe.');
  }

  const actual = recurrentes[indice];
  const validados = validarDatosRecurrente({
    nombre: datos.nombre !== undefined ? datos.nombre : actual.nombre,
    tipo: datos.tipo !== undefined ? datos.tipo : actual.tipo,
    monto: datos.monto !== undefined ? datos.monto : actual.montoCentavos / 100,
    icono: datos.icono !== undefined ? datos.icono : actual.icono,
    categoria: datos.categoria !== undefined ? datos.categoria : actual.categoria,
    banco: datos.banco !== undefined ? datos.banco : actual.banco,
    frecuencia: datos.frecuencia !== undefined ? datos.frecuencia : actual.frecuencia,
    proximaFecha: datos.proximaFecha !== undefined ? datos.proximaFecha : actual.proximaFecha,
  });
  const fecha = parsearFechaISO(validados.proximaFecha);
  const actualizado = {
    id: actual.id,
    ...validados,
    diaMes: fecha.getDate(),
    activo: actual.activo,
  };

  recurrentes[indice] = actualizado;
  escribirRecurrentes(recurrentes);
  return aRecurrentePublico(actualizado);
}

export function eliminarRecurrente(id) {
  const recurrentes = leerRecurrentes();
  const filtrados = recurrentes.filter((entrada) => entrada.id !== id);

  if (filtrados.length === recurrentes.length) {
    return false;
  }

  escribirRecurrentes(filtrados);
  return true;
}

export function cambiarEstadoRecurrente(id, activo) {
  const recurrentes = leerRecurrentes();
  const indice = recurrentes.findIndex((entrada) => entrada.id === id);

  if (indice === -1) {
    throw new Error('El movimiento recurrente ya no existe.');
  }

  recurrentes[indice] = { ...recurrentes[indice], activo: Boolean(activo) };
  escribirRecurrentes(recurrentes);
  return aRecurrentePublico(recurrentes[indice]);
}

export function avanzarRecurrente(id) {
  const recurrentes = leerRecurrentes();
  const indice = recurrentes.findIndex((entrada) => entrada.id === id);

  if (indice === -1) {
    throw new Error('El movimiento recurrente ya no existe.');
  }

  const actual = recurrentes[indice];
  const siguienteFecha = calcularSiguienteFechaRecurrente(
    actual.proximaFecha,
    actual.frecuencia,
    actual.diaMes
  );

  if (!siguienteFecha) {
    throw new Error('No se pudo calcular la siguiente fecha del movimiento recurrente.');
  }

  const actualizado = { ...actual, proximaFecha: siguienteFecha };
  recurrentes[indice] = actualizado;
  escribirRecurrentes(recurrentes);
  return aRecurrentePublico(actualizado);
}

export function esRecurrenteValidoParaRespaldo(entrada) {
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) {
    return false;
  }

  const id = typeof entrada.id === 'string' ? entrada.id.trim() : '';
  const banco = typeof entrada.banco === 'string' ? entrada.banco.trim() : '';
  const campos = normalizarCamposRecurrente(entrada);
  const montoValido =
    (Number.isSafeInteger(entrada.montoCentavos) &&
      entrada.montoCentavos > 0 &&
      entrada.montoCentavos <= LIMITE_MONTO_CENTAVOS) ||
    (typeof entrada.monto === 'number' &&
      Number.isFinite(entrada.monto) &&
      entrada.monto > 0 &&
      entrada.monto <= LIMITE_MONTO_RECURRENTE);

  return (
    Boolean(id) &&
    typeof entrada.nombre === 'string' &&
    Boolean(campos.tipo) &&
    montoValido &&
    Boolean(banco) &&
    esIconoRecurrenteValido(entrada.icono) &&
    esCategoriaRecurrenteValida(entrada.categoria) &&
    Boolean(campos.frecuencia) &&
    Boolean(campos.proximaFecha) &&
    Number.isInteger(entrada.diaMes) &&
    entrada.diaMes >= 1 &&
    entrada.diaMes <= 31 &&
    typeof entrada.activo === 'boolean'
  );
}
