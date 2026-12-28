/**
 * Movimientos recurrentes (fachada pública).
 * Persistencia: localStorage en una clave propia.
 *
 * La implementación está dividida en módulos:
 * - recurrentes-almacen.js: constantes, normalización y lectura/escritura.
 * - recurrentes-registro.js: alta, edición, estado, avance y validación de respaldo.
 * - recurrentes-fechas.js: frecuencias y cálculo de fechas.
 */

export {
  STORAGE_KEY_RECURRENTES,
  LIMITE_MONTO_RECURRENTE,
  MAX_NOMBRE_RECURRENTE,
} from './recurrentes-almacen.js';

export {
  obtenerRecurrentes,
  obtenerRecurrente,
  crearRecurrente,
  actualizarRecurrente,
  eliminarRecurrente,
  cambiarEstadoRecurrente,
  avanzarRecurrente,
  esRecurrenteValidoParaRespaldo,
} from './recurrentes-registro.js';

export { calcularSiguienteFechaRecurrente } from './recurrentes-fechas.js';
