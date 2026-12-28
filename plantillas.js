/**
 * Plantillas de movimientos frecuentes.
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

export const STORAGE_KEY_PLANTILLAS = 'plantillas.v1';
export const MAX_NOMBRE_PLANTILLA = 60;
export const LIMITE_MONTO_PLANTILLA = LIMITE_MONTO;

function generarIdPlantilla() {
  return `plantilla-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizarNombrePlantilla(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarCategoriaPlantilla(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizarPlantilla(dato) {
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) {
    return null;
  }

  const id = typeof dato.id === 'string' ? dato.id.trim() : '';
  const nombre = normalizarNombrePlantilla(dato.nombre);
  const tipo = dato.tipo === 'ingreso' || dato.tipo === 'gasto' ? dato.tipo : '';
  let montoCentavos = 0;

  if (dato.montoCentavos !== undefined) {
    if (Number.isSafeInteger(dato.montoCentavos)) {
      montoCentavos = dato.montoCentavos;
    }
  } else {
    // Formato anterior: monto en pesos con decimales.
    const montoNumero = Number(dato.monto);
    if (Number.isFinite(montoNumero)) {
      montoCentavos = aCentavos(redondearMonto(montoNumero));
    }
  }

  const banco = typeof dato.banco === 'string' ? normalizarBanco(dato.banco) : '';
  const icono = typeof dato.icono === 'string' && obtenerIcono(dato.icono) ? dato.icono : '';
  const categoria = normalizarCategoriaPlantilla(dato.categoria);

  if (
    !id ||
    !nombre ||
    nombre.length > MAX_NOMBRE_PLANTILLA ||
    !tipo ||
    montoCentavos <= 0 ||
    montoCentavos > LIMITE_MONTO_CENTAVOS ||
    !banco
  ) {
    return null;
  }

  return { id, nombre, tipo, montoCentavos, icono, categoria, banco };
}

function aPlantillaPublica(plantilla) {
  return {
    id: plantilla.id,
    nombre: plantilla.nombre,
    tipo: plantilla.tipo,
    monto: plantilla.montoCentavos / 100,
    icono: plantilla.icono,
    categoria: plantilla.categoria,
    banco: plantilla.banco,
  };
}

function leerPlantillas() {
  let crudo = null;

  try {
    crudo = localStorage.getItem(STORAGE_KEY_PLANTILLAS);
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
    respaldarDatoDanado(STORAGE_KEY_PLANTILLAS, crudo);
    return [];
  }

  if (!Array.isArray(datos)) {
    respaldarDatoDanado(STORAGE_KEY_PLANTILLAS, crudo);
    return [];
  }

  const resultado = [];
  const ids = new Set();

  for (const entrada of datos) {
    const plantilla = sanitizarPlantilla(entrada);

    if (!plantilla || ids.has(plantilla.id)) {
      continue;
    }

    ids.add(plantilla.id);
    resultado.push(plantilla);
  }

  const huboDescarte = resultado.length !== datos.length;
  if (huboDescarte) {
    respaldarDatoDanado(STORAGE_KEY_PLANTILLAS, crudo);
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
      escribirPlantillas(resultado);
    } catch (error) {
      console.warn('Zent: no se pudieron migrar las plantillas al formato en centavos.', error);
    }
  }

  return resultado;
}

function escribirPlantillas(plantillas) {
  try {
    if (plantillas.length === 0) {
      localStorage.removeItem(STORAGE_KEY_PLANTILLAS);
    } else {
      localStorage.setItem(STORAGE_KEY_PLANTILLAS, JSON.stringify(plantillas));
    }
  } catch (error) {
    throw new Error('No se pudieron guardar las plantillas en este dispositivo.');
  }
}

function validarNombrePlantilla(nombre) {
  const limpio = normalizarNombrePlantilla(nombre);

  if (!limpio) {
    throw new Error('Escribe un nombre para la plantilla.');
  }

  if (limpio.length > MAX_NOMBRE_PLANTILLA) {
    throw new Error('El nombre de la plantilla no puede superar los 60 caracteres.');
  }

  return limpio;
}

function validarTipoPlantilla(tipo) {
  if (tipo !== 'gasto' && tipo !== 'ingreso') {
    throw new Error('El tipo de la plantilla no es válido.');
  }

  return tipo;
}

function validarMontoPlantilla(monto) {
  const numero = Number(monto);

  if (!Number.isFinite(numero) || numero <= 0) {
    throw new Error('El monto de la plantilla debe ser mayor que cero.');
  }

  const redondeado = redondearMonto(numero);

  if (redondeado > LIMITE_MONTO_PLANTILLA) {
    throw new Error(`El monto de la plantilla no puede superar $${LIMITE_MONTO_TEXTO}.`);
  }

  return aCentavos(redondeado);
}

function validarBancoPlantilla(banco) {
  const normalizado = typeof banco === 'string' ? normalizarBanco(banco) : '';

  if (!normalizado) {
    throw new Error('Selecciona un banco para guardar la plantilla.');
  }

  return normalizado;
}

function validarIconoPlantilla(icono) {
  return typeof icono === 'string' && obtenerIcono(icono) ? icono : '';
}

export function obtenerPlantillas() {
  return leerPlantillas().map(aPlantillaPublica);
}

export function obtenerPlantilla(id) {
  const plantilla = leerPlantillas().find((entrada) => entrada.id === id);
  return plantilla ? aPlantillaPublica(plantilla) : null;
}

export function crearPlantilla({ nombre, tipo, monto, icono = '', categoria = '', banco } = {}) {
  const plantilla = {
    id: generarIdPlantilla(),
    nombre: validarNombrePlantilla(nombre),
    tipo: validarTipoPlantilla(tipo),
    montoCentavos: validarMontoPlantilla(monto),
    icono: validarIconoPlantilla(icono),
    categoria: normalizarCategoriaPlantilla(categoria),
    banco: validarBancoPlantilla(banco),
  };

  const plantillas = leerPlantillas();
  plantillas.unshift(plantilla);
  escribirPlantillas(plantillas);
  return aPlantillaPublica(plantilla);
}

export function actualizarPlantilla(id, datos = {}) {
  const plantillas = leerPlantillas();
  const indice = plantillas.findIndex((entrada) => entrada.id === id);

  if (indice === -1) {
    throw new Error('La plantilla ya no existe.');
  }

  const actual = plantillas[indice];
  const actualizada = {
    id: actual.id,
    nombre: validarNombrePlantilla(datos.nombre !== undefined ? datos.nombre : actual.nombre),
    tipo: validarTipoPlantilla(datos.tipo !== undefined ? datos.tipo : actual.tipo),
    montoCentavos: validarMontoPlantilla(
      datos.monto !== undefined ? datos.monto : actual.montoCentavos / 100
    ),
    icono: validarIconoPlantilla(datos.icono !== undefined ? datos.icono : actual.icono),
    categoria:
      datos.categoria !== undefined
        ? normalizarCategoriaPlantilla(datos.categoria)
        : actual.categoria,
    banco: validarBancoPlantilla(datos.banco !== undefined ? datos.banco : actual.banco),
  };

  plantillas[indice] = actualizada;
  escribirPlantillas(plantillas);
  return aPlantillaPublica(actualizada);
}

export function eliminarPlantilla(id) {
  const plantillas = leerPlantillas();
  const filtradas = plantillas.filter((entrada) => entrada.id !== id);

  if (filtradas.length === plantillas.length) {
    return false;
  }

  escribirPlantillas(filtradas);
  return true;
}

export function esPlantillaValidaParaRespaldo(entrada) {
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) {
    return false;
  }

  const id = typeof entrada.id === 'string' ? entrada.id.trim() : '';
  const nombre = typeof entrada.nombre === 'string' ? entrada.nombre.trim() : '';
  const tipo = entrada.tipo;
  const montoValido =
    (Number.isSafeInteger(entrada.montoCentavos) &&
      entrada.montoCentavos > 0 &&
      entrada.montoCentavos <= LIMITE_MONTO_CENTAVOS) ||
    (typeof entrada.monto === 'number' &&
      Number.isFinite(entrada.monto) &&
      entrada.monto > 0 &&
      entrada.monto <= LIMITE_MONTO_PLANTILLA);
  const banco = typeof entrada.banco === 'string' ? entrada.banco.trim() : '';
  const iconoValido =
    entrada.icono === undefined ||
    entrada.icono === '' ||
    (typeof entrada.icono === 'string' && Boolean(obtenerIcono(entrada.icono)));
  const categoriaValida = entrada.categoria === undefined || typeof entrada.categoria === 'string';

  return (
    Boolean(id) &&
    Boolean(nombre) &&
    (tipo === 'gasto' || tipo === 'ingreso') &&
    montoValido &&
    Boolean(banco) &&
    iconoValido &&
    categoriaValida
  );
}
