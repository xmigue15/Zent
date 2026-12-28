/**
 * Personalización de bancos: nombres visibles, logos y creación de bancos propios.
 */

import {
  BANCOS,
  LOGOS_BANCOS,
  MAX_LOGO_DATA_URL,
  MAX_NOMBRE_BANCO,
  PREFIJO_BANCO_PERSONALIZADO,
  STORAGE_KEY_PERSONALIZACIONES,
  esIdPersonalizado,
  esLogoImagenDataUrl,
  generarNumeroTarjeta,
  normalizarEspacios,
  normalizarTextoComparacion,
  validarColorBanco,
} from './bancos-base.js';
import {
  normalizarBanco,
  leerPersonalizados,
  guardarPersonalizados,
  obtenerBancosActivos,
} from './bancos-registro.js';
import { respaldarDatoDanado } from './datos-danados.js';
import { LIMITE_MONTO, LIMITE_MONTO_TEXTO, aCentavos } from './dinero.js';

// Las personalizaciones se guardan por banco canónico: { nombre?: string, logo?: data URL de imagen }.
// Los logos de texto de versiones anteriores se ignoran y se usa el fallback de iniciales.
function leerPersonalizaciones() {
  const crudo = localStorage.getItem(STORAGE_KEY_PERSONALIZACIONES);
  if (!crudo) return {};

  try {
    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      respaldarDatoDanado(STORAGE_KEY_PERSONALIZACIONES, crudo);
      return {};
    }

    const personalizaciones = {};

    for (const banco of BANCOS) {
      const entrada = datos[banco];
      if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) continue;

      const nombre =
        typeof entrada.nombre === 'string' ? normalizarEspacios(entrada.nombre) : '';
      const logo = typeof entrada.logo === 'string' ? entrada.logo.trim() : '';
      const nombreValido =
        nombre && nombre !== banco && Array.from(nombre).length <= MAX_NOMBRE_BANCO
          ? nombre
          : '';
      const logoValido = esLogoImagenDataUrl(logo) ? logo : '';

      if (!nombreValido && !logoValido) continue;

      const normalizada = {};

      if (nombreValido) normalizada.nombre = nombreValido;
      if (logoValido) normalizada.logo = logoValido;

      personalizaciones[banco] = normalizada;
    }

    return personalizaciones;
  } catch {
    respaldarDatoDanado(STORAGE_KEY_PERSONALIZACIONES, crudo);
    return {};
  }
}

function guardarPersonalizaciones(personalizaciones) {
  if (Object.keys(personalizaciones).length === 0) {
    localStorage.removeItem(STORAGE_KEY_PERSONALIZACIONES);
    return;
  }

  localStorage.setItem(STORAGE_KEY_PERSONALIZACIONES, JSON.stringify(personalizaciones));
}

/**
 * Devuelve el nombre visible personalizado de un banco, o su nombre canónico si no tiene alias.
 * @param {unknown} banco Nombre canónico del banco.
 * @returns {string}
 */
export function obtenerNombreBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return '';
  if (esIdPersonalizado(nombre)) {
    return leerPersonalizados().find((item) => item.id === nombre)?.nombre || '';
  }
  return leerPersonalizaciones()[nombre]?.nombre || nombre;
}

/**
 * Devuelve el logo personalizado de un banco como data URL de imagen, o '' si no tiene.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @returns {string}
 */
export function obtenerLogoBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return '';
  if (esIdPersonalizado(nombre)) {
    return leerPersonalizados().find((item) => item.id === nombre)?.logo || '';
  }
  return leerPersonalizaciones()[nombre]?.logo || '';
}

/**
 * Devuelve la ruta local del logo predeterminado de un banco canónico, o '' si no existe.
 * @param {unknown} banco Nombre canónico del banco.
 * @returns {string}
 */
export function obtenerLogoPredeterminadoBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre) return '';
  if (esIdPersonalizado(nombre)) return '';
  return LOGOS_BANCOS[nombre] || '';
}

