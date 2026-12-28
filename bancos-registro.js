/**
 * Registro de bancos: personalizados guardados, eliminados y bancos activos.
 * Persistencia: localStorage en claves propias de bancos.
 */

import {
  BANCOS,
  COLOR_BANCO_PREDETERMINADO,
  MAX_NOMBRE_BANCO,
  STORAGE_KEY_ELIMINADOS,
  STORAGE_KEY_PERSONALIZADOS,
  esIdPersonalizado,
  esLogoImagenDataUrl,
  generarNumeroTarjeta,
  normalizarColorHex,
  normalizarEspacios,
  normalizarNumeroTarjeta,
} from './bancos-base.js';
import { respaldarDatoDanado } from './datos-danados.js';

// Los bancos personalizados se guardan como lista de registros con id propio.
// El borrado es lógico (eliminado: true) para conservar nombre y logo en movimientos antiguos.
export function leerPersonalizados() {
  const crudo = localStorage.getItem(STORAGE_KEY_PERSONALIZADOS);
  if (!crudo) return [];

  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) {
      respaldarDatoDanado(STORAGE_KEY_PERSONALIZADOS, crudo);
      return [];
    }

    const vistos = new Set();
    const numerosVistos = new Set();
    const bancos = [];
    let necesitaGuardar = false;

    for (const item of datos) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;

      const id = typeof item.id === 'string' ? item.id.trim() : '';
      if (!esIdPersonalizado(id) || vistos.has(id)) continue;

      const nombre = typeof item.nombre === 'string' ? normalizarEspacios(item.nombre) : '';
      if (!nombre || Array.from(nombre).length > MAX_NOMBRE_BANCO) continue;

      const logoCrudo = typeof item.logo === 'string' ? item.logo.trim() : '';
      const logo = esLogoImagenDataUrl(logoCrudo) ? logoCrudo : '';
      const color = normalizarColorHex(item.color) || COLOR_BANCO_PREDETERMINADO;
      let numero = normalizarNumeroTarjeta(item.numero);
      if (!numero || numerosVistos.has(numero)) {
        numero = generarNumeroTarjeta(numerosVistos);
        necesitaGuardar = true;
      }
      numerosVistos.add(numero);
      const saldoCrudo = item.saldoCentavos;
      const saldoCentavos =
        typeof saldoCrudo === 'number' &&
        Number.isFinite(saldoCrudo) &&
        Number.isSafeInteger(Math.round(saldoCrudo))
          ? Math.round(saldoCrudo)
          : 0;
      const eliminado = item.eliminado === true;
      const creadoEn = typeof item.creadoEn === 'string' ? item.creadoEn : '';

      bancos.push({ id, nombre, logo, color, saldoCentavos, numero, eliminado, creadoEn });
      vistos.add(id);
    }

    if (necesitaGuardar && bancos.length > 0) {
      try {
        guardarPersonalizados(bancos);
      } catch {
        // Si no se puede persistir la migración, se mantiene el número generado en memoria.
      }
    }

    if (bancos.length !== datos.length) {
      respaldarDatoDanado(STORAGE_KEY_PERSONALIZADOS, crudo);
    }
    return bancos;
  } catch {
    respaldarDatoDanado(STORAGE_KEY_PERSONALIZADOS, crudo);
    return [];
  }
}

export function guardarPersonalizados(bancos) {
  if (bancos.length === 0) {
    localStorage.removeItem(STORAGE_KEY_PERSONALIZADOS);
    return;
  }

  localStorage.setItem(STORAGE_KEY_PERSONALIZADOS, JSON.stringify(bancos));
}

/**
 * Devuelve el nombre canónico o el id del banco personalizado, o '' si no es válido.
 * @param {unknown} banco
 * @returns {string}
 */
export function normalizarBanco(banco) {
  if (typeof banco !== 'string') return '';
  const nombre = banco.replace(/\s+/g, ' ').trim();
  if (BANCOS.includes(nombre)) return nombre;
  if (esIdPersonalizado(nombre) && leerPersonalizados().some((item) => item.id === nombre)) {
    return nombre;
  }
  return '';
}

/**
 * Indica si el valor corresponde a un banco disponible.
 * @param {unknown} banco
 * @returns {boolean}
 */
export function esBancoValido(banco) {
  return normalizarBanco(banco) !== '';
}

// Los bancos eliminados se guardan como lista de nombres canónicos, sin duplicados ni valores inválidos.
export function leerEliminados() {
  const crudo = localStorage.getItem(STORAGE_KEY_ELIMINADOS);
  if (!crudo) return [];

  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) {
      respaldarDatoDanado(STORAGE_KEY_ELIMINADOS, crudo);
      return [];
    }

    const eliminados = new Set();
    let hayInvalidos = false;

    for (const item of datos) {
      const nombre = normalizarBanco(item);
      if (nombre) eliminados.add(nombre);
      else hayInvalidos = true;
    }

    if (hayInvalidos) {
      respaldarDatoDanado(STORAGE_KEY_ELIMINADOS, crudo);
    }
    return BANCOS.filter((banco) => eliminados.has(banco));
  } catch {
    respaldarDatoDanado(STORAGE_KEY_ELIMINADOS, crudo);
    return [];
  }
}

export function guardarEliminados(eliminados) {
  localStorage.setItem(STORAGE_KEY_ELIMINADOS, JSON.stringify(eliminados));
}

/**
 * Devuelve los bancos eliminados por el usuario, en el orden canónico.
 * @returns {string[]}
 */
export function obtenerBancosEliminados() {
  const eliminados = leerEliminados();
  const personalizados = leerPersonalizados()
    .filter((banco) => banco.eliminado)
    .map((banco) => banco.id);
  return [...eliminados, ...personalizados];
}

/**
 * Devuelve los bancos que el usuario no ha eliminado, en el orden canónico y luego los personalizados.
 * @returns {string[]}
 */
export function obtenerBancosActivos() {
  const eliminados = leerEliminados();
  const canonicos = BANCOS.filter((banco) => !eliminados.includes(banco));
  const personalizados = leerPersonalizados()
    .filter((banco) => !banco.eliminado)
    .map((banco) => banco.id);
  return [...canonicos, ...personalizados];
}

/**
 * Marca un banco como eliminado. No borra su saldo guardado ni modifica movimientos.
 * @param {unknown} banco Nombre del banco.
 * @returns {boolean} `true` si el banco es válido y quedó eliminado; `false` en caso contrario.
 */
export function eliminarBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return false;

  if (esIdPersonalizado(nombre)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombre);
    if (indice === -1) return false;
    if (!personalizados[indice].eliminado) {
      personalizados[indice].eliminado = true;
      guardarPersonalizados(personalizados);
    }
    return true;
  }

  const eliminados = leerEliminados();
  if (!eliminados.includes(nombre)) {
    eliminados.push(nombre);
    eliminados.sort((a, b) => BANCOS.indexOf(a) - BANCOS.indexOf(b));
    guardarEliminados(eliminados);
  }

  return true;
}
