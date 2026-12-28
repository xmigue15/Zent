/**
 * Núcleo funcional de la app de gastos e ingresos (fachada pública).
 * Persistencia: localStorage.
 * Sin interfaz.
 *
 * La implementación está dividida en módulos:
 * - expenses-almacen.js: lectura, guardado, normalización y migración a centavos.
 * - expenses-validacion.js: validaciones y efectos de banco compartidos.
 * - expenses-registro.js: alta y edición de movimientos.
 * - expenses-consulta.js: consultas, totales, balance y eliminación.
 */

export {
  registrarGasto,
  registrarIngreso,
  actualizarMovimiento,
} from './expenses-registro.js';

export {
  obtenerMovimientos,
  obtenerGastos,
  obtenerTotal,
  obtenerBalance,
  eliminarMovimiento,
} from './expenses-consulta.js';

export { existeMovimientoRecurrente } from './expenses-almacen.js';
