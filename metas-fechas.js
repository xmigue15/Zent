/**
 * Fechas límite de las metas de ahorro.
 * Utilidades puras sin acceso a localStorage.
 */

export function parsearFechaISO(valor) {
  if (typeof valor !== 'string') {
    return null;
  }

  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor.trim());

  if (!coincidencia) {
    return null;
  }

  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);
  const dia = Number(coincidencia[3]);

  if (anio < 1900 || anio > 9999 || mes < 1 || mes > 12 || dia < 1 || dia > 31) {
    return null;
  }

  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  if (
    fecha.getUTCFullYear() !== anio ||
    fecha.getUTCMonth() !== mes - 1 ||
    fecha.getUTCDate() !== dia
  ) {
    return null;
  }

  return { anio, mes, dia, ms: fecha.getTime() };
}

export function normalizarFechaLimiteOpcional(valor) {
  const fecha = parsearFechaISO(valor);

  if (!fecha) {
    return '';
  }

  return `${fecha.anio}-${String(fecha.mes).padStart(2, '0')}-${String(fecha.dia).padStart(2, '0')}`;
}

export function validarFechaLimiteMeta(valor) {
  if (valor === undefined || valor === null) {
    return '';
  }

  if (typeof valor !== 'string') {
    throw new Error('Elige una fecha límite válida.');
  }

  const texto = valor.trim();

  if (!texto) {
    return '';
  }

  const fecha = parsearFechaISO(texto);

  if (!fecha) {
    throw new Error('Elige una fecha límite válida.');
  }

  return normalizarFechaLimiteOpcional(texto);
}

export function formatearFechaLimiteMeta(valor) {
  const fecha = parsearFechaISO(valor);

  if (!fecha) {
    return '';
  }

  return `${String(fecha.dia).padStart(2, '0')}/${String(fecha.mes).padStart(2, '0')}/${fecha.anio}`;
}
