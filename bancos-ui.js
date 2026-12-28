/**
 * Helpers visuales y de presentacion de bancos compartidos por la app y las vistas.
 */

import {
  obtenerNombreBanco,
  obtenerLogoBanco,
  obtenerLogoPredeterminadoBanco,
  validarLogoBancoPersonalizado,
} from './bancos.js';
import { obtenerIcono } from './iconos.js';

const SVG_EFECTIVO = obtenerIcono('banknote')?.svg || '';

let colorAvatarUi = () => '#f3c5a5';

export function inicializarBancosUi(dependencias = {}) {
  if (typeof dependencias.colorAvatar === 'function') {
    colorAvatarUi = dependencias.colorAvatar;
  }
}

function inicialesBanco(nombre) {
  const partes = nombre
    .split(/\s+/)
    .filter((parte) => !/^(de|del|la|el|los|las|y|e)$/i.test(parte));

  if (partes.length > 1) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }

  return nombre.replace(/\s+/g, '').slice(0, 2).toUpperCase();
}

function nombreVisibleBanco(banco) {
  return obtenerNombreBanco(banco) || banco;
}

function logoVisibleBanco(banco, nombre = nombreVisibleBanco(banco)) {
  return (
    obtenerLogoBanco(banco) ||
    obtenerLogoPredeterminadoBanco(banco) ||
    inicialesBanco(nombre)
  );
}

const LOGOS_BANCOS_TARJETA = Object.freeze({
  Bancolombia: 'logos-bancos/sin-fondo/bancolombia.png',
  Davivienda: 'logos-bancos/sin-fondo/davivienda.png',
  'Banco de Bogotá': 'logos-bancos/sin-fondo/banco-de-bogota.png',
  'BBVA Colombia': 'logos-bancos/sin-fondo/bbva-colombia.png',
  'Banco de Occidente': 'logos-bancos/sin-fondo/banco-de-occidente.png',
  'Banco Popular': 'logos-bancos/sin-fondo/banco-popular.png',
  'Scotiabank Colpatria': 'logos-bancos/sin-fondo/scotiabank-colpatria.png',
  'Banco Agrario de Colombia': 'logos-bancos/sin-fondo/banco-agrario-de-colombia.png',
  'Banco Caja Social': 'logos-bancos/sin-fondo/banco-caja-social.png',
  'Banco Itaú': 'logos-bancos/sin-fondo/banco-itau.png',
  NU: 'logos-bancos/sin-fondo/nu.png',
  Nequi: 'logos-bancos/sin-fondo/nequi.png',
});

function logoTarjetaBanco(banco, nombre = nombreVisibleBanco(banco)) {
  if (banco === 'Efectivo') {
    return obtenerLogoBanco(banco) || '';
  }

  return (
    obtenerLogoBanco(banco) ||
    LOGOS_BANCOS_TARJETA[banco] ||
    obtenerLogoPredeterminadoBanco(banco) ||
    inicialesBanco(nombre)
  );
}

