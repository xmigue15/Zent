/**
 * Fechas y frecuencias de movimientos recurrentes.
 * Sin acceso a localStorage: utilidades puras compartidas con recurrentes.js.
 */

export const FRECUENCIAS_VALIDAS = ['mensual', 'quincenal', 'semanal'];

export function parsearFechaISO(fecha) {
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

export function esFechaISOValida(fecha) {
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
