/**
 * Constantes y helpers de dinero compartidos.
 * Los montos en pesos se convierten a centavos enteros para operar sin errores de redondeo.
 */

export const LIMITE_MONTO = 900_000_000;
export const LIMITE_MONTO_CENTAVOS = LIMITE_MONTO * 100;
export const TASA_CUATRO_POR_MIL = 0.004;
export const LIMITE_MONTO_TEXTO = LIMITE_MONTO.toLocaleString('es-CO');

/** Convierte un monto en pesos a centavos enteros. */
export function aCentavos(monto) {
  return Math.round(Number(monto) * 100);
}

/** Redondea un monto en pesos a dos decimales (centavos) y lo devuelve en pesos. */
export function redondearMonto(monto) {
  return Math.round(Number(monto) * 100) / 100;
}

/** Devuelve los centavos del 4x1000 (0,4 %) para un monto en centavos. */
export function calcularCuatroPorMilCentavos(montoCentavos) {
  return Math.max(0, Math.round(Number(montoCentavos) * TASA_CUATRO_POR_MIL));
}
