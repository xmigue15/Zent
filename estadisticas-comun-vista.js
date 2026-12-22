// Utilidades, constantes y estado compartido de la vista de Estadísticas.

export const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const PALETA_CATEGORIAS = ['#74c7f7', '#3f6ff5', '#34b87a', '#f5a623', '#9b7bf7', '#ff8fb8', '#eab308', '#22b8cf'];
export const COLOR_SIN_CATEGORIA = '#8e8e93';
export const COLOR_OTROS_SIN_CATEGORIA = '#5f616c';
export const COLOR_OTROS = '#8e8e93';
export const COLOR_INGRESOS = '#8fc428';
export const COLOR_GASTOS = '#ff6b5b';
export const COLOR_AHORRO = '#f7a02e';
export const COLOR_LINEA = '#6fa300';
export const COLOR_LINEA_VACIA = 'rgba(111, 163, 0, 0.35)';
export const MAX_LEYENDA_CATEGORIAS = 4;


export const estadoEstadisticas = { tipo: 'gasto', periodo: 'mes' };

export function centavosDeMovimiento(movimiento) {
  const monto = Number(movimiento.monto);
  if (!Number.isFinite(monto) || monto <= 0) return 0;
  return Math.round(monto * 100);
}

export function fechaDeMovimiento(movimiento) {
  const fecha = new Date(movimiento.fecha);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

// Reparte 100 puntos porcentuales entre valores no negativos (método del mayor resto).
export function calcularPorcentajes(valores) {
  const total = valores.reduce((suma, valor) => suma + valor, 0);
  if (!(total > 0)) return valores.map(() => 0);

  const exactos = valores.map((valor) => (valor / total) * 100);
  const porcentajes = exactos.map((valor) => Math.floor(valor));
  const restante = 100 - porcentajes.reduce((suma, valor) => suma + valor, 0);
  const orden = exactos
    .map((exacto, indice) => ({ indice, resto: exacto - porcentajes[indice] }))
    .sort((a, b) => b.resto - a.resto || a.indice - b.indice);

  for (let i = 0; i < restante; i += 1) {
    porcentajes[orden[i % orden.length].indice] += 1;
  }

  return porcentajes;
}