/**
 * Devuelve el color de tarjeta de un banco personalizado, o '' para los bancos canónicos.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @returns {string}
 */
export function obtenerColorBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre || !esIdPersonalizado(nombre)) return '';
  return leerPersonalizados().find((item) => item.id === nombre)?.color || '';
}

/**
 * Devuelve los 4 dígitos de la tarjeta de un banco personalizado, o '' para los canónicos.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @returns {string}
 */
export function obtenerNumeroTarjetaBanco(banco) {
  const nombre = normalizarBanco(banco);
  if (!nombre || !esIdPersonalizado(nombre)) return '';
  return leerPersonalizados().find((item) => item.id === nombre)?.numero || '';
}

/**
 * Valida y normaliza el nombre visible de un banco activo.
 * @param {unknown} banco Nombre canónico del banco.
 * @param {unknown} valor Nombre escrito por el usuario.
 * @returns {string} Nombre visible normalizado (el canónico si coincide con él).
 * @throws {Error} Si está vacío, supera el máximo o coincide con otro banco activo.
 */
function validarNombreDisponibleBanco(valor, idExcluido = '') {
  const nombre = typeof valor === 'string' ? normalizarEspacios(valor) : '';

  if (!nombre) {
    throw new Error('Escribe el nombre del banco.');
  }

  if (Array.from(nombre).length > MAX_NOMBRE_BANCO) {
    throw new Error(`El nombre del banco no puede superar los ${MAX_NOMBRE_BANCO} caracteres.`);
  }

  const comparacion = normalizarTextoComparacion(nombre);

  for (const otroBanco of obtenerBancosActivos()) {
    if (otroBanco === idExcluido) continue;

    if (normalizarTextoComparacion(obtenerNombreBanco(otroBanco)) === comparacion) {
      throw new Error('Ya tienes un banco activo con ese nombre.');
    }
  }

  return nombre;
}

/**
 * Valida y normaliza el nombre visible de un banco nuevo.
 * @param {unknown} valor Nombre escrito por el usuario.
 * @returns {string} Nombre visible normalizado.
 * @throws {Error} Si está vacío, supera el máximo o coincide con otro banco activo.
 */
export function validarNombreNuevoBanco(valor) {
  return validarNombreDisponibleBanco(valor);
}

/**
 * Valida y normaliza el nombre visible de un banco activo.
 * @param {unknown} banco Nombre canónico o id de banco personalizado.
 * @param {unknown} valor Nombre escrito por el usuario.
 * @returns {string} Nombre visible normalizado (el canónico si coincide con él).
 * @throws {Error} Si está vacío, supera el máximo o coincide con otro banco activo.
 */
export function validarNombreBancoPersonalizado(banco, valor) {
  const nombreBanco = normalizarBanco(banco);
  if (!nombreBanco) {
    throw new Error('El banco seleccionado no es válido.');
  }

  return validarNombreDisponibleBanco(valor, nombreBanco);
}

/**
 * Valida el logo de un banco como data URL de imagen.
 * @param {unknown} valor Data URL de imagen o '' para quitarlo (fallback a iniciales).
 * @returns {string} Logo normalizado; '' si se deja vacío.
 * @throws {Error} Si no es una imagen válida o supera el tamaño permitido.
 */
export function validarLogoBancoPersonalizado(valor) {
  const logo = typeof valor === 'string' ? valor.trim() : '';

  if (!logo) return '';

  if (!/^data:image\/[a-z0-9.+-]+;base64,/i.test(logo)) {
    throw new Error('El logo debe ser una imagen válida.');
  }

  if (logo.length > MAX_LOGO_DATA_URL) {
    throw new Error('La imagen del logo es demasiado grande.');
  }

  if (!esLogoImagenDataUrl(logo)) {
    throw new Error('El logo debe ser una imagen válida.');
  }

  return logo;
}

