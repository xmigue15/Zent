/**
 * Movimientos recurrentes.
 * Persistencia: localStorage en una clave propia.
 */

import { normalizarBanco } from './bancos.js';
import { obtenerIcono } from './iconos.js';

export const STORAGE_KEY_RECURRENTES = 'recurrentes.v1';
export const LIMITE_MONTO_RECURRENTE = 900_000_000;
export const MAX_NOMBRE_RECURRENTE = 60;

const FRECUENCIAS_VALIDAS = ['mensual', 'quincenal', 'semanal'];

function generarIdRecurrente() {
  return `recurrente-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizarNombreRecurrente(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarCategoriaRecurrente(valor) {
  return String(valor ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsearFechaISO(fecha) {
  if (typeof fecha !== 'string') {
    return null;
  }

  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha.trim());

  if (!coincidencia) {
    return null;
  }

  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);
  const objeto = new Date(anio, mes - 1, dia, 12, 0, 0, 0);

  if (
    Number.isNaN(objeto.getTime()) ||
    objeto.getFullYear() !== anio ||
    objeto.getMonth() !== mes - 1 ||
    objeto.getDate() !== dia
  ) {
    return null;
  }

  return objeto;
}

function formatearFechaISO(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(
    fecha.getDate()
  ).padStart(2, '0')}`;
}

function esFechaISOValida(fecha) {
  return Boolean(parsearFechaISO(fecha));
}

export function calcularSiguienteFechaRecurrente(proximaFecha, frecuencia, diaMes) {
  const fecha = parsearFechaISO(proximaFecha);

  if (!fecha || !FRECUENCIAS_VALIDAS.includes(frecuencia)) {
    return '';
  }

  if (frecuencia === 'semanal' || frecuencia === 'quincenal') {
    const dias = frecuencia === 'semanal' ? 7 : 15;
    fecha.setDate(fecha.getDate() + dias);
    return formatearFechaISO(fecha);
  }

  const anio = fecha.getFullYear();
  const mesSiguiente = fecha.getMonth() + 1;
  const ancla = Number(diaMes);
  const diaAncla =
    Number.isInteger(ancla) && ancla >= 1 && ancla <= 31 ? ancla : fecha.getDate();
  const ultimoDia = new Date(anio, mesSiguiente + 1, 0, 12, 0, 0, 0).getDate();
  const siguiente = new Date(anio, mesSiguiente, Math.min(diaAncla, ultimoDia), 12, 0, 0, 0);
  return formatearFechaISO(siguiente);
}

