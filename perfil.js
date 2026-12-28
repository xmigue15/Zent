/**
 * Perfil local del usuario.
 * Persistencia: localStorage en una clave propia, independiente de movimientos y bancos.
 */

import { respaldarDatoDanado } from './datos-danados.js';

export const STORAGE_KEY_PERFIL = 'perfil.v1';
export const MAX_NOMBRE_PERFIL = 30;
const MAX_FOTO_LONGITUD = 300_000;
const MAX_ARCHIVO_FOTO = 15 * 1024 * 1024;
const PATRON_FOTO = /^data:image\/(?:jpeg|jpg|png|webp);base64,[a-z0-9+/=]+$/i;

const PERFIL_VACIO = Object.freeze({ nombre: '', foto: '' });

const PALETAS_AVATAR = [
  ['#f0a36b', '#b45309'],
  ['#7aa7ff', '#3157c9'],
  ['#6fd3b0', '#157a5b'],
  ['#c7a1ff', '#6d3fd1'],
  ['#ffa1b8', '#c2365a'],
  ['#f3c969', '#aa7a12'],
  ['#7ed0e8', '#1a7c9c'],
];

function normalizarNombre(valor) {
  if (typeof valor !== 'string') {
    return '';
  }

  return valor
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function recortarNombre(nombre) {
  return Array.from(nombre).slice(0, MAX_NOMBRE_PERFIL).join('').trim();
}

function normalizarFoto(valor) {
  if (typeof valor !== 'string' || !valor) {
    return '';
  }

  const foto = valor.trim();
  if (foto.length > MAX_FOTO_LONGITUD || !PATRON_FOTO.test(foto)) {
    return '';
  }

  return foto;
}

export function obtenerPerfil() {
  let crudo = null;

  try {
    crudo = localStorage.getItem(STORAGE_KEY_PERFIL);
    if (!crudo) {
      return { ...PERFIL_VACIO };
    }

    const datos = JSON.parse(crudo);
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      respaldarDatoDanado(STORAGE_KEY_PERFIL, crudo);
      return { ...PERFIL_VACIO };
    }

    return {
      nombre: recortarNombre(normalizarNombre(datos.nombre)),
      foto: normalizarFoto(datos.foto),
    };
  } catch (error) {
    if (crudo) respaldarDatoDanado(STORAGE_KEY_PERFIL, crudo);
    return { ...PERFIL_VACIO };
  }
}

export function guardarPerfil(perfil) {
  const nombre = normalizarNombre(perfil && perfil.nombre);
  if (Array.from(nombre).length > MAX_NOMBRE_PERFIL) {
    throw new Error(`El nombre no puede superar los ${MAX_NOMBRE_PERFIL} caracteres.`);
  }

  let foto = '';
  if (perfil && typeof perfil.foto === 'string' && perfil.foto.trim()) {
    foto = perfil.foto.trim();
    if (foto.length > MAX_FOTO_LONGITUD || !PATRON_FOTO.test(foto)) {
      throw new Error('La foto del perfil no es válida.');
    }
  }

  const limpio = { nombre, foto };

  try {
    if (!nombre && !foto) {
      localStorage.removeItem(STORAGE_KEY_PERFIL);
    } else {
      localStorage.setItem(STORAGE_KEY_PERFIL, JSON.stringify(limpio));
    }
  } catch (error) {
    throw new Error('No se pudo guardar el perfil en este dispositivo.');
  }

  return limpio;
}

export function restablecerPerfil() {
  try {
    localStorage.removeItem(STORAGE_KEY_PERFIL);
  } catch (error) {
    console.error('Zent: no se pudo restablecer el perfil.', error);
    throw new Error('No se pudo restablecer el perfil en este dispositivo. Inténtalo de nuevo.');
  }
}

export function inicialesPerfil(nombre) {
  const limpio = normalizarNombre(nombre);
  if (!limpio) {
    return '';
  }

  const palabras = limpio.split(' ').filter(Boolean);
  if (palabras.length === 1) {
    return Array.from(palabras[0])[0].toLocaleUpperCase('es-CO');
  }

  const primera = Array.from(palabras[0])[0];
  const ultima = Array.from(palabras[palabras.length - 1])[0];
  return `${primera}${ultima}`.toLocaleUpperCase('es-CO');
}

export function obtenerFondoAvatarPerfil(nombre) {
  const limpio = normalizarNombre(nombre);
  if (!limpio) {
    return 'linear-gradient(145deg, #e8b18c, #9e5d3d)';
  }

  let hash = 0;
  for (const caracter of Array.from(limpio.toLowerCase())) {
    hash = (hash * 31 + (caracter.codePointAt(0) || 0)) >>> 0;
  }

  const paleta = PALETAS_AVATAR[hash % PALETAS_AVATAR.length];
  return `linear-gradient(145deg, ${paleta[0]}, ${paleta[1]})`;
}

function leerArchivoComoDataUrl(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    lector.onload = () => resolve(String(lector.result || ''));
    lector.readAsDataURL(archivo);
  });
}

function cargarImagen(dataUrl) {
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    imagen.onload = () => resolve(imagen);
    imagen.onerror = () => reject(new Error('No se pudo leer la imagen. Prueba con otra foto.'));
    imagen.src = dataUrl;
  });
}

export async function crearFotoPerfilDataUrl(archivo) {
  if (!archivo || typeof archivo !== 'object') {
    throw new Error('Selecciona una imagen.');
  }

  const tipo = typeof archivo.type === 'string' ? archivo.type.toLowerCase() : '';
  if (tipo && !tipo.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen.');
  }

  if (Number(archivo.size) > MAX_ARCHIVO_FOTO) {
    throw new Error('La imagen es demasiado grande. Elige una de menos de 15 MB.');
  }

  const dataUrl = await leerArchivoComoDataUrl(archivo);
  const imagen = await cargarImagen(dataUrl);
  const ancho = imagen.naturalWidth || imagen.width;
  const alto = imagen.naturalHeight || imagen.height;

  if (!ancho || !alto) {
    throw new Error('La imagen no tiene un tamaño válido.');
  }

  const lado = Math.min(ancho, alto);
  const sx = (ancho - lado) / 2;
  const sy = (alto - lado) / 2;
  const intentos = [
    { tamano: 320, calidad: 0.82 },
    { tamano: 256, calidad: 0.78 },
    { tamano: 224, calidad: 0.72 },
  ];

  for (const intento of intentos) {
    const canvas = document.createElement('canvas');
    canvas.width = intento.tamano;
    canvas.height = intento.tamano;
    const contexto = canvas.getContext('2d');

    if (!contexto) {
      throw new Error('Este dispositivo no pudo procesar la imagen.');
    }

    contexto.fillStyle = '#ffffff';
    contexto.fillRect(0, 0, intento.tamano, intento.tamano);
    contexto.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in contexto) {
      contexto.imageSmoothingQuality = 'high';
    }
    contexto.drawImage(imagen, sx, sy, lado, lado, 0, 0, intento.tamano, intento.tamano);

    const resultado = canvas.toDataURL('image/jpeg', intento.calidad);
    if (resultado.startsWith('data:image/jpeg') && resultado.length <= MAX_FOTO_LONGITUD) {
      return resultado;
    }
  }

  throw new Error('La foto sigue siendo demasiado pesada. Elige otra imagen.');
}
