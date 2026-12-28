/**
 * Categorías propias del usuario: nombre + ícono, vinculadas a un tipo (gasto o ingreso).
 * Persistencia: localStorage en una clave propia, independiente de los movimientos.
 * Sin interfaz.
 */

import { obtenerIcono } from './iconos.js';
import { respaldarDatoDanado } from './datos-danados.js';

const STORAGE_KEY = 'gastos.categorias.v1';
const MAX_NOMBRE = 30;

function generarId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizarTexto(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarNombre(texto) {
  return typeof texto === 'string' ? texto.replace(/\s+/g, ' ').trim() : '';
}

function claveNombre(categoria) {
  return `${categoria.tipo}|${normalizarTexto(categoria.nombre)}`;
}

function normalizarCategoria(categoria) {
  if (!categoria || typeof categoria !== 'object') {
    return null;
  }

  const tipo =
    categoria.tipo === 'ingreso' ? 'ingreso' : categoria.tipo === 'gasto' ? 'gasto' : null;
  const nombre = normalizarNombre(categoria.nombre);
  const id = typeof categoria.id === 'string' ? categoria.id : '';

  if (!tipo || !id || !nombre || nombre.length > MAX_NOMBRE || !obtenerIcono(categoria.icono)) {
    return null;
  }

  return {
    id,
    nombre,
    icono: categoria.icono,
    tipo,
  };
}

function leerCategorias() {
  const crudo = localStorage.getItem(STORAGE_KEY);
  if (!crudo) return [];

  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) {
      respaldarDatoDanado(STORAGE_KEY, crudo);
      return [];
    }

    const ids = new Set();
    const claves = new Set();
    const categorias = [];

    for (const item of datos) {
      const categoria = normalizarCategoria(item);

      if (!categoria || ids.has(categoria.id) || claves.has(claveNombre(categoria))) {
        continue;
      }

      ids.add(categoria.id);
      claves.add(claveNombre(categoria));
      categorias.push(categoria);
    }

    if (categorias.length !== datos.length) {
      respaldarDatoDanado(STORAGE_KEY, crudo);
    }
    return categorias;
  } catch {
    respaldarDatoDanado(STORAGE_KEY, crudo);
    return [];
  }
}

function guardarCategorias(categorias) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(categorias));
}

/**
 * Devuelve las categorías propias guardadas, de la más reciente a la más antigua.
 * @param {'gasto'|'ingreso'} [tipo] Si se indica, filtra por ese tipo.
 * @returns {Array<{id: string, nombre: string, icono: string, tipo: 'gasto'|'ingreso'}>}
 */
export function obtenerCategorias(tipo) {
  const categorias = leerCategorias();

  if (tipo === 'gasto' || tipo === 'ingreso') {
    return categorias.filter((categoria) => categoria.tipo === tipo);
  }

  return categorias;
}

/**
 * Busca una categoría propia por su id.
 * @param {unknown} id
 * @returns {{id: string, nombre: string, icono: string, tipo: 'gasto'|'ingreso'} | null}
 */
export function obtenerCategoria(id) {
  if (typeof id !== 'string' || !id) {
    return null;
  }

  return leerCategorias().find((categoria) => categoria.id === id) || null;
}

/**
 * Crea y guarda una categoría propia (nombre + ícono) para el tipo indicado.
 * No permite dos categorías con el mismo nombre (sin distinguir tildes ni mayúsculas) dentro del mismo tipo.
 * @param {{nombre: string, icono: string, tipo: 'gasto'|'ingreso'}} datos
 * @returns {{id: string, nombre: string, icono: string, tipo: 'gasto'|'ingreso'}}
 * @throws {Error} Si el tipo, el nombre o el ícono no son válidos, o si ya existe una categoría con ese nombre en ese tipo.
 */
