/**
 * Saldos y catálogo de bancos.
 * API pública: reexporta catálogo/base, registro, personalización y saldos.
 * Persistencia: localStorage en claves propias, independiente de los movimientos.
 * Sin interfaz.
 */

export { BANCOS, LOGOS_BANCOS } from './bancos-base.js';
export {
  normalizarBanco,
  esBancoValido,
  obtenerBancosEliminados,
  obtenerBancosActivos,
  eliminarBanco,
} from './bancos-registro.js';
export {
  obtenerNombreBanco,
  obtenerLogoBanco,
  obtenerLogoPredeterminadoBanco,
  obtenerColorBanco,
  obtenerNumeroTarjetaBanco,
  validarNombreNuevoBanco,
  validarNombreBancoPersonalizado,
  validarLogoBancoPersonalizado,
  guardarPersonalizacionBanco,
  crearBancoPersonalizado,
} from './bancos-personalizados.js';
export {
  obtenerSaldoBanco,
  obtenerTotalBancos,
  establecerSaldoBanco,
  aplicarEfectoBanco,
  revertirEfectoBanco,
  transferirSaldoBancos,
} from './bancos-saldos.js';