function sanitizarRecurrente(dato) {
  if (!dato || typeof dato !== 'object' || Array.isArray(dato)) {
    return null;
  }

  const id = typeof dato.id === 'string' ? dato.id.trim() : '';
  const nombre = normalizarNombreRecurrente(dato.nombre);
  const tipo = dato.tipo === 'ingreso' || dato.tipo === 'gasto' ? dato.tipo : '';
  const montoNumero = Number(dato.monto);
  const monto = Number.isFinite(montoNumero) ? Math.round(montoNumero * 100) / 100 : 0;
  const banco = typeof dato.banco === 'string' ? normalizarBanco(dato.banco) : '';
  const icono = typeof dato.icono === 'string' && obtenerIcono(dato.icono) ? dato.icono : '';
  const categoria = normalizarCategoriaRecurrente(dato.categoria);
  const frecuencia = FRECUENCIAS_VALIDAS.includes(dato.frecuencia) ? dato.frecuencia : '';
  const proximaFecha = esFechaISOValida(dato.proximaFecha) ? dato.proximaFecha.trim() : '';
  const fechaObjeto = parsearFechaISO(proximaFecha);
  const diaDato = Number(dato.diaMes);
  const diaMes =
    Number.isInteger(diaDato) && diaDato >= 1 && diaDato <= 31
      ? diaDato
      : fechaObjeto
        ? fechaObjeto.getDate()
        : 0;
  const activo = typeof dato.activo === 'boolean' ? dato.activo : true;

  if (
    !id ||
    !tipo ||
    monto <= 0 ||
    monto > LIMITE_MONTO_RECURRENTE ||
    !banco ||
    !frecuencia ||
    !proximaFecha ||
    !diaMes ||
    nombre.length > MAX_NOMBRE_RECURRENTE
  ) {
    return null;
  }

  return {
    id,
    nombre,
    tipo,
    monto,
    icono,
    categoria,
    banco,
    frecuencia,
    proximaFecha,
    diaMes,
    activo,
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
    return [];
  }

  if (!Array.isArray(datos)) {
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

  return resultado;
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

function clonarRecurrente(recurrente) {
  return { ...recurrente };
}

function validarDatosRecurrente(datos) {
  const nombre = normalizarNombreRecurrente(datos.nombre);

  if (nombre.length > MAX_NOMBRE_RECURRENTE) {
    throw new Error('El nombre del recurrente no puede superar los 60 caracteres.');
  }

  if (datos.tipo !== 'gasto' && datos.tipo !== 'ingreso') {
    throw new Error('El tipo del movimiento recurrente no es válido.');
  }

  const montoNumero = Number(datos.monto);

  if (!Number.isFinite(montoNumero) || montoNumero <= 0) {
    throw new Error('El monto del recurrente debe ser mayor que cero.');
  }

  const monto = Math.round(montoNumero * 100) / 100;

  if (monto > LIMITE_MONTO_RECURRENTE) {
    throw new Error('El monto del recurrente no puede superar $900.000.000.');
  }

  const banco = typeof datos.banco === 'string' ? normalizarBanco(datos.banco) : '';

  if (!banco) {
    throw new Error('Selecciona un banco para el movimiento recurrente.');
  }

  if (!FRECUENCIAS_VALIDAS.includes(datos.frecuencia)) {
    throw new Error('Selecciona una frecuencia válida.');
  }

  if (!esFechaISOValida(datos.proximaFecha)) {
    throw new Error('Elige una fecha válida para el próximo movimiento.');
  }

  const icono = typeof datos.icono === 'string' && obtenerIcono(datos.icono) ? datos.icono : '';
  const categoria = normalizarCategoriaRecurrente(datos.categoria);

  return {
    nombre,
    tipo: datos.tipo,
    monto,
    icono,
    categoria,
    banco,
    frecuencia: datos.frecuencia,
    proximaFecha: datos.proximaFecha.trim(),
  };
}

export function obtenerRecurrentes() {
  return leerRecurrentes().map(clonarRecurrente);
}

export function obtenerRecurrente(id) {
  const recurrente = leerRecurrentes().find((entrada) => entrada.id === id);
  return recurrente ? clonarRecurrente(recurrente) : null;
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
  return clonarRecurrente(recurrente);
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
    monto: datos.monto !== undefined ? datos.monto : actual.monto,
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
  return clonarRecurrente(actualizado);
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
  return clonarRecurrente(recurrentes[indice]);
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
  return clonarRecurrente(actualizado);
}

export function esRecurrenteValidoParaRespaldo(entrada) {
  if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) {
    return false;
  }

  const id = typeof entrada.id === 'string' ? entrada.id.trim() : '';
  const nombre = typeof entrada.nombre === 'string' ? entrada.nombre : '';
  const tipo = entrada.tipo;
  const monto = entrada.monto;
  const banco = typeof entrada.banco === 'string' ? entrada.banco.trim() : '';
  const iconoValido =
    entrada.icono === undefined ||
    entrada.icono === '' ||
    (typeof entrada.icono === 'string' && Boolean(obtenerIcono(entrada.icono)));
  const categoriaValida = entrada.categoria === undefined || typeof entrada.categoria === 'string';
  const frecuencia = entrada.frecuencia;
  const proximaFecha = entrada.proximaFecha;
  const diaMes = entrada.diaMes;
  const activo = entrada.activo;

  return (
    Boolean(id) &&
    typeof nombre === 'string' &&
    (tipo === 'gasto' || tipo === 'ingreso') &&
    typeof monto === 'number' &&
    Number.isFinite(monto) &&
    monto > 0 &&
    monto <= LIMITE_MONTO_RECURRENTE &&
    Boolean(banco) &&
    iconoValido &&
    categoriaValida &&
    FRECUENCIAS_VALIDAS.includes(frecuencia) &&
    esFechaISOValida(proximaFecha) &&
    Number.isInteger(diaMes) &&
    diaMes >= 1 &&
    diaMes <= 31 &&
    typeof activo === 'boolean'
  );
}