export function guardarCategoria({ nombre, icono, tipo } = {}) {
  const tipoValido = tipo === 'gasto' || tipo === 'ingreso' ? tipo : null;
  if (!tipoValido) {
    throw new Error('El tipo de la categoría debe ser gasto o ingreso.');
  }

  const nombreLimpio = normalizarNombre(nombre);
  if (!nombreLimpio) {
    throw new Error('Escribe un nombre para la categoría.');
  }

  if (nombreLimpio.length > MAX_NOMBRE) {
    throw new Error(`El nombre de la categoría no puede superar los ${MAX_NOMBRE} caracteres.`);
  }

  const iconoValido = obtenerIcono(icono) ? icono : null;
  if (!iconoValido) {
    throw new Error('Elige un ícono válido para la categoría.');
  }

  const categorias = leerCategorias();
  const candidata = { tipo: tipoValido, nombre: nombreLimpio, icono: iconoValido };
  const existente = categorias.find(
    (categoria) =>
      categoria.tipo === candidata.tipo &&
      normalizarTexto(categoria.nombre) === normalizarTexto(candidata.nombre)
  );

  if (existente) {
    throw new Error(
      `Ya tienes una categoría llamada «${existente.nombre}» en ${tipoValido}.`
    );
  }

  const nueva = { id: generarId(), ...candidata };
  guardarCategorias([nueva, ...categorias]);

  return { ...nueva };
}

/**
 * Elimina una categoría propia por su id. No altera las categorías de otros ids/tipos ni los movimientos.
 * @param {unknown} id Id de la categoría propia.
 * @returns {boolean} `true` si se eliminó; `false` si no existía.
 */
export function eliminarCategoria(id) {
  if (typeof id !== 'string' || !id) {
    return false;
  }

  const categorias = leerCategorias();
  const restantes = categorias.filter((categoria) => categoria.id !== id);

  if (restantes.length === categorias.length) {
    return false;
  }

  guardarCategorias(restantes);
  return true;
}

/**
 * Actualiza una categoría propia existente conservando su id y su posición.
 * No permite duplicar el nombre (sin distinguir tildes ni mayúsculas) dentro del mismo tipo.
 * @param {string} id Id de la categoría propia.
 * @param {{nombre: string, icono: string, tipo: 'gasto'|'ingreso'}} datos
 * @returns {{id: string, nombre: string, icono: string, tipo: 'gasto'|'ingreso'}}
 * @throws {Error} Si la categoría no existe o los datos no son válidos.
 */
export function actualizarCategoria(id, { nombre, icono, tipo } = {}) {
  if (typeof id !== 'string' || !id) {
    throw new Error('La categoría no es válida.');
  }

  const tipoValido = tipo === 'gasto' || tipo === 'ingreso' ? tipo : null;
  if (!tipoValido) {
    throw new Error('El tipo de la categoría debe ser gasto o ingreso.');
  }

  const nombreLimpio = normalizarNombre(nombre);
  if (!nombreLimpio) {
    throw new Error('Escribe un nombre para la categoría.');
  }

  if (nombreLimpio.length > MAX_NOMBRE) {
    throw new Error(`El nombre de la categoría no puede superar los ${MAX_NOMBRE} caracteres.`);
  }

  const iconoValido = obtenerIcono(icono) ? icono : null;
  if (!iconoValido) {
    throw new Error('Elige un ícono válido para la categoría.');
  }

  const categorias = leerCategorias();
  const indice = categorias.findIndex((categoria) => categoria.id === id);
  if (indice === -1) {
    throw new Error('La categoría ya no existe.');
  }

  const existente = categorias.find(
    (categoria) =>
      categoria.id !== id &&
      categoria.tipo === tipoValido &&
      normalizarTexto(categoria.nombre) === normalizarTexto(nombreLimpio)
  );

  if (existente) {
    throw new Error(
      `Ya tienes una categoría llamada “${existente.nombre}” en ${tipoValido}.`
    );
  }

  const actualizada = {
    ...categorias[indice],
    nombre: nombreLimpio,
    icono: iconoValido,
    tipo: tipoValido,
  };
  const copia = [...categorias];
  copia[indice] = actualizada;
  guardarCategorias(copia);
  return { ...actualizada };
}
