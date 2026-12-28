/**
 * Catálogo base y utilidades puras de bancos.
 * Constantes de almacenamiento, bancos canónicos, logos y helpers sin estado.
 */

export const STORAGE_KEY = 'bancos.saldos.v1';
export const STORAGE_KEY_ELIMINADOS = 'bancos.eliminados.v1';
export const STORAGE_KEY_PERSONALIZACIONES = 'bancos.personalizaciones.v1';
export const STORAGE_KEY_PERSONALIZADOS = 'bancos.personalizados.v1';
export const PREFIJO_BANCO_PERSONALIZADO = 'personalizado:';
export const PATRON_ID_PERSONALIZADO = /^personalizado:[a-z0-9-]{4,64}$/;
export const COLOR_BANCO_PREDETERMINADO = '#004a99';
export { LIMITE_MONTO } from './dinero.js';
export const MAX_NOMBRE_BANCO = 30;
export const MAX_LOGO_DATA_URL = 300_000;

export const BANCOS = Object.freeze([
  'Bancolombia',
  'Davivienda',
  'Banco de Bogotá',
  'BBVA Colombia',
  'Banco de Occidente',
  'Banco Popular',
  'Scotiabank Colpatria',
  'Banco Agrario de Colombia',
  'Banco Caja Social',
  'Banco Itaú',
  'NU',
  'Nequi',
  'Efectivo',
]);

/** Logos predeterminados locales por banco canónico. */
export const LOGOS_BANCOS = Object.freeze({
  Bancolombia: 'logos-bancos/bancolombia.png',
  Davivienda: 'logos-bancos/davivienda.png',
  'Banco de Bogotá': 'logos-bancos/banco-de-bogota.png',
  'BBVA Colombia': 'logos-bancos/bbva-colombia.png',
  'Banco de Occidente': 'logos-bancos/banco-de-occidente.png',
  'Banco Popular': 'logos-bancos/banco-popular.png',
  'Scotiabank Colpatria': 'logos-bancos/scotiabank-colpatria.png',
  'Banco Agrario de Colombia': 'logos-bancos/banco-agrario-de-colombia.png',
  'Banco Caja Social': 'logos-bancos/banco-caja-social.png',
  'Banco Itaú': 'logos-bancos/banco-itau.png',
  NU: 'logos-bancos/nu.png',
  Nequi: 'logos-bancos/nequi.png',
});

export function crearSaldosVacios() {
  const saldos = {};

  for (const banco of BANCOS) {
    saldos[banco] = 0;
  }

  return saldos;
}

export function esIdPersonalizado(valor) {
  return typeof valor === 'string' && PATRON_ID_PERSONALIZADO.test(valor);
}

export function normalizarColorHex(valor) {
  if (typeof valor !== 'string') return '';
  const color = valor.trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(color) ? color : '';
}

export function validarColorBanco(valor) {
  const color = normalizarColorHex(valor);
  if (!color) {
    throw new Error('Elige un color válido para la tarjeta.');
  }
  return color;
}

export function normalizarNumeroTarjeta(valor) {
  if (typeof valor !== 'string') return '';
  const numero = valor.trim();
  return /^\d{4}$/.test(numero) && numero !== '0000' ? numero : '';
}

export function generarNumeroTarjeta(usados = new Set()) {
  for (let intento = 0; intento < 9000; intento += 1) {
    const numero = String(1000 + Math.floor(Math.random() * 9000));
    if (!usados.has(numero)) return numero;
  }
  return '1000';
}

export function normalizarEspacios(texto) {
  return texto.replace(/\s+/g, ' ').trim();
}

export function normalizarTextoComparacion(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function esLogoImagenDataUrl(valor) {
  return (
    typeof valor === 'string' &&
    valor.length <= MAX_LOGO_DATA_URL &&
    /^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/]+={0,2}$/i.test(valor)
  );
}