function componentesColorHex(color) {
  const hex = color.replace('#', '');
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

function mezclarColorHex(color, destino, proporcionDestino) {
  const [r1, g1, b1] = componentesColorHex(color);
  const [r2, g2, b2] = componentesColorHex(destino);
  const mezclar = (a, b) =>
    Math.round(a + (b - a) * proporcionDestino)
      .toString(16)
      .padStart(2, '0');
  return `#${mezclar(r1, r2)}${mezclar(g1, g2)}${mezclar(b1, b2)}`;
}

function aplicarColorTarjetaPersonalizada(elemento, color) {
  elemento.style.setProperty('--banco-color-oscuro', mezclarColorHex(color, '#000000', 0.45));
  elemento.style.setProperty('--banco-color', color);
  elemento.style.setProperty('--banco-color-claro', mezclarColorHex(color, '#ffffff', 0.22));
  elemento.style.setProperty('--banco-circulo-oscuro', mezclarColorHex(color, '#000000', 0.62));
  elemento.style.setProperty('--banco-circulo-claro', mezclarColorHex(color, '#ffffff', 0.55));
}

const MAX_LOGO_PX = 192;
const MAX_ARCHIVO_LOGO_BYTES = 10 * 1024 * 1024;

function esLogoPersonalizado(logo) {
  return typeof logo === 'string' && logo.startsWith('data:image/');
}

function esLogoImagen(logo) {
  return (
    esLogoPersonalizado(logo) ||
    (typeof logo === 'string' && logo.startsWith('logos-bancos/'))
  );
}

function esIconoEfectivo(banco, logo) {
  return banco === 'Efectivo' && !esLogoImagen(logo) && Boolean(SVG_EFECTIVO);
}

function pintarLogoEnContenedor(elemento, logo, banco = '') {
  elemento.textContent = '';

  if (esIconoEfectivo(banco, logo)) {
    elemento.innerHTML = SVG_EFECTIVO;
    return true;
  }

  if (!esLogoImagen(logo)) {
    elemento.textContent = logo;
    return false;
  }

  const imagen = document.createElement('img');
  imagen.src = logo;
  imagen.alt = '';
  imagen.draggable = false;
  elemento.append(imagen);
  return true;
}

function pintarAvatarBanco(elemento, banco, logo) {
  const esImagen = esLogoImagen(logo);
  const esEfectivo = esIconoEfectivo(banco, logo);
  const cantidad = Array.from(logo).length;

  elemento.style.background = esImagen ? '#ffffff' : colorAvatarUi(banco);
  elemento.classList.toggle('con-imagen', esImagen);
  elemento.classList.toggle('con-icono', esEfectivo);
  elemento.classList.toggle('logo-medio', !esImagen && !esEfectivo && cantidad === 3);
  elemento.classList.toggle('logo-largo', !esImagen && !esEfectivo && cantidad >= 4);
  pintarLogoEnContenedor(elemento, logo, banco);
}

function cargarImagenLogo(archivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo);
    const imagen = new Image();

    imagen.onload = () => {
      URL.revokeObjectURL(url);
      resolve(imagen);
    };

    imagen.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen. Intenta con otro archivo.'));
    };

    imagen.src = url;
  });
}

async function procesarImagenLogo(archivo) {
  const tipo = typeof archivo.type === 'string' ? archivo.type.toLowerCase() : '';

  if (!tipo.startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen válida.');
  }

  if (archivo.size > MAX_ARCHIVO_LOGO_BYTES) {
    throw new Error('La imagen es demasiado grande. Elige una de hasta 10 MB.');
  }

  const imagen = await cargarImagenLogo(archivo);
  const anchoOriginal = imagen.naturalWidth || imagen.width;
  const altoOriginal = imagen.naturalHeight || imagen.height;

  if (!anchoOriginal || !altoOriginal) {
    throw new Error('No se pudo leer la imagen. Intenta con otro archivo.');
  }

  const escala = Math.min(1, MAX_LOGO_PX / Math.max(anchoOriginal, altoOriginal));
  const ancho = Math.max(1, Math.round(anchoOriginal * escala));
  const alto = Math.max(1, Math.round(altoOriginal * escala));
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;

  const contexto = canvas.getContext('2d');

  if (!contexto) {
    throw new Error('No se pudo procesar la imagen.');
  }

  contexto.imageSmoothingEnabled = true;
  contexto.imageSmoothingQuality = 'high';
  contexto.drawImage(imagen, 0, 0, ancho, alto);

  let dataUrl = '';

  try {
    dataUrl = canvas.toDataURL('image/webp', 0.85);

    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/png');
    }
  } catch {
    throw new Error('No se pudo procesar la imagen.');
  }

  validarLogoBancoPersonalizado(dataUrl);
  return dataUrl;
}

const NUMEROS_TARJETA_BANCO = {
  Bancolombia: '7642',
  Davivienda: '5123',
  'Banco de Bogotá': '3413',
  'BBVA Colombia': '4821',
  'Banco de Occidente': '6095',
  'Banco Popular': '2374',
  'Scotiabank Colpatria': '8156',
  'Banco Agrario de Colombia': '1928',
  'Banco Caja Social': '4460',
  'Banco Itaú': '7301',
  NU: '9054',
  Nequi: '6287',
};

export {
  NUMEROS_TARJETA_BANCO,
  inicialesBanco,
  nombreVisibleBanco,
  logoVisibleBanco,
  LOGOS_BANCOS_TARJETA,
  logoTarjetaBanco,
  componentesColorHex,
  mezclarColorHex,
  aplicarColorTarjetaPersonalizada,
  MAX_LOGO_PX,
  MAX_ARCHIVO_LOGO_BYTES,
  esLogoPersonalizado,
  esLogoImagen,
  pintarLogoEnContenedor,
  pintarAvatarBanco,
  cargarImagenLogo,
  procesarImagenLogo,
};