/**
 * Guarda el nombre y el logo (imagen) personalizados de un banco canónico.
 * El nombre igual al canónico y el logo vacío se guardan como ausencia de personalización.
 * @param {unknown} banco Nombre canónico del banco.
 * @param {{nombre?: unknown, logo?: unknown}} datos Personalización.
 * @returns {{nombre: string, logo: string}} Personalización normalizada resultante.
 */
export function guardarPersonalizacionBanco(banco, datos = {}) {
  const nombreBanco = normalizarBanco(banco);
  if (!nombreBanco) {
    throw new Error('El banco seleccionado no es válido.');
  }

  const nombre = validarNombreBancoPersonalizado(nombreBanco, datos.nombre);
  const logo = validarLogoBancoPersonalizado(datos.logo);

  if (esIdPersonalizado(nombreBanco)) {
    const personalizados = leerPersonalizados();
    const indice = personalizados.findIndex((item) => item.id === nombreBanco);
    if (indice === -1) {
      throw new Error('El banco seleccionado no es válido.');
    }
    personalizados[indice] = { ...personalizados[indice], nombre, logo };
    guardarPersonalizados(personalizados);
    return { nombre, logo };
  }

  const personalizaciones = leerPersonalizaciones();
  const normalizada = {};

  if (nombre !== nombreBanco) normalizada.nombre = nombre;
  if (logo) normalizada.logo = logo;

  if (normalizada.nombre || normalizada.logo) {
    personalizaciones[nombreBanco] = normalizada;
  } else {
    delete personalizaciones[nombreBanco];
  }

  guardarPersonalizaciones(personalizaciones);
  return { nombre, logo };
}

export function validarMontoSaldoInicial(monto) {
  const vacio =
    monto === null ||
    monto === undefined ||
    typeof monto === 'boolean' ||
    (typeof monto === 'string' && monto.trim() === '');
  const valor = vacio ? NaN : Number(monto);

  if (!Number.isFinite(valor)) {
    throw new Error('El saldo inicial debe ser un número mayor o igual que cero.');
  }

  if (valor < 0) {
    throw new Error('El saldo inicial no puede ser negativo.');
  }

  if (valor > LIMITE_MONTO) {
    throw new Error(`El saldo inicial no puede superar los $${LIMITE_MONTO_TEXTO}.`);
  }

  const montoCentavos = aCentavos(valor);
  if (!Number.isSafeInteger(montoCentavos)) {
    throw new Error('El saldo inicial no es válido.');
  }

  return montoCentavos === 0 ? 0 : montoCentavos;
}

/**
 * Crea y guarda un banco personalizado con nombre, logo opcional, color y saldo inicial.
 * @param {{nombre?: unknown, logo?: unknown, color?: unknown, saldo?: unknown}} datos
 * @returns {string} Id estable del banco personalizado creado.
 */
export function crearBancoPersonalizado(datos = {}) {
  const nombre = validarNombreNuevoBanco(datos.nombre);
  const logo = validarLogoBancoPersonalizado(datos.logo);
  const color = validarColorBanco(datos.color);
  const saldoCentavos = validarMontoSaldoInicial(datos.saldo);
  const personalizados = leerPersonalizados();
  const numerosUsados = new Set(personalizados.map((banco) => banco.numero));
  const numero = generarNumeroTarjeta(numerosUsados);
  let id = '';

  do {
    const sufijo = Math.random().toString(36).slice(2, 8);
    id = `${PREFIJO_BANCO_PERSONALIZADO}${Date.now().toString(36)}-${sufijo}`;
  } while (personalizados.some((banco) => banco.id === id));

  personalizados.push({
    id,
    nombre,
    logo,
    color,
    saldoCentavos,
    numero,
    eliminado: false,
    creadoEn: new Date().toISOString(),
  });
  guardarPersonalizados(personalizados);
  return id;
}
