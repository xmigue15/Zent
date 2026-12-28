/**
 * Movimientos recurrentes.
 * Persistencia: localStorage en una clave propia.
 */

import { normalizarBanco } from './bancos.js';
import { obtenerIcono } from './iconos.js';
import { respaldarDatoDanado } from './datos-danados.js';
import {
  LIMITE_MONTO,
  LIMITE_MONTO_TEXTO,
  LIMITE_MONTO_CENTAVOS,
  aCentavos,
  redondearMonto,
} from './dinero.js';
import {
  FRECUENCIAS_VALIDAS,
  parsearFechaISO,
  esFechaISOValida,
  calcularSiguienteFechaRecurrente,
} from './recurrentes-fechas.js';

export { calcularSiguienteFechaRecurrente } from './recurrentes-fechas.js';

export const STORAGE_KEY_RECURRENTES = 'recurrentes.v1';
export const LIMITE_MONTO_RECURRENTE = LIMITE_MONTO;
export const MAX_NOMBRE_RECURRENTE = 60;

function generarIdRecurrente() {
  return `recurrente-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizarTextoRecurrente(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function esIconoRecurrenteValido(icono) {
  return (
    icono === undefined ||
    icono === '' ||
    (typeof icono === 'string' && Boolean(obtenerIcono(icono)))
  );
}

function esCategoriaRecurrenteValida(categoria) {
  return categoria === undefined || typeof categoria === 'string';
}

// Normaliza todos los campos de una regla una sola vez. Las tres validaciones
// (al leer, al escribir y en el respaldo) parten de estas mismas reglas.
function normalizarCamposRecurrente(dato) {
  let montoCentavos = NaN;
  if (dato.montoCentavos !== undefined) {
    if (Number.isSafeInteger(dato.montoCentavos)) {
      montoCentavos = dato.montoCentavos;
    }
  } else {
    // Formato anterior: monto en pesos con decimales.
    const montoNumero = Number(dato.monto);
    montoCentavos = Number.isFinite(montoNumero) ? aCentavos(redondearMonto(montoNumero)) : NaN;
  }

  const proximaFecha = esFechaISOValida(dato.proximaFecha) ? dato.proximaFecha.trim() : '';
  const fechaObjeto = parsearFechaISO(proximaFecha);
  const diaDato = Number(dato.diaMes);
  const diaMes =
    Number.isInteger(diaDato) && diaDato >= 1 && diaDato <= 31
      ? diaDato
      : fechaObjeto
        ? fechaObjeto.getDate()
        : 0;

  return {
    nombre: normalizarTextoRecurrente(dato.nombre),
    tipo: dato.tipo === 'ingreso' || dato.tipo === 'gasto' ? dato.tipo : '',
    montoCentavos,
    banco: typeof dato.banco === 'string' ? normalizarBanco(dato.banco) : '',
    icono: typeof dato.icono === 'string' && obtenerIcono(dato.icono) ? dato.icono : '',
    categoria: normalizarTextoRecurrente(dato.categoria),
    frecuencia: FRECUENCIAS_VALIDAS.includes(dato.frecuencia) ? dato.frecuencia : '',
    proximaFecha,
    diaMes,
    activo: typeof dato.activo === 'boolean' ? dato.activo : true,
  };
}

function sanitizarRecurrente(dato) {
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) {
    return null;
  }

  const id = typeof dato.id === 'string' ? dato.id.trim() : '';
  const campos = normalizarCamposRecurrente(dato);

  if (
    !id ||
    !campos.tipo ||
    !(campos.montoCentavos > 0) ||
    campos.montoCentavos > LIMITE_MONTO_CENTAVOS ||
    !campos.banco ||
    !campos.frecuencia ||
    !campos.proximaFecha ||
    !campos.diaMes ||
    campos.nombre.length > MAX_NOMBRE_RECURRENTE
  ) {
    return null;
  }

  return {
    id,
    nombre: campos.nombre,
    tipo: campos.tipo,
    montoCentavos: campos.montoCentavos,
    icono: campos.icono,
    categoria: campos.categoria,
    banco: campos.banco,
    frecuencia: campos.frecuencia,
    proximaFecha: campos.proximaFecha,
    diaMes: campos.diaMes,
    activo: campos.activo,
  };
}

function leerRecurrentes() {
  let crudo = null;

  try {
    crudo = localStorage.getItem(STORAGE_KEY_RECURRENTES);
  } catch (error) {
    return [];
  }

  if (!crudo) {
    return [];
  }

  let datos;

  try {
    datos = JSON.parse(crudo);
  } catch (error) {
    respaldarDatoDanado(STORAGE_KEY_RECURRENTES, crudo);
    return [];
  }

  if (!Array.isArray(datos)) {
    respaldarDatoDanado(STORAGE_KEY_RECURRENTES, crudo);
    return [];
  }

  const resultado = [];
  const ids = new Set();

  for (const entrada of datos) {
    const recurrente = sanitizarRecurrente(entrada);

    if (!recurrente || ids.has(recurrente.id)) {
      continue;
    }

    ids.add(recurrente.id);
    resultado.push(recurrente);
  }

  const huboDescarte = resultado.length !== datos.length;
  if (huboDescarte) {
    respaldarDatoDanado(STORAGE_KEY_RECURRENTES, crudo);
  }

  const necesitaMigracion = datos.some(
    (dato) =>
      dato &&
      typeof dato === 'object' &&
      (!Number.isSafeInteger(dato.montoCentavos) ||
        Object.prototype.hasOwnProperty.call(dato, 'monto'))
  );

  if (necesitaMigracion && !huboDescarte) {
    try {
      escribirRecurrentes(resultado);
    } catch (error) {
      console.warn('Zent: no se pudieron migrar los recurrentes al formato en centavos.', error);
    }
  }

  return resultado;
}

function aRecurrentePublico(recurrente) {
  return {
    id: recurrente.id,
    nombre: recurrente.nombre,
    tipo: recurrente.tipo,
    monto: recurrente.montoCentavos / 100,
    icono: recurrente.icono,
    categoria: recurrente.categoria,
    banco: recurrente.banco,
    frecuencia: recurrente.frecuencia,
    proximaFecha: recurrente.proximaFecha,
    diaMes: recurrente.diaMes,
    activo: recurrente.activo,
  };
}

function escribirRecurrentes(recurrentes) {
  try {
    if (recurrentes.length === 0) {
      localStorage.removeItem(STORAGE_KEY_RECURRENTES);
    } else {
      localStorage.setItem(STORAGE_KEY_RECURRENTES, JSON.stringify(recurrentes));
    }
  } catch (error) {
    throw new Error('No se pudieron guardar los movimientos recurrentes en este dispositivo.');
  }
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
