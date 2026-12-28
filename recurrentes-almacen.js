/**
 * Almacenamiento y normalización de los movimientos recurrentes.
 * En localStorage se guarda el monto en centavos (montoCentavos); la API pública lo expone en pesos.
 */

import { normalizarBanco } from './bancos.js';
import { obtenerIcono } from './iconos.js';
import { respaldarDatoDanado } from './datos-danados.js';
import {
  LIMITE_MONTO,
  LIMITE_MONTO_CENTAVOS,
  aCentavos,
  redondearMonto,
} from './dinero.js';
import {
  FRECUENCIAS_VALIDAS,
  parsearFechaISO,
  esFechaISOValida,
} from './recurrentes-fechas.js';

export const STORAGE_KEY_RECURRENTES = 'recurrentes.v1';
export const LIMITE_MONTO_RECURRENTE = LIMITE_MONTO;
export const MAX_NOMBRE_RECURRENTE = 60;

function normalizarTextoRecurrente(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function esIconoRecurrenteValido(icono) {
  return (
    icono === undefined ||
    icono === '' ||
    (typeof icono === 'string' && Boolean(obtenerIcono(icono)))
  );
}

export function esCategoriaRecurrenteValida(categoria) {
  return categoria === undefined || typeof categoria === 'string';
}

// Normaliza todos los campos de una regla una sola vez. Las tres validaciones
// (al leer, al escribir y en el respaldo) parten de estas mismas reglas.
export function normalizarCamposRecurrente(dato) {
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

export function sanitizarRecurrente(dato) {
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

export function leerRecurrentes() {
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

export function aRecurrentePublico(recurrente) {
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

export function escribirRecurrentes(recurrentes) {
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
