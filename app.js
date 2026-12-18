import {
  registrarGasto,
  registrarIngreso,
  actualizarMovimiento,
  obtenerMovimientos,
  eliminarMovimiento,
} from './expenses.js';
import { CATEGORIAS_ICONOS, ICONOS, obtenerIcono } from './iconos.js';
import {
  obtenerCategorias,
  obtenerCategoria,
  guardarCategoria,
  eliminarCategoria,
  actualizarCategoria,
} from './categorias.js';
import {
  BANCOS,
  esBancoValido,
  obtenerSaldoBanco,
  obtenerTotalBancos,
  establecerSaldoBanco,
  obtenerBancosActivos,
  eliminarBanco,
  obtenerNombreBanco,
  obtenerLogoBanco,
  obtenerLogoPredeterminadoBanco,
  validarNombreBancoPersonalizado,
  validarNombreNuevoBanco,
  validarLogoBancoPersonalizado,
  guardarPersonalizacionBanco,
  crearBancoPersonalizado,
  obtenerColorBanco,
  obtenerNumeroTarjetaBanco,
} from './bancos.js';
import {
  obtenerPerfil,
  guardarPerfil,
  restablecerPerfil,
  crearFotoPerfilDataUrl,
  inicialesPerfil,
  obtenerFondoAvatarPerfil,
} from './perfil.js';
import {
  HORA_RECORDATORIO_PREDETERMINADA,
  validarHoraRecordatorio,
  obtenerPreferenciasRecordatorio,
  guardarPreferenciasRecordatorio,
  notificacionesNativasDisponibles,
  obtenerEstadoPermisoNotificaciones,
  solicitarPermisoNotificaciones,
  programarRecordatorioDiario,
  cancelarRecordatorioDiario,
  enviarNotificacionPrueba,
  abrirAjustesNotificaciones,
} from './notificaciones.js';
import {
  obtenerPreferenciasSeguridad,
  guardarPreferenciasSeguridad,
  seguridadNativaDisponible,
  consultarEstadoBiometria,
  autenticarConFaceId,
  esCancelacionFaceId,
} from './seguridad.js';
import {
  LIMITE_MONTO_PRESUPUESTO,
  claveCategoriaPresupuesto,
  obtenerPresupuestos,
  guardarPresupuestos,
  obtenerLimitePresupuesto,
  eliminarPresupuestoCategoria,
  migrarPresupuestoCategoria,
  calcularPresupuestosDelMes,
} from './presupuestos.js';
import {
  ICONO_META_PREDETERMINADO,
  LIMITE_MONTO_META,
  obtenerMetas,
  obtenerMeta,
  obtenerMetasBanco,
  obtenerAporteMetaBanco,
  totalApartadoCentavosBanco,
  saldoDisponibleCentavosBanco,
  porcentajeMeta,
  crearMeta,
  actualizarMeta,
  eliminarMeta,
  eliminarAportesBanco,
  agregarApartadoMeta,
  retirarApartadoMeta,
  esMetaValidaParaRespaldo,
} from './metas.js';
import {
  obtenerPlantillas,
  obtenerPlantilla,
  crearPlantilla,
  actualizarPlantilla,
  eliminarPlantilla,
  esPlantillaValidaParaRespaldo,
} from './plantillas.js';
import {
  obtenerRecurrentes,
  obtenerRecurrente,
  crearRecurrente,
  actualizarRecurrente,
  eliminarRecurrente,
  cambiarEstadoRecurrente,
  avanzarRecurrente,
  esRecurrenteValidoParaRespaldo,
} from './recurrentes.js';
import { calcularResumenMensual } from './resumen-mensual.js';
import {
  MIME_EXCEL,
  crearExcelMovimientos,
  obtenerNombreArchivoExcelMovimientos,
} from './excel.js';

const formulario = document.querySelector('#form-movimiento');
const montoInput = document.querySelector('#monto');
const montoCampo = document.querySelector('.monto-campo');
const montoDisplay = document.querySelector('#monto-display');
const fechaInput = document.querySelector('#fecha');
const descripcionInput = document.querySelector('#descripcion');
const errorParrafo = document.querySelector('#error');
const totalParrafo = document.querySelector('#total');
const totalIngresosParrafo = document.querySelector('#total-ingresos');
const totalGastosParrafo = document.querySelector('#total-gastos');
const lista = document.querySelector('#lista');
const historialReciente = document.querySelector('#historial-reciente');
const busquedaInput = document.querySelector('#busqueda');
const panelFiltrosHistorial = document.querySelector('#historial-filtros-panel');
const botonFiltrosHistorial = document.querySelector('#historial-filtros-toggle');
const contadorFiltrosHistorial = document.querySelector('#historial-filtros-contador');
const botonesTipoFiltroHistorial = document.querySelectorAll('.filtro-tipo-boton');
const selectCategoriaHistorial = document.querySelector('#filtro-categoria-historial');
const selectBancoHistorial = document.querySelector('#filtro-banco-historial');
const fechaDesdeHistorialInput = document.querySelector('#filtro-fecha-desde');
const fechaHastaHistorialInput = document.querySelector('#filtro-fecha-hasta');
const montoMinHistorialInput = document.querySelector('#filtro-monto-min');
const montoMaxHistorialInput = document.querySelector('#filtro-monto-max');
const errorFiltrosHistorial = document.querySelector('#historial-filtros-error');
const botonLimpiarFiltrosHistorial = document.querySelector('#historial-filtros-limpiar');
const filtrosHistorialActivos = document.querySelector('#historial-filtros-activos');
const resumenFiltrosHistorial = document.querySelector('#historial-resumen');
const dialogo = document.querySelector('#dialogo-eliminar');
const dialogoTitulo = document.querySelector('#dialogo-titulo');
const detalleAvatar = document.querySelector('#detalle-avatar');
const detalleTipo = document.querySelector('#detalle-tipo');
const dialogoMonto = document.querySelector('#dialogo-monto');
const detalleDescripcion = document.querySelector('#detalle-descripcion');
const detalleCategoria = document.querySelector('#detalle-categoria');
const detalleBanco = document.querySelector('#detalle-banco');
const detalleFecha = document.querySelector('#detalle-fecha');
const botonEditarMovimiento = document.querySelector('#editar-movimiento');
const botonAbrirFormulario = document.querySelector('#abrir-formulario');
const dialogoMovimiento = document.querySelector('#dialogo-movimiento');
const botonCancelarMovimiento = document.querySelector('#cancelar-movimiento');
const botonAgregar = document.querySelector('#boton-agregar');
const tipoSlider = document.querySelector('.tipo-slider');
const botonesTipo = document.querySelectorAll('.opcion-tipo');
const tituloMovimiento = document.querySelector('#titulo-movimiento');
const preguntaMonto = document.querySelector('#pregunta-monto');
const campoCuatroPorMil = document.querySelector('#cuatro-por-mil-campo');
const cuatroPorMilInput = document.querySelector('#cuatro-por-mil');
const cuatroPorMilValor = document.querySelector('#cuatro-por-mil-valor');
const plantillasMovimiento = document.querySelector('#plantillas-movimiento');
const plantillasMovimientoLista = document.querySelector('#plantillas-movimiento-lista');
const fechaEtiqueta = document.querySelector('#fecha-etiqueta');
const descripcionEtiqueta = document.querySelector('#descripcion-etiqueta');
const recurrenteFrecuenciaCampo = document.querySelector('#recurrente-frecuencia-campo');
const recurrenteFrecuencia = document.querySelector('#recurrente-frecuencia');
const vistaInicio = document.querySelector('#vista-inicio');
const vistaCards = document.querySelector('#vista-cards');
const vistaStats = document.querySelector('#vista-stats');
const statsVolver = document.querySelector('#stats-volver');
const statsBancoTarjeta = document.querySelector('#stats-banco-tarjeta');
const statsBancoLogo = document.querySelector('#stats-banco-logo');
const statsBancoNombre = document.querySelector('#stats-banco-nombre');
const statsBancoSubtitulo = document.querySelector('#stats-banco-subtitulo');
const statsBancoMonto = document.querySelector('#stats-banco-monto');
const statsBancoActivos = document.querySelector('#stats-banco-activos');
const statsBancoMovimientos = document.querySelector('#stats-banco-movimientos');
const statsTipoBoton = document.querySelector('#stats-tipo');
const statsTipoTexto = document.querySelector('#stats-tipo-texto');
const statsPeriodoBotones = document.querySelectorAll('.stats-periodo-opcion');
const statsPeriodoTitulo = document.querySelector('#stats-periodo-titulo');
const statsDona = document.querySelector('#stats-dona');
const statsDonaPorcentaje = document.querySelector('#stats-dona-porcentaje');
const statsLeyendaCategorias = document.querySelector('#stats-leyenda-categorias');
const statsPastel = document.querySelector('#stats-pastel');
const statsLeyendaPeriodo = document.querySelector('#stats-leyenda-periodo');
const statsLineaBotones = document.querySelectorAll('.stats-linea-opcion');
const statsLineaPill = document.querySelector('#stats-linea-pill');
const statsLineaTitulo = document.querySelector('#stats-linea-titulo');
const statsLinea = document.querySelector('#stats-linea');
const statsLineaVacio = document.querySelector('#stats-linea-vacio');
const statsLineaMeses = document.querySelector('#stats-linea-meses');
const presupuestosInicio = document.querySelector('#presupuestos-inicio');
const presupuestosInicioResumen = document.querySelector('#presupuestos-inicio-resumen');
const presupuestosInicioLista = document.querySelector('#presupuestos-inicio-lista');
const presupuestosInicioMensaje = document.querySelector('#presupuestos-inicio-mensaje');
const presupuestosStatsLista = document.querySelector('#presupuestos-stats-lista');
const presupuestosStatsVacio = document.querySelector('#presupuestos-stats-vacio');
const presupuestosStatsResumen = document.querySelector('#stats-presupuestos-resumen');
const resumenMensual = document.querySelector('#resumen-mensual');
const resumenMensualPeriodo = document.querySelector('#resumen-mensual-periodo');
const resumenMensualMovimientos = document.querySelector('#resumen-mensual-movimientos');
const resumenMensualBalanceBloque = document.querySelector('#resumen-mensual-balance-bloque');
const resumenMensualBalanceMonto = document.querySelector('#resumen-mensual-balance-monto');
const resumenMensualBalanceAyuda = document.querySelector('#resumen-mensual-balance-ayuda');
const resumenMensualIngresos = document.querySelector('#resumen-mensual-ingresos');
const resumenMensualIngresosVariacion = document.querySelector(
  '#resumen-mensual-ingresos-variacion'
);
const resumenMensualGastos = document.querySelector('#resumen-mensual-gastos');
const resumenMensualGastosVariacion = document.querySelector('#resumen-mensual-gastos-variacion');
const resumenMensualCategoria = document.querySelector('#resumen-mensual-categoria');
const resumenMensualCategoriaDetalle = document.querySelector('#resumen-mensual-categoria-detalle');
const resumenMensualDiaGasto = document.querySelector('#resumen-mensual-dia-gasto');
const resumenMensualDiaGastoDetalle = document.querySelector('#resumen-mensual-dia-gasto-detalle');
const resumenMensualPromedio = document.querySelector('#resumen-mensual-promedio');
const resumenMensualPromedioDetalle = document.querySelector('#resumen-mensual-promedio-detalle');
const resumenMensualDiaActivo = document.querySelector('#resumen-mensual-dia-activo');
const resumenMensualDiaActivoDetalle = document.querySelector('#resumen-mensual-dia-activo-detalle');
const resumenMensualPresupuestosBloque = document.querySelector(
  '#resumen-mensual-presupuestos-bloque'
);
const resumenMensualPresupuestos = document.querySelector('#resumen-mensual-presupuestos');
const resumenMensualPresupuestosDetalle = document.querySelector(
  '#resumen-mensual-presupuestos-detalle'
);
const resumenMensualMetasBloque = document.querySelector('#resumen-mensual-metas-bloque');
const resumenMensualMetas = document.querySelector('#resumen-mensual-metas');
const resumenMensualMetasDetalle = document.querySelector('#resumen-mensual-metas-detalle');
const vistaHistorial = document.querySelector('#vista-historial');
const vistaBilletera = document.querySelector('#vista-billetera');
const botonCerrarBilletera = document.querySelector('#cerrar-vista-billetera');
const billeteraNombreBanco = document.querySelector('#billetera-nombre-banco');
const billeteraTarjetaBanco = document.querySelector('#billetera-tarjeta-banco');
const billeteraTarjetaLogo = document.querySelector('#billetera-tarjeta-logo');
const billeteraTarjetaNumero = document.querySelector('#billetera-tarjeta-numero');
const billeteraMontoEntero = document.querySelector('#billetera-monto-entero');
const billeteraMontoDecimal = document.querySelector('#billetera-monto-decimal');
const billeteraTendencia = document.querySelector('#billetera-tendencia');
const billeteraTendenciaValor = document.querySelector('#billetera-tendencia-valor');
const billeteraTotalIngresos = document.querySelector('#billetera-total-ingresos');
const billeteraTotalGastos = document.querySelector('#billetera-total-gastos');
const billeteraTotalMovimientos = document.querySelector('#billetera-total-movimientos');
const botonMovimientosBilletera = document.querySelector('#billetera-ver-movimientos');
const billeteraCashflowIngresos = document.querySelector('#billetera-cashflow-ingresos');
const billeteraCashflowGastos = document.querySelector('#billetera-cashflow-gastos');
const billeteraCashflowIngresosVar = document.querySelector('#billetera-cashflow-ingresos-var');
const billeteraCashflowGastosVar = document.querySelector('#billetera-cashflow-gastos-var');
const billeteraCashflowBarra = document.querySelector('#billetera-cashflow-barra');
const billeteraCashflowBarraPunto = document.querySelector('#billetera-cashflow-barra-punto');
const billeteraCashflowRayas = document.querySelector('#billetera-cashflow-rayas');
const botonEstadisticasBilletera = document.querySelector('#billetera-ver-estadisticas');
const barraInferior = document.querySelector('.barra-inferior');
const botonesNavegacion = document.querySelectorAll('.opcion-navegacion');
const botonAbrirPerfil = document.querySelector('#abrir-perfil');
const avatarInicio = document.querySelector('#avatar-inicio');
const vistaPerfil = document.querySelector('#vista-perfil');
const perfilVolver = document.querySelector('#perfil-volver');
const formularioPerfil = document.querySelector('#form-perfil');
const perfilAvatar = document.querySelector('#perfil-avatar');
const perfilPreviewSaludo = document.querySelector('#perfil-preview-saludo');
const perfilNombreInput = document.querySelector('#perfil-nombre-input');
const perfilElegirFoto = document.querySelector('#perfil-elegir-foto');
const perfilQuitarFoto = document.querySelector('#perfil-quitar-foto');
const perfilFotoArchivo = document.querySelector('#perfil-foto-archivo');
const perfilError = document.querySelector('#perfil-error');
const perfilEstado = document.querySelector('#perfil-estado');
const perfilRestablecer = document.querySelector('#perfil-restablecer');
const botonVerTodo = document.querySelector('#ver-todo');
const botonVolverInicio = document.querySelector('#volver-inicio');
const campoIcono = document.querySelector('#abrir-selector-icono');
const iconoEtiqueta = document.querySelector('#icono-etiqueta');
const iconoVista = document.querySelector('#icono-vista');
const iconoNombre = document.querySelector('#icono-nombre');
const selectorIconos = document.querySelector('#selector-iconos');
const vistaCategorias = document.querySelector('#vista-categorias');
const subtituloCategorias = document.querySelector('#subtitulo-categorias');
const selectorBase = document.querySelector('#selector-base');
const botonCerrarSelector = document.querySelector('#cerrar-selector-iconos');
const botonVolverACategorias = document.querySelector('#volver-a-categorias');
const botonCrearCategoria = document.querySelector('#crear-nueva-categoria');
const categoriasVacio = document.querySelector('#categorias-vacio');
const categoriasVacioTexto = document.querySelector('#categorias-vacio-texto');
const botonQuitarIcono = document.querySelector('#quitar-icono');
const buscarIconoInput = document.querySelector('#buscar-icono');
const categoriasIconos = document.querySelector('#categorias-iconos');
const conteoIconos = document.querySelector('#conteo-iconos');
const gridIconos = document.querySelector('#grid-iconos');
const selectorVacio = document.querySelector('#selector-vacio');
const panelCategoria = document.querySelector('#panel-categoria');
const botonVolverAIconos = document.querySelector('#volver-a-iconos');
const panelCategoriaIcono = document.querySelector('#panel-categoria-icono');
const panelCategoriaContexto = document.querySelector('#panel-categoria-contexto');
const panelCategoriaTipo = document.querySelector('#panel-categoria-tipo');
const nombreCategoriaInput = document.querySelector('#nombre-categoria');
const errorCategoria = document.querySelector('#error-categoria');
const botonGuardarCategoria = document.querySelector('#guardar-categoria');
const botonCancelarCategoria = document.querySelector('#cancelar-categoria');
const listaCategorias = document.querySelector('#lista-categorias');
const dialogoEliminarCategoria = document.querySelector('#dialogo-eliminar-categoria');
const dialogoCategoriaDetalle = document.querySelector('#dialogo-categoria-detalle');
const campoBanco = document.querySelector('#abrir-selector-banco');
const bancoVista = document.querySelector('#banco-vista');
const bancoNombre = document.querySelector('#banco-nombre');
const selectorBancos = document.querySelector('#selector-bancos');
const bancosSelectorLista = document.querySelector('#bancos-selector-lista');
const botonCerrarSelectorBancos = document.querySelector('#cerrar-selector-bancos');
const botonQuitarBanco = document.querySelector('#quitar-banco');
const listaBancosVista = document.querySelector('#lista-bancos-vista');
const bancosVacio = document.querySelector('#bancos-vacio');
const dialogoSaldoBanco = document.querySelector('#dialogo-saldo-banco');
const formSaldoBanco = document.querySelector('#form-saldo-banco');
const saldoBancoTitulo = document.querySelector('#saldo-banco-titulo');
const saldoBancoAvatar = document.querySelector('#saldo-banco-avatar');
const saldoBancoNombre = document.querySelector('#saldo-banco-nombre');
const saldoBancoActual = document.querySelector('#saldo-banco-actual');
const saldoMontoInput = document.querySelector('#saldo-banco-monto');
const saldoBancoNombreInput = document.querySelector('#saldo-banco-nombre-input');
const saldoBancoLogoInput = document.querySelector('#saldo-banco-logo-input');
const botonQuitarLogo = document.querySelector('#quitar-logo-banco');
const textoSeleccionarLogo = document.querySelector('#texto-seleccionar-logo');
const errorSaldoBanco = document.querySelector('#error-saldo-banco');
const botonCancelarSaldoBanco = document.querySelector('#cancelar-saldo-banco');
const botonAgregarBanco = document.querySelector('#boton-agregar-banco');
const dialogoAgregarBanco = document.querySelector('#dialogo-agregar-banco');
const formAgregarBanco = document.querySelector('#form-agregar-banco');
const agregarBancoTitulo = document.querySelector('#agregar-banco-titulo');
const agregarBancoAvatar = document.querySelector('#agregar-banco-avatar');
const agregarBancoNombreVista = document.querySelector('#agregar-banco-nombre');
const agregarBancoSaldoVista = document.querySelector('#agregar-banco-saldo');
const agregarBancoNombreInput = document.querySelector('#agregar-banco-nombre-input');
const agregarBancoMontoInput = document.querySelector('#agregar-banco-monto');
const agregarBancoColorInput = document.querySelector('#agregar-banco-color');
const agregarBancoColorTexto = document.querySelector('#agregar-banco-color-texto');
const agregarBancoLogoInput = document.querySelector('#agregar-banco-logo-input');
const botonQuitarLogoAgregar = document.querySelector('#quitar-logo-agregar');
const textoSeleccionarLogoAgregar = document.querySelector('#texto-seleccionar-logo-agregar');
const errorAgregarBanco = document.querySelector('#error-agregar-banco');
const botonCancelarAgregarBanco = document.querySelector('#cancelar-agregar-banco');
const dialogoEliminarBanco = document.querySelector('#dialogo-eliminar-banco');
const dialogoBancoAvatar = document.querySelector('#dialogo-banco-avatar');
const dialogoBancoNombre = document.querySelector('#dialogo-banco-nombre');
const dialogoBancoSaldo = document.querySelector('#dialogo-banco-saldo');
const dialogoBancoDetalle = document.querySelector('#dialogo-banco-detalle');
const saludoParrafo = document.querySelector('.saludo');

const metasInicio = document.querySelector('#metas-inicio');
const metasInicioResumen = document.querySelector('#metas-inicio-resumen');
const metasInicioLista = document.querySelector('#metas-inicio-lista');
const metasInicioVacio = document.querySelector('#metas-inicio-vacio');
const botonNuevaMetaInicio = document.querySelector('#metas-inicio-nueva');
const billeteraApartado = document.querySelector('#billetera-apartado');
const billeteraDisponible = document.querySelector('#billetera-disponible');
const billeteraMetasLista = document.querySelector('#billetera-metas-lista');
const billeteraMetasVacio = document.querySelector('#billetera-metas-vacio');
const dialogoMeta = document.querySelector('#dialogo-meta');
const formMeta = document.querySelector('#form-meta');
const metaTitulo = document.querySelector('#meta-titulo');
const metaBancoContexto = document.querySelector('#meta-banco-contexto');
const metaNombre = document.querySelector('#meta-nombre');
const metaIconoBoton = document.querySelector('#meta-icono-boton');
const metaIconoPreview = document.querySelector('#meta-icono-preview');
const metaIconoNombre = document.querySelector('#meta-icono-nombre');
const metaIconoCategoria = document.querySelector('#meta-icono-categoria');
const metaIconosPanel = document.querySelector('#meta-iconos-panel');
const metaIconosBuscar = document.querySelector('#meta-iconos-buscar');
const metaIconosGrid = document.querySelector('#meta-iconos-grid');
const metaIconosVacio = document.querySelector('#meta-iconos-vacio');
const metaObjetivo = document.querySelector('#meta-objetivo');
const metaObjetivoAyuda = document.querySelector('#meta-objetivo-ayuda');
const errorMeta = document.querySelector('#error-meta');
const botonCancelarMeta = document.querySelector('#cancelar-meta');
const botonGuardarMeta = document.querySelector('#guardar-meta');
const dialogoMetaMovimiento = document.querySelector('#dialogo-meta-movimiento');
const formMetaMovimiento = document.querySelector('#form-meta-movimiento');
const metaMovimientoTitulo = document.querySelector('#meta-movimiento-titulo');
const metaMovimientoDetalle = document.querySelector('#meta-movimiento-detalle');
const metaMovimientoBancoEtiqueta = document.querySelector('#meta-movimiento-banco-etiqueta');
const metaMovimientoBanco = document.querySelector('#meta-movimiento-banco');
const metaMovimientoMontoEtiqueta = document.querySelector('#meta-movimiento-monto-etiqueta');
const metaMovimientoMonto = document.querySelector('#meta-movimiento-monto');
const metaMovimientoAyuda = document.querySelector('#meta-movimiento-ayuda');
const metaMovimientoMax = document.querySelector('#meta-movimiento-max');
const errorMetaMovimiento = document.querySelector('#error-meta-movimiento');
const botonCancelarMetaMovimiento = document.querySelector('#cancelar-meta-movimiento');
const botonConfirmarMetaMovimiento = document.querySelector('#confirmar-meta-movimiento');
const dialogoMetaDetalle = document.querySelector('#dialogo-meta-detalle');
const metaDetalleTitulo = document.querySelector('#meta-detalle-titulo');
const metaDetalleIcono = document.querySelector('#meta-detalle-icono');
const metaDetalleNombre = document.querySelector('#meta-detalle-nombre');
const metaDetallePorcentaje = document.querySelector('#meta-detalle-porcentaje');
const metaDetalleBarra = document.querySelector('#meta-detalle-barra');
const metaDetalleBarraRelleno = document.querySelector('#meta-detalle-barra-relleno');
const metaDetalleMontos = document.querySelector('#meta-detalle-montos');
const metaDetalleResto = document.querySelector('#meta-detalle-resto');
const metaDetalleAportes = document.querySelector('#meta-detalle-aportes');
const botonMetaDetalleApartar = document.querySelector('#meta-detalle-apartar');
const botonMetaDetalleDevolver = document.querySelector('#meta-detalle-devolver');
const botonMetaDetalleEditar = document.querySelector('#meta-detalle-editar');
const botonMetaDetalleEliminar = document.querySelector('#meta-detalle-eliminar');
const botonMetaDetalleCerrar = document.querySelector('#meta-detalle-cerrar');

let movimientoAEliminar = null;
let movimientoEnEdicion = null;
let categoriaAEliminar = null;
let tipoSeleccionado = 'gasto';
let cerrandoMovimiento = false;
let iconoSeleccionado = '';
let categoriaSeleccionadaId = '';
let categoriaSeleccionadaNombre = '';
let bancoSeleccionado = '';
let selectorBancosAbierto = false;
let bancoSaldoActivo = null;
let bancoLogoPendiente = '';
let bancoLogoProcesando = false;
let bancoLogoProcesoId = 0;
let nuevoBancoLogoPendiente = '';
let nuevoBancoLogoProcesando = false;
let nuevoBancoLogoProcesoId = 0;
let bancoAEliminar = null;
let categoriaIconoActiva = 'Todos';
let consultaIcono = '';
let selectorAbierto = false;
let vistaSelector = 'categorias';
let panelCategoriaAbierto = false;
let iconoParaCategoria = '';
let statsTipo = 'gasto';
let statsPeriodo = 'mes';
let perfilActual = obtenerPerfil();
let perfilBorrador = { ...perfilActual };
let perfilFotoProcesando = false;
let perfilFotoProcesoId = 0;
let metaEditandoId = '';
let metaMovimientoId = '';
let metaMovimientoTipo = 'apartar';
let metaDetalleId = '';
let metaDetalleBanco = '';
let metaDetalleOrigen = null;
let metaIconoSeleccionado = ICONO_META_PREDETERMINADO;
let metaIconosPanelAbierto = false;
let modoFormulario = 'movimiento';
let plantillaEditandoId = '';
let recurrenteEditandoId = '';
let plantillaAplicadaId = '';
let procesandoRecurrentes = false;

const SVG_AVATAR_PERFIL =
  '<svg viewBox="0 0 24 24" fill="currentColor" focusable="false" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path></svg>';

const SVG_ICONO_VACIO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v8M8 12h8"></path></svg>';

const SVG_ELIMINAR =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" x2="10" y1="11" y2="17"></line><line x1="14" x2="14" y1="11" y2="17"></line></svg>';

const SVG_BANCO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9.5 12 4l9 5.5"></path><path d="M5 10v7"></path><path d="M9.7 10v7"></path><path d="M14.3 10v7"></path><path d="M19 10v7"></path><path d="M3 20h18"></path></svg>';

const SVG_LAPIZ =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>';

const formatoNumero = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const coloresAvatar = [
  '#f3c5a5',
  '#c7d2fe',
  '#fbcfe8',
  '#bbf7d0',
  '#fde68a',
  '#bae6fd',
];

function formatearMonto(valor) {
  const signo = valor < 0 ? '-' : '';
  return `${signo}$${formatoNumero.format(Math.abs(valor))}`;
}

function formatearFecha(iso) {
  return new Date(iso).toLocaleDateString('es-CO');
}

function formatearFechaHistorial(iso) {
  return new Date(iso).toLocaleDateString('es-CO', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatearFechaDetalle(iso) {
  const fecha = new Date(iso);

  if (Number.isNaN(fecha.getTime())) {
    return 'Sin fecha';
  }

  const texto = fecha.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function fechaLocalDesdeInput(valor) {
  const [anio, mes, dia] = valor.split('-').map(Number);
  return new Date(anio, mes - 1, dia, 12);
}

function fechaComoInput(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function hoyComoInput() {
  return fechaComoInput(new Date());
}

function saludoBaseSegunHora(fecha = new Date()) {
  const hora = fecha.getHours();

  if (hora >= 5 && hora < 12) {
    return 'Buenos días';
  }

  if (hora >= 12 && hora < 19) {
    return 'Buenas tardes';
  }

  return 'Buenas noches';
}

function saludoSegunHora(fecha = new Date()) {
  return `¡${saludoBaseSegunHora(fecha)}!`;
}

function saludoConNombre(nombre, fecha = new Date()) {
  const limpio = typeof nombre === 'string' ? nombre.trim() : '';
  const base = saludoBaseSegunHora(fecha);
  return limpio ? `${base}, ${limpio}` : `¡${base}!`;
}

function actualizarSaludo() {
  saludoParrafo.textContent = saludoConNombre(perfilActual.nombre);
}

// Actualiza el saludo al cambiar de minuto; al volver a la pestaña también se recalcula.
function programarActualizacionSaludo() {
  actualizarSaludo();
  const ahora = new Date();
  const espera = (60 - ahora.getSeconds()) * 1000 - ahora.getMilliseconds();
  window.setTimeout(programarActualizacionSaludo, espera + 50);
}

function normalizarTexto(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function textoBusqueda(movimiento) {
  const fecha = new Date(movimiento.fecha);
  const textosFecha = [];

  if (!Number.isNaN(fecha.getTime())) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    textosFecha.push(
      formatearFecha(movimiento.fecha),
      `${dia}/${mes}/${anio}`,
      `${dia}-${mes}-${anio}`,
      fechaComoInput(fecha),
      fecha.toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    );
  }

  const categoria = typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
  const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';
  const monto = Number(movimiento.monto) || 0;

  return normalizarTexto(
    [
      movimiento.descripcion,
      categoria,
      banco,
      banco ? nombreVisibleBanco(banco) : '',
      movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto',
      formatearMonto(monto),
      String(monto),
      ...textosFecha,
    ].join(' ')
  );
}

function calcularTotales(movimientos) {
  let ingresosCentavos = 0;
  let gastosCentavos = 0;

  for (const movimiento of movimientos) {
    const centavos = Math.round(movimiento.monto * 100);

    if (movimiento.tipo === 'ingreso') {
      ingresosCentavos += centavos;
    } else {
      gastosCentavos += centavos;
    }
  }

  return {
    ingresos: ingresosCentavos / 100,
    gastos: gastosCentavos / 100,
  };
}

function nombreMovimiento(movimiento) {
  if (movimiento.descripcion) {
    return movimiento.descripcion;
  }

  return movimiento.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';
}

function inicialesMovimiento(movimiento) {
  const nombre = nombreMovimiento(movimiento).trim();
  const partes = nombre.split(/\s+/).filter(Boolean);

  if (partes.length > 1) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }

  return nombre.slice(0, 2).toUpperCase();
}

function colorAvatar(texto) {
  let hash = 0;

  for (const caracter of texto) {
    hash = (hash * 31 + caracter.charCodeAt(0)) >>> 0;
  }

  return coloresAvatar[hash % coloresAvatar.length];
}

function inicialesBanco(nombre) {
  const partes = nombre
    .split(/\s+/)
    .filter((parte) => !/^(de|del|la|el|los|las|y|e)$/i.test(parte));

  if (partes.length > 1) {
    return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
  }

  return nombre.replace(/\s+/g, '').slice(0, 2).toUpperCase();
}

function nombreVisibleBanco(banco) {
  return obtenerNombreBanco(banco) || banco;
}

function logoVisibleBanco(banco, nombre = nombreVisibleBanco(banco)) {
  return (
    obtenerLogoBanco(banco) ||
    obtenerLogoPredeterminadoBanco(banco) ||
    inicialesBanco(nombre)
  );
}

const LOGOS_BANCOS_TARJETA = Object.freeze({
  Bancolombia: 'logos-bancos/sin-fondo/bancolombia.png',
  Davivienda: 'logos-bancos/sin-fondo/davivienda.png',
  'Banco de Bogotá': 'logos-bancos/sin-fondo/banco-de-bogota.png',
  'BBVA Colombia': 'logos-bancos/sin-fondo/bbva-colombia.png',
  'Banco de Occidente': 'logos-bancos/sin-fondo/banco-de-occidente.png',
  'Banco Popular': 'logos-bancos/sin-fondo/banco-popular.png',
  'Scotiabank Colpatria': 'logos-bancos/sin-fondo/scotiabank-colpatria.png',
  'Banco Agrario de Colombia': 'logos-bancos/sin-fondo/banco-agrario-de-colombia.png',
  'Banco Caja Social': 'logos-bancos/sin-fondo/banco-caja-social.png',
  'Banco Itaú': 'logos-bancos/sin-fondo/banco-itau.png',
  NU: 'logos-bancos/sin-fondo/nu.png',
  Nequi: 'logos-bancos/sin-fondo/nequi.png',
});

function logoTarjetaBanco(banco, nombre = nombreVisibleBanco(banco)) {
  if (banco === 'Efectivo') {
    return obtenerLogoBanco(banco) || '';
  }

  return (
    obtenerLogoBanco(banco) ||
    LOGOS_BANCOS_TARJETA[banco] ||
    obtenerLogoPredeterminadoBanco(banco) ||
    inicialesBanco(nombre)
  );
}

function componentesColorHex(color) {
  const hex = color.replace('#', '');
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

function mezclarColorHex(color, destino, proporcionDestino) {
  const [r1, g1, b1] = componentesColorHex(color);
  const [r2, g2, b2] = componentesColorHex(destino);
  const mezclar = (a, b) =>
    Math.round(a + (b - a) * proporcionDestino)
      .toString(16)
      .padStart(2, '0');
  return `#${mezclar(r1, r2)}${mezclar(g1, g2)}${mezclar(b1, b2)}`;
}

function aplicarColorTarjetaPersonalizada(elemento, color) {
  elemento.style.setProperty('--banco-color-oscuro', mezclarColorHex(color, '#000000', 0.45));
  elemento.style.setProperty('--banco-color', color);
  elemento.style.setProperty('--banco-color-claro', mezclarColorHex(color, '#ffffff', 0.22));
  elemento.style.setProperty('--banco-circulo-oscuro', mezclarColorHex(color, '#000000', 0.62));
  elemento.style.setProperty('--banco-circulo-claro', mezclarColorHex(color, '#ffffff', 0.55));
}

const MAX_LOGO_PX = 192;
const MAX_ARCHIVO_LOGO_BYTES = 10 * 1024 * 1024;

function esLogoPersonalizado(logo) {
  return typeof logo === 'string' && logo.startsWith('data:image/');
}

function esLogoImagen(logo) {
  return (
    esLogoPersonalizado(logo) ||
    (typeof logo === 'string' && logo.startsWith('logos-bancos/'))
  );
}

function pintarLogoEnContenedor(elemento, logo) {
  elemento.textContent = '';

  if (!esLogoImagen(logo)) {
    elemento.textContent = logo;
    return false;
  }

  const imagen = document.createElement('img');
  imagen.src = logo;
  imagen.alt = '';
  imagen.draggable = false;
  elemento.append(imagen);
  return true;
}

function pintarAvatarBanco(elemento, banco, logo) {
  const esImagen = esLogoImagen(logo);
  const cantidad = Array.from(logo).length;

  elemento.style.background = esImagen ? '#ffffff' : colorAvatar(banco);
  elemento.classList.toggle('con-imagen', esImagen);
  elemento.classList.toggle('logo-medio', !esImagen && cantidad === 3);
  elemento.classList.toggle('logo-largo', !esImagen && cantidad >= 4);
  pintarLogoEnContenedor(elemento, logo);
}

function cargarImagenLogo(archivo) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo);
    const imagen = new Image();

    imagen.onload = () => {
      URL.revokeObjectURL(url);
      resolve(imagen);
    };

    imagen.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen. Intenta con otro archivo.'));
    };

    imagen.src = url;
  });
}

async function procesarImagenLogo(archivo) {
  const tipo = typeof archivo.type === 'string' ? archivo.type.toLowerCase() : '';

  if (!tipo.startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen válida.');
  }

  if (archivo.size > MAX_ARCHIVO_LOGO_BYTES) {
    throw new Error('La imagen es demasiado grande. Elige una de hasta 10 MB.');
  }

  const imagen = await cargarImagenLogo(archivo);
  const anchoOriginal = imagen.naturalWidth || imagen.width;
  const altoOriginal = imagen.naturalHeight || imagen.height;

  if (!anchoOriginal || !altoOriginal) {
    throw new Error('No se pudo leer la imagen. Intenta con otro archivo.');
  }

  const escala = Math.min(1, MAX_LOGO_PX / Math.max(anchoOriginal, altoOriginal));
  const ancho = Math.max(1, Math.round(anchoOriginal * escala));
  const alto = Math.max(1, Math.round(altoOriginal * escala));
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;

  const contexto = canvas.getContext('2d');

  if (!contexto) {
    throw new Error('No se pudo procesar la imagen.');
  }

  contexto.imageSmoothingEnabled = true;
  contexto.imageSmoothingQuality = 'high';
  contexto.drawImage(imagen, 0, 0, ancho, alto);

  let dataUrl = '';

  try {
    dataUrl = canvas.toDataURL('image/webp', 0.85);

    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/png');
    }
  } catch {
    throw new Error('No se pudo procesar la imagen.');
  }

  validarLogoBancoPersonalizado(dataUrl);
  return dataUrl;
}

function fijarDatoDetalle(elemento, valor, textoVacio) {
  elemento.textContent = valor || textoVacio;
  elemento.classList.toggle('detalle-vacio', !valor);
}

function crearFilaHistorial(movimiento) {
  const item = document.createElement('li');
  const boton = document.createElement('button');

  boton.type = 'button';
  boton.className = 'transaccion';
  boton.dataset.id = movimiento.id;

  const avatar = document.createElement('span');
  avatar.className = 'avatar-transaccion';
  avatar.setAttribute('aria-hidden', 'true');

  const iconoMovimiento = obtenerIcono(movimiento.icono);

  if (iconoMovimiento) {
    // El ícono va sin fondo de color; solo las iniciales llevan fondo.
    avatar.classList.add('avatar-transaccion-icono');
    avatar.innerHTML = iconoMovimiento.svg;
  } else {
    avatar.style.background = colorAvatar(nombreMovimiento(movimiento));
    avatar.textContent = inicialesMovimiento(movimiento);
  }

  const detalle = document.createElement('span');
  detalle.className = 'transaccion-detalle';

  const nombre = document.createElement('span');
  nombre.className = 'transaccion-nombre';
  nombre.textContent = nombreMovimiento(movimiento);

  const categoria = document.createElement('span');
  categoria.className = 'transaccion-categoria';
  const nombreCategoria =
    typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';

  if (nombreCategoria) {
    categoria.textContent = nombreCategoria;
    categoria.title = nombreCategoria;
  } else {
    categoria.textContent = 'Sin categoría';
    categoria.classList.add('sin-categoria');
  }

  const fecha = document.createElement('span');
  fecha.className = 'transaccion-fecha';
  fecha.textContent = formatearFechaHistorial(movimiento.fecha);

  const meta = document.createElement('span');
  meta.className = 'transaccion-meta';
  meta.append(categoria, fecha);

  detalle.append(nombre, meta);

  const monto = document.createElement('span');
  monto.className = 'transaccion-monto';

  const cantidad = document.createElement('span');
  cantidad.className = 'transaccion-cantidad';
  cantidad.textContent = formatearMonto(movimiento.monto);

  const tipo = document.createElement('span');
  tipo.className = `transaccion-tipo ${movimiento.tipo}`;
  tipo.textContent = movimiento.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';

  monto.append(cantidad, tipo);
  boton.append(avatar, detalle, monto);
  item.append(boton);

  return item;
}

function renderizarHistorialReciente(movimientos) {
  historialReciente.innerHTML = '';

  if (movimientos.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'historial-vacio';
    vacio.textContent = 'Todavía no hay transacciones.';
    historialReciente.append(vacio);
    return;
  }

  for (const movimiento of movimientos.slice(0, 5)) {
    historialReciente.append(crearFilaHistorial(movimiento));
  }
}

function renderizarListaCompleta(movimientosVisibles, hayMovimientos) {
  lista.innerHTML = '';

  if (movimientosVisibles.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'historial-vacio';
    if (!hayMovimientos) {
      vacio.textContent = 'Todavía no hay transacciones.';
    } else if (soloFiltroBancoHistorialActivo()) {
      vacio.textContent = 'No hay movimientos de este banco.';
    } else {
      vacio.textContent = 'No hay transacciones que coincidan con la búsqueda o los filtros.';
    }
    lista.append(vacio);
    return;
  }

  for (const movimiento of movimientosVisibles) {
    lista.append(crearFilaHistorial(movimiento));
  }
}

function obtenerMontoCentavosActual() {
  const texto = montoInput.value.trim();

  if (!texto) {
    return 0;
  }

  const numero = Number(texto.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(numero) ? Math.round(numero * 100) : 0;
}

function calcularCuatroPorMilCentavos(montoCentavos) {
  return Math.max(0, Math.round(montoCentavos * 0.004));
}

function actualizarValorCuatroPorMil() {
  if (!cuatroPorMilValor) {
    return;
  }

  const montoCentavos = obtenerMontoCentavosActual();
  const valorCentavos = calcularCuatroPorMilCentavos(montoCentavos);
  cuatroPorMilValor.textContent = `+${formatearMonto(valorCentavos / 100)}`;
}

function actualizarOpcionCuatroPorMil() {
  if (!campoCuatroPorMil || !cuatroPorMilInput) {
    return;
  }

  const visible = modoFormulario === 'movimiento' && !movimientoEnEdicion && tipoSeleccionado === 'gasto';
  campoCuatroPorMil.hidden = !visible;

  if (!visible) {
    cuatroPorMilInput.checked = false;
  }

  campoCuatroPorMil.classList.toggle('activo', visible && cuatroPorMilInput.checked);
  actualizarValorCuatroPorMil();
}

function actualizarMontoDisplay() {
  const valor = montoInput.value;

  if (!valor) {
    montoDisplay.textContent = '0,00';
    actualizarValorCuatroPorMil();
    return;
  }

  const numero = Number(valor.replace(/\./g, '').replace(',', '.'));
  montoDisplay.textContent = Number.isFinite(numero)
    ? formatoNumero.format(numero)
    : '0,00';
  actualizarValorCuatroPorMil();
}

function formatearMontoEditable(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);

  if (!digitos) {
    return '';
  }

  const centavos = Math.min(Number(digitos), 90_000_000_000);
  return formatoNumero.format(centavos / 100);
}

function manejarEntradaMonto() {
  const posicion = montoInput.selectionStart ?? montoInput.value.length;
  const alFinal = posicion === montoInput.value.length;
  const digitosAntes = montoInput.value
    .slice(0, posicion)
    .replace(/\D/g, '').length;
  const formateado = formatearMontoEditable(montoInput.value);

  montoInput.value = formateado;

  let nuevaPosicion = formateado.length;

  if (!alFinal && digitosAntes > 0) {
    let contador = 0;

    for (let i = 0; i < formateado.length; i += 1) {
      if (/\d/.test(formateado[i])) {
        contador += 1;
      }

      if (contador >= digitosAntes) {
        nuevaPosicion = i + 1;
        break;
      }
    }
  }

  montoInput.setSelectionRange(nuevaPosicion, nuevaPosicion);
  actualizarMontoDisplay();
  ajustarAnchoMonto();
}

function formatearEntradaMontoInput(input) {
  const posicion = input.selectionStart ?? input.value.length;
  const alFinal = posicion === input.value.length;
  const digitosAntes = input.value
    .slice(0, posicion)
    .replace(/\D/g, '').length;
  const formateado = formatearMontoEditable(input.value);

  input.value = formateado;

  let nuevaPosicion = formateado.length;

  if (!alFinal && digitosAntes > 0) {
    let contador = 0;

    for (let i = 0; i < formateado.length; i += 1) {
      if (/\d/.test(formateado[i])) {
        contador += 1;
      }

      if (contador >= digitosAntes) {
        nuevaPosicion = i + 1;
        break;
      }
    }
  }

  if (document.activeElement === input) {
    input.setSelectionRange(nuevaPosicion, nuevaPosicion);
  }
}

function ajustarTamanoMonto() {
  const longitud = Math.max(1, montoInput.value.length);
  const tamano = Math.max(24, Math.min(46, (46 * 9) / Math.max(9, longitud)));
  montoCampo.style.setProperty('--monto-font-size', `${tamano}px`);
}

function ajustarAnchoMonto() {
  const digitos = montoInput.value.replace(/\D/g, '').length;
  const signos = montoInput.value.length - digitos;
  const caracteres = Math.max(4, digitos + signos * 0.4 + 0.1);
  montoInput.style.width = `${caracteres}ch`;
  ajustarTamanoMonto();
}

function seleccionarTipo(tipo) {
  const tipoAnterior = tipoSeleccionado;
  tipoSeleccionado = tipo;
  actualizarTextosFormularioMovimiento();
  errorParrafo.textContent = '';
  tipoSlider.dataset.tipo = tipo;

  for (const boton of botonesTipo) {
    const activo = boton.dataset.tipo === tipo;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }

  if (tipoAnterior !== tipo) {
    limpiarSeleccionAlCambiarTipo();
  }

  actualizarOpcionCuatroPorMil();
}

// Al cambiar de tipo se quita la categoría/ícono del otro tipo. La descripción no se modifica.
function limpiarSeleccionAlCambiarTipo() {
  if (iconoSeleccionado || categoriaSeleccionadaId || categoriaSeleccionadaNombre) {
    iconoSeleccionado = '';
    categoriaSeleccionadaId = '';
    categoriaSeleccionadaNombre = '';
    actualizarCampoIcono();
    actualizarCategoriasActivas();
    actualizarBotonQuitarIcono();
  }
}

/* ---------- Categoría del movimiento ---------- */

function actualizarCampoIcono() {
  const icono = obtenerIcono(iconoSeleccionado);
  const nombre = categoriaSeleccionadaNombre;

  iconoVista.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;
  iconoVista.classList.toggle('con-icono', Boolean(icono));
  campoIcono.classList.toggle('con-icono', Boolean(nombre || icono));
  iconoEtiqueta.textContent = 'Categoría';

  if (nombre) {
    iconoNombre.textContent = nombre;
    campoIcono.setAttribute(
      'aria-label',
      `Categoría seleccionada: ${nombre}. Cambiar categoría`
    );
  } else {
    iconoNombre.textContent = 'Elegir categoría';
    campoIcono.setAttribute('aria-label', 'Elegir categoría');
  }
}

function fijarIconoSeleccionado(id, categoriaId = '') {
  const categoria = categoriaId ? obtenerCategoria(categoriaId) : null;
  const iconoValido = obtenerIcono(id) ? id : '';

  if (categoria && iconoValido && categoria.icono === iconoValido) {
    iconoSeleccionado = iconoValido;
    categoriaSeleccionadaId = categoria.id;
    categoriaSeleccionadaNombre = categoria.nombre;
  } else {
    iconoSeleccionado = '';
    categoriaSeleccionadaId = '';
    categoriaSeleccionadaNombre = '';
  }

  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

// Quita la categoría/ícono seleccionados sin tocar la descripción.
function quitarSeleccionIcono() {
  errorParrafo.textContent = '';
  fijarIconoSeleccionado('');
}

function iconoCoincide(icono, terminos) {
  if (terminos.length === 0) {
    return true;
  }

  const texto = normalizarTexto(`${icono.nombre} ${icono.categoria} ${icono.id}`);
  return terminos.every((termino) => texto.includes(termino));
}

function obtenerIconosFiltrados() {
  const terminos = normalizarTexto(consultaIcono).split(' ').filter(Boolean);

  return ICONOS.filter((icono) => {
    const cumpleCategoria =
      categoriaIconoActiva === 'Todos' || icono.categoria === categoriaIconoActiva;

    return cumpleCategoria && iconoCoincide(icono, terminos);
  });
}

function actualizarChipsCategorias() {
  for (const chip of categoriasIconos.querySelectorAll('.chip-categoria')) {
    const activa = chip.dataset.categoria === categoriaIconoActiva;
    chip.classList.toggle('activa', activa);
    chip.setAttribute('aria-pressed', String(activa));
  }
}

function actualizarBotonQuitarIcono() {
  botonQuitarIcono.hidden = !(
    categoriaSeleccionadaId ||
    categoriaSeleccionadaNombre ||
    iconoSeleccionado
  );
}

function iconoResaltadoEnSelector() {
  return panelCategoriaAbierto ? iconoParaCategoria : iconoSeleccionado;
}

function actualizarSeleccionGrid() {
  const activoId = iconoResaltadoEnSelector();

  for (const boton of gridIconos.querySelectorAll('.opcion-icono')) {
    const seleccionado = boton.dataset.iconoId === activoId;
    boton.classList.toggle('seleccionado', seleccionado);
    boton.setAttribute('aria-pressed', String(seleccionado));
  }
}

// Los íconos fijos se muestran sin nombre visible; conservan title y aria-label para accesibilidad y búsqueda.
function crearBotonIcono(icono) {
  const boton = document.createElement('button');
  const seleccionado = icono.id === iconoResaltadoEnSelector();

  boton.type = 'button';
  boton.className = 'opcion-icono';
  boton.dataset.iconoId = icono.id;
  boton.dataset.categoria = icono.categoria;
  boton.title = `${icono.nombre} · ${icono.categoria}`;
  boton.setAttribute('aria-pressed', String(seleccionado));
  boton.setAttribute('aria-label', `${icono.nombre}, ${icono.categoria}`);

  if (seleccionado) {
    boton.classList.add('seleccionado');
  }

  const vista = document.createElement('span');
  vista.className = 'opcion-icono-svg';
  vista.innerHTML = icono.svg;

  boton.append(vista);
  return boton;
}

function renderizarIconos() {
  const filtrados = obtenerIconosFiltrados();
  const porCategoria = new Map();

  for (const icono of filtrados) {
    if (!porCategoria.has(icono.categoria)) {
      porCategoria.set(icono.categoria, []);
    }

    porCategoria.get(icono.categoria).push(icono);
  }

  gridIconos.innerHTML = '';

  for (const categoria of CATEGORIAS_ICONOS) {
    const iconosCategoria = porCategoria.get(categoria);

    if (!iconosCategoria) {
      continue;
    }

    const grupo = document.createElement('section');
    grupo.className = 'selector-grupo';
    grupo.dataset.categoria = categoria;

    const titulo = document.createElement('h3');
    titulo.className = 'selector-grupo-titulo';
    titulo.textContent = categoria;

    const cantidad = document.createElement('span');
    cantidad.textContent = String(iconosCategoria.length);
    titulo.append(cantidad);

    const cuadricula = document.createElement('div');
    cuadricula.className = 'selector-grupo-grid';

    for (const icono of iconosCategoria) {
      cuadricula.append(crearBotonIcono(icono));
    }

    grupo.append(titulo, cuadricula);
    gridIconos.append(grupo);
  }

  const hayResultados = filtrados.length > 0;
  gridIconos.hidden = !hayResultados;
  selectorVacio.hidden = hayResultados;
  gridIconos.scrollTop = 0;

  const detalle = [];

  if (categoriaIconoActiva !== 'Todos') {
    detalle.push(categoriaIconoActiva);
  }

  const consulta = consultaIcono.trim();
  if (consulta) {
    detalle.push(`“${consulta}”`);
  }

  const sustantivo = filtrados.length === 1 ? 'ícono' : 'íconos';
  conteoIconos.textContent = detalle.length
    ? `${filtrados.length} ${sustantivo} · ${detalle.join(' · ')}`
    : `${filtrados.length} ${sustantivo}`;
}

function renderizarCategoriasIconos() {
  categoriasIconos.innerHTML = '';

  for (const categoria of ['Todos', ...CATEGORIAS_ICONOS]) {
    const chip = document.createElement('button');

    chip.type = 'button';
    chip.className = 'chip-categoria';
    chip.dataset.categoria = categoria;
    chip.textContent = categoria;
    chip.setAttribute('aria-pressed', String(categoria === categoriaIconoActiva));
    categoriasIconos.append(chip);
  }
}

function cerrarPanelCategoria() {
  panelCategoriaAbierto = false;
  iconoParaCategoria = '';
  panelCategoria.hidden = true;
  selectorBase.inert = false;
  errorCategoria.textContent = '';
  nombreCategoriaInput.value = '';
}

function volverAIconos() {
  if (!panelCategoriaAbierto) {
    return;
  }

  const icono = iconoParaCategoria;
  cerrarPanelCategoria();
  actualizarSeleccionGrid();

  const destino =
    gridIconos.querySelector(`.opcion-icono[data-icono-id="${icono}"]`) ||
    gridIconos.querySelector('.opcion-icono.seleccionado') ||
    buscarIconoInput;
  destino.focus({ preventScroll: true });
}

function abrirPanelCategoria(iconoId) {
  const icono = obtenerIcono(iconoId);

  if (!icono) {
    return;
  }

  panelCategoriaAbierto = true;
  iconoParaCategoria = icono.id;
  actualizarSeleccionGrid();

  const esIngreso = tipoSeleccionado === 'ingreso';

  panelCategoriaIcono.innerHTML = icono.svg;
  panelCategoriaContexto.textContent = `Ícono de ${icono.categoria}`;
  panelCategoriaTipo.textContent = esIngreso
    ? 'Se guardará en Ingreso'
    : 'Se guardará en Gasto';
  panelCategoriaTipo.dataset.tipo = tipoSeleccionado;
  nombreCategoriaInput.placeholder = esIngreso
    ? 'Ej.: Salario, Ventas, Cobro'
    : 'Ej.: Café, Mercado, Transporte';
  nombreCategoriaInput.value = '';
  errorCategoria.textContent = '';

  selectorBase.inert = true;
  panelCategoria.hidden = false;
  nombreCategoriaInput.focus({ preventScroll: true });
}

function manejarGuardarCategoria() {
  errorCategoria.textContent = '';

  try {
    const categoria = guardarCategoria({
      nombre: nombreCategoriaInput.value,
      icono: iconoParaCategoria,
      tipo: tipoSeleccionado,
    });

    cerrarPanelCategoria();
    cerrarSelectorIconos(false);
    aplicarCategoria(categoria);

    if (dialogoMovimiento.open) {
      campoIcono.focus({ preventScroll: true });
    }
  } catch (error) {
    errorCategoria.textContent = error.message;
    nombreCategoriaInput.focus({ preventScroll: true });
  }
}

/* ---------- Selector: categorías propias -> íconos -> nombrar ---------- */

function mostrarVistaCategorias() {
  cerrarPanelCategoria();
  vistaSelector = 'categorias';
  selectorBase.hidden = true;
  vistaCategorias.hidden = false;
  renderizarCategoriasPropias();
  vistaCategorias.scrollTop = 0;
}

function abrirSelectorDeIconos() {
  cerrarPanelCategoria();
  vistaSelector = 'iconos';
  consultaIcono = '';
  buscarIconoInput.value = '';
  categoriaIconoActiva = 'Todos';
  actualizarChipsCategorias();
  renderizarIconos();
  vistaCategorias.hidden = true;
  selectorBase.hidden = false;
  gridIconos.scrollTop = 0;

  // En equipos con mouse/teclado se enfoca el buscador; en táctil se evita abrir el teclado de inmediato.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    buscarIconoInput.focus({ preventScroll: true });
  } else {
    selectorBase.focus({ preventScroll: true });
  }
}

function volverAVistaCategorias() {
  if (vistaSelector !== 'iconos') {
    return;
  }

  cerrarPanelCategoria();
  vistaSelector = 'categorias';
  selectorBase.hidden = true;
  vistaCategorias.hidden = false;
  renderizarCategoriasPropias();
  vistaCategorias.focus({ preventScroll: true });
}

function abrirSelectorIconos() {
  if (selectorAbierto || selectorBancosAbierto) {
    return;
  }

  cerrarPanelCategoria();
  selectorAbierto = true;
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.classList.add('selector-abierto');
  selectorIconos.hidden = false;
  mostrarVistaCategorias();
  vistaCategorias.focus({ preventScroll: true });
}

function cerrarSelectorIconos(devolverFoco = true) {
  if (!selectorAbierto) {
    return;
  }

  cerrarPanelCategoria();
  selectorAbierto = false;
  vistaSelector = 'categorias';
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorIconos.hidden = true;

  if (devolverFoco && dialogoMovimiento.open) {
    campoIcono.focus({ preventScroll: true });
  }
}

/* ---------- Categorías propias ---------- */

function crearItemCategoria(categoria) {
  const activa = categoria.id === categoriaSeleccionadaId;
  const icono = obtenerIcono(categoria.icono);
  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';

  const item = document.createElement('div');
  item.className = 'categoria-propia';
  item.dataset.categoriaId = categoria.id;

  if (activa) {
    item.classList.add('activa');
  }

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'chip-propia';
  boton.setAttribute('aria-pressed', String(activa));
  boton.setAttribute('aria-label', `Aplicar categoría ${categoria.nombre} (${tipoTexto})`);

  const vista = document.createElement('span');
  vista.className = 'chip-propia-icono';
  vista.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

  const nombre = document.createElement('span');
  nombre.className = 'chip-propia-nombre';
  nombre.textContent = categoria.nombre;

  boton.append(vista, nombre);

  const botonEliminar = document.createElement('button');
  botonEliminar.type = 'button';
  botonEliminar.className = 'boton-eliminar-categoria';
  botonEliminar.setAttribute('aria-label', `Eliminar categoría ${categoria.nombre}`);
  botonEliminar.title = 'Eliminar categoría';
  botonEliminar.innerHTML = SVG_ELIMINAR;

  item.append(boton, botonEliminar);
  return item;
}

function actualizarCategoriasActivas() {
  for (const item of listaCategorias.querySelectorAll('.categoria-propia')) {
    const activa = item.dataset.categoriaId === categoriaSeleccionadaId;
    item.classList.toggle('activa', activa);

    const boton = item.querySelector('.chip-propia');
    if (boton) {
      boton.setAttribute('aria-pressed', String(activa));
    }
  }
}

function renderizarCategoriasPropias() {
  const categorias = obtenerCategorias(tipoSeleccionado);
  const esIngreso = tipoSeleccionado === 'ingreso';
  listaCategorias.innerHTML = '';

  for (const categoria of categorias) {
    listaCategorias.append(crearItemCategoria(categoria));
  }

  const hayCategorias = categorias.length > 0;
  listaCategorias.hidden = !hayCategorias;
  categoriasVacio.hidden = hayCategorias;
  subtituloCategorias.textContent = esIngreso ? 'Categorías de ingreso' : 'Categorías de gasto';
  categoriasVacioTexto.textContent = hayCategorias
    ? ''
    : `Aún no tienes categorías de ${esIngreso ? 'ingreso' : 'gasto'}. Crea tu primera categoría con el ícono que quieras.`;
  actualizarBotonQuitarIcono();
}

function abrirDialogoEliminarCategoria(id) {
  const categoria = obtenerCategoria(id);

  if (!categoria) {
    renderizarCategoriasPropias();
    return;
  }

  categoriaAEliminar = categoria;
  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';
  dialogoCategoriaDetalle.textContent =
    `«${categoria.nombre}» se eliminará de tus categorías de ${tipoTexto}. Los movimientos ya guardados no se modifican.`;
  dialogoEliminarCategoria.returnValue = '';
  dialogoEliminarCategoria.showModal();
}

function eliminarCategoriaConfirmada() {
  const categoria = categoriaAEliminar;

  if (!categoria) {
    return;
  }

  const eliminada = eliminarCategoria(categoria.id);

  if (eliminada && categoria.tipo === 'gasto') {
    try {
      eliminarPresupuestoCategoria(categoria.nombre);
    } catch (error) {}
  }

  if (eliminada && categoriaSeleccionadaId === categoria.id) {
    fijarIconoSeleccionado('');
  }

  renderizarCategoriasPropias();
  renderizarResumenPresupuestosAjustes();
  renderizarPresupuestosInicio();

  if (selectorAbierto && vistaSelector === 'categorias') {
    const primerChip = listaCategorias.querySelector('.chip-propia');
    (primerChip || vistaCategorias).focus({ preventScroll: true });
  } else {
    campoIcono.focus({ preventScroll: true });
  }
}

function aplicarCategoria(categoria) {
  if (categoria.tipo !== tipoSeleccionado) {
    seleccionarTipo(categoria.tipo);
  }

  fijarIconoSeleccionado(categoria.icono, categoria.id);
  errorParrafo.textContent = '';
}

/* ---------- Bancos: saldos, selector y detalle ---------- */

const NUMEROS_TARJETA_BANCO = {
  Bancolombia: '7642',
  Davivienda: '5123',
  'Banco de Bogotá': '3413',
  'BBVA Colombia': '4821',
  'Banco de Occidente': '6095',
  'Banco Popular': '2374',
  'Scotiabank Colpatria': '8156',
  'Banco Agrario de Colombia': '1928',
  'Banco Caja Social': '4460',
  'Banco Itaú': '7301',
  NU: '9054',
  Nequi: '6287',
};

const SVG_ACCION_TARJETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 10h18"></path></svg>';
const SVG_ACCION_ENVIAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>';

const SVG_ACCION_COPO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 2v20"/><path d="m4.93 4.93 14.14 14.14"/><path d="m19.07 4.93-14.14 14.14"/><path d="M2 12h20"/><path d="m9 3 3 3 3-3"/><path d="m9 21 3-3 3 3"/><path d="m3 9 3 3-3 3"/><path d="m21 9-3 3 3 3"/></svg>';

const SVG_ACCION_MOVIMIENTOS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 6h13"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><path d="M3 6h.01"></path><path d="M3 12h.01"></path><path d="M3 18h.01"></path></svg>';

function crearItemBancoVista(banco) {
  const nombreVisible = nombreVisibleBanco(banco);
  const saldo = obtenerSaldoBanco(banco);
  const item = document.createElement('li');
  item.className = 'banco-card';
  item.dataset.banco = banco;
  item.tabIndex = 0;
  item.setAttribute('aria-label', `Abrir billetera de ${nombreVisible}`);

  const colorPersonalizado = obtenerColorBanco(banco);
  if (colorPersonalizado) {
    aplicarColorTarjetaPersonalizada(item, colorPersonalizado);
  }

  const brillo = document.createElement('span');
  brillo.className = 'banco-brillo';
  brillo.setAttribute('aria-hidden', 'true');

  const digital = document.createElement('span');
  digital.className = 'banco-digital';

  const logoTarjeta = document.createElement('span');
  logoTarjeta.className = 'banco-logo-tarjeta';
  pintarLogoEnContenedor(logoTarjeta, logoTarjetaBanco(banco, nombreVisible));

  const nombreTarjeta = document.createElement('span');
  nombreTarjeta.className = 'banco-nombre-tarjeta';
  nombreTarjeta.textContent = nombreVisible;

  digital.append(logoTarjeta, nombreTarjeta);

  const numero = document.createElement('span');
  numero.className = 'banco-numero';
  const numeroTarjeta =
    NUMEROS_TARJETA_BANCO[banco] || obtenerNumeroTarjetaBanco(banco) || '0000';
  numero.textContent = `•••• ${numeroTarjeta}`;

  const saldoEl = document.createElement('span');
  saldoEl.className = 'banco-saldo-tarjeta';
  saldoEl.classList.toggle('negativo', saldo < 0);
  saldoEl.textContent = formatearMonto(saldo);

  const acciones = document.createElement('div');
  acciones.className = 'banco-acciones';

  const botonEditar = document.createElement('button');
  botonEditar.type = 'button';
  botonEditar.className = 'banco-accion banco-agregar';
  botonEditar.dataset.banco = banco;
  botonEditar.setAttribute('aria-label', `Editar banco ${nombreVisible}`);
  botonEditar.innerHTML = SVG_LAPIZ;

  const botonMovimientos = document.createElement('button');
  botonMovimientos.type = 'button';
  botonMovimientos.className = 'banco-accion banco-movimientos';
  botonMovimientos.dataset.banco = banco;
  botonMovimientos.setAttribute('aria-label', `Ver movimientos de ${nombreVisible}`);
  botonMovimientos.innerHTML = SVG_ACCION_MOVIMIENTOS;

  const botonEliminar = document.createElement('button');
  botonEliminar.type = 'button';
  botonEliminar.className = 'banco-accion banco-eliminar';
  botonEliminar.dataset.banco = banco;
  botonEliminar.setAttribute('aria-label', `Eliminar banco ${nombreVisible}`);
  botonEliminar.title = 'Eliminar banco';
  botonEliminar.innerHTML = SVG_ELIMINAR;

  acciones.append(botonEditar, botonMovimientos, botonEliminar);

  const totalApartado = totalApartadoCentavosBanco(banco);
  let apartadoEl = null;
  if (totalApartado > 0) {
    item.classList.add('con-apartado');
    apartadoEl = document.createElement('span');
    apartadoEl.className = 'banco-apartado-tarjeta';
    apartadoEl.textContent = `Apartado ${formatearMonto(totalApartado / 100)}`;
  }

  item.append(brillo, digital, numero, saldoEl, ...(apartadoEl ? [apartadoEl] : []), acciones);
  return item;
}

function renderizarBancos() {
  const activos = obtenerBancosActivos();
  const saldosCentavos = new Map(
    activos.map((banco) => [banco, Math.round(obtenerSaldoBanco(banco) * 100)])
  );
  const ordenCanonico = new Map(BANCOS.map((banco, indice) => [banco, indice]));
  const ordenBanco = (banco) =>
    ordenCanonico.has(banco)
      ? ordenCanonico.get(banco)
      : BANCOS.length + activos.indexOf(banco);
  const bancos = [...activos].sort((a, b) => {
    const diferencia = saldosCentavos.get(b) - saldosCentavos.get(a);
    if (diferencia !== 0) return diferencia;
    return ordenBanco(a) - ordenBanco(b);
  });

  listaBancosVista.innerHTML = '';

  for (const banco of bancos) {
    listaBancosVista.append(crearItemBancoVista(banco));
  }

  const hayBancos = bancos.length > 0;
  listaBancosVista.hidden = !hayBancos;
  bancosVacio.hidden = hayBancos;
}

function abrirDialogoEliminarBanco(banco) {
  if (!esBancoValido(banco)) {
    return;
  }

  const nombreVisible = nombreVisibleBanco(banco);
  const logoVisible = logoVisibleBanco(banco, nombreVisible);
  const saldo = obtenerSaldoBanco(banco);

  bancoAEliminar = banco;
  pintarAvatarBanco(dialogoBancoAvatar, banco, logoVisible);
  dialogoBancoNombre.textContent = nombreVisible;
  dialogoBancoSaldo.textContent = `Saldo actual: ${formatearMonto(saldo)}`;
  dialogoBancoSaldo.classList.toggle('negativo', saldo < 0);
  let detalleEliminarBanco =
    `«${nombreVisible}» dejará de aparecer en Mis Bancos y su saldo ya no se sumará al saldo total de Inicio. Los movimientos ya guardados no se modifican.`;
  const apartadoBanco = totalApartadoCentavosBanco(banco);
  if (apartadoBanco > 0) {
    detalleEliminarBanco += ` También se liberarán ${formatearMonto(apartadoBanco / 100)} que tienes apartados desde este banco en tus metas de ahorro. Las metas se conservan.`;
  }
  dialogoBancoDetalle.textContent = detalleEliminarBanco;
  dialogoEliminarBanco.returnValue = '';
  dialogoEliminarBanco.classList.remove('cerrando');
  dialogoEliminarBanco.showModal();
}

function eliminarBancoConfirmado() {
  const banco = bancoAEliminar;
  bancoAEliminar = null;

  if (!banco) {
    return;
  }

  const eliminado = eliminarBanco(banco);

  if (eliminado) {
    eliminarAportesBanco(banco);
  }

  if (eliminado && bancoSeleccionado === banco) {
    bancoSeleccionado = '';
    actualizarCampoBanco();
  }

  renderizarBancos();
  renderizar();

  const siguienteBoton = listaBancosVista.querySelector('.banco-agregar');
  if (siguienteBoton) {
    siguienteBoton.focus({ preventScroll: true });
  }
}

function actualizarCampoBanco() {
  const tieneBanco = Boolean(bancoSeleccionado);
  campoBanco.classList.toggle('con-icono', tieneBanco);
  bancoVista.classList.toggle('con-icono', tieneBanco);

  if (tieneBanco) {
    const nombreVisible = nombreVisibleBanco(bancoSeleccionado);
    const logoVisible = logoVisibleBanco(bancoSeleccionado, nombreVisible);
    const esImagen = esLogoImagen(logoVisible);
    const cantidadLogo = Array.from(logoVisible).length;

    bancoVista.classList.toggle('con-imagen', esImagen);
    bancoVista.classList.toggle('logo-medio', !esImagen && cantidadLogo === 3);
    bancoVista.classList.toggle('logo-largo', !esImagen && cantidadLogo >= 4);
    pintarLogoEnContenedor(bancoVista, logoVisible);
    bancoNombre.textContent = nombreVisible;
    campoBanco.setAttribute(
      'aria-label',
      `Banco seleccionado: ${nombreVisible}. Cambiar banco`
    );
  } else {
    bancoVista.innerHTML = SVG_BANCO;
    bancoVista.classList.remove('logo-medio', 'logo-largo', 'con-imagen');
    bancoNombre.textContent = 'Elegir banco';
    campoBanco.setAttribute('aria-label', 'Elegir banco');
  }
}

function renderizarOpcionesBanco() {
  const bancosActivos = obtenerBancosActivos();
  const saldosCentavos = new Map(
    bancosActivos.map((banco) => [banco, Math.round(obtenerSaldoBanco(banco) * 100)])
  );
  const ordenCanonico = new Map(BANCOS.map((banco, indice) => [banco, indice]));
  const ordenBanco = (banco) =>
    ordenCanonico.has(banco)
      ? ordenCanonico.get(banco)
      : BANCOS.length + bancosActivos.indexOf(banco);
  const bancos = [...bancosActivos].sort((a, b) => {
    const diferencia = saldosCentavos.get(b) - saldosCentavos.get(a);
    if (diferencia !== 0) {
      return diferencia;
    }
    return ordenBanco(a) - ordenBanco(b);
  });
  bancosSelectorLista.innerHTML = '';

  for (const banco of bancos) {
    const activo = banco === bancoSeleccionado;
    const nombreVisible = nombreVisibleBanco(banco);
    const logoVisible = logoVisibleBanco(banco, nombreVisible);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'opcion-banco';
    boton.dataset.banco = banco;
    boton.setAttribute('aria-pressed', String(activo));

    if (activo) {
      boton.classList.add('activa');
    }

    const avatar = document.createElement('span');
    avatar.className = 'opcion-banco-avatar';
    pintarAvatarBanco(avatar, banco, logoVisible);
    avatar.setAttribute('aria-hidden', 'true');

    const nombre = document.createElement('span');
    nombre.className = 'opcion-banco-nombre';
    nombre.textContent = nombreVisible;

    boton.append(avatar, nombre);
    bancosSelectorLista.append(boton);
  }

  if (bancos.length === 0) {
    const vacio = document.createElement('p');
    vacio.className = 'bancos-selector-vacio';
    vacio.textContent = 'No tienes bancos disponibles.';
    bancosSelectorLista.append(vacio);
  }

  botonQuitarBanco.hidden = !bancoSeleccionado;
}

function abrirSelectorBanco() {
  if (selectorBancosAbierto || selectorAbierto) {
    return;
  }

  selectorBancosAbierto = true;
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.classList.add('selector-abierto');
  renderizarOpcionesBanco();
  selectorBancos.hidden = false;
  selectorBancos.scrollTop = 0;
  selectorBancos.focus({ preventScroll: true });

  const activo = bancosSelectorLista.querySelector('.opcion-banco.activa');
  if (activo) {
    activo.scrollIntoView({ block: 'nearest' });
  }
}

function cerrarSelectorBanco(devolverFoco = true) {
  if (!selectorBancosAbierto) {
    return;
  }

  selectorBancosAbierto = false;
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorBancos.hidden = true;

  if (devolverFoco && dialogoMovimiento.open) {
    campoBanco.focus({ preventScroll: true });
  }
}

function actualizarVistaPreviaEdicionBanco() {
  if (!bancoSaldoActivo) {
    return;
  }

  const nombreEscrito = saldoBancoNombreInput.value.replace(/\s+/g, ' ').trim();
  const nombreVisible = nombreEscrito || nombreVisibleBanco(bancoSaldoActivo);
  const logoVisible =
    bancoLogoPendiente ||
    obtenerLogoPredeterminadoBanco(bancoSaldoActivo) ||
    inicialesBanco(nombreVisible);
  const tieneImagenPersonalizada = esLogoPersonalizado(bancoLogoPendiente);

  pintarAvatarBanco(saldoBancoAvatar, bancoSaldoActivo, logoVisible);
  saldoBancoNombre.textContent = nombreVisible;
  botonQuitarLogo.hidden = !tieneImagenPersonalizada;
  textoSeleccionarLogo.textContent = tieneImagenPersonalizada
    ? 'Cambiar imagen'
    : 'Elegir imagen';
}

function abrirDialogoSaldoBanco(banco) {
  if (!esBancoValido(banco)) {
    return;
  }

  const nombreVisible = nombreVisibleBanco(banco);
  const saldo = obtenerSaldoBanco(banco);

  bancoSaldoActivo = banco;
  bancoLogoProcesoId += 1;
  bancoLogoProcesando = false;
  bancoLogoPendiente = obtenerLogoBanco(banco);
  saldoBancoActual.textContent = `Saldo actual: ${formatearMonto(saldo)}`;
  saldoMontoInput.value = formatoNumero.format(saldo);
  saldoBancoNombreInput.value = nombreVisible;
  saldoBancoLogoInput.value = '';
  errorSaldoBanco.textContent = '';
  actualizarVistaPreviaEdicionBanco();
  dialogoSaldoBanco.classList.remove('cerrando');
  dialogoSaldoBanco.showModal();
  saldoMontoInput.setSelectionRange(0, 0);
  saldoBancoTitulo.focus({ preventScroll: true });
}

function formatearEntradaMontoEditable(input) {
  const crudo = input.value;
  const esNegativo = crudo.trimStart().startsWith('-');
  const posicion = input.selectionStart ?? crudo.length;
  const alFinal = posicion === crudo.length;
  const digitosAntes = crudo
    .slice(0, posicion)
    .replace(/\D/g, '').length;
  const formateado = formatearMontoEditable(crudo);

  // Se conserva el signo menos para que la validación avise que no se admiten negativos.
  const resultado = esNegativo ? (formateado ? `-${formateado}` : '-') : formateado;

  input.value = resultado;

  let nuevaPosicion = resultado.length;

  if (!alFinal && digitosAntes > 0) {
    let contador = 0;

    for (let i = 0; i < resultado.length; i += 1) {
      if (/\d/.test(resultado[i])) {
        contador += 1;
      }

      if (contador >= digitosAntes) {
        nuevaPosicion = i + 1;
        break;
      }
    }
  }

  input.setSelectionRange(nuevaPosicion, nuevaPosicion);
}

function manejarEntradaSaldoBanco() {
  formatearEntradaMontoEditable(saldoMontoInput);
  errorSaldoBanco.textContent = '';
}

function confirmarSaldoBanco() {
  if (!bancoSaldoActivo || dialogoSaldoBanco.classList.contains('cerrando')) {
    return;
  }

  if (bancoLogoProcesando) {
    errorSaldoBanco.textContent = 'Espera a que termine de procesarse la imagen.';
    return;
  }

  errorSaldoBanco.textContent = '';
  let campoEnfocar = saldoMontoInput;

  try {
    const banco = bancoSaldoActivo;
    const texto = saldoMontoInput.value.trim();

    if (!texto) {
      campoEnfocar = saldoMontoInput;
      throw new Error('Escribe el saldo actual del banco.');
    }

    const monto = Number(texto.replace(/\./g, '').replace(',', '.'));

    const apartadoCentavos = totalApartadoCentavosBanco(banco);
    if (apartadoCentavos > 0 && Math.round(monto * 100) < apartadoCentavos) {
      campoEnfocar = saldoMontoInput;
      throw new Error(
        `El saldo no puede ser menor que lo que tienes apartado en metas (${formatearMonto(apartadoCentavos / 100)}).`
      );
    }

    campoEnfocar = saldoBancoNombreInput;
    const nombre = validarNombreBancoPersonalizado(banco, saldoBancoNombreInput.value);

    campoEnfocar = saldoBancoLogoInput;
    const logo = validarLogoBancoPersonalizado(bancoLogoPendiente);

    campoEnfocar = saldoMontoInput;
    establecerSaldoBanco(banco, monto);
    guardarPersonalizacionBanco(banco, { nombre, logo });

    cerrarDialogoAnimado(dialogoSaldoBanco, {
      alCerrar: () => {
        renderizarBancos();
        renderizar();

        const boton = listaBancosVista.querySelector(
          `.banco-agregar[data-banco="${CSS.escape(banco)}"]`
        );
        if (boton) {
          boton.focus({ preventScroll: true });
        }
      },
    });
  } catch (error) {
    errorSaldoBanco.textContent = error.message;
    campoEnfocar.focus({ preventScroll: true });
  }
}

function actualizarColorNuevoBanco() {
  agregarBancoColorTexto.textContent = (agregarBancoColorInput.value || '#004a99').toUpperCase();
}

function actualizarVistaPreviaNuevoBanco() {
  const nombreEscrito = agregarBancoNombreInput.value.replace(/\s+/g, ' ').trim();
  const nombreVisible = nombreEscrito || 'Nuevo banco';
  const montoTexto = agregarBancoMontoInput.value.trim();
  const monto = montoTexto ? Number(montoTexto.replace(/\./g, '').replace(',', '.')) : 0;
  const saldo = Number.isFinite(monto) ? monto : 0;
  const logoTarjeta = nuevoBancoLogoPendiente || inicialesBanco(nombreVisible);
  const tieneImagen = esLogoPersonalizado(nuevoBancoLogoPendiente);

  pintarAvatarBanco(agregarBancoAvatar, 'personalizado:preview', logoTarjeta);
  agregarBancoNombreVista.textContent = nombreVisible;
  agregarBancoSaldoVista.textContent = `Saldo inicial: ${formatearMonto(saldo)}`;
  botonQuitarLogoAgregar.hidden = !tieneImagen;
  textoSeleccionarLogoAgregar.textContent = tieneImagen ? 'Cambiar imagen' : 'Elegir imagen';
}

function abrirDialogoAgregarBanco() {
  if (dialogoAgregarBanco.open || dialogoAgregarBanco.classList.contains('cerrando')) {
    return;
  }

  nuevoBancoLogoProcesoId += 1;
  nuevoBancoLogoProcesando = false;
  nuevoBancoLogoPendiente = '';
  agregarBancoNombreInput.value = '';
  agregarBancoMontoInput.value = '';
  agregarBancoColorInput.value = '#004a99';
  agregarBancoLogoInput.value = '';
  errorAgregarBanco.textContent = '';
  actualizarColorNuevoBanco();
  actualizarVistaPreviaNuevoBanco();
  dialogoAgregarBanco.classList.remove('cerrando');
  dialogoAgregarBanco.showModal();
  agregarBancoTitulo.focus({ preventScroll: true });
}

function manejarEntradaMontoNuevoBanco() {
  formatearEntradaMontoEditable(agregarBancoMontoInput);
  errorAgregarBanco.textContent = '';
  actualizarVistaPreviaNuevoBanco();
}

function confirmarNuevoBanco() {
  if (dialogoAgregarBanco.classList.contains('cerrando')) {
    return;
  }

  if (nuevoBancoLogoProcesando) {
    errorAgregarBanco.textContent = 'Espera a que termine de procesarse la imagen.';
    return;
  }

  errorAgregarBanco.textContent = '';
  let campoEnfocar = agregarBancoNombreInput;

  try {
    const nombre = validarNombreNuevoBanco(agregarBancoNombreInput.value);

    campoEnfocar = agregarBancoMontoInput;
    const textoMonto = agregarBancoMontoInput.value.trim();
    if (!textoMonto) {
      throw new Error('Escribe el saldo inicial del banco.');
    }
    const saldo = Number(textoMonto.replace(/\./g, '').replace(',', '.'));
    if (!Number.isFinite(saldo)) {
      throw new Error('El saldo inicial debe ser un número mayor o igual que cero.');
    }
    if (saldo < 0) {
      throw new Error('El saldo inicial no puede ser negativo.');
    }
    if (saldo > 900_000_000) {
      throw new Error('El saldo inicial no puede superar los $900.000.000.');
    }

    campoEnfocar = agregarBancoColorInput;
    const color = agregarBancoColorInput.value;

    campoEnfocar = agregarBancoLogoInput;
    const logo = validarLogoBancoPersonalizado(nuevoBancoLogoPendiente);

    campoEnfocar = agregarBancoNombreInput;
    const id = crearBancoPersonalizado({ nombre, logo, color, saldo });

    cerrarDialogoAnimado(dialogoAgregarBanco, {
      alCerrar: () => {
        renderizarBancos();
        renderizar();

        const boton = listaBancosVista.querySelector(
          `.banco-agregar[data-banco="${CSS.escape(id)}"]`
        );
        if (boton) {
          boton.focus({ preventScroll: true });
        }
      },
    });
  } catch (error) {
    errorAgregarBanco.textContent = error.message;
    campoEnfocar.focus({ preventScroll: true });
  }
}

function reiniciarFormulario() {
  plantillaAplicadaId = '';
  if (recurrenteFrecuencia) {
    recurrenteFrecuencia.value = 'mensual';
  }
  if (cuatroPorMilInput) {
    cuatroPorMilInput.checked = false;
  }
  seleccionarTipo('gasto');
  montoInput.value = '';
  montoInput.style.width = '';
  descripcionInput.value = '';
  fechaInput.value = hoyComoInput();
  actualizarMontoDisplay();
  ajustarTamanoMonto();
  iconoSeleccionado = '';
  categoriaSeleccionadaId = '';
  categoriaSeleccionadaNombre = '';
  bancoSeleccionado = '';
  actualizarCampoIcono();
  actualizarCampoBanco();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
  cerrarSelectorBanco(false);
  cerrarSelectorIconos(false);
  aplicarModoFormulario();
}

function precargarCategoriaMovimiento(movimiento) {
  const nombre = typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
  const iconoValido = obtenerIcono(movimiento.icono) ? movimiento.icono : '';
  const coincidencia = nombre
    ? obtenerCategorias(movimiento.tipo).find(
        (categoria) => normalizarTexto(categoria.nombre) === normalizarTexto(nombre)
      )
    : null;

  // Se conserva tal cual lo guardado; si la categoría ya no existe, sigue visible y se mantiene al guardar.
  iconoSeleccionado = iconoValido;
  categoriaSeleccionadaNombre = nombre;
  categoriaSeleccionadaId =
    coincidencia && coincidencia.icono === iconoValido ? coincidencia.id : '';

  actualizarCampoIcono();
  actualizarCategoriasActivas();
  actualizarBotonQuitarIcono();
}

function abrirEdicionMovimiento(movimiento) {
  modoFormulario = 'movimiento';
  plantillaEditandoId = '';
  recurrenteEditandoId = '';
  plantillaAplicadaId = '';
  movimientoEnEdicion = movimiento;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();
  seleccionarTipo(movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto');

  const montoCentavos = Math.round(Number(movimiento.monto) * 100);
  montoInput.value = Number.isFinite(montoCentavos)
    ? formatearMontoEditable(String(Math.max(0, montoCentavos)))
    : '';
  montoInput.style.width = '';
  actualizarMontoDisplay();
  ajustarTamanoMonto();

  const fecha = new Date(movimiento.fecha);
  fechaInput.value = Number.isNaN(fecha.getTime()) ? hoyComoInput() : fechaComoInput(fecha);

  descripcionInput.value =
    typeof movimiento.descripcion === 'string' ? movimiento.descripcion : '';

  precargarCategoriaMovimiento(movimiento);

  // Se conserva el banco guardado aunque haya sido eliminado; el selector solo muestra los activos.
  bancoSeleccionado = esBancoValido(movimiento.banco) ? movimiento.banco : '';
  actualizarCampoBanco();

  errorParrafo.textContent = '';
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.showModal();
}

/* ---------- Estadísticas ---------- */

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESES_LARGOS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const PALETA_CATEGORIAS = ['#74c7f7', '#3f6ff5', '#34b87a', '#f5a623', '#9b7bf7', '#ff8fb8', '#eab308', '#22b8cf'];
const COLOR_SIN_CATEGORIA = '#8e8e93';
const COLOR_OTROS_SIN_CATEGORIA = '#5f616c';
const COLOR_OTROS = '#8e8e93';
const COLOR_INGRESOS = '#8fc428';
const COLOR_GASTOS = '#ff6b5b';
const COLOR_AHORRO = '#f7a02e';
const COLOR_LINEA = '#6fa300';
const COLOR_LINEA_VACIA = 'rgba(111, 163, 0, 0.35)';
const MAX_LEYENDA_CATEGORIAS = 4;

function centavosDeMovimiento(movimiento) {
  const monto = Number(movimiento.monto);
  if (!Number.isFinite(monto) || monto <= 0) return 0;
  return Math.round(monto * 100);
}

function fechaDeMovimiento(movimiento) {
  const fecha = new Date(movimiento.fecha);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

// Reparte 100 puntos porcentuales entre valores no negativos (método del mayor resto).
function calcularPorcentajes(valores) {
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

function renderizarBancoStats(movimientos) {
  const activos = obtenerBancosActivos();
  let bancoPrincipal = '';

  for (const banco of activos) {
    if (!bancoPrincipal) {
      bancoPrincipal = banco;
      continue;
    }

    if (
      Math.round(obtenerSaldoBanco(banco) * 100) >
      Math.round(obtenerSaldoBanco(bancoPrincipal) * 100)
    ) {
      bancoPrincipal = banco;
    }
  }

  if (bancoPrincipal) {
    const nombre = nombreVisibleBanco(bancoPrincipal);
    pintarAvatarBanco(statsBancoLogo, bancoPrincipal, logoVisibleBanco(bancoPrincipal, nombre));
    statsBancoNombre.textContent = nombre;
    statsBancoNombre.title = nombre;
    statsBancoSubtitulo.textContent = 'Banco con mayor saldo';
    statsBancoMonto.textContent = formatearMonto(obtenerSaldoBanco(bancoPrincipal));
    statsBancoTarjeta.classList.remove('sin-banco');
    statsBancoMovimientos.textContent = String(
      movimientos.filter((movimiento) => movimiento.banco === bancoPrincipal).length
    );
  } else {
    statsBancoLogo.className = 'banco-avatar stats-banco-logo';
    statsBancoLogo.style.background = '';
    statsBancoLogo.innerHTML = SVG_BANCO;
    statsBancoNombre.textContent = 'Sin banco';
    statsBancoNombre.removeAttribute('title');
    statsBancoSubtitulo.textContent = 'Sin bancos activos';
    statsBancoMonto.textContent = formatearMonto(0);
    statsBancoTarjeta.classList.add('sin-banco');
    statsBancoMovimientos.textContent = '0';
  }

  statsBancoActivos.textContent = String(activos.length);
}

function renderizarDonaStats(movimientos, ahora) {
  const anioActual = ahora.getFullYear();
  const mesActual = ahora.getMonth();
  const totales = new Map();
  let totalCentavos = 0;

  for (const movimiento of movimientos) {
    if (movimiento.tipo !== statsTipo) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha || fecha.getFullYear() !== anioActual) continue;
    if (statsPeriodo === 'mes' && fecha.getMonth() !== mesActual) continue;

    const centavos = centavosDeMovimiento(movimiento);
    if (centavos <= 0) continue;

    const categoria =
      typeof movimiento.categoria === 'string' && movimiento.categoria.trim()
        ? movimiento.categoria.trim()
        : 'Sin categoría';

    totales.set(categoria, (totales.get(categoria) || 0) + centavos);
    totalCentavos += centavos;
  }

  const ordenadas = [...totales.entries()]
    .map(([nombre, centavos], orden) => ({ nombre, centavos, orden }))
    .sort(
      (a, b) =>
        b.centavos - a.centavos ||
        a.nombre.localeCompare(b.nombre, 'es') ||
        a.orden - b.orden
    );

  let entradas = ordenadas.map(({ nombre, centavos }) => ({ nombre, centavos, esOtros: false }));

  if (entradas.length > MAX_LEYENDA_CATEGORIAS) {
    const visibles = entradas.slice(0, MAX_LEYENDA_CATEGORIAS - 1);
    const resto = entradas.slice(MAX_LEYENDA_CATEGORIAS - 1);
    const centavosResto = resto.reduce((suma, entrada) => suma + entrada.centavos, 0);
    entradas = [...visibles, { nombre: 'Otros', centavos: centavosResto, esOtros: true }];
    entradas.sort((a, b) => b.centavos - a.centavos);
  }

  const haySinCategoria = entradas.some(
    (entrada) => !entrada.esOtros && entrada.nombre === 'Sin categoría'
  );
  let indiceColor = 0;
  const datos = entradas.map((entrada) => {
    let color;

    if (entrada.esOtros) {
      color = haySinCategoria ? COLOR_OTROS_SIN_CATEGORIA : COLOR_OTROS;
    } else if (entrada.nombre === 'Sin categoría') {
      color = COLOR_SIN_CATEGORIA;
    } else {
      color = PALETA_CATEGORIAS[indiceColor % PALETA_CATEGORIAS.length];
      indiceColor += 1;
    }

    return { ...entrada, color };
  });

  const porcentajes = calcularPorcentajes(datos.map((dato) => dato.centavos));
  const porcentajePrincipal = totalCentavos > 0 ? porcentajes[0] : 0;
  const nombreTipo = statsTipo === 'gasto' ? 'gastos' : 'ingresos';

  statsDonaPorcentaje.textContent = `${porcentajePrincipal}%`;
  statsDona.setAttribute(
    'aria-label',
    totalCentavos > 0
      ? `Distribución de ${nombreTipo} por categoría: ${datos
          .map((dato, indice) => `${dato.nombre} ${porcentajes[indice]}%`)
          .join(', ')}`
      : `Sin ${nombreTipo} en el periodo seleccionado`
  );

  const centro = 60;
  const radio = 44;
  const grosor = 15;
  const circunferencia = 2 * Math.PI * radio;
  let segmentos = '';

  if (totalCentavos > 0) {
    let inicio = 0;

    for (const dato of datos) {
      const longitudTotal = (dato.centavos / totalCentavos) * circunferencia;
      const separacion = datos.length > 1 ? Math.min(2.6, longitudTotal * 0.35) : 0;
      const longitud = Math.max(longitudTotal - separacion, 0);
      const desplazamiento = -(inicio + separacion / 2);

      segmentos += `<circle cx="${centro}" cy="${centro}" r="${radio}" fill="none" stroke="${dato.color}" stroke-width="${grosor}" stroke-dasharray="${longitud.toFixed(2)} ${(circunferencia - longitud).toFixed(2)}" stroke-dashoffset="${desplazamiento.toFixed(2)}"></circle>`;
      inicio += longitudTotal;
    }
  }

  statsDona.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g transform="rotate(-90 ${centro} ${centro})"><circle cx="${centro}" cy="${centro}" r="${radio}" fill="none" stroke="rgba(0, 0, 0, 0.07)" stroke-width="${grosor}"></circle>${segmentos}</g></svg>`;

  statsLeyendaCategorias.innerHTML = '';

  if (datos.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'stats-leyenda-vacio';
    vacio.textContent = `Sin ${nombreTipo} en este periodo`;
    statsLeyendaCategorias.append(vacio);
    return;
  }

  datos.forEach((dato, indice) => {
    const item = document.createElement('li');
    item.className = 'stats-leyenda-item';
    item.title = `${dato.nombre}: ${formatearMonto(dato.centavos / 100)} (${porcentajes[indice]}%)`;

    const punto = document.createElement('span');
    punto.className = 'stats-leyenda-punto';
    punto.style.background = dato.color;

    const nombre = document.createElement('span');
    nombre.className = 'stats-leyenda-nombre';
    nombre.textContent = dato.nombre;

    const valor = document.createElement('span');
    valor.className = 'stats-leyenda-valor';
    valor.textContent = `${porcentajes[indice]}%`;

    item.append(punto, nombre, valor);
    statsLeyendaCategorias.append(item);
  });
}

function renderizarPeriodoStats(movimientos, ahora) {
  const anio = ahora.getFullYear();
  const mes = ahora.getMonth();
  let ingresos = 0;
  let gastos = 0;

  for (const movimiento of movimientos) {
    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha || fecha.getFullYear() !== anio) continue;
    if (statsPeriodo === 'mes' && fecha.getMonth() !== mes) continue;

    const centavos = centavosDeMovimiento(movimiento);
    if (centavos <= 0) continue;

    if (movimiento.tipo === 'ingreso') {
      ingresos += centavos;
    } else {
      gastos += centavos;
    }
  }

  const ahorro = ingresos - gastos;
  const esDeficit = ahorro < 0;
  const valores = [ingresos, gastos, Math.abs(ahorro)];
  const porcentajes = calcularPorcentajes(valores);
  const segmentos = [
    { nombre: 'Ingresos', valor: ingresos, color: COLOR_INGRESOS, pct: porcentajes[0] },
    { nombre: 'Gastos', valor: gastos, color: COLOR_GASTOS, pct: porcentajes[1] },
    {
      nombre: esDeficit ? 'Déficit' : 'Ahorro',
      valor: ahorro,
      color: COLOR_AHORRO,
      pct: porcentajes[2],
    },
  ];

  statsPeriodoTitulo.textContent = statsPeriodo === 'mes' ? MESES_LARGOS[mes] : String(anio);

  const total = valores.reduce((suma, valor) => suma + valor, 0);
  const radio = 52;
  const centro = 60;
  let pastel = '';

  if (total <= 0) {
    pastel = `<circle cx="${centro}" cy="${centro}" r="${radio}" fill="rgba(0, 0, 0, 0.06)"></circle>`;
  } else {
    const activos = segmentos.filter((segmento) => Math.abs(segmento.valor) > 0);

    if (activos.length === 1) {
      pastel = `<circle cx="${centro}" cy="${centro}" r="${radio}" fill="${activos[0].color}"></circle>`;
    } else {
      let angulo = -90;

      for (const segmento of activos) {
        const barrido = (Math.abs(segmento.valor) / total) * 360;
        const inicioRad = (angulo * Math.PI) / 180;
        const finRad = ((angulo + barrido) * Math.PI) / 180;
        const x1 = centro + radio * Math.cos(inicioRad);
        const y1 = centro + radio * Math.sin(inicioRad);
        const x2 = centro + radio * Math.cos(finRad);
        const y2 = centro + radio * Math.sin(finRad);
        const arcoMayor = barrido > 180 ? 1 : 0;

        pastel += `<path d="M ${centro} ${centro} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radio} ${radio} 0 ${arcoMayor} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${segmento.color}" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round"></path>`;
        angulo += barrido;
      }
    }
  }

  statsPastel.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">${pastel}</svg>`;
  statsPastel.setAttribute(
    'aria-label',
    `Ingresos, gastos y ahorro del periodo: ${segmentos
      .map((segmento) => `${segmento.nombre} ${segmento.pct}%`)
      .join(', ')}`
  );

  statsLeyendaPeriodo.innerHTML = '';

  for (const segmento of segmentos) {
    const item = document.createElement('li');
    item.className = 'stats-leyenda-item';
    item.title = `${segmento.nombre}: ${formatearMonto(segmento.valor / 100)} (${segmento.pct}%)`;

    const punto = document.createElement('span');
    punto.className = 'stats-leyenda-punto';
    punto.style.background = segmento.color;

    const nombre = document.createElement('span');
    nombre.className = 'stats-leyenda-nombre';
    nombre.textContent = segmento.nombre;

    const valor = document.createElement('span');
    valor.className = 'stats-leyenda-valor';
    valor.textContent = `${segmento.pct}%`;

    item.append(punto, nombre, valor);
    statsLeyendaPeriodo.append(item);
  }
}

function obtenerSerieMesesStats(movimientos, tipo, ahora) {
  const meses = [];

  for (let i = 7; i >= 0; i -= 1) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1);
    meses.push({ anio: fecha.getFullYear(), mes: fecha.getMonth(), centavos: 0 });
  }

  for (const movimiento of movimientos) {
    if (movimiento.tipo !== tipo) continue;

    const fecha = fechaDeMovimiento(movimiento);
    if (!fecha) continue;

    const indice = meses.findIndex(
      (item) => item.anio === fecha.getFullYear() && item.mes === fecha.getMonth()
    );
    if (indice === -1) continue;

    meses[indice].centavos += centavosDeMovimiento(movimiento);
  }

  return meses;
}

function renderizarLineaStats(movimientos, ahora) {
  const serie = obtenerSerieMesesStats(movimientos, statsTipo, ahora);
  const actual = serie[serie.length - 1];
  const etiquetaTipo = statsTipo === 'gasto' ? 'gastos' : 'ingresos';
  const hayDatos = serie.some((item) => item.centavos > 0);

  statsLineaPill.textContent = formatearMonto(actual.centavos / 100);
  statsLineaTitulo.textContent = `${MESES_LARGOS[ahora.getMonth()]} ${ahora.getFullYear()}`;

  const ancho = 320;
  const alto = 132;
  const margenX = 9;
  const techo = 18;
  const base = 114;
  const paso = (ancho - margenX * 2) / (serie.length - 1);
  const maximo = Math.max(...serie.map((item) => item.centavos));
  const minimo = Math.min(...serie.map((item) => item.centavos));
  const plano = maximo === minimo;
  const puntos = serie.map((item, indice) => {
    const x = margenX + paso * indice;
    let y = base;

    if (hayDatos) {
      y = plano ? (techo + base) / 2 : base - (item.centavos / maximo) * (base - techo);
    }

    return { x, y };
  });

  let curva = `M ${puntos[0].x.toFixed(2)} ${puntos[0].y.toFixed(2)}`;

  for (let i = 1; i < puntos.length; i += 1) {
    const anterior = puntos[i - 1];
    const punto = puntos[i];
    const dx = punto.x - anterior.x;
    curva += ` C ${(anterior.x + dx * 0.45).toFixed(2)} ${anterior.y.toFixed(2)}, ${(punto.x - dx * 0.45).toFixed(2)} ${punto.y.toFixed(2)}, ${punto.x.toFixed(2)} ${punto.y.toFixed(2)}`;
  }

  const area = `${curva} L ${puntos[puntos.length - 1].x.toFixed(2)} ${base} L ${puntos[0].x.toFixed(2)} ${base} Z`;
  const guias = (hayDatos ? [26, (26 + base) / 2, base] : [base])
    .map(
      (y) =>
        `<line x1="${margenX}" y1="${y}" x2="${ancho - margenX}" y2="${y}" stroke="rgba(0, 0, 0, 0.07)" stroke-width="1"></line>`
    )
    .join('');
  const colorLinea = hayDatos ? COLOR_LINEA : COLOR_LINEA_VACIA;
  const relleno = hayDatos
    ? `<defs><linearGradient id="stats-linea-degradado" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${COLOR_LINEA}" stop-opacity="0.24"></stop><stop offset="100%" stop-color="${COLOR_LINEA}" stop-opacity="0"></stop></linearGradient></defs><path d="${area}" fill="url(#stats-linea-degradado)"></path>`
    : '';
  const marcadores = hayDatos
    ? puntos
        .map((punto, indice) => {
          const esActual = indice === puntos.length - 1;

          if (esActual) {
            return `<circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="8" fill="rgba(111, 163, 0, 0.18)"></circle><circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="4" fill="${COLOR_LINEA}" stroke="#ffffff" stroke-width="2"></circle>`;
          }

          return `<circle cx="${punto.x.toFixed(2)}" cy="${punto.y.toFixed(2)}" r="2.8" fill="#ffffff" stroke="${COLOR_LINEA}" stroke-width="1.8"></circle>`;
        })
        .join('')
    : '';

  statsLinea.innerHTML = `<svg viewBox="0 0 ${ancho} ${alto}" aria-hidden="true" focusable="false">${guias}${relleno}<path d="${curva}" fill="none" stroke="${colorLinea}" stroke-width="${hayDatos ? 2.6 : 2.2}" stroke-linecap="round" stroke-linejoin="round"></path>${marcadores}</svg>`;
  statsLinea.setAttribute(
    'aria-label',
    hayDatos
      ? `Evolución de ${etiquetaTipo} en los últimos 8 meses: ${serie
          .map((item) => `${MESES_CORTOS[item.mes]} ${formatearMonto(item.centavos / 100)}`)
          .join(', ')}`
      : `Sin ${etiquetaTipo} en los últimos 8 meses`
  );

  statsLineaVacio.hidden = hayDatos;
  statsLineaVacio.textContent = `Sin ${etiquetaTipo} en los últimos 8 meses`;

  statsLineaMeses.innerHTML = '';

  serie.forEach((item, indice) => {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'stats-linea-etiqueta';

    if (indice === serie.length - 1) {
      etiqueta.classList.add('actual');
    }

    etiqueta.textContent = MESES_CORTOS[item.mes];
    statsLineaMeses.append(etiqueta);
  });
}

function actualizarControlesStats() {
  const esGasto = statsTipo === 'gasto';

  statsTipoBoton.dataset.tipo = statsTipo;
  statsTipoTexto.textContent = esGasto ? 'Gastos' : 'Ingresos';
  statsTipoBoton.setAttribute(
    'aria-label',
    `Tipo de movimiento: ${esGasto ? 'Gastos' : 'Ingresos'}. Tocar para cambiar a ${esGasto ? 'Ingresos' : 'Gastos'}`
  );

  for (const boton of statsPeriodoBotones) {
    const activo = boton.dataset.periodo === statsPeriodo;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }

  for (const boton of statsLineaBotones) {
    const activo = boton.dataset.tipo === statsTipo;
    boton.classList.toggle('activa', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
}

function formatearDiaResumenMensual(dia, mes) {
  return `${dia} ${MESES_CORTOS[mes].toLowerCase()}`;
}

function actualizarVariacionResumenMensual(elemento, porcentaje, tipo, actualCentavos, anteriorCentavos) {
  elemento.classList.remove('resumen-variacion-favorable', 'resumen-variacion-desfavorable');

  if (porcentaje === null) {
    elemento.textContent =
      anteriorCentavos === 0 && actualCentavos > 0
        ? `Sin ${tipo === 'gasto' ? 'gastos' : 'ingresos'} el mes anterior`
        : 'Sin comparación del mes anterior';
    return;
  }

  if (porcentaje === 0) {
    elemento.textContent = 'Igual que el mes anterior';
    return;
  }

  const signo = porcentaje > 0 ? '+' : '';
  elemento.textContent = `${signo}${porcentaje} % vs. mes anterior`;
  const favorable = tipo === 'ingreso' ? porcentaje > 0 : porcentaje < 0;
  elemento.classList.add(favorable ? 'resumen-variacion-favorable' : 'resumen-variacion-desfavorable');
}

function renderizarResumenMensual(movimientos, ahora) {
  if (!resumenMensual) {
    return;
  }

  const resumen = calcularResumenMensual(movimientos, ahora);
  const { totales, anterior, comparacion } = resumen;

  resumenMensualPeriodo.textContent = `${MESES_LARGOS[resumen.mes]} ${resumen.anio}`;
  resumenMensualMovimientos.textContent = `${totales.movimientos} ${
    totales.movimientos === 1 ? 'movimiento' : 'movimientos'
  }`;

  resumenMensualBalanceMonto.textContent = formatearMonto(totales.balanceCentavos / 100);
  const estadoBalance =
    totales.balanceCentavos > 0 ? 'positivo' : totales.balanceCentavos < 0 ? 'negativo' : 'neutro';
  resumenMensualBalanceBloque.dataset.estado = estadoBalance;

  if (estadoBalance === 'negativo') {
    resumenMensualBalanceAyuda.textContent = 'Déficit del mes';
  } else if (totales.movimientos === 0) {
    resumenMensualBalanceAyuda.textContent = 'Aún no hay movimientos este mes';
  } else if (estadoBalance === 'positivo') {
    resumenMensualBalanceAyuda.textContent =
      totales.ingresosCentavos > 0 ? 'Ahorro del mes' : 'Ingresos menos gastos';
  } else {
    resumenMensualBalanceAyuda.textContent = 'Ingresos y gastos equilibrados';
  }

  resumenMensualIngresos.textContent = formatearMonto(totales.ingresosCentavos / 100);
  resumenMensualGastos.textContent = formatearMonto(totales.gastosCentavos / 100);
  actualizarVariacionResumenMensual(
    resumenMensualIngresosVariacion,
    comparacion.ingresosPorcentaje,
    'ingreso',
    totales.ingresosCentavos,
    anterior.ingresosCentavos
  );
  actualizarVariacionResumenMensual(
    resumenMensualGastosVariacion,
    comparacion.gastosPorcentaje,
    'gasto',
    totales.gastosCentavos,
    anterior.gastosCentavos
  );

  if (resumen.categoriaMayorGasto) {
    resumenMensualCategoria.textContent = resumen.categoriaMayorGasto.nombre;
    resumenMensualCategoria.title = resumen.categoriaMayorGasto.nombre;
    resumenMensualCategoriaDetalle.textContent = `${formatearMonto(
      resumen.categoriaMayorGasto.centavos / 100
    )} · ${resumen.categoriaMayorGasto.porcentaje} % de los gastos`;
  } else {
    resumenMensualCategoria.textContent = 'Sin gastos';
    resumenMensualCategoria.removeAttribute('title');
    resumenMensualCategoriaDetalle.textContent = '—';
  }

  if (resumen.diaMayorGasto) {
    resumenMensualDiaGasto.textContent = formatearDiaResumenMensual(
      resumen.diaMayorGasto.dia,
      resumen.mes
    );
    resumenMensualDiaGastoDetalle.textContent = formatearMonto(
      resumen.diaMayorGasto.centavos / 100
    );
  } else {
    resumenMensualDiaGasto.textContent = 'Sin gastos';
    resumenMensualDiaGastoDetalle.textContent = '—';
  }

  resumenMensualPromedio.textContent = formatearMonto(
    resumen.promedioDiarioGastosCentavos / 100
  );
  resumenMensualPromedioDetalle.textContent = `${resumen.diasTranscurridos} ${
    resumen.diasTranscurridos === 1 ? 'día transcurrido' : 'días transcurridos'
  }`;

  if (resumen.diaMayorActividad) {
    resumenMensualDiaActivo.textContent = formatearDiaResumenMensual(
      resumen.diaMayorActividad.dia,
      resumen.mes
    );
    const cantidad = resumen.diaMayorActividad.movimientos;
    resumenMensualDiaActivoDetalle.textContent = `${cantidad} ${
      cantidad === 1 ? 'movimiento' : 'movimientos'
    }`;
  } else {
    resumenMensualDiaActivo.textContent = 'Sin movimientos';
    resumenMensualDiaActivoDetalle.textContent = '—';
  }

  const presupuestos = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    ahora,
    obtenerPresupuestos()
  );
  if (presupuestos.length === 0) {
    resumenMensualPresupuestosBloque.dataset.estado = 'vacio';
    resumenMensualPresupuestos.textContent = 'Sin configurar';
    resumenMensualPresupuestosDetalle.textContent = 'Configúralos en Ajustes';
  } else {
    const excedidos = presupuestos.filter((entrada) => entrada.estado === 'excedido').length;
    const enRiesgo = presupuestos.filter((entrada) => entrada.estado === 'riesgo').length;
    const cantidadCategorias = `${presupuestos.length} ${
      presupuestos.length === 1 ? 'categoría' : 'categorías'
    } con límite`;

    if (excedidos > 0) {
      resumenMensualPresupuestosBloque.dataset.estado = 'excedido';
      resumenMensualPresupuestos.textContent = `${excedidos} ${
        excedidos === 1 ? 'excedido' : 'excedidos'
      }`;
      resumenMensualPresupuestosDetalle.textContent =
        enRiesgo > 0
          ? `${enRiesgo} en riesgo · ${cantidadCategorias}`
          : cantidadCategorias;
    } else if (enRiesgo > 0) {
      resumenMensualPresupuestosBloque.dataset.estado = 'alerta';
      resumenMensualPresupuestos.textContent = `${enRiesgo} en alerta`;
      resumenMensualPresupuestosDetalle.textContent = cantidadCategorias;
    } else {
      resumenMensualPresupuestosBloque.dataset.estado = 'normal';
      resumenMensualPresupuestos.textContent = 'Al día';
      resumenMensualPresupuestosDetalle.textContent = cantidadCategorias;
    }
  }

  const metas = obtenerMetas();
  if (metas.length === 0) {
    resumenMensualMetasBloque.dataset.estado = 'vacio';
    resumenMensualMetas.textContent = 'Sin metas';
    resumenMensualMetasDetalle.textContent = 'Crea una desde Inicio';
  } else {
    const totalApartado = metas.reduce(
      (suma, meta) => suma + Math.max(0, Math.round(Number(meta.apartadoCentavos) || 0)),
      0
    );
    const completadas = metas.filter(
      (meta) =>
        Number(meta.objetivoCentavos) > 0 && Number(meta.apartadoCentavos) >= Number(meta.objetivoCentavos)
    ).length;
    resumenMensualMetasBloque.dataset.estado = 'normal';
    resumenMensualMetas.textContent = `${formatearMonto(totalApartado / 100)} apartados`;
    resumenMensualMetasDetalle.textContent = `${metas.length} ${
      metas.length === 1 ? 'meta' : 'metas'
    } · ${completadas} ${completadas === 1 ? 'completada' : 'completadas'}`;
  }
}

function renderizarEstadisticas() {
  const movimientos = obtenerMovimientos();
  const ahora = new Date();
  actualizarControlesStats();
  renderizarBancoStats(movimientos);
  renderizarResumenMensual(movimientos, ahora);
  renderizarDonaStats(movimientos, ahora);
  renderizarPeriodoStats(movimientos, ahora);
  renderizarLineaStats(movimientos, ahora);
  renderizarPresupuestosStats(movimientos, ahora);
}

function actualizarNavegacion(nombre) {
  barraInferior.dataset.vistaActiva = nombre;

  for (const boton of botonesNavegacion) {
    const activo = boton.dataset.vista === nombre;
    boton.classList.toggle('activo', activo);

    if (activo) {
      boton.setAttribute('aria-current', 'page');
    } else {
      boton.removeAttribute('aria-current');
    }
  }
}

const scrollPorVista = { inicio: 0, cards: 0, stats: 0 };

function obtenerVistaPrincipalVisible() {
  if (!vistaInicio.hidden) {
    return 'inicio';
  }

  if (!vistaCards.hidden) {
    return 'cards';
  }

  if (!vistaStats.hidden) {
    return 'stats';
  }

  return '';
}

function guardarScrollVistaPrincipalVisible() {
  const vistaVisible = obtenerVistaPrincipalVisible();

  if (vistaVisible) {
    scrollPorVista[vistaVisible] = window.scrollY;
  }
}

function restaurarScrollVistaPrincipal(nombre) {
  window.scrollTo(0, scrollPorVista[nombre] || 0);
}

function mostrarVista(nombre) {
  guardarScrollVistaPrincipalVisible();

  if (origenEstadisticas === 'billetera') {
    origenEstadisticas = 'inicio';
    scrollInternoBilleteraEstadisticas = 0;
    cancelarVueloBilletera(false);
    cancelarSalidaBilletera();
    eliminarCartaCarteraBilletera();
    vistaBilleteraAbierta = false;
    bancoBilleteraAbierta = '';
    scrollBilletera = 0;
    cierreBilleteraPendiente = false;
    vistaBilletera.hidden = true;
    vistaBilletera.scrollTop = 0;
    document.body.classList.remove('billetera-abierta');

    if (history.state && typeof history.state === 'object' && history.state.billetera) {
      try {
        const estado = { ...history.state };
        delete estado.billetera;
        history.replaceState(Object.keys(estado).length > 0 ? estado : null, '');
      } catch (error) {}
    }
  }

  vistaInicio.hidden = nombre !== 'inicio';
  vistaCards.hidden = nombre !== 'cards';
  vistaStats.hidden = nombre !== 'stats';
  vistaHistorial.hidden = true;
  vistaPerfil.hidden = true;
  barraInferior.hidden = false;
  actualizarNavegacion(nombre);

  if (nombre === 'cards') {
    renderizarBancos();
  }

  if (nombre === 'stats') {
    renderizarEstadisticas();
  }

  restaurarScrollVistaPrincipal(nombre);
}

const FILTROS_HISTORIAL_POR_DEFECTO = Object.freeze({
  tipo: '',
  categoria: '',
  categoriaNombre: '',
  banco: '',
  fechaDesde: '',
  fechaHasta: '',
  montoMin: '',
  montoMax: '',
});
let filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO };
let firmaOpcionesFiltrosHistorial = '';
let origenHistorial = 'inicio';
let scrollTarjetasHistorial = 0;
let vistaBilleteraAbierta = false;
let bancoBilleteraAbierta = '';
let scrollBilletera = 0;
let cierreBilleteraPendiente = false;
let origenEstadisticas = 'inicio';
let scrollInternoBilleteraEstadisticas = 0;

function actualizarResumenBilletera(banco) {
  if (!billeteraTotalIngresos || !billeteraTotalGastos || !billeteraTotalMovimientos) {
    return;
  }

  const movimientos = obtenerMovimientos().filter(
    (movimiento) => movimiento.banco === banco
  );
  let ingresos = 0;
  let gastos = 0;

  for (const movimiento of movimientos) {
    const monto = Number(movimiento.monto) || 0;

    if (movimiento.tipo === 'ingreso') {
      ingresos += monto;
    } else if (movimiento.tipo === 'gasto') {
      gastos += monto;
    }
  }

  billeteraTotalIngresos.textContent = formatearMonto(ingresos);
  billeteraTotalGastos.textContent = formatearMonto(gastos);

  const cantidad = movimientos.length;
  const etiquetaCantidad = cantidad === 1 ? '1 movimiento' : `${cantidad} movimientos`;
  billeteraTotalMovimientos.textContent = etiquetaCantidad;

  if (botonMovimientosBilletera) {
    botonMovimientosBilletera.dataset.banco = banco;
    botonMovimientosBilletera.setAttribute(
      'aria-label',
      `Ver ${etiquetaCantidad} de ${nombreVisibleBanco(banco)}`
    );
  }
}

function pintarMontoCashflow(elemento, valor) {
  const texto = formatearMonto(valor);
  const indiceComa = texto.lastIndexOf(',');

  elemento.textContent = '';

  if (indiceComa === -1) {
    elemento.textContent = texto;
    return;
  }

  elemento.append(document.createTextNode(texto.slice(0, indiceComa)));

  const decimales = document.createElement('span');
  decimales.textContent = texto.slice(indiceComa);
  elemento.append(decimales);
}

function calcularVariacionCashflow(actualCentavos, anteriorCentavos) {
  if (anteriorCentavos <= 0) {
    return '—';
  }

  const porcentaje = Math.round(
    ((actualCentavos - anteriorCentavos) / anteriorCentavos) * 100
  );
  const signo = porcentaje > 0 ? '+' : '';
  return `${signo}${porcentaje}%`;
}

function actualizarCashflowBilletera(banco) {
  const ahora = new Date();
  const mesActual = ahora.getFullYear() * 12 + ahora.getMonth();
  const meses = Array.from({ length: 6 }, (_, indice) => mesActual - 5 + indice);
  const gastosPorMes = new Map(meses.map((mes) => [mes, 0]));
  let ingresosMes = 0;
  let gastosMes = 0;
  let ingresosAnterior = 0;
  let gastosAnterior = 0;

  for (const movimiento of obtenerMovimientos()) {
    if (movimiento.banco !== banco) {
      continue;
    }

    const fecha = new Date(movimiento.fecha);

    if (Number.isNaN(fecha.getTime())) {
      continue;
    }

    const mes = fecha.getFullYear() * 12 + fecha.getMonth();
    const monto = Math.round((Number(movimiento.monto) || 0) * 100);

    if (movimiento.tipo === 'ingreso') {
      if (mes === mesActual) {
        ingresosMes += monto;
      } else if (mes === mesActual - 1) {
        ingresosAnterior += monto;
      }
    } else if (movimiento.tipo === 'gasto') {
      if (mes === mesActual) {
        gastosMes += monto;
      } else if (mes === mesActual - 1) {
        gastosAnterior += monto;
      }

      if (gastosPorMes.has(mes)) {
        gastosPorMes.set(mes, gastosPorMes.get(mes) + monto);
      }
    }
  }

  pintarMontoCashflow(billeteraCashflowIngresos, ingresosMes / 100);
  pintarMontoCashflow(billeteraCashflowGastos, gastosMes / 100);

  billeteraCashflowIngresosVar.textContent = calcularVariacionCashflow(
    ingresosMes,
    ingresosAnterior
  );
  billeteraCashflowIngresosVar.className = `billetera-pildora ${
    ingresosAnterior <= 0 || ingresosMes === ingresosAnterior
      ? 'billetera-pildora-neutra'
      : ingresosMes > ingresosAnterior
        ? 'billetera-pildora-verde'
        : 'billetera-pildora-roja'
  }`;

  billeteraCashflowGastosVar.textContent = calcularVariacionCashflow(
    gastosMes,
    gastosAnterior
  );
  billeteraCashflowGastosVar.className = `billetera-pildora ${
    gastosAnterior <= 0 || gastosMes === gastosAnterior
      ? 'billetera-pildora-neutra'
      : gastosMes > gastosAnterior
        ? 'billetera-pildora-oscura'
        : 'billetera-pildora-verde'
  }`;

  const porcentajeGastado =
    ingresosMes > 0
      ? Math.min(100, Math.max(0, Math.round((gastosMes / ingresosMes) * 100)))
      : 0;
  billeteraCashflowBarra.style.setProperty(
    '--billetera-barra',
    `${porcentajeGastado}%`
  );
  billeteraCashflowBarraPunto.hidden = porcentajeGastado <= 0;

  const maxGasto = Math.max(...gastosPorMes.values());
  billeteraCashflowRayas.textContent = '';

  for (const mes of meses) {
    const gasto = gastosPorMes.get(mes) || 0;
    const barra = document.createElement('i');
    const altura =
      maxGasto > 0 ? Math.max(10, Math.round((gasto / maxGasto) * 100)) : 10;
    barra.style.setProperty('--raya', `${altura}%`);
    billeteraCashflowRayas.append(barra);
  }
}

function actualizarTendenciaBalanceBilletera(banco) {
  const ahora = new Date();
  const anioActual = ahora.getFullYear();
  const mesActual = ahora.getMonth();
  let ingresosMes = 0;
  let gastosMes = 0;

  for (const movimiento of obtenerMovimientos()) {
    if (movimiento.banco !== banco) {
      continue;
    }

    const fecha = new Date(movimiento.fecha);

    if (
      Number.isNaN(fecha.getTime()) ||
      fecha.getFullYear() !== anioActual ||
      fecha.getMonth() !== mesActual
    ) {
      continue;
    }

    const monto = Math.round((Number(movimiento.monto) || 0) * 100);

    if (movimiento.tipo === 'ingreso') {
      ingresosMes += monto;
    } else if (movimiento.tipo === 'gasto') {
      gastosMes += monto;
    }
  }

  const saldoActual = Math.round(obtenerSaldoBanco(banco) * 100);
  const saldoInicioMes = saldoActual - ingresosMes + gastosMes;

  billeteraTendencia.classList.remove(
    'billetera-tendencia-subida',
    'billetera-tendencia-bajada',
    'billetera-tendencia-neutra'
  );

  let etiqueta = 'Sin datos suficientes para calcular la variación mensual del saldo';

  if (saldoInicioMes <= 0) {
    billeteraTendencia.classList.add('billetera-tendencia-neutra');
    billeteraTendenciaValor.textContent = '—';
  } else {
    const porcentaje = Math.round(
      ((saldoActual - saldoInicioMes) / saldoInicioMes) * 100
    );

    if (porcentaje > 0) {
      billeteraTendencia.classList.add('billetera-tendencia-subida');
      billeteraTendenciaValor.textContent = `+${porcentaje}%`;
      etiqueta = `Tu saldo subió ${porcentaje}% frente al inicio de este mes`;
    } else if (porcentaje < 0) {
      billeteraTendencia.classList.add('billetera-tendencia-bajada');
      billeteraTendenciaValor.textContent = `${porcentaje}%`;
      etiqueta = `Tu saldo bajó ${Math.abs(porcentaje)}% frente al inicio de este mes`;
    } else {
      billeteraTendencia.classList.add('billetera-tendencia-neutra');
      billeteraTendenciaValor.textContent = '0%';
      etiqueta = 'Tu saldo no cambió frente al inicio de este mes';
    }
  }

  billeteraTendencia.setAttribute('aria-label', etiqueta);
  billeteraTendencia.title = etiqueta;
}

let vueloBilletera = null;
let cartaCarteraBilletera = null;
let salidaBilletera = null;
let salidaBilleteraEnCurso = false;
const VUELO_DURACION_MS = 700;
const VUELO_ENTRADA_MS = 460;
const VUELO_FIN_MS = VUELO_DURACION_MS + VUELO_ENTRADA_MS + 30;
const SALIDA_CARTERA_MS = 230;
const VUELO_REGRESO_MS = 560;
const SALIDA_FIN_MS = SALIDA_CARTERA_MS + VUELO_REGRESO_MS + 30;

function prepararClonCartaBilletera(origen) {
  const clon = origen.cloneNode(true);
  clon.classList.remove('banco-card-en-vuelo', 'banco-card-vuelo', 'banco-card-cartera');
  clon.classList.add('banco-card-vuelo');
  clon.setAttribute('aria-hidden', 'true');
  clon.inert = true;
  clon.removeAttribute('tabindex');
  for (const boton of clon.querySelectorAll('button')) {
    boton.tabIndex = -1;
    boton.disabled = true;
  }
  return clon;
}

function calcularSlotCartaCartera(ilustracion, origenRect) {
  const rectIlus = ilustracion.getBoundingClientRect();
  if (rectIlus.width <= 0 || rectIlus.height <= 0 || origenRect.width <= 0 || origenRect.height <= 0) {
    return null;
  }
  const targetW = rectIlus.width * 0.7381;
  const k = targetW / origenRect.width;
  const targetH = origenRect.height * k;
  const centerX = rectIlus.width * 0.131 + targetW / 2;
  const centerY = rectIlus.height * 0.0488 + targetH / 2;
  const radianesEntrada = (1.5 * Math.PI) / 180;
  const bordeInferiorEntrada =
    centerY +
    (targetH / 2) * Math.cos(radianesEntrada) +
    (targetW / 2) * Math.sin(radianesEntrada);
  const labioCartera = rectIlus.height * (101.25 / 246);
  const entryOffset = Math.max(
    48,
    Math.ceil(bordeInferiorEntrada - labioCartera + 10)
  );

  return {
    entryOffset,
    rectIlus,
    targetW,
    targetH,
    k,
    left: centerX - origenRect.width / 2,
    top: centerY - origenRect.height / 2,
    centerX,
    centerY,
  };
}

function aplicarCartaCartera(clon, slot, origenRect) {
  clon.classList.remove('banco-card-vuelo', 'banco-card-en-vuelo');
  clon.classList.add('banco-card-cartera');
  clon.style.position = 'absolute';
  clon.style.left = `${slot.left}px`;
  clon.style.top = `${slot.top}px`;
  clon.style.width = `${origenRect.width}px`;
  clon.style.height = `${origenRect.height}px`;
  clon.style.margin = '0';
  clon.style.setProperty('--billetera-escala-carta', String(slot.k));
}

function eliminarCartaCarteraBilletera() {
  if (cartaCarteraBilletera && cartaCarteraBilletera.parentNode) {
    cartaCarteraBilletera.parentNode.removeChild(cartaCarteraBilletera);
  }
  cartaCarteraBilletera = null;
  billeteraTarjetaBanco.classList.remove('billetera-tarjeta-en-espera');
}

function crearCartaCarteraFinal(origen) {
  if (!origen) return null;
  const ilustracion = billeteraTarjetaBanco.parentElement;
  if (!ilustracion) return null;
  const origenRect = origen.getBoundingClientRect();
  const slot = calcularSlotCartaCartera(ilustracion, origenRect);
  if (!slot) return null;
  if (cartaCarteraBilletera && cartaCarteraBilletera.parentNode) {
    cartaCarteraBilletera.parentNode.removeChild(cartaCarteraBilletera);
  }
  const clon = origen.cloneNode(true);
  clon.classList.remove('banco-card-en-vuelo');
  clon.setAttribute('aria-hidden', 'true');
  clon.inert = true;
  clon.removeAttribute('tabindex');
  for (const boton of clon.querySelectorAll('button')) {
    boton.tabIndex = -1;
    boton.disabled = true;
  }
  aplicarCartaCartera(clon, slot, origenRect);
  ilustracion.appendChild(clon);
  billeteraTarjetaBanco.classList.add('billetera-tarjeta-en-espera');
  cartaCarteraBilletera = clon;
  return clon;
}

function cancelarVueloBilletera(conservarCarta = false) {
  const vuelo = vueloBilletera;
  if (vuelo) {
    vueloBilletera = null;
    clearTimeout(vuelo.timerLlegada);
    clearTimeout(vuelo.timerFin);
    for (const animacion of vuelo.animaciones || []) {
      try {
        animacion.cancel();
      } catch (error) {}
    }
    if (vuelo.clon) {
      if (vuelo.clon !== cartaCarteraBilletera && vuelo.clon.parentNode) {
        vuelo.clon.parentNode.removeChild(vuelo.clon);
      }
    }
    if (vuelo.origen) {
      vuelo.origen.classList.remove('banco-card-en-vuelo');
    }
    if (conservarCarta && !cartaCarteraBilletera && vuelo.origen) {
      crearCartaCarteraFinal(vuelo.origen);
    }
  }
  vistaBilletera.classList.remove('billetera-entrando');
}

function animarEntradaBilletera(banco, origen) {
  cancelarVueloBilletera(false);
  eliminarCartaCarteraBilletera();

  if (!origen) {
    return;
  }

  const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ilustracion = billeteraTarjetaBanco.parentElement;
  const rectOrigen = origen.getBoundingClientRect();
  const slot = ilustracion ? calcularSlotCartaCartera(ilustracion, rectOrigen) : null;

  if (reducirMovimiento) {
    crearCartaCarteraFinal(origen);
    return;
  }

  if (!slot || typeof origen.animate !== 'function') {
    return;
  }

  const { rectIlus, targetH, k, entryOffset } = slot;
  const overshoot = Math.max(5, Math.round(targetH * 0.055));
  const rebote = Math.max(3, Math.round(targetH * 0.02));
  const originW = rectOrigen.width;
  const originH = rectOrigen.height;
  const originCenterX = rectOrigen.left + originW / 2;
  const originCenterY = rectOrigen.top + originH / 2;
  const targetCenterX = rectIlus.left + slot.centerX;
  const targetCenterY = rectIlus.top + slot.centerY;
  const dx = targetCenterX - originCenterX;
  const dyEntrada = targetCenterY - entryOffset - originCenterY;
  const picoX = dx * 0.4;
  const picoY = dyEntrada * 0.3 - Math.min(110, Math.max(60, window.innerHeight * 0.11));
  const escalaPico = 1 - (1 - k) * 0.45;

  void vistaBilletera.offsetWidth;
  vistaBilletera.classList.add('billetera-entrando');

  const clon = prepararClonCartaBilletera(origen);
  clon.style.position = 'fixed';
  clon.style.left = `${rectOrigen.left}px`;
  clon.style.top = `${rectOrigen.top}px`;
  clon.style.width = `${originW}px`;
  clon.style.height = `${originH}px`;
  clon.style.margin = '0';
  document.body.appendChild(clon);

  origen.classList.add('banco-card-en-vuelo');
  billeteraTarjetaBanco.classList.add('billetera-tarjeta-en-espera');

  const animacionVuelo = clon.animate(
    [
      {
        transform: 'translate(0px, 0px) rotate(0deg) scale(1)',
        offset: 0,
        easing: 'cubic-bezier(0.22, 0.72, 0.32, 1)',
      },
      {
        transform: `translate(${picoX}px, ${picoY}px) rotate(-5deg) scale(${escalaPico})`,
        offset: 0.43,
        easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
      },
      {
        transform: `translate(${dx}px, ${dyEntrada}px) rotate(1.5deg) scale(${k})`,
        offset: 1,
      },
    ],
    { duration: VUELO_DURACION_MS, fill: 'both' }
  );

  const vuelo = {
    clon,
    origen,
    animaciones: [animacionVuelo],
    timerLlegada: 0,
    timerFin: 0,
  };
  vueloBilletera = vuelo;

  vuelo.timerLlegada = window.setTimeout(() => {
    if (vueloBilletera !== vuelo) {
      return;
    }
    try {
      animacionVuelo.cancel();
    } catch (error) {}
    aplicarCartaCartera(clon, slot, rectOrigen);
    ilustracion.appendChild(clon);
    cartaCarteraBilletera = clon;
    origen.classList.remove('banco-card-en-vuelo');
    const animacionEntrada = clon.animate(
      [
        {
          transform: `translateY(-${entryOffset}px) rotate(1.5deg) scale(${k})`,
          opacity: 1,
          offset: 0,
          easing: 'cubic-bezier(0.3, 0.55, 0.35, 1)',
        },
        {
          transform: `translateY(${overshoot}px) rotate(4.7deg) scale(${k})`,
          opacity: 1,
          offset: 0.68,
          easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)',
        },
        {
          transform: `translateY(-${rebote}px) rotate(3.6deg) scale(${k})`,
          opacity: 1,
          offset: 0.84,
          easing: 'ease-in-out',
        },
        {
          transform: `translateY(0px) rotate(4deg) scale(${k})`,
          opacity: 1,
          offset: 1,
        },
      ],
      { duration: VUELO_ENTRADA_MS, fill: 'both' }
    );
    vuelo.animaciones.push(animacionEntrada);
  }, VUELO_DURACION_MS);

  vuelo.timerFin = window.setTimeout(() => {
    if (vueloBilletera !== vuelo) {
      return;
    }
    for (const animacion of vuelo.animaciones) {
      try {
        animacion.cancel();
      } catch (error) {}
    }
    vuelo.animaciones = [];
    vuelo.clon = null;
    vuelo.origen = null;
    vueloBilletera = null;
    vistaBilletera.classList.remove('billetera-entrando');
  }, VUELO_FIN_MS);
}

vistaBilletera.addEventListener('animationend', (evento) => {
  if (evento.target === vistaBilletera) {
    vistaBilletera.classList.remove('billetera-entrando');
  }
});

function abrirVistaBilletera(banco) {
  if (!esBancoValido(banco) || vistaBilleteraAbierta) {
    return;
  }

  const nombreVisible = nombreVisibleBanco(banco);
  billeteraNombreBanco.textContent = nombreVisible;
  billeteraNombreBanco.title = nombreVisible;
  pintarLogoEnContenedor(billeteraTarjetaLogo, logoTarjetaBanco(banco, nombreVisible));
  const numeroTarjeta =
    NUMEROS_TARJETA_BANCO[banco] || obtenerNumeroTarjetaBanco(banco) || '0000';
  billeteraTarjetaNumero.textContent = `•••• ${numeroTarjeta}`;

  const textoSaldo = formatearMonto(obtenerSaldoBanco(banco));
  const indiceComaSaldo = textoSaldo.lastIndexOf(',');
  billeteraMontoEntero.textContent =
    indiceComaSaldo === -1 ? textoSaldo : textoSaldo.slice(0, indiceComaSaldo);
  billeteraMontoDecimal.textContent =
    indiceComaSaldo === -1 ? '' : textoSaldo.slice(indiceComaSaldo);

  const tarjetaOrigen = [...listaBancosVista.querySelectorAll('.banco-card')].find(
    (elemento) => elemento.dataset.banco === banco
  );
  const coloresBilletera = {
    '--billetera-color-oscuro': '#002b5c',
    '--billetera-color': '#004a99',
    '--billetera-color-claro': '#0b6fc2',
  };

  if (tarjetaOrigen) {
    const estilosOrigen = getComputedStyle(tarjetaOrigen);
    for (const [variableBilletera, variableBanco] of [
      ['--billetera-color-oscuro', '--banco-color-oscuro'],
      ['--billetera-color', '--banco-color'],
      ['--billetera-color-claro', '--banco-color-claro'],
    ]) {
      const color = estilosOrigen.getPropertyValue(variableBanco).trim();
      if (color) {
        coloresBilletera[variableBilletera] = color;
      }
    }
  }

  for (const [variable, color] of Object.entries(coloresBilletera)) {
    billeteraTarjetaBanco.style.setProperty(variable, color);
  }

  actualizarResumenBilletera(banco);
  actualizarCashflowBilletera(banco);
  actualizarTendenciaBalanceBilletera(banco);
  renderizarMetasBilletera(banco);
  scrollBilletera = window.scrollY;
  bancoBilleteraAbierta = banco;
  vistaBilleteraAbierta = true;
  cierreBilleteraPendiente = false;
  vistaBilletera.dataset.banco = banco;
  vistaBilletera.hidden = false;
  vistaBilletera.scrollTop = 0;
  barraInferior.hidden = true;
  document.body.classList.add('billetera-abierta');
  animarEntradaBilletera(banco, tarjetaOrigen);

  try {
    const estadoActual = history.state && typeof history.state === 'object' ? history.state : {};
    history.pushState({ ...estadoActual, billetera: true }, '');
  } catch (error) {
    // Sin History API la vista se cierra directamente con el botón.
  }

  botonCerrarBilletera.focus({ preventScroll: true });
}

function cancelarSalidaBilletera() {
  const salida = salidaBilletera;
  salidaBilletera = null;
  salidaBilleteraEnCurso = false;

  if (salida) {
    clearTimeout(salida.timerReparente);
    clearTimeout(salida.timerFin);

    for (const animacion of salida.animaciones) {
      try {
        animacion.cancel();
      } catch (error) {}
    }

    if (salida.origen) {
      salida.origen.classList.remove('banco-card-en-vuelo');
    }

    if (salida.carta && salida.carta.classList.contains('banco-card-vuelo')) {
      if (salida.carta.parentNode === document.body) {
        document.body.removeChild(salida.carta);
      }
    }
  }

  vistaBilletera.classList.remove('billetera-saliendo');
}

function cerrarVistaBilleteraConSalida() {
  if (!vistaBilleteraAbierta || salidaBilleteraEnCurso) {
    return;
  }

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    vueloBilletera ||
    !cartaCarteraBilletera ||
    vistaBilletera.hidden
  ) {
    cerrarVistaBilletera();
    return;
  }

  iniciarAnimacionSalidaBilletera();
}

function iniciarAnimacionSalidaBilletera() {
  const ilustracion = billeteraTarjetaBanco.parentElement;
  const carta = cartaCarteraBilletera;
  const banco = bancoBilleteraAbierta;
  const scroll = scrollBilletera;
  const origen = [...listaBancosVista.querySelectorAll('.banco-card')].find(
    (elemento) => elemento.dataset.banco === banco
  );

  if (!ilustracion || !carta || !origen) {
    cerrarVistaBilletera();
    return;
  }

  document.body.classList.remove('billetera-abierta');
  window.scrollTo(0, scroll);
  document.body.classList.add('billetera-abierta');

  const rectOrigen = origen.getBoundingClientRect();
  if (!rectOrigen.width || !rectOrigen.height) {
    cerrarVistaBilletera();
    return;
  }

  const rectIlus = ilustracion.getBoundingClientRect();
  const rectCarta = carta.getBoundingClientRect();
  const originW = rectOrigen.width;
  const originH = rectOrigen.height;
  const k =
    Number.parseFloat(carta.style.getPropertyValue('--billetera-escala-carta')) ||
    (rectIlus.width * 0.7381) / originW;
  const targetW = originW * k;
  const targetH = originH * k;
  const centerX = rectCarta.left + rectCarta.width / 2 - rectIlus.left;
  const centerY = rectCarta.top + rectCarta.height / 2 - rectIlus.top;
  const radianesEntrada = (1.5 * Math.PI) / 180;
  const bordeInferiorEntrada =
    centerY +
    (targetH / 2) * Math.cos(radianesEntrada) +
    (targetW / 2) * Math.sin(radianesEntrada);
  const labioCartera = rectIlus.height * (101.25 / 246);
  const entryOffset = Math.max(
    48,
    Math.ceil(bordeInferiorEntrada - labioCartera + 10)
  );

  salidaBilleteraEnCurso = true;
  cierreBilleteraPendiente = true;
  origen.classList.add('banco-card-en-vuelo');

  const animacionSalidaCartera = carta.animate(
    [
      {
        transform: `translateY(0px) rotate(4deg) scale(${k})`,
        opacity: 1,
        offset: 0,
        easing: 'cubic-bezier(0.3, 0.55, 0.35, 1)',
      },
      {
        transform: `translateY(-${entryOffset}px) rotate(1.5deg) scale(${k})`,
        opacity: 1,
        offset: 1,
      },
    ],
    { duration: SALIDA_CARTERA_MS, fill: 'both' }
  );

  const salida = {
    carta,
    origen,
    animaciones: [animacionSalidaCartera],
    timerReparente: 0,
    timerFin: 0,
  };
  salidaBilletera = salida;

  salida.timerReparente = window.setTimeout(() => {
    if (salidaBilletera !== salida) {
      return;
    }

    try {
      animacionSalidaCartera.cancel();
    } catch (error) {}

    const entryCenterX = rectIlus.left + centerX;
    const entryCenterY = rectIlus.top + centerY - entryOffset;

    carta.classList.remove('banco-card-cartera');
    carta.classList.add('banco-card-vuelo');
    carta.style.position = 'fixed';
    carta.style.left = `${entryCenterX - originW / 2}px`;
    carta.style.top = `${entryCenterY - originH / 2}px`;
    carta.style.width = `${originW}px`;
    carta.style.height = `${originH}px`;
    carta.style.margin = '0';
    document.body.appendChild(carta);

    const originCenterX = rectOrigen.left + originW / 2;
    const originCenterY = rectOrigen.top + originH / 2;
    const dx = originCenterX - entryCenterX;
    const dy = originCenterY - entryCenterY;
    const picoX = dx * 0.4;
    const picoY =
      dy * 0.3 - Math.min(110, Math.max(60, window.innerHeight * 0.11));
    const escalaPico = 1 - (1 - k) * 0.45;

    const animacionRegreso = carta.animate(
      [
        {
          transform: `translate(0px, 0px) rotate(1.5deg) scale(${k})`,
          opacity: 1,
          offset: 0,
          easing: 'cubic-bezier(0.22, 0.72, 0.32, 1)',
        },
        {
          transform: `translate(${picoX}px, ${picoY}px) rotate(-5deg) scale(${escalaPico})`,
          opacity: 1,
          offset: 0.43,
          easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
        },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1)`,
          opacity: 1,
          offset: 1,
        },
      ],
      { duration: VUELO_REGRESO_MS, fill: 'both' }
    );
    salida.animaciones.push(animacionRegreso);

    vistaBilletera.classList.remove('billetera-entrando');
    void vistaBilletera.offsetWidth;
    vistaBilletera.classList.add('billetera-saliendo');
  }, SALIDA_CARTERA_MS);

  salida.timerFin = window.setTimeout(() => {
    if (salidaBilletera !== salida) {
      return;
    }
    cerrarVistaBilletera();
  }, SALIDA_FIN_MS);
}

function cerrarVistaBilletera() {
  if (!vistaBilleteraAbierta) {
    return;
  }

  cancelarVueloBilletera(false);
  cancelarSalidaBilletera();
  vistaBilletera.classList.remove('billetera-entrando');
  eliminarCartaCarteraBilletera();
  const banco = bancoBilleteraAbierta;
  const scroll = scrollBilletera;
  vistaBilleteraAbierta = false;
  bancoBilleteraAbierta = '';
  scrollBilletera = 0;
  cierreBilleteraPendiente = false;
  vistaBilletera.hidden = true;
  vistaBilletera.scrollTop = 0;
  document.body.classList.remove('billetera-abierta');

  if (!vistaCards.hidden) {
    barraInferior.hidden = false;
    window.scrollTo(0, scroll);
    const tarjeta = [...listaBancosVista.querySelectorAll('.banco-card')].find(
      (elemento) => elemento.dataset.banco === banco
    );
    if (tarjeta) {
      tarjeta.focus({ preventScroll: true });
    }
    return;
  }

  if (!vistaInicio.hidden || !vistaStats.hidden) {
    barraInferior.hidden = false;
  }
}

function solicitarCierreVistaBilletera() {
  if (!vistaBilleteraAbierta || cierreBilleteraPendiente || salidaBilleteraEnCurso) {
    return;
  }

  if (history.state && history.state.billetera) {
    cierreBilleteraPendiente = true;
    history.back();
    return;
  }

  cerrarVistaBilleteraConSalida();
}

function abrirPanelFiltrosHistorial() {
  if (!panelFiltrosHistorial) {
    return;
  }

  panelFiltrosHistorial.hidden = false;
  botonFiltrosHistorial.setAttribute('aria-expanded', 'true');
  botonFiltrosHistorial.classList.add('abierto');
}

function cerrarPanelFiltrosHistorial() {
  if (!panelFiltrosHistorial) {
    return;
  }

  panelFiltrosHistorial.hidden = true;
  botonFiltrosHistorial.setAttribute('aria-expanded', 'false');
  botonFiltrosHistorial.classList.remove('abierto');
}

function alternarPanelFiltrosHistorial() {
  if (panelFiltrosHistorial.hidden) {
    abrirPanelFiltrosHistorial();
  } else {
    cerrarPanelFiltrosHistorial();
  }
}

function sincronizarControlesFiltrosHistorial() {
  if (!selectCategoriaHistorial) {
    return;
  }

  selectCategoriaHistorial.value = filtrosHistorial.categoria;
  selectBancoHistorial.value = filtrosHistorial.banco;
  fechaDesdeHistorialInput.value = filtrosHistorial.fechaDesde;
  fechaHastaHistorialInput.value = filtrosHistorial.fechaHasta;
  montoMinHistorialInput.value = filtrosHistorial.montoMin;
  montoMaxHistorialInput.value = filtrosHistorial.montoMax;

  for (const boton of botonesTipoFiltroHistorial) {
    const activo = (boton.dataset.tipoFiltro || '') === filtrosHistorial.tipo;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', activo ? 'true' : 'false');
  }
}

function obtenerMontoCentavosFiltroHistorial(valor) {
  const texto = String(valor ?? '')
    .trim()
    .replace(',', '.');

  if (!texto) {
    return null;
  }

  const numero = Number(texto);
  return Number.isFinite(numero) ? Math.round(numero * 100) : null;
}

function contarFiltrosHistorialActivos() {
  return [
    filtrosHistorial.tipo,
    filtrosHistorial.categoria,
    filtrosHistorial.banco,
    filtrosHistorial.fechaDesde,
    filtrosHistorial.fechaHasta,
    filtrosHistorial.montoMin,
    filtrosHistorial.montoMax,
  ].filter((valor) => valor !== '').length;
}

function soloFiltroBancoHistorialActivo() {
  const consulta = normalizarTexto(busquedaInput.value.trim());
  return (
    !consulta &&
    contarFiltrosHistorialActivos() === 1 &&
    Boolean(filtrosHistorial.banco)
  );
}

function obtenerErrorFiltrosHistorial() {
  if (
    filtrosHistorial.fechaDesde &&
    filtrosHistorial.fechaHasta &&
    filtrosHistorial.fechaDesde > filtrosHistorial.fechaHasta
  ) {
    return 'La fecha "Desde" no puede ser posterior a la fecha "Hasta".';
  }

  const minimo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMin);
  const maximo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMax);

  if ((minimo !== null && minimo < 0) || (maximo !== null && maximo < 0)) {
    return 'El monto no puede ser negativo.';
  }

  if (minimo !== null && maximo !== null && minimo > maximo) {
    return 'El monto mínimo no puede ser mayor que el monto máximo.';
  }

  return '';
}

function formatearFechaFiltroHistorial(valor) {
  const [anio, mes, dia] = String(valor || '').split('-');
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : String(valor || '');
}

function restablecerFiltrosHistorial({ limpiarBusqueda = false, cerrarPanel = false } = {}) {
  filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO };

  if (limpiarBusqueda) {
    busquedaInput.value = '';
  }

  if (cerrarPanel) {
    cerrarPanelFiltrosHistorial();
  }

  sincronizarControlesFiltrosHistorial();
}

function crearOpcionFiltroHistorial(valor, texto) {
  const opcion = document.createElement('option');
  opcion.value = valor;
  opcion.textContent = texto;
  return opcion;
}

function actualizarOpcionesFiltrosHistorial(movimientos) {
  if (!selectCategoriaHistorial) {
    return;
  }

  const categorias = new Map();

  for (const categoria of obtenerCategorias()) {
    const nombre = typeof categoria.nombre === 'string' ? categoria.nombre.trim() : '';
    const clave = normalizarTexto(nombre);

    if (nombre && clave && !categorias.has(clave)) {
      categorias.set(clave, nombre);
    }
  }

  let haySinCategoria = false;
  const bancos = new Map();

  for (const movimiento of movimientos) {
    const categoria =
      typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
    const claveCategoria = normalizarTexto(categoria);

    if (claveCategoria) {
      if (!categorias.has(claveCategoria)) {
        categorias.set(claveCategoria, categoria);
      }
    } else {
      haySinCategoria = true;
    }

    const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';

    if (banco && !bancos.has(banco)) {
      bancos.set(banco, nombreVisibleBanco(banco));
    }
  }

  if (
    filtrosHistorial.categoria &&
    filtrosHistorial.categoria !== '__sin_categoria__' &&
    !categorias.has(filtrosHistorial.categoria)
  ) {
    categorias.set(
      filtrosHistorial.categoria,
      filtrosHistorial.categoriaNombre || filtrosHistorial.categoria
    );
  }

  if (filtrosHistorial.categoria === '__sin_categoria__') {
    haySinCategoria = true;
  }

  if (filtrosHistorial.banco && !bancos.has(filtrosHistorial.banco)) {
    bancos.set(filtrosHistorial.banco, nombreVisibleBanco(filtrosHistorial.banco));
  }

  const categoriasOrdenadas = [...categorias.entries()].sort((a, b) =>
    a[1].localeCompare(b[1], 'es', { sensitivity: 'base' })
  );
  const bancosOrdenados = [...bancos.entries()].sort((a, b) =>
    a[1].localeCompare(b[1], 'es', { sensitivity: 'base' })
  );
  const firma = JSON.stringify([
    categoriasOrdenadas,
    haySinCategoria,
    bancosOrdenados,
    filtrosHistorial.categoria,
    filtrosHistorial.banco,
  ]);

  if (firma === firmaOpcionesFiltrosHistorial) {
    selectCategoriaHistorial.value = filtrosHistorial.categoria;
    selectBancoHistorial.value = filtrosHistorial.banco;
    return;
  }

  firmaOpcionesFiltrosHistorial = firma;

  const opcionesCategoria = [crearOpcionFiltroHistorial('', 'Todas las categorías')];

  for (const [clave, nombre] of categoriasOrdenadas) {
    opcionesCategoria.push(crearOpcionFiltroHistorial(clave, nombre));
  }

  if (haySinCategoria) {
    opcionesCategoria.push(
      crearOpcionFiltroHistorial('__sin_categoria__', 'Sin categoría')
    );
  }

  const opcionesBanco = [crearOpcionFiltroHistorial('', 'Todos los bancos')];

  for (const [banco, nombre] of bancosOrdenados) {
    opcionesBanco.push(crearOpcionFiltroHistorial(banco, nombre));
  }

  selectCategoriaHistorial.replaceChildren(...opcionesCategoria);
  selectBancoHistorial.replaceChildren(...opcionesBanco);
  selectCategoriaHistorial.value = filtrosHistorial.categoria;
  selectBancoHistorial.value = filtrosHistorial.banco;
}

function crearChipFiltroHistorial(clave, texto) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'historial-filtro-chip';
  boton.dataset.quitarFiltro = clave;
  boton.setAttribute('aria-label', `Quitar filtro: ${texto}`);

  const etiqueta = document.createElement('span');
  etiqueta.textContent = texto;

  const cerrar = document.createElement('span');
  cerrar.className = 'historial-filtro-chip-x';
  cerrar.setAttribute('aria-hidden', 'true');
  cerrar.textContent = '×';

  boton.append(etiqueta, cerrar);
  return boton;
}

function actualizarFiltrosActivosHistorial(total, visibles) {
  if (!filtrosHistorialActivos) {
    return;
  }

  const activos = contarFiltrosHistorialActivos();
  const error = obtenerErrorFiltrosHistorial();
  const consulta = normalizarTexto(busquedaInput.value.trim());

  errorFiltrosHistorial.textContent = error;

  contadorFiltrosHistorial.textContent = activos > 0 ? String(activos) : '';
  contadorFiltrosHistorial.hidden = activos === 0;
  botonFiltrosHistorial.classList.toggle('activo', activos > 0);
  botonFiltrosHistorial.setAttribute(
    'aria-label',
    activos > 0
      ? `Filtros, ${activos} ${activos === 1 ? 'activo' : 'activos'}`
      : 'Filtros'
  );

  if (error) {
    resumenFiltrosHistorial.hidden = false;
    resumenFiltrosHistorial.textContent = error;
    resumenFiltrosHistorial.classList.add('historial-resumen-error');
  } else if (consulta || activos > 0) {
    resumenFiltrosHistorial.hidden = false;
    resumenFiltrosHistorial.textContent =
      total === 1
        ? `${visibles} de 1 movimiento`
        : `${visibles} de ${total} movimientos`;
    resumenFiltrosHistorial.classList.remove('historial-resumen-error');
  } else {
    resumenFiltrosHistorial.hidden = true;
    resumenFiltrosHistorial.textContent = '';
    resumenFiltrosHistorial.classList.remove('historial-resumen-error');
  }

  if (activos === 0) {
    filtrosHistorialActivos.replaceChildren();
    filtrosHistorialActivos.hidden = true;
    return;
  }

  const chips = [];

  if (filtrosHistorial.tipo) {
    chips.push(
      crearChipFiltroHistorial(
        'tipo',
        `Tipo: ${filtrosHistorial.tipo === 'gasto' ? 'Gastos' : 'Ingresos'}`
      )
    );
  }

  if (filtrosHistorial.categoria) {
    const nombre =
      filtrosHistorial.categoria === '__sin_categoria__'
        ? 'Sin categoría'
        : filtrosHistorial.categoriaNombre || filtrosHistorial.categoria;
    chips.push(crearChipFiltroHistorial('categoria', `Categoría: ${nombre}`));
  }

  if (filtrosHistorial.banco) {
    chips.push(
      crearChipFiltroHistorial(
        'banco',
        `Banco: ${nombreVisibleBanco(filtrosHistorial.banco)}`
      )
    );
  }

  if (filtrosHistorial.fechaDesde) {
    chips.push(
      crearChipFiltroHistorial(
        'fechaDesde',
        `Desde: ${formatearFechaFiltroHistorial(filtrosHistorial.fechaDesde)}`
      )
    );
  }

  if (filtrosHistorial.fechaHasta) {
    chips.push(
      crearChipFiltroHistorial(
        'fechaHasta',
        `Hasta: ${formatearFechaFiltroHistorial(filtrosHistorial.fechaHasta)}`
      )
    );
  }

  if (filtrosHistorial.montoMin) {
    const centavos = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMin);
    const texto =
      centavos === null
        ? filtrosHistorial.montoMin
        : formatearMonto(centavos / 100);
    chips.push(crearChipFiltroHistorial('montoMin', `Mín: ${texto}`));
  }

  if (filtrosHistorial.montoMax) {
    const centavos = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMax);
    const texto =
      centavos === null
        ? filtrosHistorial.montoMax
        : formatearMonto(centavos / 100);
    chips.push(crearChipFiltroHistorial('montoMax', `Máx: ${texto}`));
  }

  const limpiar = document.createElement('button');
  limpiar.type = 'button';
  limpiar.className = 'historial-filtro-chip-limpiar';
  limpiar.dataset.limpiarFiltros = 'true';
  limpiar.textContent = 'Limpiar todo';

  filtrosHistorialActivos.replaceChildren(...chips, limpiar);
  filtrosHistorialActivos.hidden = false;
}

function quitarFiltroHistorial(clave) {
  if (!(clave in filtrosHistorial) || clave === 'categoriaNombre') {
    return;
  }

  filtrosHistorial[clave] = '';

  if (clave === 'categoria') {
    filtrosHistorial.categoriaNombre = '';
  }

  sincronizarControlesFiltrosHistorial();
  renderizar();
}

function limpiarFiltrosHistorial() {
  restablecerFiltrosHistorial({ cerrarPanel: false, limpiarBusqueda: false });
  renderizar();
}

function filtrarMovimientosHistorial(movimientos) {
  if (obtenerErrorFiltrosHistorial()) {
    return [];
  }

  const consulta = normalizarTexto(busquedaInput.value.trim());
  const minimo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMin);
  const maximo = obtenerMontoCentavosFiltroHistorial(filtrosHistorial.montoMax);
  const filtros = filtrosHistorial;

  return movimientos.filter((movimiento) => {
    if (consulta && !textoBusqueda(movimiento).includes(consulta)) {
      return false;
    }

    if (filtros.tipo && movimiento.tipo !== filtros.tipo) {
      return false;
    }

    if (filtros.categoria) {
      const categoria =
        typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
      const claveCategoria = normalizarTexto(categoria);

      if (filtros.categoria === '__sin_categoria__') {
        if (claveCategoria) {
          return false;
        }
      } else if (claveCategoria !== filtros.categoria) {
        return false;
      }
    }

    if (filtros.banco) {
      const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';

      if (banco !== filtros.banco) {
        return false;
      }
    }

    if (filtros.fechaDesde || filtros.fechaHasta) {
      const fecha = new Date(movimiento.fecha);

      if (Number.isNaN(fecha.getTime())) {
        return false;
      }

      const claveFecha = fechaComoInput(fecha);

      if (filtros.fechaDesde && claveFecha < filtros.fechaDesde) {
        return false;
      }

      if (filtros.fechaHasta && claveFecha > filtros.fechaHasta) {
        return false;
      }
    }

    if (minimo !== null || maximo !== null) {
      const centavos = Math.round((Number(movimiento.monto) || 0) * 100);

      if (minimo !== null && centavos < minimo) {
        return false;
      }

      if (maximo !== null && centavos > maximo) {
        return false;
      }
    }

    return true;
  });
}

function mostrarHistorial(banco = '') {
  guardarScrollVistaPrincipalVisible();
  const bancoInicial = typeof banco === 'string' ? banco.trim() : '';
  filtrosHistorial = { ...FILTROS_HISTORIAL_POR_DEFECTO, banco: bancoInicial };
  origenHistorial = bancoInicial ? 'cards' : 'inicio';
  busquedaInput.value = '';
  cerrarPanelFiltrosHistorial();
  sincronizarControlesFiltrosHistorial();

  vistaInicio.hidden = true;
  vistaCards.hidden = true;
  vistaStats.hidden = true;
  vistaHistorial.hidden = false;
  barraInferior.hidden = true;
  renderizar();
  window.scrollTo(0, 0);
}

function abrirHistorialDesdeBilletera(banco) {
  if (!vistaBilleteraAbierta) {
    return;
  }

  cancelarVueloBilletera(true);
  vistaBilletera.hidden = true;
  vistaBilletera.scrollTop = 0;
  document.body.classList.remove('billetera-abierta');
  mostrarHistorial(banco);
  origenHistorial = 'billetera';
}

function volverAVistaBilletera() {
  restablecerFiltrosHistorial({ limpiarBusqueda: true, cerrarPanel: true });
  origenHistorial = 'inicio';
  scrollTarjetasHistorial = 0;
  vistaHistorial.hidden = true;
  vistaCards.hidden = false;
  vistaBilletera.hidden = false;
  vistaBilletera.scrollTop = 0;
  barraInferior.hidden = true;
  document.body.classList.add('billetera-abierta');
  botonCerrarBilletera.focus({ preventScroll: true });
}

function volverAEstadisticasBilletera() {
  origenEstadisticas = 'inicio';
  vistaStats.hidden = true;
  vistaInicio.hidden = true;
  vistaCards.hidden = false;
  vistaHistorial.hidden = true;
  vistaBilletera.hidden = false;
  vistaBilletera.scrollTop = scrollInternoBilleteraEstadisticas;
  scrollInternoBilleteraEstadisticas = 0;
  barraInferior.hidden = true;
  document.body.classList.add('billetera-abierta');
  actualizarNavegacion('cards');
  botonCerrarBilletera.focus({ preventScroll: true });
}

function abrirDialogoEliminar(id) {
  const movimiento = obtenerMovimientos().find(({ id: idMovimiento }) => idMovimiento === id);

  if (!movimiento) {
    return;
  }

  movimientoAEliminar = movimiento;

  const esIngreso = movimiento.tipo === 'ingreso';
  const nombre = nombreMovimiento(movimiento);
  const icono = obtenerIcono(movimiento.icono);
  const descripcion =
    typeof movimiento.descripcion === 'string' ? movimiento.descripcion.trim() : '';
  const categoria =
    typeof movimiento.categoria === 'string' ? movimiento.categoria.trim() : '';
  const banco = typeof movimiento.banco === 'string' ? movimiento.banco.trim() : '';
  const bancoVisible = banco ? obtenerNombreBanco(banco) || banco : '';

  dialogoTitulo.textContent = esIngreso ? '¿Eliminar este ingreso?' : '¿Eliminar este gasto?';

  detalleAvatar.className = 'detalle-avatar';
  detalleAvatar.style.background = colorAvatar(nombre);
  detalleAvatar.innerHTML = '';

  if (icono) {
    detalleAvatar.classList.add('detalle-avatar-icono');
    detalleAvatar.innerHTML = icono.svg;
  } else {
    detalleAvatar.textContent = inicialesMovimiento(movimiento);
  }

  detalleTipo.textContent = esIngreso ? 'Ingreso' : 'Gasto';
  detalleTipo.className = `detalle-tipo ${esIngreso ? 'ingreso' : 'gasto'}`;
  dialogoMonto.textContent = `${esIngreso ? '+' : '-'}${formatearMonto(movimiento.monto)}`;

  fijarDatoDetalle(detalleDescripcion, descripcion, 'Sin descripción');
  fijarDatoDetalle(detalleCategoria, categoria, 'Sin categoría');
  fijarDatoDetalle(detalleBanco, bancoVisible, 'Sin banco');
  detalleFecha.textContent = formatearFechaDetalle(movimiento.fecha);
  detalleFecha.classList.remove('detalle-vacio');

  dialogo.returnValue = '';
  dialogo.classList.remove('cerrando');
  dialogo.showModal();
}

function manejarClickMovimiento(evento) {
  const boton = evento.target.closest('button[data-id]');

  if (!boton) {
    return;
  }

  abrirDialogoEliminar(boton.dataset.id);
}

function renderizarSaldoTotal(valor) {
  const texto = formatearMonto(valor);
  const indiceComa = texto.lastIndexOf(',');

  if (indiceComa === -1) {
    totalParrafo.textContent = texto;
    return;
  }

  totalParrafo.textContent = '';
  totalParrafo.append(document.createTextNode(texto.slice(0, indiceComa)));

  const decimales = document.createElement('span');
  decimales.className = 'saldo-decimal';
  decimales.textContent = texto.slice(indiceComa);
  totalParrafo.append(decimales);
}

function crearItemPresupuesto(entrada, etiqueta = 'div') {
  const item = document.createElement(etiqueta);
  item.className = 'presupuesto-item';
  item.dataset.estado = entrada.estado;

  const cabecera = document.createElement('div');
  cabecera.className = 'presupuesto-item-cabecera';

  const iconoContenedor = document.createElement('span');
  iconoContenedor.className = 'presupuesto-item-icono';
  iconoContenedor.setAttribute('aria-hidden', 'true');
  const icono = obtenerIcono(entrada.icono);
  iconoContenedor.innerHTML = icono ? icono.svg : '';

  const nombre = document.createElement('span');
  nombre.className = 'presupuesto-item-nombre';
  nombre.textContent = entrada.nombre;

  const porcentaje = document.createElement('span');
  porcentaje.className = 'presupuesto-item-porcentaje';
  porcentaje.textContent = `${entrada.porcentaje}%`;

  cabecera.append(iconoContenedor, nombre, porcentaje);

  const barra = document.createElement('div');
  barra.className = 'presupuesto-barra';
  barra.setAttribute('role', 'progressbar');
  barra.setAttribute('aria-label', `Uso del presupuesto de ${entrada.nombre}`);
  barra.setAttribute('aria-valuemin', '0');
  barra.setAttribute('aria-valuemax', '100');
  barra.setAttribute('aria-valuenow', String(Math.min(100, Math.max(0, entrada.porcentaje))));
  barra.setAttribute('aria-valuetext', `${entrada.porcentaje}% usado`);

  const relleno = document.createElement('span');
  relleno.className = 'presupuesto-barra-relleno';
  relleno.style.width = `${Math.min(100, Math.max(0, entrada.porcentajeExacto))}%`;
  barra.append(relleno);

  const pie = document.createElement('div');
  pie.className = 'presupuesto-item-pie';

  const montos = document.createElement('span');
  montos.className = 'presupuesto-item-montos';
  montos.textContent = `${formatearMonto(entrada.gastadoCentavos / 100)} / ${formatearMonto(entrada.limiteCentavos / 100)}`;

  const resto = document.createElement('span');
  resto.className = 'presupuesto-item-resto';
  if (entrada.estado === 'excedido') {
    resto.textContent =
      entrada.excesoCentavos > 0
        ? `Excedido por ${formatearMonto(entrada.excesoCentavos / 100)}`
        : 'Límite alcanzado';
  } else {
    resto.textContent = `Restante ${formatearMonto(entrada.restanteCentavos / 100)}`;
  }

  pie.append(montos, resto);
  item.append(cabecera, barra, pie);

  return item;
}

function renderizarPresupuestosInicio(movimientos = obtenerMovimientos(), fecha = new Date()) {
  if (!presupuestosInicio) {
    return;
  }

  const entradas = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    fecha,
    obtenerPresupuestos()
  );

  presupuestosInicioLista.innerHTML = '';
  presupuestosInicioMensaje.hidden = true;
  presupuestosInicioMensaje.textContent = '';
  presupuestosInicio.hidden = entradas.length === 0;

  if (entradas.length === 0) {
    delete presupuestosInicio.dataset.estado;
    presupuestosInicioResumen.textContent = '';
    presupuestosInicioLista.hidden = true;
    return;
  }

  const enRiesgo = entradas.filter((entrada) => entrada.estado !== 'normal');
  presupuestosInicio.dataset.estado = enRiesgo.length > 0 ? 'alerta' : 'normal';
  presupuestosInicioResumen.textContent =
    enRiesgo.length > 0 ? `${enRiesgo.length} en alerta` : 'Al día';

  if (enRiesgo.length === 0) {
    presupuestosInicioLista.hidden = true;
    presupuestosInicioMensaje.hidden = false;
    presupuestosInicioMensaje.textContent =
      'Todo bajo control: ningún presupuesto ha llegado al 80 % este mes.';
    return;
  }

  presupuestosInicioLista.hidden = false;
  for (const entrada of enRiesgo) {
    presupuestosInicioLista.append(crearItemPresupuesto(entrada));
  }
}

function renderizarPresupuestosStats(movimientos = obtenerMovimientos(), fecha = new Date()) {
  if (!presupuestosStatsLista) {
    return;
  }

  const entradas = calcularPresupuestosDelMes(
    movimientos,
    obtenerCategorias('gasto'),
    fecha,
    obtenerPresupuestos()
  );

  presupuestosStatsLista.innerHTML = '';
  const hayPresupuestos = entradas.length > 0;
  presupuestosStatsLista.hidden = !hayPresupuestos;
  presupuestosStatsVacio.hidden = hayPresupuestos;
  presupuestosStatsResumen.textContent = hayPresupuestos
    ? `${entradas.length} ${entradas.length === 1 ? 'categoría' : 'categorías'}`
    : '';

  for (const entrada of entradas) {
    presupuestosStatsLista.append(crearItemPresupuesto(entrada, 'li'));
  }
}

function renderizar() {
  const movimientos = obtenerMovimientos();
  const totales = calcularTotales(movimientos);
  const movimientosVisibles = filtrarMovimientosHistorial(movimientos);

  renderizarSaldoTotal(obtenerTotalBancos());
  totalIngresosParrafo.textContent = formatearMonto(totales.ingresos);
  totalGastosParrafo.textContent = formatearMonto(totales.gastos);

  renderizarHistorialReciente(movimientos);

  if (!vistaHistorial.hidden) {
    actualizarOpcionesFiltrosHistorial(movimientos);
    actualizarFiltrosActivosHistorial(movimientos.length, movimientosVisibles.length);
  }

  renderizarListaCompleta(movimientosVisibles, movimientos.length > 0);
  renderizarPresupuestosInicio(movimientos);
  renderizarMetasInicio();
}

const CIERRE_ANIMADO_MS = 320;

// Cierre animado reutilizable: espera la animación de salida (con respaldo) y cierra una sola vez.
function cerrarDialogoAnimado(dialogo, { valorRetorno, alCerrar, nombreAnimacion = 'dialogo-bajar' } = {}) {
  if (!dialogo.open || dialogo.classList.contains('cerrando')) {
    return false;
  }

  if (valorRetorno !== undefined) {
    dialogo.returnValue = valorRetorno;
  }

  const finalizar = () => {
    if (dialogo.open) {
      dialogo.close();
    }

    dialogo.classList.remove('cerrando');

    if (typeof alCerrar === 'function') {
      alCerrar();
    }
  };

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finalizar();
    return true;
  }

  dialogo.classList.add('cerrando');

  let cerrado = false;
  let respaldo = 0;

  function alTerminarAnimacion(evento) {
    if (evento.target === dialogo && evento.animationName === nombreAnimacion) {
      cerrarUnaVez();
    }
  }

  function cerrarUnaVez() {
    if (cerrado) {
      return;
    }

    cerrado = true;
    dialogo.removeEventListener('animationend', alTerminarAnimacion);
    window.clearTimeout(respaldo);
    finalizar();
  }

  dialogo.addEventListener('animationend', alTerminarAnimacion);
  respaldo = window.setTimeout(cerrarUnaVez, CIERRE_ANIMADO_MS);

  return true;
}

function cerrarDialogoMovimiento() {
  if (!dialogoMovimiento.open || cerrandoMovimiento) {
    return;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dialogoMovimiento.close();
    return;
  }

  cerrandoMovimiento = true;
  dialogoMovimiento.classList.add('cerrando');

  const cerrar = () => {
    if (dialogoMovimiento.open) {
      dialogoMovimiento.close();
    }
  };

  dialogoMovimiento.addEventListener(
    'animationend',
    (evento) => {
      if (evento.animationName === 'dialogo-bajar') {
        cerrar();
      }
    },
    { once: true }
  );

  setTimeout(cerrar, 320);
}

dialogoMovimiento.addEventListener('cancel', (evento) => {
  evento.preventDefault();

  if (selectorBancosAbierto) {
    cerrarSelectorBanco();
    return;
  }

  if (panelCategoriaAbierto) {
    volverAIconos();
    return;
  }

  if (selectorAbierto) {
    if (vistaSelector === 'iconos') {
      volverAVistaCategorias();
      return;
    }

    cerrarSelectorIconos();
    return;
  }

  cerrarDialogoMovimiento();
});

dialogoMovimiento.addEventListener('close', () => {
  // Si el diálogo ya se volvió a abrir, este evento pertenece al cierre anterior.
  if (dialogoMovimiento.open) {
    return;
  }

  cerrandoMovimiento = false;
  movimientoEnEdicion = null;
  selectorAbierto = false;
  vistaSelector = 'categorias';
  cerrarPanelCategoria();
  selectorBancosAbierto = false;
  selectorBancos.hidden = true;
  dialogoMovimiento.classList.remove('cerrando');
  dialogoMovimiento.classList.remove('selector-abierto');
  selectorIconos.hidden = true;
  modoFormulario = 'movimiento';
  plantillaEditandoId = '';
  recurrenteEditandoId = '';
  plantillaAplicadaId = '';
  if (recurrenteFrecuencia) {
    recurrenteFrecuencia.value = 'mensual';
  }
  aplicarModoFormulario();
});

botonAbrirFormulario.addEventListener('click', () => {
  modoFormulario = 'movimiento';
  plantillaEditandoId = '';
  recurrenteEditandoId = '';
  plantillaAplicadaId = '';
  movimientoEnEdicion = null;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();
  dialogoMovimiento.showModal();
});

campoIcono.addEventListener('click', abrirSelectorIconos);

campoBanco.addEventListener('click', abrirSelectorBanco);

botonCerrarSelectorBancos.addEventListener('click', () => {
  cerrarSelectorBanco();
});

botonQuitarBanco.addEventListener('click', () => {
  bancoSeleccionado = '';
  actualizarCampoBanco();
  cerrarSelectorBanco();
});

bancosSelectorLista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.opcion-banco');

  if (!boton) {
    return;
  }

  const banco = boton.dataset.banco;

  if (!esBancoValido(banco)) {
    return;
  }

  bancoSeleccionado = banco;
  actualizarCampoBanco();
  cerrarSelectorBanco();
});

botonCerrarSelector.addEventListener('click', () => {
  cerrarSelectorIconos();
});

botonCrearCategoria.addEventListener('click', abrirSelectorDeIconos);
botonVolverACategorias.addEventListener('click', volverAVistaCategorias);

botonQuitarIcono.addEventListener('click', () => {
  quitarSeleccionIcono();
  cerrarSelectorIconos();
});

botonVolverAIconos.addEventListener('click', volverAIconos);
botonCancelarCategoria.addEventListener('click', volverAIconos);
botonGuardarCategoria.addEventListener('click', manejarGuardarCategoria);

nombreCategoriaInput.addEventListener('input', () => {
  errorCategoria.textContent = '';
});

nombreCategoriaInput.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault();
    manejarGuardarCategoria();
  }
});

buscarIconoInput.addEventListener('input', () => {
  consultaIcono = buscarIconoInput.value;
  renderizarIconos();
});

buscarIconoInput.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault();
  }
});

categoriasIconos.addEventListener('click', (evento) => {
  const chip = evento.target.closest('.chip-categoria');

  if (!chip) {
    return;
  }

  categoriaIconoActiva = chip.dataset.categoria;
  actualizarChipsCategorias();
  renderizarIconos();
});

gridIconos.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.opcion-icono');

  if (!boton) {
    return;
  }

  abrirPanelCategoria(boton.dataset.iconoId);
});

listaCategorias.addEventListener('click', (evento) => {
  const botonEliminar = evento.target.closest('.boton-eliminar-categoria');

  if (botonEliminar) {
    const item = botonEliminar.closest('.categoria-propia');

    if (item) {
      abrirDialogoEliminarCategoria(item.dataset.categoriaId);
    }

    return;
  }

  const boton = evento.target.closest('.chip-propia');

  if (!boton) {
    return;
  }

  const item = boton.closest('.categoria-propia');
  const categoria = obtenerCategoria(item ? item.dataset.categoriaId : '');

  if (!categoria || categoria.tipo !== tipoSeleccionado) {
    renderizarCategoriasPropias();
    return;
  }

  aplicarCategoria(categoria);
  cerrarSelectorIconos();
});

dialogoEliminarCategoria.addEventListener('close', () => {
  if (dialogoEliminarCategoria.returnValue === 'eliminar' && categoriaAEliminar) {
    eliminarCategoriaConfirmada();
  }

  categoriaAEliminar = null;
});

dialogoEliminarBanco.querySelector('form').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const accion = evento.submitter ? evento.submitter.value : '';
  cerrarDialogoAnimado(dialogoEliminarBanco, {
    valorRetorno: accion,
    alCerrar: () => {
      if (accion === 'eliminar') {
        eliminarBancoConfirmado();
      }
    },
  });
});

dialogoEliminarBanco.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogoEliminarBanco, { valorRetorno: '' });
});

dialogoEliminarBanco.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoEliminarBanco, { valorRetorno: '' });
  }
});

dialogoEliminarBanco.addEventListener('close', () => {
  if (dialogoEliminarBanco.open) {
    return;
  }

  dialogoEliminarBanco.classList.remove('cerrando');

  if (dialogoEliminarBanco.returnValue === 'eliminar' && bancoAEliminar) {
    eliminarBancoConfirmado();
  }

  bancoAEliminar = null;
});

descripcionInput.addEventListener('input', () => {
  errorParrafo.textContent = '';
});

for (const boton of botonesTipo) {
  boton.addEventListener('click', () => {
    seleccionarTipo(boton.dataset.tipo);
  });
}

botonCancelarMovimiento.addEventListener('click', () => {
  cerrarDialogoMovimiento();
});

lista.addEventListener('click', manejarClickMovimiento);
historialReciente.addEventListener('click', manejarClickMovimiento);

dialogo.querySelector('form').addEventListener('submit', (evento) => {
  evento.preventDefault();
  const accion = evento.submitter ? evento.submitter.value : '';
  cerrarDialogoAnimado(dialogo, {
    valorRetorno: accion,
    alCerrar: () => {
      if (accion === 'eliminar' && movimientoAEliminar) {
        eliminarMovimiento(movimientoAEliminar.id);
        movimientoAEliminar = null;
        renderizar();
        renderizarBancos();
      }
    },
  });
});

dialogo.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogo, { valorRetorno: '' });
});

dialogo.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogo, { valorRetorno: '' });
  }
});

dialogo.addEventListener('close', () => {
  // Si el detalle ya se volvió a abrir, este evento pertenece al cierre anterior.
  if (dialogo.open) {
    return;
  }

  dialogo.classList.remove('cerrando');

  if (dialogo.returnValue === 'eliminar' && movimientoAEliminar) {
    eliminarMovimiento(movimientoAEliminar.id);
    renderizar();
    renderizarBancos();
  }

  movimientoAEliminar = null;
});

botonEditarMovimiento.addEventListener('click', () => {
  if (!movimientoAEliminar || dialogo.classList.contains('cerrando')) {
    return;
  }

  const movimiento = movimientoAEliminar;
  movimientoAEliminar = null;
  dialogo.returnValue = '';
  cerrarDialogoAnimado(dialogo, {
    valorRetorno: '',
    alCerrar: () => abrirEdicionMovimiento(movimiento),
  });
});

listaBancosVista.addEventListener('click', (evento) => {
  const botonMovimientos = evento.target.closest('.banco-movimientos');

  if (botonMovimientos) {
    scrollTarjetasHistorial = window.scrollY;
    mostrarHistorial(botonMovimientos.dataset.banco);
    return;
  }

  const botonEliminar = evento.target.closest('.banco-eliminar');

  if (botonEliminar) {
    abrirDialogoEliminarBanco(botonEliminar.dataset.banco);
    return;
  }

  const boton = evento.target.closest('.banco-agregar');

  if (boton) {
    abrirDialogoSaldoBanco(boton.dataset.banco);
    return;
  }

  const tarjeta = evento.target.closest('.banco-card');

  if (!tarjeta) {
    return;
  }

  abrirVistaBilletera(tarjeta.dataset.banco);
});

listaBancosVista.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Enter' && evento.key !== ' ') {
    return;
  }

  if (evento.target.closest('button')) {
    return;
  }

  const tarjeta = evento.target.closest('.banco-card');

  if (!tarjeta) {
    return;
  }

  evento.preventDefault();
  abrirVistaBilletera(tarjeta.dataset.banco);
});

botonEstadisticasBilletera.addEventListener('click', () => {
  if (!vistaBilleteraAbierta || vistaBilletera.hidden || salidaBilleteraEnCurso) {
    return;
  }

  cancelarVueloBilletera(true);
  origenEstadisticas = 'billetera';
  scrollInternoBilleteraEstadisticas = vistaBilletera.scrollTop;
  vistaBilletera.hidden = true;
  document.body.classList.remove('billetera-abierta');

  vistaInicio.hidden = true;
  vistaCards.hidden = true;
  vistaStats.hidden = false;
  vistaHistorial.hidden = true;
  barraInferior.hidden = false;
  actualizarNavegacion('stats');
  renderizarEstadisticas();
  window.scrollTo(0, 0);
});

botonCerrarBilletera.addEventListener('click', solicitarCierreVistaBilletera);

botonMovimientosBilletera.addEventListener('click', () => {
  if (!vistaBilleteraAbierta || vistaBilletera.hidden || salidaBilleteraEnCurso) {
    return;
  }

  const banco = botonMovimientosBilletera.dataset.banco || bancoBilleteraAbierta;

  if (!banco || !esBancoValido(banco)) {
    return;
  }

  abrirHistorialDesdeBilletera(banco);
});

window.addEventListener('popstate', () => {
  cierreBilleteraPendiente = false;

  if (!vistaHistorial.hidden && origenHistorial === 'billetera') {
    const scrollRestaurado = scrollBilletera;
    restablecerFiltrosHistorial({ limpiarBusqueda: true, cerrarPanel: true });
    origenHistorial = 'inicio';
    scrollTarjetasHistorial = 0;
    vistaBilleteraAbierta = false;
    bancoBilleteraAbierta = '';
    scrollBilletera = 0;
    vistaBilletera.hidden = true;
    vistaBilletera.scrollTop = 0;
    document.body.classList.remove('billetera-abierta');
    mostrarVista('cards');
    window.scrollTo(0, scrollRestaurado);
    return;
  }

  if (vistaBilleteraAbierta && !vistaBilletera.hidden && !salidaBilleteraEnCurso) {
    cerrarVistaBilleteraConSalida();
  }
});

document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape') {
    return;
  }

  if (
    !vistaHistorial.hidden &&
    panelFiltrosHistorial &&
    !panelFiltrosHistorial.hidden &&
    !document.querySelector('dialog[open]')
  ) {
    evento.preventDefault();
    cerrarPanelFiltrosHistorial();
    return;
  }

  if (vistaBilleteraAbierta && !vistaBilletera.hidden) {
    evento.preventDefault();
    solicitarCierreVistaBilletera();
    return;
  }

  if (!vistaHistorial.hidden && origenHistorial === 'billetera') {
    evento.preventDefault();
    volverAVistaBilletera();
  }
});

saldoMontoInput.addEventListener('input', manejarEntradaSaldoBanco);

saldoBancoNombreInput.addEventListener('input', () => {
  errorSaldoBanco.textContent = '';
  actualizarVistaPreviaEdicionBanco();
});

saldoBancoLogoInput.addEventListener('change', async () => {
  const archivo = saldoBancoLogoInput.files && saldoBancoLogoInput.files[0];

  if (!archivo || !bancoSaldoActivo || dialogoSaldoBanco.classList.contains('cerrando')) {
    saldoBancoLogoInput.value = '';
    return;
  }

  const bancoSesion = bancoSaldoActivo;
  const procesoId = (bancoLogoProcesoId += 1);
  bancoLogoProcesando = true;
  errorSaldoBanco.textContent = '';

  try {
    const dataUrl = await procesarImagenLogo(archivo);

    if (
      procesoId !== bancoLogoProcesoId ||
      bancoSaldoActivo !== bancoSesion ||
      !dialogoSaldoBanco.open
    ) {
      return;
    }

    bancoLogoPendiente = dataUrl;
    errorSaldoBanco.textContent = '';
    actualizarVistaPreviaEdicionBanco();
  } catch (error) {
    if (procesoId === bancoLogoProcesoId && bancoSaldoActivo === bancoSesion) {
      errorSaldoBanco.textContent = error.message;
    }
  } finally {
    if (procesoId === bancoLogoProcesoId) {
      bancoLogoProcesando = false;
      saldoBancoLogoInput.value = '';
    }
  }
});

botonQuitarLogo.addEventListener('click', () => {
  if (!bancoSaldoActivo || dialogoSaldoBanco.classList.contains('cerrando')) {
    return;
  }

  bancoLogoProcesoId += 1;
  bancoLogoProcesando = false;
  bancoLogoPendiente = '';
  saldoBancoLogoInput.value = '';
  errorSaldoBanco.textContent = '';
  actualizarVistaPreviaEdicionBanco();
});

formSaldoBanco.addEventListener('submit', (evento) => {
  evento.preventDefault();
  confirmarSaldoBanco();
});

botonCancelarSaldoBanco.addEventListener('click', () => {
  cerrarDialogoAnimado(dialogoSaldoBanco);
});

dialogoSaldoBanco.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogoSaldoBanco);
});

dialogoSaldoBanco.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoSaldoBanco);
  }
});

dialogoSaldoBanco.addEventListener('close', () => {
  if (dialogoSaldoBanco.open) {
    return;
  }

  dialogoSaldoBanco.classList.remove('cerrando');
  bancoLogoProcesoId += 1;
  bancoLogoProcesando = false;
  bancoLogoPendiente = '';
  bancoSaldoActivo = null;
});

botonAgregarBanco.addEventListener('click', abrirDialogoAgregarBanco);

agregarBancoNombreInput.addEventListener('input', () => {
  errorAgregarBanco.textContent = '';
  actualizarVistaPreviaNuevoBanco();
});

agregarBancoMontoInput.addEventListener('input', manejarEntradaMontoNuevoBanco);

for (const eventoColor of ['input', 'change']) {
  agregarBancoColorInput.addEventListener(eventoColor, () => {
    errorAgregarBanco.textContent = '';
    actualizarColorNuevoBanco();
  });
}

agregarBancoLogoInput.addEventListener('change', async () => {
  const archivo = agregarBancoLogoInput.files && agregarBancoLogoInput.files[0];

  if (!archivo || dialogoAgregarBanco.classList.contains('cerrando')) {
    agregarBancoLogoInput.value = '';
    return;
  }

  const procesoId = (nuevoBancoLogoProcesoId += 1);
  nuevoBancoLogoProcesando = true;
  errorAgregarBanco.textContent = '';

  try {
    const dataUrl = await procesarImagenLogo(archivo);

    if (procesoId !== nuevoBancoLogoProcesoId || !dialogoAgregarBanco.open) {
      return;
    }

    nuevoBancoLogoPendiente = dataUrl;
    errorAgregarBanco.textContent = '';
    actualizarVistaPreviaNuevoBanco();
  } catch (error) {
    if (procesoId === nuevoBancoLogoProcesoId) {
      errorAgregarBanco.textContent = error.message;
    }
  } finally {
    if (procesoId === nuevoBancoLogoProcesoId) {
      nuevoBancoLogoProcesando = false;
      agregarBancoLogoInput.value = '';
    }
  }
});

botonQuitarLogoAgregar.addEventListener('click', () => {
  if (dialogoAgregarBanco.classList.contains('cerrando')) {
    return;
  }

  nuevoBancoLogoProcesoId += 1;
  nuevoBancoLogoProcesando = false;
  nuevoBancoLogoPendiente = '';
  agregarBancoLogoInput.value = '';
  errorAgregarBanco.textContent = '';
  actualizarVistaPreviaNuevoBanco();
});

formAgregarBanco.addEventListener('submit', (evento) => {
  evento.preventDefault();
  confirmarNuevoBanco();
});

botonCancelarAgregarBanco.addEventListener('click', () => {
  cerrarDialogoAnimado(dialogoAgregarBanco);
});

dialogoAgregarBanco.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  cerrarDialogoAnimado(dialogoAgregarBanco);
});

dialogoAgregarBanco.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    cerrarDialogoAnimado(dialogoAgregarBanco);
  }
});

dialogoAgregarBanco.addEventListener('close', () => {
  if (dialogoAgregarBanco.open) {
    return;
  }

  dialogoAgregarBanco.classList.remove('cerrando');
  nuevoBancoLogoProcesoId += 1;
  nuevoBancoLogoProcesando = false;
  nuevoBancoLogoPendiente = '';
  agregarBancoLogoInput.value = '';
});

montoInput.addEventListener('input', manejarEntradaMonto);
montoInput.addEventListener('focus', ajustarAnchoMonto);
montoInput.addEventListener('blur', () => {
  montoInput.style.width = '';
  actualizarMontoDisplay();
});

cuatroPorMilInput.addEventListener('change', actualizarOpcionCuatroPorMil);

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!tipoSeleccionado) {
    return;
  }

  errorParrafo.textContent = '';

  try {
    const fecha = fechaInput.value
      ? fechaLocalDesdeInput(fechaInput.value)
      : undefined;
    const descripcion = descripcionInput.value;
    const monto = Number(montoInput.value.replace(/\./g, '').replace(',', '.'));
    const nombreCategoria = categoriaSeleccionadaNombre;

    if (modoFormulario === 'plantilla') {
      const datosPlantilla = {
        nombre: descripcion,
        tipo: tipoSeleccionado,
        monto,
        icono: iconoSeleccionado,
        categoria: nombreCategoria,
        banco: bancoSeleccionado,
      };

      if (plantillaEditandoId) {
        actualizarPlantilla(plantillaEditandoId, datosPlantilla);
      } else {
        crearPlantilla(datosPlantilla);
      }

      cerrarDialogoMovimiento();
      renderizarPlantillasAjustes();
      renderizarPlantillasMovimiento();
      mostrarEstadoPlantillasAjustes('Plantilla guardada.');
      return;
    }

    if (modoFormulario === 'recurrente') {
      const datosRecurrente = {
        nombre: descripcion,
        tipo: tipoSeleccionado,
        monto,
        icono: iconoSeleccionado,
        categoria: nombreCategoria,
        banco: bancoSeleccionado,
        frecuencia: recurrenteFrecuencia.value,
        proximaFecha: fechaInput.value,
      };

      if (recurrenteEditandoId) {
        actualizarRecurrente(recurrenteEditandoId, datosRecurrente);
      } else {
        crearRecurrente(datosRecurrente);
      }

      cerrarDialogoMovimiento();
      const creados = procesarRecurrentesPendientes();
      renderizarRecurrentesAjustes();
      mostrarEstadoRecurrentesAjustes(
        creados > 0 ? 'Recurrente guardado. Se registró un movimiento.' : 'Recurrente guardado.'
      );
      return;
    }

    if (movimientoEnEdicion) {
      actualizarMovimiento(movimientoEnEdicion.id, {
        tipo: tipoSeleccionado,
        monto,
        fecha,
        descripcion,
        icono: iconoSeleccionado,
        categoria: nombreCategoria,
        banco: bancoSeleccionado,
      });
    } else if (tipoSeleccionado === 'ingreso') {
      registrarIngreso(
        monto,
        fecha,
        descripcion,
        iconoSeleccionado,
        nombreCategoria,
        bancoSeleccionado
      );
    } else {
      const montoCentavos = Number.isFinite(monto) ? Math.round(monto * 100) : 0;
      const montoConCuatroPorMil =
        cuatroPorMilInput.checked && tipoSeleccionado === 'gasto'
          ? (montoCentavos + calcularCuatroPorMilCentavos(montoCentavos)) / 100
          : monto;
      registrarGasto(
        montoConCuatroPorMil,
        fecha,
        descripcion,
        iconoSeleccionado,
        nombreCategoria,
        bancoSeleccionado
      );
    }

    montoInput.value = '';
    montoInput.style.width = '';
    descripcionInput.value = '';
    cuatroPorMilInput.checked = false;
    iconoSeleccionado = '';
    categoriaSeleccionadaId = '';
    categoriaSeleccionadaNombre = '';
    bancoSeleccionado = '';
    actualizarCampoIcono();
    actualizarCampoBanco();
    actualizarCategoriasActivas();
    actualizarBotonQuitarIcono();
    actualizarMontoDisplay();
    actualizarOpcionCuatroPorMil();
    cerrarDialogoMovimiento();
    renderizar();
    renderizarBancos();
  } catch (error) {
    errorParrafo.textContent = error.message;
  }
});

busquedaInput.addEventListener('input', renderizar);

if (botonFiltrosHistorial) {
  botonFiltrosHistorial.addEventListener('click', alternarPanelFiltrosHistorial);
}

if (botonLimpiarFiltrosHistorial) {
  botonLimpiarFiltrosHistorial.addEventListener('click', limpiarFiltrosHistorial);
}

if (filtrosHistorialActivos) {
  filtrosHistorialActivos.addEventListener('click', (evento) => {
    const quitar = evento.target.closest('[data-quitar-filtro]');

    if (quitar) {
      quitarFiltroHistorial(quitar.dataset.quitarFiltro);
      return;
    }

    if (evento.target.closest('[data-limpiar-filtros]')) {
      limpiarFiltrosHistorial();
    }
  });
}

for (const boton of botonesTipoFiltroHistorial) {
  boton.addEventListener('click', () => {
    filtrosHistorial.tipo = boton.dataset.tipoFiltro || '';
    sincronizarControlesFiltrosHistorial();
    renderizar();
  });
}

if (selectCategoriaHistorial) {
  selectCategoriaHistorial.addEventListener('change', () => {
    filtrosHistorial.categoria = selectCategoriaHistorial.value;
    filtrosHistorial.categoriaNombre = filtrosHistorial.categoria
      ? selectCategoriaHistorial.selectedOptions[0]?.textContent || ''
      : '';
    renderizar();
  });
}

if (selectBancoHistorial) {
  selectBancoHistorial.addEventListener('change', () => {
    filtrosHistorial.banco = selectBancoHistorial.value;
    renderizar();
  });
}

if (fechaDesdeHistorialInput) {
  fechaDesdeHistorialInput.addEventListener('change', () => {
    filtrosHistorial.fechaDesde = fechaDesdeHistorialInput.value;
    renderizar();
  });
}

if (fechaHastaHistorialInput) {
  fechaHastaHistorialInput.addEventListener('change', () => {
    filtrosHistorial.fechaHasta = fechaHastaHistorialInput.value;
    renderizar();
  });
}

if (montoMinHistorialInput) {
  montoMinHistorialInput.addEventListener('input', () => {
    filtrosHistorial.montoMin = montoMinHistorialInput.value;
    renderizar();
  });
}

if (montoMaxHistorialInput) {
  montoMaxHistorialInput.addEventListener('input', () => {
    filtrosHistorial.montoMax = montoMaxHistorialInput.value;
    renderizar();
  });
}

document.addEventListener(
  'gesturestart',
  (evento) => {
    evento.preventDefault();
  },
  { passive: false }
);

document.addEventListener(
  'gesturechange',
  (evento) => {
    evento.preventDefault();
  },
  { passive: false }
);

document.addEventListener(
  'gestureend',
  (evento) => {
    evento.preventDefault();
  },
  { passive: false }
);

statsVolver.addEventListener('click', () => {
  if (origenEstadisticas === 'billetera' && vistaBilleteraAbierta) {
    volverAEstadisticasBilletera();
    return;
  }

  origenEstadisticas = 'inicio';
  mostrarVista('inicio');
});

statsTipoBoton.addEventListener('click', () => {
  statsTipo = statsTipo === 'gasto' ? 'ingreso' : 'gasto';
  renderizarEstadisticas();
});

for (const boton of statsPeriodoBotones) {
  boton.addEventListener('click', () => {
    const periodo = boton.dataset.periodo === 'anio' ? 'anio' : 'mes';

    if (statsPeriodo === periodo) {
      return;
    }

    statsPeriodo = periodo;
    renderizarEstadisticas();
  });
}

for (const boton of statsLineaBotones) {
  boton.addEventListener('click', () => {
    const tipo = boton.dataset.tipo === 'ingreso' ? 'ingreso' : 'gasto';

    if (statsTipo === tipo) {
      return;
    }

    statsTipo = tipo;
    renderizarEstadisticas();
  });
}

botonVerTodo.addEventListener('click', () => mostrarHistorial());
botonVolverInicio.addEventListener('click', () => {
  if (origenHistorial === 'billetera' && vistaBilleteraAbierta) {
    volverAVistaBilletera();
    return;
  }

  const destino = origenHistorial === 'cards' ? 'cards' : 'inicio';
  const scrollRestaurado = scrollTarjetasHistorial;
  origenHistorial = 'inicio';
  scrollTarjetasHistorial = 0;
  restablecerFiltrosHistorial({ limpiarBusqueda: true, cerrarPanel: true });
  mostrarVista(destino);

  if (destino === 'cards') {
    window.scrollTo(0, scrollRestaurado);
  }
});
for (const boton of botonesNavegacion) {
  boton.addEventListener('click', () => {
    mostrarVista(boton.dataset.vista);
  });
}


/* ============================================================
   Metas de ahorro / apartados (globales con aportes por banco)
   ============================================================ */

const SVG_META_OBJETIVO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"></circle></svg>';

function actualizarResumenMetasBilletera(banco) {
  if (!banco) {
    return;
  }

  if (billeteraApartado) {
    billeteraApartado.textContent = formatearMonto(totalApartadoCentavosBanco(banco) / 100);
  }

  if (billeteraDisponible) {
    billeteraDisponible.textContent = formatearMonto(saldoDisponibleCentavosBanco(banco) / 100);
  }
}

function actualizarIconoSeleccionadoMeta() {
  const icono =
    obtenerIcono(metaIconoSeleccionado) ||
    obtenerIcono(ICONO_META_PREDETERMINADO) ||
    ICONOS[0];

  if (!icono) {
    return;
  }

  metaIconoSeleccionado = icono.id;

  if (metaIconoPreview) {
    metaIconoPreview.innerHTML = icono.svg;
  }
  if (metaIconoNombre) {
    metaIconoNombre.textContent = icono.nombre;
  }
  if (metaIconoCategoria) {
    metaIconoCategoria.textContent = icono.categoria;
  }
  if (metaIconoBoton) {
    metaIconoBoton.setAttribute('aria-label', `Ícono seleccionado: ${icono.nombre}. Cambiar ícono`);
  }
}

function renderizarIconosMeta(consulta = '') {
  if (!metaIconosGrid) {
    return;
  }

  const consultaNormalizada = normalizarTexto(consulta);
  const filtrados = ICONOS.filter(
    (icono) =>
      !consultaNormalizada ||
      normalizarTexto(`${icono.nombre} ${icono.categoria}`).includes(consultaNormalizada)
  );

  metaIconosGrid.innerHTML = '';
  const fragmento = document.createDocumentFragment();

  for (const icono of filtrados) {
    const boton = document.createElement('button');
    const seleccionado = icono.id === metaIconoSeleccionado;
    boton.type = 'button';
    boton.className = 'meta-icono-opcion';
    boton.classList.toggle('seleccionado', seleccionado);
    boton.dataset.iconoId = icono.id;
    boton.title = `${icono.nombre} · ${icono.categoria}`;
    boton.setAttribute('aria-label', `Elegir ícono ${icono.nombre}`);
    boton.setAttribute('aria-pressed', String(seleccionado));
    boton.innerHTML = icono.svg;
    fragmento.append(boton);
  }

  metaIconosGrid.append(fragmento);
  metaIconosGrid.hidden = filtrados.length === 0;
  if (metaIconosVacio) {
    metaIconosVacio.hidden = filtrados.length > 0;
  }
  metaIconosGrid.scrollTop = 4;
}

function posicionarIconoSeleccionadoMeta() {
  if (!metaIconosGrid) {
    return;
  }

  const seleccionado = metaIconosGrid.querySelector('.meta-icono-opcion.seleccionado');
  if (!seleccionado) {
    return;
  }

  const centro = Math.max(0, (metaIconosGrid.clientHeight - seleccionado.offsetHeight) / 2);
  metaIconosGrid.scrollTop = Math.max(0, seleccionado.offsetTop - centro);
}

function abrirPanelIconosMeta() {
  if (!metaIconosPanel || !metaIconoBoton) {
    return;
  }

  metaIconosPanelAbierto = true;
  metaIconosPanel.hidden = false;
  metaIconoBoton.setAttribute('aria-expanded', 'true');

  if (metaIconosBuscar) {
    metaIconosBuscar.value = '';
  }

  renderizarIconosMeta('');
  posicionarIconoSeleccionadoMeta();
}

function cerrarPanelIconosMeta({ enfocarBoton = true } = {}) {
  if (!metaIconosPanel || !metaIconoBoton) {
    return;
  }

  metaIconosPanelAbierto = false;
  metaIconosPanel.hidden = true;
  metaIconoBoton.setAttribute('aria-expanded', 'false');

  if (enfocarBoton) {
    metaIconoBoton.focus({ preventScroll: true });
  }
}

function alternarPanelIconosMeta() {
  if (metaIconosPanelAbierto) {
    cerrarPanelIconosMeta();
  } else {
    abrirPanelIconosMeta();
  }
}

function seleccionarIconoMeta(iconoId) {
  const icono = obtenerIcono(iconoId);
  if (!icono) {
    return;
  }

  metaIconoSeleccionado = icono.id;
  actualizarIconoSeleccionadoMeta();
  renderizarIconosMeta(metaIconosBuscar ? metaIconosBuscar.value : '');
  cerrarPanelIconosMeta();
}

function crearItemMeta(
  meta,
  { etiqueta = 'div', contextoBanco = '', mostrarDesglose = false, acciones = false } = {}
) {
  const porcentaje = porcentajeMeta(meta);
  const apartado = meta.apartadoCentavos || 0;
  const completada = apartado >= meta.objetivoCentavos;
  const faltanteCentavos = Math.max(0, meta.objetivoCentavos - apartado);

  const item = document.createElement(etiqueta);
  item.className = 'meta-item';
  item.dataset.metaId = meta.id;
  if (completada) {
    item.dataset.completada = 'true';
  }

  const cabecera = document.createElement('div');
  cabecera.className = 'meta-item-cabecera';

  const icono = document.createElement('span');
  icono.className = 'meta-item-icono';
  icono.setAttribute('aria-hidden', 'true');
  const iconoMeta = obtenerIcono(meta.icono) || obtenerIcono(ICONO_META_PREDETERMINADO);
  icono.innerHTML = iconoMeta ? iconoMeta.svg : SVG_META_OBJETIVO;

  const info = document.createElement('div');
  info.className = 'meta-item-info';

  const nombre = document.createElement('span');
  nombre.className = 'meta-item-nombre';
  nombre.textContent = meta.nombre;
  info.append(nombre);

  if (contextoBanco) {
    const contexto = document.createElement('span');
    contexto.className = 'meta-item-contexto-banco';
    contexto.textContent = `Aporte desde este banco: ${formatearMonto(
      obtenerAporteMetaBanco(meta, contextoBanco) / 100
    )}`;
    info.append(contexto);
  }

  const porcentajeEl = document.createElement('span');
  porcentajeEl.className = 'meta-item-porcentaje';
  porcentajeEl.textContent = `${porcentaje}%`;
  cabecera.append(icono, info, porcentajeEl);

  const barra = document.createElement('div');
  barra.className = 'meta-barra';
  barra.setAttribute('role', 'progressbar');
  barra.setAttribute('aria-label', `Progreso de la meta ${meta.nombre}`);
  barra.setAttribute('aria-valuemin', '0');
  barra.setAttribute('aria-valuemax', '100');
  barra.setAttribute('aria-valuenow', String(porcentaje));

  const relleno = document.createElement('span');
  relleno.className = 'meta-barra-relleno';
  relleno.style.width = `${Math.max(0, Math.min(100, porcentaje))}%`;
  barra.append(relleno);

  const pie = document.createElement('div');
  pie.className = 'meta-item-pie';

  const montos = document.createElement('span');
  montos.className = 'meta-item-montos';
  montos.textContent = `${formatearMonto(apartado / 100)} / ${formatearMonto(meta.objetivoCentavos / 100)}`;

  const resto = document.createElement('span');
  resto.className = 'meta-item-resto';
  resto.textContent = completada ? 'Meta completada' : `Faltan ${formatearMonto(faltanteCentavos / 100)}`;
  pie.append(montos, resto);

  item.append(cabecera, barra, pie);

  if (mostrarDesglose) {
    const desglose = document.createElement('div');
    desglose.className = 'meta-item-desglose';
    const aportes = Array.isArray(meta.aportes)
      ? meta.aportes.filter((aporte) => aporte.montoCentavos > 0)
      : [];

    if (!aportes.length) {
      const vacio = document.createElement('span');
      vacio.className = 'meta-sin-aportes';
      vacio.textContent = 'Aún no has apartado dinero en esta meta.';
      desglose.append(vacio);
    } else {
      for (const aporte of aportes) {
        const chip = document.createElement('span');
        chip.className = 'meta-desglose-aporte';
        const banco = document.createElement('span');
        banco.className = 'meta-desglose-banco';
        banco.textContent = nombreVisibleBanco(aporte.banco);
        const monto = document.createElement('strong');
        monto.className = 'meta-desglose-monto';
        monto.textContent = formatearMonto(aporte.montoCentavos / 100);
        chip.append(banco, monto);
        desglose.append(chip);
      }
    }
    item.append(desglose);
  }

  if (acciones) {
    let puedeApartar;
    if (contextoBanco) {
      puedeApartar = faltanteCentavos > 0 && saldoDisponibleCentavosBanco(contextoBanco) > 0;
    } else {
      puedeApartar =
        faltanteCentavos > 0 &&
        obtenerBancosActivos().some((banco) => saldoDisponibleCentavosBanco(banco) > 0);
    }
    const aporteContexto = contextoBanco ? obtenerAporteMetaBanco(meta, contextoBanco) : apartado;

    const contenedorAcciones = document.createElement('div');
    contenedorAcciones.className = 'meta-item-acciones';

    const botonApartar = document.createElement('button');
    botonApartar.type = 'button';
    botonApartar.className = 'meta-btn-accion meta-btn-apartar';
    botonApartar.dataset.accionMeta = 'apartar';
    botonApartar.dataset.metaId = meta.id;
    botonApartar.textContent = 'Apartar';
    botonApartar.disabled = !puedeApartar;

    const botonDevolver = document.createElement('button');
    botonDevolver.type = 'button';
    botonDevolver.className = 'meta-btn-accion meta-btn-devolver';
    botonDevolver.dataset.accionMeta = 'devolver';
    botonDevolver.dataset.metaId = meta.id;
    botonDevolver.textContent = 'Devolver';
    botonDevolver.disabled = aporteContexto <= 0;

    const botonDetalle = document.createElement('button');
    botonDetalle.type = 'button';
    botonDetalle.className = 'meta-btn-accion meta-btn-detalle';
    botonDetalle.dataset.accionMeta = 'detalle';
    botonDetalle.dataset.metaId = meta.id;
    botonDetalle.textContent = 'Detalle';

    contenedorAcciones.append(botonApartar, botonDevolver, botonDetalle);
    item.append(contenedorAcciones);
  }

  return item;
}

function renderizarMetasInicio() {
  if (!metasInicio) {
    return;
  }

  const metas = obtenerMetas();
  const hayMetas = metas.length > 0;

  metasInicio.hidden = false;
  metasInicioLista.innerHTML = '';
  metasInicioLista.hidden = !hayMetas;
  if (metasInicioVacio) {
    metasInicioVacio.hidden = hayMetas;
  }

  if (!hayMetas) {
    metasInicioResumen.textContent = '';
    return;
  }

  metasInicioResumen.textContent = `${metas.length} ${metas.length === 1 ? 'meta' : 'metas'}`;

  for (const meta of metas) {
    metasInicioLista.append(crearItemMeta(meta, { mostrarDesglose: true, acciones: true }));
  }
}

function refrescarInterfazMetas() {
  renderizarBancos();
  renderizar();

  if (vistaBilleteraAbierta && bancoBilleteraAbierta) {
    renderizarMetasBilletera(bancoBilleteraAbierta);
  }
}

function renderizarMetasBilletera(banco) {
  if (!billeteraMetasLista) {
    return;
  }

  actualizarResumenMetasBilletera(banco);

  const metas = obtenerMetasBanco(banco);
  const hayMetas = metas.length > 0;
  billeteraMetasLista.innerHTML = '';
  billeteraMetasLista.hidden = !hayMetas;
  billeteraMetasVacio.hidden = hayMetas;

  for (const meta of metas) {
    billeteraMetasLista.append(crearItemMeta(meta, { contextoBanco: banco, acciones: true }));
  }
}

function enfocarMetaDespuesDeCambio(metaId, selectorPreferido = '[data-accion-meta="detalle"]') {
  const contenedor = vistaBilleteraAbierta ? billeteraMetasLista : metasInicioLista;
  if (contenedor && metaId) {
    const item = contenedor.querySelector(`.meta-item[data-meta-id="${CSS.escape(metaId)}"]`);
    const boton = item ? item.querySelector(selectorPreferido) : null;
    if (boton && !boton.disabled) {
      boton.focus({ preventScroll: true });
      return;
    }
    const detalle = item ? item.querySelector('[data-accion-meta="detalle"]') : null;
    if (detalle) {
      detalle.focus({ preventScroll: true });
      return;
    }
  }

  if (vistaBilleteraAbierta) {
    if (botonCerrarBilletera) {
      botonCerrarBilletera.focus({ preventScroll: true });
    }
  } else if (botonNuevaMetaInicio) {
    botonNuevaMetaInicio.focus({ preventScroll: true });
  }
}

function abrirDialogoMeta(metaId = '') {
  const meta = metaId ? obtenerMeta(metaId) : null;
  if (metaId && !meta) {
    refrescarInterfazMetas();
    return;
  }

  metaEditandoId = meta ? meta.id : '';
  metaTitulo.textContent = meta ? 'Editar meta' : 'Nueva meta';
  botonGuardarMeta.textContent = meta ? 'Guardar cambios' : 'Crear meta';
  metaBancoContexto.textContent = meta
    ? 'Ajusta el nombre, el ícono o el monto objetivo. Los aportes por banco se conservan.'
    : 'Define tu meta y luego aparta dinero desde cualquier banco.';
  metaNombre.value = meta ? meta.nombre : '';
  metaObjetivo.value = meta ? formatearMontoEditable(String(meta.objetivoCentavos)) : '';
  metaObjetivoAyuda.textContent = meta && meta.apartadoCentavos > 0
    ? `Ya tienes apartado ${formatearMonto(meta.apartadoCentavos / 100)}. El objetivo no puede ser menor que ese monto.`
    : 'Escribe el monto total que quieres reunir.';
  errorMeta.textContent = '';
  metaIconoSeleccionado =
    meta && obtenerIcono(meta.icono) ? meta.icono : ICONO_META_PREDETERMINADO;
  actualizarIconoSeleccionadoMeta();
  cerrarPanelIconosMeta({ enfocarBoton: false });
  if (metaIconosBuscar) {
    metaIconosBuscar.value = '';
  }
  renderizarIconosMeta('');

  dialogoMeta.classList.remove('cerrando');
  dialogoMeta.showModal();
  metaNombre.focus({ preventScroll: true });
}

function cerrarDialogoMeta() {
  cerrarDialogoAnimado(dialogoMeta);
}

function confirmarMeta() {
  if (dialogoMeta.classList.contains('cerrando')) {
    return;
  }

  errorMeta.textContent = '';
  let campoEnfocar = metaNombre;

  try {
    const textoObjetivo = metaObjetivo.value.trim();
    if (!textoObjetivo) {
      campoEnfocar = metaObjetivo;
      throw new Error('Escribe el monto objetivo de la meta.');
    }

    const monto = Number(textoObjetivo.replace(/\./g, '').replace(',', '.'));
    const objetivoCentavos = Number.isFinite(monto) ? Math.round(monto * 100) : 0;

    if (objetivoCentavos <= 0) {
      campoEnfocar = metaObjetivo;
      throw new Error('El monto objetivo debe ser mayor que cero.');
    }

    if (objetivoCentavos > LIMITE_MONTO_META * 100) {
      campoEnfocar = metaObjetivo;
      throw new Error('El monto objetivo no puede superar 900.000.000.');
    }

    campoEnfocar = metaNombre;
    let metaGuardada = null;
    if (metaEditandoId) {
      metaGuardada = actualizarMeta(metaEditandoId, {
        nombre: metaNombre.value,
        objetivoCentavos,
        icono: metaIconoSeleccionado,
      });
    } else {
      metaGuardada = crearMeta({
        nombre: metaNombre.value,
        objetivoCentavos,
        icono: metaIconoSeleccionado,
      });
    }

    const metaIdFinal = metaGuardada ? metaGuardada.id : '';

    cerrarDialogoAnimado(dialogoMeta, {
      alCerrar: () => {
        refrescarInterfazMetas();
        enfocarMetaDespuesDeCambio(metaIdFinal);
      },
    });
  } catch (error) {
    errorMeta.textContent = error.message;
    if (campoEnfocar) {
      campoEnfocar.focus({ preventScroll: true });
    }
  }
}

function obtenerMaximoMetaMovimiento() {
  const meta = metaMovimientoId ? obtenerMeta(metaMovimientoId) : null;
  const banco = metaMovimientoBanco ? metaMovimientoBanco.value : '';
  if (!meta || !banco) {
    return 0;
  }

  if (metaMovimientoTipo === 'devolver') {
    return obtenerAporteMetaBanco(meta, banco);
  }

  const faltante = Math.max(0, meta.objetivoCentavos - meta.apartadoCentavos);
  return Math.max(0, Math.min(faltante, saldoDisponibleCentavosBanco(banco)));
}

function actualizarResumenMovimientoMeta() {
  const meta = metaMovimientoId ? obtenerMeta(metaMovimientoId) : null;
  const banco = metaMovimientoBanco ? metaMovimientoBanco.value : '';
  if (!meta || !banco) {
    return;
  }

  const esDevolver = metaMovimientoTipo === 'devolver';
  const nombreBanco = nombreVisibleBanco(banco);
  const aporteBanco = obtenerAporteMetaBanco(meta, banco);
  const disponible = saldoDisponibleCentavosBanco(banco);
  const faltante = Math.max(0, meta.objetivoCentavos - meta.apartadoCentavos);
  const maximo = esDevolver ? aporteBanco : Math.max(0, Math.min(faltante, disponible));

  metaMovimientoBancoEtiqueta.textContent = esDevolver ? 'Banco a devolver' : 'Banco de origen';
  metaMovimientoDetalle.textContent = esDevolver
    ? `Meta "${meta.nombre}": tienes ${formatearMonto(meta.apartadoCentavos / 100)} apartados. Desde ${nombreBanco} tienes ${formatearMonto(aporteBanco / 100)}.`
    : `Meta "${meta.nombre}": faltan ${formatearMonto(faltante / 100)}. En ${nombreBanco} tienes ${formatearMonto(disponible / 100)} disponibles.`;
  metaMovimientoAyuda.textContent = esDevolver
    ? `Máximo a devolver: ${formatearMonto(maximo / 100)}. El dinero volverá al saldo disponible de ${nombreBanco}.`
    : `Máximo a apartar: ${formatearMonto(maximo / 100)}.`;
}

function abrirDialogoMetaMovimiento(metaId, tipo = 'apartar', bancoPreferido = '') {
  const meta = obtenerMeta(metaId);
  if (!meta || !metaMovimientoBanco) {
    return;
  }

  const esDevolver = tipo === 'devolver';
  const opciones = [];

  if (esDevolver) {
    for (const aporte of meta.aportes) {
      if (aporte.montoCentavos > 0) {
        opciones.push({ banco: aporte.banco, monto: aporte.montoCentavos });
      }
    }
    opciones.sort((a, b) => b.monto - a.monto);
  } else {
    const faltante = Math.max(0, meta.objetivoCentavos - meta.apartadoCentavos);
    if (faltante <= 0) {
      return;
    }
    for (const banco of obtenerBancosActivos()) {
      const disponible = saldoDisponibleCentavosBanco(banco);
      if (disponible > 0) {
        opciones.push({ banco, monto: disponible });
      }
    }
    opciones.sort((a, b) => b.monto - a.monto);
  }

  if (!opciones.length) {
    return;
  }

  metaMovimientoId = meta.id;
  metaMovimientoTipo = esDevolver ? 'devolver' : 'apartar';
  metaMovimientoBanco.innerHTML = '';
  for (const opcion of opciones) {
    const option = document.createElement('option');
    option.value = opcion.banco;
    option.textContent = esDevolver
      ? `${nombreVisibleBanco(opcion.banco)} · Apartado ${formatearMonto(opcion.monto / 100)}`
      : `${nombreVisibleBanco(opcion.banco)} · Disponible ${formatearMonto(opcion.monto / 100)}`;
    metaMovimientoBanco.append(option);
  }

  const preferido = opciones.some((opcion) => opcion.banco === bancoPreferido)
    ? bancoPreferido
    : opciones[0].banco;
  metaMovimientoBanco.value = preferido;
  metaMovimientoTitulo.textContent = esDevolver ? 'Devolver dinero' : 'Apartar dinero';
  metaMovimientoMontoEtiqueta.textContent = esDevolver ? 'Monto a devolver' : 'Monto a apartar';
  botonConfirmarMetaMovimiento.textContent = esDevolver ? 'Devolver' : 'Apartar';
  metaMovimientoMonto.value = '';
  errorMetaMovimiento.textContent = '';
  actualizarResumenMovimientoMeta();

  dialogoMetaMovimiento.classList.remove('cerrando');
  dialogoMetaMovimiento.showModal();
  metaMovimientoMonto.focus({ preventScroll: true });
}

function cerrarDialogoMetaMovimiento() {
  cerrarDialogoAnimado(dialogoMetaMovimiento);
}

function usarMaximoMetaMovimiento() {
  const maximo = obtenerMaximoMetaMovimiento();
  if (maximo <= 0) {
    return;
  }

  metaMovimientoMonto.value = formatearMontoEditable(String(maximo));
  errorMetaMovimiento.textContent = '';
  metaMovimientoMonto.focus({ preventScroll: true });
}

function confirmarMetaMovimiento() {
  if (dialogoMetaMovimiento.classList.contains('cerrando')) {
    return;
  }

  errorMetaMovimiento.textContent = '';
  let campoEnfocar = metaMovimientoMonto;

  try {
    const texto = metaMovimientoMonto.value.trim();
    if (!texto) {
      throw new Error('Escribe un monto mayor que cero.');
    }

    const monto = Number(texto.replace(/\./g, '').replace(',', '.'));
    const montoCentavos = Number.isFinite(monto) ? Math.round(monto * 100) : 0;
    if (montoCentavos <= 0) {
      throw new Error('Escribe un monto mayor que cero.');
    }

    const meta = obtenerMeta(metaMovimientoId);
    if (!meta) {
      throw new Error('La meta ya no existe.');
    }

    const banco = metaMovimientoBanco ? metaMovimientoBanco.value : '';
    if (!banco) {
      campoEnfocar = metaMovimientoBanco;
      throw new Error('Selecciona un banco.');
    }
    const tipo = metaMovimientoTipo;
    const id = meta.id;

    if (tipo === 'devolver') {
      retirarApartadoMeta(id, banco, montoCentavos);
    } else {
      agregarApartadoMeta(id, banco, montoCentavos);
    }

    cerrarDialogoAnimado(dialogoMetaMovimiento, {
      alCerrar: () => {
        refrescarInterfazMetas();
        enfocarMetaDespuesDeCambio(id, tipo === 'devolver' ? '.meta-btn-devolver' : '.meta-btn-apartar');
      },
    });
  } catch (error) {
    errorMetaMovimiento.textContent = error.message;
    if (campoEnfocar) {
      campoEnfocar.focus({ preventScroll: true });
    }
  }
}

function confirmarEliminarMeta(metaId, { bancoContexto = '', reabrirDetalle = false } = {}) {
  const meta = obtenerMeta(metaId);
  if (!meta) {
    return;
  }

  const tieneApartado = meta.apartadoCentavos > 0;
  const mensaje = tieneApartado
    ? `“${meta.nombre}” se eliminará. El dinero apartado (${formatearMonto(meta.apartadoCentavos / 100)}) volverá a estar disponible en los bancos de origen.`
    : `“${meta.nombre}” se eliminará.`;

  abrirConfirmacionAjustes({
    titulo: '¿Eliminar meta?',
    mensaje,
    textoConfirmar: 'Eliminar',
    claseConfirmar: 'boton-peligro',
    alConfirmar: () => {
      const eliminada = eliminarMeta(meta.id);
      if (!eliminada) {
        return;
      }
      refrescarInterfazMetas();
      enfocarMetaDespuesDeCambio('');
    },
    alCancelar: () => {
      if (reabrirDetalle && obtenerMeta(meta.id)) {
        abrirDialogoMetaDetalle(meta.id, bancoContexto);
      }
    },
  });
}

function renderizarDetalleMeta(meta) {
  if (!meta || !dialogoMetaDetalle) {
    return;
  }

  const porcentaje = porcentajeMeta(meta);
  const apartado = meta.apartadoCentavos || 0;
  const completada = apartado >= meta.objetivoCentavos;
  const faltante = Math.max(0, meta.objetivoCentavos - apartado);

  if (metaDetalleIcono) {
    const icono = obtenerIcono(meta.icono) || obtenerIcono(ICONO_META_PREDETERMINADO);
    metaDetalleIcono.innerHTML = icono ? icono.svg : SVG_META_OBJETIVO;
  }
  if (metaDetalleNombre) {
    metaDetalleNombre.textContent = meta.nombre;
  }
  if (metaDetallePorcentaje) {
    metaDetallePorcentaje.textContent = `${porcentaje}%`;
  }
  if (metaDetalleBarra) {
    metaDetalleBarra.setAttribute('aria-label', `Progreso de la meta ${meta.nombre}`);
    metaDetalleBarra.setAttribute('aria-valuenow', String(porcentaje));
  }
  if (metaDetalleBarraRelleno) {
    metaDetalleBarraRelleno.style.width = `${Math.max(0, Math.min(100, porcentaje))}%`;
  }
  if (metaDetalleMontos) {
    metaDetalleMontos.textContent = `${formatearMonto(apartado / 100)} / ${formatearMonto(meta.objetivoCentavos / 100)}`;
  }
  if (metaDetalleResto) {
    metaDetalleResto.textContent = completada
      ? 'Meta completada'
      : `Faltan ${formatearMonto(faltante / 100)}`;
  }
  if (metaDetalleAportes) {
    metaDetalleAportes.innerHTML = '';
    const aportes = Array.isArray(meta.aportes)
      ? meta.aportes.filter((aporte) => aporte.montoCentavos > 0)
      : [];
    if (!aportes.length) {
      const vacio = document.createElement('p');
      vacio.className = 'meta-detalle-sin-aportes';
      vacio.textContent = 'Todavía no has apartado dinero en esta meta.';
      metaDetalleAportes.append(vacio);
    } else {
      for (const aporte of aportes) {
        const fila = document.createElement('div');
        fila.className = 'meta-detalle-aporte';
        const banco = document.createElement('span');
        banco.className = 'meta-detalle-aporte-banco';
        banco.textContent = nombreVisibleBanco(aporte.banco);
        const monto = document.createElement('strong');
        monto.className = 'meta-detalle-aporte-monto';
        monto.textContent = formatearMonto(aporte.montoCentavos / 100);
        fila.append(banco, monto);
        metaDetalleAportes.append(fila);
      }
    }
  }

  const bancoContexto = metaDetalleBanco;
  const puedeApartar =
    faltante > 0 &&
    (bancoContexto
      ? saldoDisponibleCentavosBanco(bancoContexto) > 0
      : obtenerBancosActivos().some((banco) => saldoDisponibleCentavosBanco(banco) > 0));
  const puedeDevolver = bancoContexto
    ? obtenerAporteMetaBanco(meta, bancoContexto) > 0
    : apartado > 0;

  if (botonMetaDetalleApartar) {
    botonMetaDetalleApartar.disabled = !puedeApartar;
  }
  if (botonMetaDetalleDevolver) {
    botonMetaDetalleDevolver.disabled = !puedeDevolver;
  }
}

function abrirDialogoMetaDetalle(metaId, bancoContexto = '') {
  if (!dialogoMetaDetalle) {
    return;
  }
  const meta = obtenerMeta(metaId);
  if (!meta) {
    refrescarInterfazMetas();
    return;
  }

  metaDetalleId = meta.id;
  metaDetalleBanco = bancoContexto || '';
  const activo = document.activeElement;
  metaDetalleOrigen =
    activo && activo instanceof HTMLElement && activo !== document.body ? activo : null;

  renderizarDetalleMeta(meta);
  dialogoMetaDetalle.classList.remove('cerrando');
  dialogoMetaDetalle.showModal();
  if (metaDetalleTitulo) {
    metaDetalleTitulo.focus({ preventScroll: true });
  }
}

function cerrarDialogoMetaDetalle(alCerrar = null) {
  if (!dialogoMetaDetalle) {
    return;
  }
  if (!dialogoMetaDetalle.open) {
    if (typeof alCerrar === 'function') {
      alCerrar();
    }
    return;
  }

  cerrarDialogoAnimado(dialogoMetaDetalle, {
    alCerrar: () => {
      const origen = metaDetalleOrigen;
      metaDetalleOrigen = null;
      if (origen && document.contains(origen) && typeof origen.focus === 'function') {
        origen.focus({ preventScroll: true });
      }
      if (typeof alCerrar === 'function') {
        alCerrar();
      }
    },
  });
}

function manejarClickAccionMeta(evento) {
  const boton = evento.target.closest('button[data-accion-meta]');
  if (!boton || boton.disabled) {
    return;
  }
  const lista = evento.currentTarget;
  if (!lista || !lista.contains(boton)) {
    return;
  }

  const metaId = boton.dataset.metaId || boton.closest('.meta-item')?.dataset.metaId;
  if (!metaId) {
    return;
  }

  const esBilletera = lista === billeteraMetasLista;
  const bancoContexto = esBilletera ? bancoBilleteraAbierta : '';
  const accion = boton.dataset.accionMeta;
  if (accion === 'apartar' || accion === 'devolver') {
    abrirDialogoMetaMovimiento(metaId, accion, bancoContexto);
  } else if (accion === 'detalle') {
    abrirDialogoMetaDetalle(metaId, bancoContexto);
  }
}

if (metasInicioLista) {
  metasInicioLista.addEventListener('click', manejarClickAccionMeta);
}

if (billeteraMetasLista) {
  billeteraMetasLista.addEventListener('click', manejarClickAccionMeta);
}

if (botonNuevaMetaInicio) {
  botonNuevaMetaInicio.addEventListener('click', () => {
    abrirDialogoMeta();
  });
}

if (formMeta) {
  formMeta.addEventListener('submit', (evento) => {
    evento.preventDefault();
    confirmarMeta();
  });
}

if (botonCancelarMeta) {
  botonCancelarMeta.addEventListener('click', cerrarDialogoMeta);
}

if (dialogoMeta) {
  dialogoMeta.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    if (metaIconosPanelAbierto) {
      cerrarPanelIconosMeta();
      return;
    }
    cerrarDialogoMeta();
  });
  dialogoMeta.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      if (metaIconosPanelAbierto) {
        cerrarPanelIconosMeta();
        return;
      }
      cerrarDialogoMeta();
    }
  });
  dialogoMeta.addEventListener('close', () => {
    dialogoMeta.classList.remove('cerrando');
    if (dialogoMeta.open) {
      return;
    }
    metaEditandoId = '';
    errorMeta.textContent = '';
    metaIconoSeleccionado = ICONO_META_PREDETERMINADO;
    cerrarPanelIconosMeta({ enfocarBoton: false });
    if (metaIconosBuscar) {
      metaIconosBuscar.value = '';
    }
  });
}

if (metaNombre) {
  metaNombre.addEventListener('input', () => {
    errorMeta.textContent = '';
  });
}

if (metaObjetivo) {
  metaObjetivo.addEventListener('input', () => {
    formatearEntradaMontoEditable(metaObjetivo);
    errorMeta.textContent = '';
  });
}

if (metaIconoBoton) {
  metaIconoBoton.addEventListener('click', alternarPanelIconosMeta);
}

if (metaIconosPanel) {
  metaIconosPanel.addEventListener('click', (evento) => {
    const boton =
      evento.target && typeof evento.target.closest === 'function'
        ? evento.target.closest('.meta-icono-opcion')
        : null;
    if (boton && metaIconosPanel.contains(boton) && boton.dataset.iconoId) {
      seleccionarIconoMeta(boton.dataset.iconoId);
    }
  });
}

if (metaIconosBuscar) {
  metaIconosBuscar.addEventListener('input', () => {
    renderizarIconosMeta(metaIconosBuscar.value);
    errorMeta.textContent = '';
  });
  metaIconosBuscar.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
    }
  });
}

if (formMetaMovimiento) {
  formMetaMovimiento.addEventListener('submit', (evento) => {
    evento.preventDefault();
    confirmarMetaMovimiento();
  });
}

if (botonCancelarMetaMovimiento) {
  botonCancelarMetaMovimiento.addEventListener('click', cerrarDialogoMetaMovimiento);
}

if (metaMovimientoBanco) {
  metaMovimientoBanco.addEventListener('change', () => {
    errorMetaMovimiento.textContent = '';
    actualizarResumenMovimientoMeta();
  });
}

if (metaMovimientoMonto) {
  metaMovimientoMonto.addEventListener('input', () => {
    formatearEntradaMontoEditable(metaMovimientoMonto);
    errorMetaMovimiento.textContent = '';
  });
}

if (metaMovimientoMax) {
  metaMovimientoMax.addEventListener('click', usarMaximoMetaMovimiento);
}

if (dialogoMetaMovimiento) {
  dialogoMetaMovimiento.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarDialogoMetaMovimiento();
  });
  dialogoMetaMovimiento.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrarDialogoMetaMovimiento();
    }
  });
  dialogoMetaMovimiento.addEventListener('close', () => {
    dialogoMetaMovimiento.classList.remove('cerrando');
    if (dialogoMetaMovimiento.open) {
      return;
    }
    metaMovimientoId = '';
    metaMovimientoTipo = 'apartar';
    errorMetaMovimiento.textContent = '';
    if (metaMovimientoBanco) {
      metaMovimientoBanco.innerHTML = '';
    }
  });
}

if (botonMetaDetalleCerrar) {
  botonMetaDetalleCerrar.addEventListener('click', () => cerrarDialogoMetaDetalle());
}

if (botonMetaDetalleApartar) {
  botonMetaDetalleApartar.addEventListener('click', () => {
    if (botonMetaDetalleApartar.disabled) {
      return;
    }
    const id = metaDetalleId;
    const banco = metaDetalleBanco;
    if (!id) {
      return;
    }
    cerrarDialogoMetaDetalle(() => abrirDialogoMetaMovimiento(id, 'apartar', banco));
  });
}

if (botonMetaDetalleDevolver) {
  botonMetaDetalleDevolver.addEventListener('click', () => {
    if (botonMetaDetalleDevolver.disabled) {
      return;
    }
    const id = metaDetalleId;
    const banco = metaDetalleBanco;
    if (!id) {
      return;
    }
    cerrarDialogoMetaDetalle(() => abrirDialogoMetaMovimiento(id, 'devolver', banco));
  });
}

if (botonMetaDetalleEditar) {
  botonMetaDetalleEditar.addEventListener('click', () => {
    const id = metaDetalleId;
    if (!id) {
      return;
    }
    cerrarDialogoMetaDetalle(() => abrirDialogoMeta(id));
  });
}

if (botonMetaDetalleEliminar) {
  botonMetaDetalleEliminar.addEventListener('click', () => {
    const id = metaDetalleId;
    const banco = metaDetalleBanco;
    if (!id) {
      return;
    }
    cerrarDialogoMetaDetalle(() =>
      confirmarEliminarMeta(id, { bancoContexto: banco, reabrirDetalle: true })
    );
  });
}

if (dialogoMetaDetalle) {
  dialogoMetaDetalle.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarDialogoMetaDetalle();
  });
  dialogoMetaDetalle.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrarDialogoMetaDetalle();
    }
  });
  dialogoMetaDetalle.addEventListener('close', () => {
    dialogoMetaDetalle.classList.remove('cerrando');
    if (dialogoMetaDetalle.open) {
      return;
    }
    metaDetalleId = '';
    metaDetalleBanco = '';
  });
}

programarActualizacionSaludo();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    actualizarSaludo();
    procesarRecurrentesPendientes();
  }
});

renderizarCategoriasIconos();
actualizarCampoIcono();
actualizarCampoBanco();
renderizarCategoriasPropias();
renderizarBancos();
renderizar();
procesarRecurrentesPendientes();

/* ============================================================
   Ajustes (botón de tuerca de Inicio)
   ============================================================ */

const CLAVES_RESPALDO_AJUSTES = [
  'gastos.v1',
  'gastos.categorias.v1',
  'bancos.saldos.v1',
  'bancos.eliminados.v1',
  'bancos.personalizaciones.v1',
  'bancos.personalizados.v1',
  'perfil.v1',
  'presupuestos.v1',
  'metas.v1',
  'plantillas.v1',
  'recurrentes.v1',
];
const CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES = CLAVES_RESPALDO_AJUSTES.filter(
  (clave) =>
    clave !== 'perfil.v1' &&
    clave !== 'presupuestos.v1' &&
    clave !== 'metas.v1' &&
    clave !== 'plantillas.v1' &&
    clave !== 'recurrentes.v1'
);
const VERSION_RESPALDO_AJUSTES = 1;
const VERSION_APLICACION_AJUSTES = '1.0.3';

const SVG_AJUSTES_LAPIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>';
const SVG_AJUSTES_ELIMINAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M19 6l-1 14H6L5 6"></path><path d="M10 11v6M14 11v6"></path></svg>';
const SVG_AJUSTES_FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 12H5"></path><path d="m12 19-7-7 7-7"></path></svg>';
const SVG_AJUSTES_PAUSA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5v14"></path><path d="M15 5v14"></path></svg>';
const SVG_AJUSTES_REPRODUCIR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7Z"></path></svg>';

const botonAjustes = document.querySelector('#boton-ajustes');
const dialogoAjustes = document.querySelector('#dialogo-ajustes');
const ajustesTitulo = document.querySelector('#ajustes-titulo');
const botonCerrarAjustes = document.querySelector('#cerrar-ajustes');
const ajustesVistaPrincipal = document.querySelector('#ajustes-vista-principal');
const ajustesEditorCategoria = document.querySelector('#ajustes-editor-categoria');
const ajustesCategoriasLista = document.querySelector('#ajustes-categorias-lista');
const ajustesCategoriasVacio = document.querySelector('#ajustes-categorias-vacio');
const botonNuevaCategoriaAjustes = document.querySelector('#ajustes-nueva-categoria');
const botonExportarAjustes = document.querySelector('#ajustes-exportar');
const botonImportarAjustes = document.querySelector('#ajustes-importar');
const ajustesImportarArchivo = document.querySelector('#ajustes-importar-archivo');
const ajustesRespaldoEstado = document.querySelector('#ajustes-respaldo-estado');
const botonExportarExcelAjustes = document.querySelector('#ajustes-exportar-excel');
const ajustesExcelEstado = document.querySelector('#ajustes-excel-estado');
const ajustesVersion = document.querySelector('#ajustes-version');
const botonVolverEditorAjustes = document.querySelector('#ajustes-editor-volver');
const ajustesEditorTitulo = document.querySelector('#ajustes-editor-titulo');
const ajustesCategoriaNombre = document.querySelector('#ajustes-categoria-nombre');
const botonesTipoCategoriaAjustes = document.querySelectorAll('.ajustes-tipo-boton');
const ajustesIconoPreview = document.querySelector('#ajustes-icono-preview');
const ajustesIconoNombre = document.querySelector('#ajustes-icono-nombre');
const ajustesBuscarIcono = document.querySelector('#ajustes-buscar-icono');
const ajustesIconoCategoria = document.querySelector('#ajustes-icono-categoria');
const ajustesIconosGrid = document.querySelector('#ajustes-iconos-grid');
const ajustesIconosVacio = document.querySelector('#ajustes-iconos-vacio');
const ajustesIconosConteo = document.querySelector('#ajustes-iconos-conteo');
const ajustesCategoriaError = document.querySelector('#ajustes-categoria-error');
const botonCancelarCategoriaAjustes = document.querySelector('#ajustes-categoria-cancelar');
const botonGuardarCategoriaAjustes = document.querySelector('#ajustes-categoria-guardar');
const dialogoAjustesConfirmar = document.querySelector('#dialogo-ajustes-confirmar');
const ajustesConfirmarTitulo = document.querySelector('#ajustes-confirmar-titulo');
const ajustesConfirmarMensaje = document.querySelector('#ajustes-confirmar-mensaje');
const ajustesConfirmarAccion = document.querySelector('#ajustes-confirmar-accion');
const ajustesRecordatorioActivo = document.querySelector('#ajustes-recordatorio-activo');
const ajustesRecordatorioHora = document.querySelector('#ajustes-recordatorio-hora');
const ajustesRecordatorioResumen = document.querySelector('#ajustes-recordatorio-resumen');
const botonProbarRecordatorio = document.querySelector('#ajustes-recordatorio-probar');
const botonAbrirAjustesNotificaciones = document.querySelector('#ajustes-recordatorio-abrir-ajustes');
const ajustesRecordatorioMensaje = document.querySelector('#ajustes-recordatorio-mensaje');
const ajustesEditorPresupuestos = document.querySelector('#ajustes-editor-presupuestos');
const ajustesPresupuestosLista = document.querySelector('#ajustes-presupuestos-lista');
const ajustesPresupuestosVacio = document.querySelector('#ajustes-presupuestos-vacio');
const ajustesPresupuestosResumen = document.querySelector('#ajustes-presupuestos-resumen');
const botonConfigurarPresupuestos = document.querySelector('#ajustes-presupuestos-configurar');
const ajustesPresupuestosEstado = document.querySelector('#ajustes-presupuestos-estado');
const ajustesPresupuestosError = document.querySelector('#ajustes-presupuestos-error');
const ajustesPresupuestosTituloEditor = document.querySelector('#ajustes-presupuestos-titulo-editor');
const botonVolverEditorPresupuestos = document.querySelector('#ajustes-presupuestos-volver');
const botonCancelarPresupuestos = document.querySelector('#ajustes-presupuestos-cancelar');
const botonGuardarPresupuestos = document.querySelector('#ajustes-presupuestos-guardar');
const ajustesPlantillasLista = document.querySelector('#ajustes-plantillas-lista');
const ajustesPlantillasVacio = document.querySelector('#ajustes-plantillas-vacio');
const ajustesPlantillasEstado = document.querySelector('#ajustes-plantillas-estado');
const botonNuevaPlantillaAjustes = document.querySelector('#ajustes-nueva-plantilla');
const ajustesRecurrentesLista = document.querySelector('#ajustes-recurrentes-lista');
const ajustesRecurrentesVacio = document.querySelector('#ajustes-recurrentes-vacio');
const ajustesRecurrentesEstado = document.querySelector('#ajustes-recurrentes-estado');
const botonNuevoRecurrenteAjustes = document.querySelector('#ajustes-nuevo-recurrente');

let ajustesCategoriaEditandoId = '';
let ajustesCategoriaTipo = 'gasto';
let ajustesCategoriaIcono = 'utensils';
let ajustesIconosCategoriaActiva = 'Todos';
let ajustesIconosConsulta = '';
let ajustesConfirmacionPendiente = null;
let ajustesRecordatorioPreferencias = obtenerPreferenciasRecordatorio();
let ajustesRecordatorioProcesando = false;
let ajustesRecordatorioPermiso = 'unsupported';

function normalizarTextoAjustes(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/* ---------- Confirmación reutilizable ---------- */

function abrirConfirmacionAjustes({
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  claseConfirmar = 'boton-peligro',
  alConfirmar = null,
  alCancelar = null,
}) {
  ajustesConfirmacionPendiente = { alConfirmar, alCancelar };
  ajustesConfirmarTitulo.textContent = titulo;
  ajustesConfirmarMensaje.textContent = mensaje;
  ajustesConfirmarAccion.textContent = textoConfirmar;
  ajustesConfirmarAccion.className = claseConfirmar;
  dialogoAjustesConfirmar.returnValue = '';
  dialogoAjustesConfirmar.showModal();
}

dialogoAjustesConfirmar.addEventListener('close', () => {
  const pendiente = ajustesConfirmacionPendiente;
  ajustesConfirmacionPendiente = null;

  if (dialogoAjustesConfirmar.returnValue === 'confirmar') {
    if (pendiente && pendiente.alConfirmar) {
      pendiente.alConfirmar();
    }
  } else if (pendiente && pendiente.alCancelar) {
    pendiente.alCancelar();
  }
});

/* ---------- Categorías e iconos ---------- */

function poblarCategoriasIconosAjustes() {
  ajustesIconoCategoria.innerHTML = '';
  const todas = document.createElement('option');
  todas.value = 'Todos';
  todas.textContent = 'Todas';
  ajustesIconoCategoria.append(todas);

  for (const categoria of CATEGORIAS_ICONOS) {
    const opcion = document.createElement('option');
    opcion.value = categoria;
    opcion.textContent = categoria;
    ajustesIconoCategoria.append(opcion);
  }
  ajustesIconoCategoria.value = 'Todos';
}

function renderizarCategoriasAjustes() {
  const categorias = obtenerCategorias();
  ajustesCategoriasLista.innerHTML = '';
  const hayCategorias = categorias.length > 0;
  ajustesCategoriasLista.hidden = !hayCategorias;
  ajustesCategoriasVacio.hidden = hayCategorias;

  for (const categoria of categorias) {
    const icono = obtenerIcono(categoria.icono);
    const item = document.createElement('div');
    item.className = 'ajustes-categoria';
    item.dataset.categoriaId = categoria.id;
    item.setAttribute('role', 'listitem');

    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : '';

    const info = document.createElement('div');
    info.className = 'ajustes-categoria-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-categoria-nombre';
    nombre.textContent = categoria.nombre;

    const tipo = document.createElement('span');
    tipo.className = 'ajustes-categoria-tipo';
    tipo.dataset.tipo = categoria.tipo;
    tipo.textContent = categoria.tipo === 'ingreso' ? 'Ingreso' : 'Gasto';

    info.append(nombre, tipo);

    const acciones = document.createElement('div');
    acciones.className = 'ajustes-categoria-acciones';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'ajustes-btn-icono';
    botonEditar.dataset.accionAjustes = 'editar';
    botonEditar.dataset.categoriaId = categoria.id;
    botonEditar.setAttribute('aria-label', `Editar categoría ${categoria.nombre}`);
    botonEditar.title = 'Editar';
    botonEditar.innerHTML = SVG_AJUSTES_LAPIZ;

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'ajustes-btn-icono ajustes-btn-eliminar';
    botonEliminar.dataset.accionAjustes = 'eliminar';
    botonEliminar.dataset.categoriaId = categoria.id;
    botonEliminar.setAttribute('aria-label', `Eliminar categoría ${categoria.nombre}`);
    botonEliminar.title = 'Eliminar';
    botonEliminar.innerHTML = SVG_AJUSTES_ELIMINAR;

    acciones.append(botonEditar, botonEliminar);
    item.append(iconoContenedor, info, acciones);
    ajustesCategoriasLista.append(item);
  }
}

/* ---------- Plantillas de movimientos ---------- */

function actualizarTextosFormularioMovimiento() {
  const esGasto = tipoSeleccionado === 'gasto';

  if (modoFormulario === 'plantilla') {
    tituloMovimiento.textContent = plantillaEditandoId ? 'Editar plantilla' : 'Nueva plantilla';
    botonAgregar.textContent = plantillaEditandoId ? 'Guardar cambios' : 'Crear plantilla';
  } else if (modoFormulario === 'recurrente') {
    tituloMovimiento.textContent = recurrenteEditandoId ? 'Editar recurrente' : 'Nuevo recurrente';
    botonAgregar.textContent = recurrenteEditandoId ? 'Guardar cambios' : 'Crear recurrente';
  } else {
    const accion = movimientoEnEdicion ? 'Editar' : 'Nuevo';
    tituloMovimiento.textContent = `${accion} ${esGasto ? 'gasto' : 'ingreso'}`;
    botonAgregar.textContent = movimientoEnEdicion ? 'Guardar cambios' : 'Siguiente';
  }

  preguntaMonto.textContent = esGasto
    ? '¿De cuánto fue el gasto?'
    : '¿De cuánto fue el ingreso?';
}

function aplicarModoFormulario() {
  const esPlantilla = modoFormulario === 'plantilla';
  const esRecurrente = modoFormulario === 'recurrente';

  dialogoMovimiento.classList.toggle('modo-plantilla', esPlantilla);
  dialogoMovimiento.classList.toggle('modo-recurrente', esRecurrente);

  if (fechaEtiqueta) {
    fechaEtiqueta.textContent = esRecurrente ? 'Próximo movimiento' : 'Fecha';
  }

  if (descripcionEtiqueta) {
    descripcionEtiqueta.textContent = esPlantilla ? 'Nombre de la plantilla' : 'Descripción';
  }

  if (descripcionInput) {
    descripcionInput.placeholder = esPlantilla ? 'Ej. Pago de internet o Mercado' : 'Opcional';
  }

  if (recurrenteFrecuenciaCampo) {
    recurrenteFrecuenciaCampo.hidden = !esRecurrente;
  }

  actualizarTextosFormularioMovimiento();
  actualizarOpcionCuatroPorMil();
  renderizarPlantillasMovimiento();
}

function renderizarPlantillasMovimiento() {
  if (!plantillasMovimiento || !plantillasMovimientoLista) {
    return;
  }

  const plantillas =
    modoFormulario === 'movimiento' && !movimientoEnEdicion ? obtenerPlantillas() : [];

  plantillasMovimientoLista.innerHTML = '';
  plantillasMovimiento.hidden = plantillas.length === 0;

  for (const plantilla of plantillas) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'plantilla-chip';
    boton.dataset.plantillaId = plantilla.id;
    if (plantilla.id === plantillaAplicadaId) {
      boton.classList.add('activa');
    }
    boton.setAttribute('aria-label', `Aplicar plantilla ${plantilla.nombre}`);

    const icono = obtenerIcono(plantilla.icono);
    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'plantilla-chip-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

    const texto = document.createElement('span');
    texto.className = 'plantilla-chip-texto';

    const nombre = document.createElement('span');
    nombre.className = 'plantilla-chip-nombre';
    nombre.textContent = plantilla.nombre;

    const meta = document.createElement('span');
    meta.className = 'plantilla-chip-meta';
    meta.textContent = `${plantilla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'} · ${formatearMonto(plantilla.monto)}`;

    texto.append(nombre, meta);
    boton.append(iconoContenedor, texto);
    plantillasMovimientoLista.append(boton);
  }
}

function aplicarPlantillaMovimiento(id) {
  if (modoFormulario !== 'movimiento' || movimientoEnEdicion) {
    return;
  }

  const plantilla = obtenerPlantilla(id);
  if (!plantilla) {
    return;
  }

  seleccionarTipo(plantilla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
  const montoCentavos = Number.isFinite(Number(plantilla.monto))
    ? Math.max(0, Math.round(Number(plantilla.monto) * 100))
    : 0;
  montoInput.value = formatearMontoEditable(String(montoCentavos));
  montoInput.style.width = '';
  descripcionInput.value = plantilla.nombre;
  precargarCategoriaMovimiento(plantilla);
  bancoSeleccionado =
    esBancoValido(plantilla.banco) && obtenerBancosActivos().includes(plantilla.banco)
      ? plantilla.banco
      : '';
  actualizarCampoBanco();
  if (cuatroPorMilInput) {
    cuatroPorMilInput.checked = false;
  }
  plantillaAplicadaId = plantilla.id;
  actualizarMontoDisplay();
  ajustarTamanoMonto();
  actualizarOpcionCuatroPorMil();
  renderizarPlantillasMovimiento();
  errorParrafo.textContent = '';
}

function mostrarEstadoPlantillasAjustes(texto = '', esError = false) {
  if (!ajustesPlantillasEstado) {
    return;
  }
  ajustesPlantillasEstado.textContent = texto;
  ajustesPlantillasEstado.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function mostrarEstadoRecurrentesAjustes(texto = '', esError = false) {
  if (!ajustesRecurrentesEstado) {
    return;
  }
  ajustesRecurrentesEstado.textContent = texto;
  ajustesRecurrentesEstado.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function renderizarPlantillasAjustes() {
  if (!ajustesPlantillasLista || !ajustesPlantillasVacio) {
    return;
  }

  const plantillas = obtenerPlantillas();
  ajustesPlantillasLista.innerHTML = '';
  const hayPlantillas = plantillas.length > 0;
  ajustesPlantillasLista.hidden = !hayPlantillas;
  ajustesPlantillasVacio.hidden = hayPlantillas;

  for (const plantilla of plantillas) {
    const icono = obtenerIcono(plantilla.icono);
    const item = document.createElement('div');
    item.className = 'ajustes-categoria ajustes-plantilla';
    item.dataset.plantillaId = plantilla.id;
    item.setAttribute('role', 'listitem');

    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

    const info = document.createElement('div');
    info.className = 'ajustes-categoria-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-categoria-nombre';
    nombre.textContent = plantilla.nombre;

    const meta = document.createElement('span');
    meta.className = 'ajustes-item-meta';
    const partesMeta = [
      plantilla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto',
      formatearMonto(plantilla.monto),
      nombreVisibleBanco(plantilla.banco),
    ];
    if (plantilla.categoria) {
      partesMeta.push(plantilla.categoria);
    }
    meta.textContent = partesMeta.join(' · ');

    info.append(nombre, meta);

    const acciones = document.createElement('div');
    acciones.className = 'ajustes-categoria-acciones';

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'ajustes-btn-icono';
    botonEditar.dataset.accionPlantilla = 'editar';
    botonEditar.dataset.plantillaId = plantilla.id;
    botonEditar.setAttribute('aria-label', `Editar plantilla ${plantilla.nombre}`);
    botonEditar.title = 'Editar';
    botonEditar.innerHTML = SVG_AJUSTES_LAPIZ;

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'ajustes-btn-icono ajustes-btn-eliminar';
    botonEliminar.dataset.accionPlantilla = 'eliminar';
    botonEliminar.dataset.plantillaId = plantilla.id;
    botonEliminar.setAttribute('aria-label', `Eliminar plantilla ${plantilla.nombre}`);
    botonEliminar.title = 'Eliminar';
    botonEliminar.innerHTML = SVG_AJUSTES_ELIMINAR;

    acciones.append(botonEditar, botonEliminar);
    item.append(iconoContenedor, info, acciones);
    ajustesPlantillasLista.append(item);
  }
}

function abrirEditorPlantilla(id = '') {
  const plantilla = id ? obtenerPlantilla(id) : null;
  if (id && !plantilla) {
    mostrarEstadoPlantillasAjustes('La plantilla ya no existe.', true);
    renderizarPlantillasAjustes();
    return;
  }

  modoFormulario = 'plantilla';
  plantillaEditandoId = plantilla ? plantilla.id : '';
  recurrenteEditandoId = '';
  plantillaAplicadaId = '';
  movimientoEnEdicion = null;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();

  if (plantilla) {
    seleccionarTipo(plantilla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
    const montoCentavos = Number.isFinite(Number(plantilla.monto))
      ? Math.max(0, Math.round(Number(plantilla.monto) * 100))
      : 0;
    montoInput.value = formatearMontoEditable(String(montoCentavos));
    montoInput.style.width = '';
    actualizarMontoDisplay();
    ajustarTamanoMonto();
    descripcionInput.value = plantilla.nombre;
    precargarCategoriaMovimiento(plantilla);
    bancoSeleccionado = esBancoValido(plantilla.banco) ? plantilla.banco : '';
    actualizarCampoBanco();
  }

  aplicarModoFormulario();
  errorParrafo.textContent = '';
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.showModal();
}

function nombreVisibleRecurrente(regla) {
  const nombre = typeof regla.nombre === 'string' ? regla.nombre.trim() : '';
  if (nombre) {
    return nombre;
  }
  const categoria = typeof regla.categoria === 'string' ? regla.categoria.trim() : '';
  if (categoria) {
    return categoria;
  }
  return regla.tipo === 'ingreso' ? 'Ingreso recurrente' : 'Gasto recurrente';
}

function frecuenciaTextoRecurrente(frecuencia) {
  if (frecuencia === 'semanal') {
    return 'Semanal';
  }
  if (frecuencia === 'quincenal') {
    return 'Quincenal';
  }
  return 'Mensual';
}

function formatearFechaCortaRecurrente(fechaISO) {
  const partes = String(fechaISO || '').split('-');
  if (partes.length !== 3) {
    return fechaISO || '';
  }
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function estadoRecurrente(regla) {
  if (!regla.activo) {
    return 'pausado';
  }
  return regla.proximaFecha <= hoyComoInput() ? 'pendiente' : 'activo';
}

function renderizarRecurrentesAjustes() {
  if (!ajustesRecurrentesLista || !ajustesRecurrentesVacio) {
    return;
  }

  const reglas = obtenerRecurrentes();
  ajustesRecurrentesLista.innerHTML = '';
  const hayReglas = reglas.length > 0;
  ajustesRecurrentesLista.hidden = !hayReglas;
  ajustesRecurrentesVacio.hidden = hayReglas;

  for (const regla of reglas) {
    const nombreRegla = nombreVisibleRecurrente(regla);
    const estado = estadoRecurrente(regla);
    const icono = obtenerIcono(regla.icono);

    const item = document.createElement('div');
    item.className = 'ajustes-categoria ajustes-recurrente';
    item.dataset.recurrenteId = regla.id;
    item.dataset.estado = estado;
    item.setAttribute('role', 'listitem');

    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : SVG_ICONO_VACIO;

    const info = document.createElement('div');
    info.className = 'ajustes-categoria-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-categoria-nombre';
    nombre.textContent = nombreRegla;

    const meta = document.createElement('span');
    meta.className = 'ajustes-item-meta ajustes-recurrente-meta';
    meta.dataset.estado = estado;

    const linea1 = document.createElement('span');
    linea1.className = 'ajustes-recurrente-linea';
    linea1.textContent = `${regla.tipo === 'ingreso' ? 'Ingreso' : 'Gasto'} · ${formatearMonto(regla.monto)}`;

    const linea2 = document.createElement('span');
    linea2.className = 'ajustes-recurrente-linea';
    let estadoTexto = 'Pausado';
    if (estado === 'pendiente') {
      estadoTexto = 'Pendiente';
    } else if (estado === 'activo') {
      estadoTexto = formatearFechaCortaRecurrente(regla.proximaFecha);
    }
    linea2.textContent = `${frecuenciaTextoRecurrente(regla.frecuencia)} · ${estadoTexto}`;

    meta.append(linea1, linea2);

    info.append(nombre, meta);

    const acciones = document.createElement('div');
    acciones.className = 'ajustes-categoria-acciones';

    const botonEstado = document.createElement('button');
    botonEstado.type = 'button';
    botonEstado.className = 'ajustes-btn-icono';
    botonEstado.dataset.accionRecurrente = 'estado';
    botonEstado.dataset.recurrenteId = regla.id;
    botonEstado.setAttribute(
      'aria-label',
      regla.activo ? `Pausar recurrente ${nombreRegla}` : `Reanudar recurrente ${nombreRegla}`
    );
    botonEstado.title = regla.activo ? 'Pausar' : 'Reanudar';
    botonEstado.innerHTML = regla.activo ? SVG_AJUSTES_PAUSA : SVG_AJUSTES_REPRODUCIR;

    const botonEditar = document.createElement('button');
    botonEditar.type = 'button';
    botonEditar.className = 'ajustes-btn-icono';
    botonEditar.dataset.accionRecurrente = 'editar';
    botonEditar.dataset.recurrenteId = regla.id;
    botonEditar.setAttribute('aria-label', `Editar recurrente ${nombreRegla}`);
    botonEditar.title = 'Editar';
    botonEditar.innerHTML = SVG_AJUSTES_LAPIZ;

    const botonEliminar = document.createElement('button');
    botonEliminar.type = 'button';
    botonEliminar.className = 'ajustes-btn-icono ajustes-btn-eliminar';
    botonEliminar.dataset.accionRecurrente = 'eliminar';
    botonEliminar.dataset.recurrenteId = regla.id;
    botonEliminar.setAttribute('aria-label', `Eliminar recurrente ${nombreRegla}`);
    botonEliminar.title = 'Eliminar';
    botonEliminar.innerHTML = SVG_AJUSTES_ELIMINAR;

    acciones.append(botonEstado, botonEditar, botonEliminar);
    item.append(iconoContenedor, info, acciones);
    ajustesRecurrentesLista.append(item);
  }
}

function abrirEditorRecurrente(id = '') {
  const regla = id ? obtenerRecurrente(id) : null;
  if (id && !regla) {
    mostrarEstadoRecurrentesAjustes('El movimiento recurrente ya no existe.', true);
    renderizarRecurrentesAjustes();
    return;
  }

  modoFormulario = 'recurrente';
  recurrenteEditandoId = regla ? regla.id : '';
  plantillaEditandoId = '';
  plantillaAplicadaId = '';
  movimientoEnEdicion = null;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();

  if (regla) {
    seleccionarTipo(regla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
    const montoCentavos = Number.isFinite(Number(regla.monto))
      ? Math.max(0, Math.round(Number(regla.monto) * 100))
      : 0;
    montoInput.value = formatearMontoEditable(String(montoCentavos));
    montoInput.style.width = '';
    actualizarMontoDisplay();
    ajustarTamanoMonto();
    descripcionInput.value = regla.nombre || '';
    precargarCategoriaMovimiento(regla);
    bancoSeleccionado = esBancoValido(regla.banco) ? regla.banco : '';
    actualizarCampoBanco();
    fechaInput.value = regla.proximaFecha || hoyComoInput();
    if (recurrenteFrecuencia) {
      recurrenteFrecuencia.value = regla.frecuencia || 'mensual';
    }
  }

  aplicarModoFormulario();
  errorParrafo.textContent = '';
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.showModal();
}

function procesarRecurrentesPendientes() {
  if (procesandoRecurrentes) {
    return 0;
  }

  procesandoRecurrentes = true;
  let creados = 0;

  try {
    const hoy = hoyComoInput();
    const reglas = obtenerRecurrentes();
    const bancosActivos = obtenerBancosActivos();

    for (const reglaInicial of reglas) {
      let regla = reglaInicial;
      let vueltas = 0;

      while (
        regla &&
        regla.activo &&
        regla.proximaFecha <= hoy &&
        vueltas < 60
      ) {
        if (!bancosActivos.includes(regla.banco)) {
          break;
        }

        vueltas += 1;

        try {
          const fecha = fechaLocalDesdeInput(regla.proximaFecha);
          if (regla.tipo === 'ingreso') {
            registrarIngreso(
              regla.monto,
              fecha,
              regla.nombre,
              regla.icono,
              regla.categoria,
              regla.banco
            );
          } else {
            registrarGasto(
              regla.monto,
              fecha,
              regla.nombre,
              regla.icono,
              regla.categoria,
              regla.banco
            );
          }
        } catch (error) {
          break;
        }

        try {
          const actualizada = avanzarRecurrente(regla.id);
          if (!actualizada) {
            break;
          }
          regla = actualizada;
          creados += 1;
        } catch (error) {
          break;
        }
      }
    }

    if (creados > 0) {
      renderizarBancos();
      renderizar();
    }
  } catch (error) {
    // No se interrumpe la app si una regla no se puede procesar.
  } finally {
    procesandoRecurrentes = false;
  }

  return creados;
}

function actualizarTipoCategoriaAjustes() {
  for (const boton of botonesTipoCategoriaAjustes) {
    const activo = boton.dataset.tipo === ajustesCategoriaTipo;
    boton.classList.toggle('activo', activo);
    boton.setAttribute('aria-pressed', String(activo));
  }
}

function actualizarIconoSeleccionadoAjustes() {
  const icono = obtenerIcono(ajustesCategoriaIcono) || obtenerIcono('utensils');
  ajustesIconoPreview.innerHTML = icono ? icono.svg : '';
  ajustesIconoNombre.textContent = icono
    ? `${icono.nombre} · ${icono.categoria}`
    : 'Elige un ícono';
}

function renderizarIconosAjustes() {
  const consulta = normalizarTextoAjustes(ajustesIconosConsulta);
  const filtrados = ICONOS.filter((icono) => {
    if (ajustesIconosCategoriaActiva !== 'Todos' && icono.categoria !== ajustesIconosCategoriaActiva) {
      return false;
    }
    if (!consulta) {
      return true;
    }
    return normalizarTextoAjustes(`${icono.nombre} ${icono.categoria}`).includes(consulta);
  });

  ajustesIconosGrid.innerHTML = '';
  const fragmento = document.createDocumentFragment();

  for (const icono of filtrados) {
    const boton = document.createElement('button');
    const seleccionado = icono.id === ajustesCategoriaIcono;
    boton.type = 'button';
    boton.className = 'ajustes-icono-opcion';
    boton.classList.toggle('seleccionado', seleccionado);
    boton.dataset.iconoId = icono.id;
    boton.title = `${icono.nombre} · ${icono.categoria}`;
    boton.setAttribute('aria-label', `Elegir ícono ${icono.nombre}`);
    boton.setAttribute('aria-pressed', String(seleccionado));
    boton.innerHTML = icono.svg;
    fragmento.append(boton);
  }

  ajustesIconosGrid.append(fragmento);
  ajustesIconosGrid.hidden = filtrados.length === 0;
  ajustesIconosGrid.scrollTop = 4;
  ajustesIconosVacio.hidden = filtrados.length > 0;
  ajustesIconosConteo.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'ícono' : 'íconos'}`;
}

function abrirEditorCategoriaAjustes(categoriaId = '') {
  let categoria = null;

  if (categoriaId) {
    categoria = obtenerCategoria(categoriaId);
    if (!categoria) {
      renderizarCategoriasAjustes();
      return;
    }
  }

  ajustesCategoriaEditandoId = categoria ? categoria.id : '';
  ajustesCategoriaTipo = categoria ? categoria.tipo : 'gasto';
  ajustesCategoriaIcono = categoria ? categoria.icono : 'utensils';
  ajustesIconosCategoriaActiva = 'Todos';
  ajustesIconosConsulta = '';

  ajustesEditorTitulo.textContent = categoria ? 'Editar categoría' : 'Nueva categoría';
  ajustesCategoriaNombre.value = categoria ? categoria.nombre : '';
  ajustesBuscarIcono.value = '';
  ajustesIconoCategoria.value = 'Todos';
  ajustesCategoriaError.textContent = '';

  actualizarTipoCategoriaAjustes();
  actualizarIconoSeleccionadoAjustes();
  renderizarIconosAjustes();

  ajustesVistaPrincipal.hidden = true;
  ajustesEditorCategoria.hidden = false;
  dialogoAjustes.scrollTop = 0;

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    ajustesCategoriaNombre.focus({ preventScroll: true });
  } else {
    ajustesEditorTitulo.focus({ preventScroll: true });
  }
}

function cerrarEditorCategoriaAjustes() {
  ajustesEditorCategoria.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesCategoriaError.textContent = '';
  ajustesCategoriaEditandoId = '';
  dialogoAjustes.scrollTop = 0;
}

function guardarCategoriaAjustes() {
  ajustesCategoriaError.textContent = '';

  try {
    const categoriaAnterior = ajustesCategoriaEditandoId
      ? obtenerCategoria(ajustesCategoriaEditandoId)
      : null;

    if (ajustesCategoriaEditandoId) {
      const actualizada = actualizarCategoria(ajustesCategoriaEditandoId, {
        nombre: ajustesCategoriaNombre.value,
        icono: ajustesCategoriaIcono,
        tipo: ajustesCategoriaTipo,
      });

      if (categoriaAnterior && categoriaAnterior.tipo === 'gasto') {
        if (actualizada.tipo === 'gasto') {
          migrarPresupuestoCategoria(categoriaAnterior.nombre, actualizada.nombre);
        } else {
          eliminarPresupuestoCategoria(categoriaAnterior.nombre);
        }
      }
    } else {
      guardarCategoria({
        nombre: ajustesCategoriaNombre.value,
        icono: ajustesCategoriaIcono,
        tipo: ajustesCategoriaTipo,
      });
    }

    cerrarEditorCategoriaAjustes();
    renderizarCategoriasAjustes();

    if (typeof renderizarCategoriasPropias === 'function') {
      renderizarCategoriasPropias();
    }

    renderizarResumenPresupuestosAjustes();
    renderizarPresupuestosInicio();
  } catch (error) {
    ajustesCategoriaError.textContent = error.message;
    ajustesCategoriaNombre.focus({ preventScroll: true });
  }
}

function confirmarEliminarCategoriaAjustes(id) {
  const categoria = obtenerCategoria(id);
  if (!categoria) {
    renderizarCategoriasAjustes();
    return;
  }

  const tipoTexto = categoria.tipo === 'ingreso' ? 'ingreso' : 'gasto';
  abrirConfirmacionAjustes({
    titulo: '¿Eliminar categoría?',
    mensaje: `“${categoria.nombre}” se eliminará de tus categorías de ${tipoTexto}. Los movimientos ya guardados no se modifican.`,
    textoConfirmar: 'Eliminar',
    claseConfirmar: 'boton-peligro',
    alConfirmar: () => {
      const eliminada = eliminarCategoria(id);
      if (eliminada && categoria.tipo === 'gasto') {
        try {
          eliminarPresupuestoCategoria(categoria.nombre);
        } catch (error) {}
      }
      renderizarCategoriasAjustes();
      if (typeof renderizarCategoriasPropias === 'function') {
        renderizarCategoriasPropias();
      }
      renderizarResumenPresupuestosAjustes();
      renderizarPresupuestosInicio();
    },
  });
}

/* ---------- Presupuestos mensuales ---------- */

function mostrarEstadoPresupuestosAjustes(texto = '', esError = false) {
  if (!ajustesPresupuestosEstado) {
    return;
  }

  ajustesPresupuestosEstado.textContent = texto;
  ajustesPresupuestosEstado.classList.toggle(
    'ajustes-estado-error',
    Boolean(esError) && Boolean(texto)
  );
}

function renderizarResumenPresupuestosAjustes() {
  if (!ajustesPresupuestosResumen) {
    return;
  }

  const presupuestos = obtenerPresupuestos();
  const activos = obtenerCategorias('gasto').filter(
    (categoria) => obtenerLimitePresupuesto(categoria.nombre, presupuestos) > 0
  ).length;

  ajustesPresupuestosResumen.textContent =
    activos === 0
      ? 'Sin presupuestos configurados'
      : `${activos} ${activos === 1 ? 'categoría' : 'categorías'} con límite`;
}

function renderizarEditorPresupuestosAjustes() {
  const categorias = obtenerCategorias('gasto');
  const presupuestos = obtenerPresupuestos();
  ajustesPresupuestosLista.innerHTML = '';

  const hayCategorias = categorias.length > 0;
  ajustesPresupuestosLista.hidden = !hayCategorias;
  ajustesPresupuestosVacio.hidden = hayCategorias;

  for (const categoria of categorias) {
    const item = document.createElement('div');
    item.className = 'ajustes-presupuesto';
    item.dataset.categoriaId = categoria.id;
    item.setAttribute('role', 'listitem');

    const icono = obtenerIcono(categoria.icono);
    const iconoContenedor = document.createElement('span');
    iconoContenedor.className = 'ajustes-categoria-icono';
    iconoContenedor.setAttribute('aria-hidden', 'true');
    iconoContenedor.innerHTML = icono ? icono.svg : '';

    const info = document.createElement('div');
    info.className = 'ajustes-presupuesto-info';

    const nombre = document.createElement('span');
    nombre.className = 'ajustes-presupuesto-nombre';
    nombre.textContent = categoria.nombre;

    const ayuda = document.createElement('span');
    ayuda.className = 'ajustes-presupuesto-hint';
    ayuda.textContent = 'Límite mensual';

    info.append(nombre, ayuda);

    const campo = document.createElement('div');
    campo.className = 'ajustes-presupuesto-campo';

    const simbolo = document.createElement('span');
    simbolo.className = 'ajustes-presupuesto-simbolo';
    simbolo.setAttribute('aria-hidden', 'true');
    simbolo.textContent = '$';

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.autocomplete = 'off';
    input.className = 'ajustes-presupuesto-input';
    input.placeholder = 'Sin límite';
    input.dataset.categoriaId = categoria.id;
    input.setAttribute('aria-label', `Límite mensual para ${categoria.nombre}`);

    const limite = obtenerLimitePresupuesto(categoria.nombre, presupuestos);
    if (limite > 0) {
      input.value = formatearMontoEditable(String(Math.round(limite * 100)));
    }

    input.addEventListener('input', () => {
      formatearEntradaMontoInput(input);
      ajustesPresupuestosError.textContent = '';
    });

    campo.append(simbolo, input);
    item.append(iconoContenedor, info, campo);
    ajustesPresupuestosLista.append(item);
  }
}

function abrirEditorPresupuestosAjustes() {
  ajustesVistaPrincipal.hidden = true;
  ajustesEditorCategoria.hidden = true;
  ajustesEditorPresupuestos.hidden = false;
  ajustesPresupuestosError.textContent = '';
  mostrarEstadoPresupuestosAjustes('');
  renderizarEditorPresupuestosAjustes();
  dialogoAjustes.scrollTop = 0;
  ajustesPresupuestosTituloEditor.focus({ preventScroll: true });
}

function volverDeEditorPresupuestosAjustes() {
  ajustesEditorPresupuestos.hidden = true;
  ajustesEditorCategoria.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesPresupuestosError.textContent = '';
  dialogoAjustes.scrollTop = 0;
  botonConfigurarPresupuestos.focus({ preventScroll: true });
}

function guardarPresupuestosAjustes() {
  ajustesPresupuestosError.textContent = '';
  const filas = [...ajustesPresupuestosLista.querySelectorAll('.ajustes-presupuesto')];
  const entradas = [];
  let primerError = '';
  let primerInput = null;

  for (const fila of filas) {
    const input = fila.querySelector('.ajustes-presupuesto-input');
    const categoria = obtenerCategoria(fila.dataset.categoriaId);
    if (!categoria || categoria.tipo !== 'gasto') {
      continue;
    }

    const texto = input.value.trim();
    if (!texto) {
      continue;
    }

    const numero = Number(texto.replace(/\./g, '').replace(',', '.'));
    const centavos = Number.isFinite(numero) ? Math.round(numero * 100) : 0;

    if (centavos <= 0) {
      if (!primerError) {
        primerError = `El límite de «${categoria.nombre}» debe ser mayor que cero.`;
        primerInput = input;
      }
      continue;
    }

    if (centavos > Math.round(LIMITE_MONTO_PRESUPUESTO * 100)) {
      if (!primerError) {
        primerError = `El límite de «${categoria.nombre}» no puede superar $900.000.000,00.`;
        primerInput = input;
      }
      continue;
    }

    entradas.push({ categoria: categoria.nombre, limite: centavos / 100 });
  }

  if (primerError) {
    ajustesPresupuestosError.textContent = primerError;
    primerInput.focus({ preventScroll: true });
    return;
  }

  try {
    guardarPresupuestos(entradas);
    renderizarResumenPresupuestosAjustes();
    renderizarPresupuestosInicio();
    renderizarPresupuestosStats();
    ajustesEditorPresupuestos.hidden = true;
    ajustesVistaPrincipal.hidden = false;
    dialogoAjustes.scrollTop = 0;
    mostrarEstadoPresupuestosAjustes('Presupuestos guardados.');
    botonConfigurarPresupuestos.focus({ preventScroll: true });
  } catch (error) {
    ajustesPresupuestosError.textContent =
      error && error.message ? error.message : 'No se pudieron guardar los presupuestos.';
  }
}

/* ---------- Copia de seguridad ---------- */

function esObjetoPlanoAjustes(valor) {
  return Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);
}

function leerValorRespaldoAjustes(clave) {
  const crudo = localStorage.getItem(clave);
  if (crudo === null) {
    return null;
  }
  try {
    return JSON.parse(crudo);
  } catch (error) {
    return null;
  }
}

function crearRespaldoAjustes() {
  // Fuerza la migración de metas antiguas al formato con aportes por banco.
  obtenerMetas();
  const datos = {};
  for (const clave of CLAVES_RESPALDO_AJUSTES) {
    datos[clave] = leerValorRespaldoAjustes(clave);
  }
  return {
    formato: 'gastos-respaldo',
    version: VERSION_RESPALDO_AJUSTES,
    exportadoEn: new Date().toISOString(),
    datos,
  };
}

function validarRespaldoAjustes(valor) {
  if (!esObjetoPlanoAjustes(valor)) {
    return { ok: false, error: 'El archivo no es un respaldo válido.' };
  }
  if (valor.formato !== 'gastos-respaldo' || valor.version !== VERSION_RESPALDO_AJUSTES) {
    return { ok: false, error: 'El archivo no corresponde a un respaldo compatible de la app.' };
  }
  if (!esObjetoPlanoAjustes(valor.datos)) {
    return { ok: false, error: 'El respaldo no contiene datos válidos.' };
  }

  const reglas = {
    'gastos.v1': 'arreglo',
    'gastos.categorias.v1': 'arreglo',
    'bancos.saldos.v1': 'objeto',
    'bancos.eliminados.v1': 'arreglo',
    'bancos.personalizaciones.v1': 'objeto',
    'bancos.personalizados.v1': 'arreglo',
  };

  for (const clave of CLAVES_RESPALDO_OBLIGATORIAS_AJUSTES) {
    if (!(clave in valor.datos)) {
      return { ok: false, error: 'El respaldo está incompleto: falta una sección de datos.' };
    }
    const dato = valor.datos[clave];
    if (dato === null) {
      continue;
    }
    if (reglas[clave] === 'arreglo' && !Array.isArray(dato)) {
      return { ok: false, error: 'El respaldo tiene movimientos o categorías con formato inválido.' };
    }
    if (reglas[clave] === 'objeto' && !esObjetoPlanoAjustes(dato)) {
      return { ok: false, error: 'El respaldo tiene saldos o bancos con formato inválido.' };
    }
  }

  // El perfil es opcional para mantener compatibilidad con respaldos anteriores.
  if ('perfil.v1' in valor.datos) {
    const perfilRespaldo = valor.datos['perfil.v1'];
    if (perfilRespaldo !== null) {
      if (
        !esObjetoPlanoAjustes(perfilRespaldo) ||
        ('nombre' in perfilRespaldo && typeof perfilRespaldo.nombre !== 'string') ||
        ('foto' in perfilRespaldo && typeof perfilRespaldo.foto !== 'string')
      ) {
        return { ok: false, error: 'El respaldo tiene un perfil con formato inválido.' };
      }
    }
  }

  // Los presupuestos también son opcionales para aceptar respaldos anteriores.
  if ('presupuestos.v1' in valor.datos) {
    const presupuestosRespaldo = valor.datos['presupuestos.v1'];
    if (presupuestosRespaldo !== null) {
      const presupuestosValidos =
        Array.isArray(presupuestosRespaldo) &&
        presupuestosRespaldo.every(
          (entrada) =>
            esObjetoPlanoAjustes(entrada) &&
            typeof entrada.categoria === 'string' &&
            entrada.categoria.trim() !== '' &&
            typeof entrada.limite === 'number' &&
            Number.isFinite(entrada.limite) &&
            entrada.limite > 0 &&
            entrada.limite <= LIMITE_MONTO_PRESUPUESTO
        );

      if (!presupuestosValidos) {
        return { ok: false, error: 'El respaldo tiene presupuestos con formato inválido.' };
      }
    }
  }


  // Las metas de ahorro también son opcionales para aceptar respaldos anteriores.
  if ('metas.v1' in valor.datos) {
    const metasRespaldo = valor.datos['metas.v1'];
    if (metasRespaldo !== null) {
      const metasValidas =
        Array.isArray(metasRespaldo) && metasRespaldo.every((entrada) => esMetaValidaParaRespaldo(entrada));
      if (!metasValidas) {
        return { ok: false, error: 'El respaldo tiene metas de ahorro con formato inválido.' };
      }
    }
  }

  // Las plantillas y los recurrentes también son opcionales para aceptar respaldos anteriores.
  if ('plantillas.v1' in valor.datos) {
    const plantillasRespaldo = valor.datos['plantillas.v1'];
    if (plantillasRespaldo !== null) {
      const plantillasValidas =
        Array.isArray(plantillasRespaldo) &&
        plantillasRespaldo.every((entrada) => esPlantillaValidaParaRespaldo(entrada));
      if (!plantillasValidas) {
        return { ok: false, error: 'El respaldo tiene plantillas con formato inválido.' };
      }
    }
  }

  if ('recurrentes.v1' in valor.datos) {
    const recurrentesRespaldo = valor.datos['recurrentes.v1'];
    if (recurrentesRespaldo !== null) {
      const recurrentesValidos =
        Array.isArray(recurrentesRespaldo) &&
        recurrentesRespaldo.every((entrada) => esRecurrenteValidoParaRespaldo(entrada));
      if (!recurrentesValidos) {
        return { ok: false, error: 'El respaldo tiene movimientos recurrentes con formato inválido.' };
      }
    }
  }

  const movimientos = Array.isArray(valor.datos['gastos.v1']) ? valor.datos['gastos.v1'].length : 0;
  const categorias = Array.isArray(valor.datos['gastos.categorias.v1'])
    ? valor.datos['gastos.categorias.v1'].length
    : 0;
  const personalizados = Array.isArray(valor.datos['bancos.personalizados.v1'])
    ? valor.datos['bancos.personalizados.v1'].length
    : 0;

  return { ok: true, datos: valor.datos, resumen: { movimientos, categorias, personalizados } };
}

function aplicarRespaldoAjustes(datos) {
  for (const clave of CLAVES_RESPALDO_AJUSTES) {
    const valor = datos[clave];
    if (valor === null || valor === undefined) {
      localStorage.removeItem(clave);
    } else {
      localStorage.setItem(clave, JSON.stringify(valor));
    }
  }
}

function mostrarEstadoRespaldoAjustes(texto, esError = false) {
  ajustesRespaldoEstado.textContent = texto;
  ajustesRespaldoEstado.classList.toggle('ajustes-estado-error', Boolean(esError) && Boolean(texto));
}

function esDispositivoIOS() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function descargarRespaldoAjustes(contenido, nombreArchivo) {
  const blob = new Blob([contenido], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.rel = 'noopener';
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportarRespaldoAjustes() {
  try {
    const respaldo = crearRespaldoAjustes();
    const contenido = JSON.stringify(respaldo, null, 2);
    const ahora = new Date();
    const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(
      ahora.getDate()
    ).padStart(2, '0')}`;
    const nombreArchivo = `respaldo-gastos-${fecha}.json`;

    // En iPhone/iPad el anchor con download y blob: no guarda en WKWebView.
    // Se usa la hoja de compartir nativa para ofrecer "Guardar en Archivos".
    if (esDispositivoIOS()) {
      const archivo = new File([contenido], nombreArchivo, { type: 'application/json' });
      const puedeCompartir =
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [archivo] });

      if (puedeCompartir) {
        botonExportarAjustes.disabled = true;
        mostrarEstadoRespaldoAjustes('');
        const compartir = navigator.share({ files: [archivo] });

        Promise.resolve(compartir)
          .then(() => {
            mostrarEstadoRespaldoAjustes('Copia de seguridad exportada.');
          })
          .catch((error) => {
            if (error && error.name === 'AbortError') {
              mostrarEstadoRespaldoAjustes('Exportación cancelada.');
              return;
            }
            mostrarEstadoRespaldoAjustes('No se pudo exportar la copia de seguridad.', true);
          })
          .finally(() => {
            botonExportarAjustes.disabled = false;
          });
        return;
      }

      mostrarEstadoRespaldoAjustes(
        'No se pudo abrir la opción para guardar la copia de seguridad.',
        true
      );
      return;
    }

    descargarRespaldoAjustes(contenido, nombreArchivo);
    mostrarEstadoRespaldoAjustes('Copia de seguridad exportada.');
  } catch (error) {
    botonExportarAjustes.disabled = false;
    mostrarEstadoRespaldoAjustes('No se pudo exportar la copia de seguridad.', true);
  }
}

function mostrarEstadoExcelAjustes(texto, esError = false) {
  ajustesExcelEstado.textContent = texto;
  ajustesExcelEstado.classList.toggle('ajustes-estado-error', Boolean(esError) && Boolean(texto));
}

function descargarArchivoExcelAjustes(contenido, nombreArchivo) {
  const blob = new Blob([contenido], { type: MIME_EXCEL });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.rel = 'noopener';
  enlace.style.display = 'none';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportarMovimientosExcelAjustes() {
  try {
    const movimientos = obtenerMovimientos();
    if (movimientos.length === 0) {
      mostrarEstadoExcelAjustes('Todavía no hay movimientos para exportar.', true);
      return;
    }

    const contenido = crearExcelMovimientos(movimientos, { nombreBanco: nombreVisibleBanco });
    const nombreArchivo = obtenerNombreArchivoExcelMovimientos();
    const mensajeExito =
      movimientos.length === 1
        ? 'Archivo de Excel exportado con 1 movimiento.'
        : `Archivo de Excel exportado con ${movimientos.length} movimientos.`;

    // En iPhone/iPad se usa la hoja de compartir nativa para ofrecer "Guardar en Archivos".
    if (esDispositivoIOS()) {
      const archivo = new File([contenido], nombreArchivo, { type: MIME_EXCEL });
      const puedeCompartir =
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [archivo] });

      if (puedeCompartir) {
        botonExportarExcelAjustes.disabled = true;
        mostrarEstadoExcelAjustes('');
        const compartir = navigator.share({ files: [archivo] });

        Promise.resolve(compartir)
          .then(() => {
            mostrarEstadoExcelAjustes(mensajeExito);
          })
          .catch((error) => {
            if (error && error.name === 'AbortError') {
              mostrarEstadoExcelAjustes('Exportación cancelada.');
              return;
            }
            mostrarEstadoExcelAjustes('No se pudo exportar el archivo de Excel.', true);
          })
          .finally(() => {
            botonExportarExcelAjustes.disabled = false;
          });
        return;
      }

      mostrarEstadoExcelAjustes('No se pudo abrir la opción para guardar el archivo de Excel.', true);
      return;
    }

    descargarArchivoExcelAjustes(contenido, nombreArchivo);
    mostrarEstadoExcelAjustes(mensajeExito);
  } catch (error) {
    botonExportarExcelAjustes.disabled = false;
    mostrarEstadoExcelAjustes('No se pudo exportar el archivo de Excel.', true);
  }
}

function procesarArchivoRespaldoAjustes(archivo) {
  if (!archivo) {
    return;
  }

  if (archivo.size > 5 * 1024 * 1024) {
    mostrarEstadoRespaldoAjustes('El archivo es demasiado grande para ser un respaldo.', true);
    ajustesImportarArchivo.value = '';
    return;
  }

  const lector = new FileReader();
  lector.onerror = () => {
    mostrarEstadoRespaldoAjustes('No se pudo leer el archivo.', true);
    ajustesImportarArchivo.value = '';
  };
  lector.onload = () => {
    let resultado;
    try {
      const valor = JSON.parse(String(lector.result || ''));
      resultado = validarRespaldoAjustes(valor);
    } catch (error) {
      mostrarEstadoRespaldoAjustes('El archivo no contiene un respaldo JSON válido.', true);
      ajustesImportarArchivo.value = '';
      return;
    }

    if (!resultado.ok) {
      mostrarEstadoRespaldoAjustes(resultado.error, true);
      ajustesImportarArchivo.value = '';
      return;
    }

    mostrarEstadoRespaldoAjustes('');
    abrirConfirmacionAjustes({
      titulo: '¿Importar respaldo?',
      mensaje: `Se reemplazarán tus datos actuales por la copia “${archivo.name}”: ${resultado.resumen.movimientos} movimientos, ${resultado.resumen.categorias} categorías y ${resultado.resumen.personalizados} bancos personalizados. Esta acción no se puede deshacer.`,
      textoConfirmar: 'Importar',
      claseConfirmar: 'boton-peligro',
      alConfirmar: () => {
        aplicarRespaldoAjustes(resultado.datos);
        window.location.reload();
      },
      alCancelar: () => {
        ajustesImportarArchivo.value = '';
        mostrarEstadoRespaldoAjustes('Importación cancelada.');
      },
    });
  };
  lector.readAsText(archivo);
}

/* ---------- Abrir / cerrar Ajustes ---------- */

function abrirDialogoAjustes() {
  if (dialogoAjustes.open) {
    return;
  }

  ajustesEditorCategoria.hidden = true;
  ajustesEditorPresupuestos.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesCategoriaError.textContent = '';
  ajustesCategoriaEditandoId = '';
  ajustesCategoriaNombre.value = '';
  ajustesBuscarIcono.value = '';
  ajustesIconosConsulta = '';
  ajustesIconosCategoriaActiva = 'Todos';
  ajustesIconoCategoria.value = 'Todos';
  ajustesPresupuestosError.textContent = '';
  mostrarEstadoPresupuestosAjustes('');
  mostrarEstadoRespaldoAjustes('');
  mostrarEstadoExcelAjustes('');
  mostrarEstadoPlantillasAjustes('');
  mostrarEstadoRecurrentesAjustes('');
  ajustesImportarArchivo.value = '';
  ajustesVersion.textContent = `Versión ${VERSION_APLICACION_AJUSTES}`;
  renderizarCategoriasAjustes();
  renderizarResumenPresupuestosAjustes();
  renderizarPlantillasAjustes();
  renderizarRecurrentesAjustes();
  inicializarFaceIdAjustes();
  inicializarRecordatorioAjustes();
  dialogoAjustes.scrollTop = 0;
  dialogoAjustes.returnValue = '';
  dialogoAjustes.classList.remove('cerrando');
  dialogoAjustes.showModal();
  ajustesTitulo.focus({ preventScroll: true });
}

/* ---------- Eventos de Ajustes ---------- */

function cerrarDialogoAjustes() {
  return cerrarDialogoAnimado(dialogoAjustes, {
    valorRetorno: 'cancelar',
    nombreAnimacion: 'dialogo-ajustes-salir',
  });
}

botonAjustes.addEventListener('click', abrirDialogoAjustes);

botonCerrarAjustes.addEventListener('click', () => {
  cerrarDialogoAjustes();
});

dialogoAjustes.addEventListener('cancel', (evento) => {
  evento.preventDefault();
  if (!ajustesEditorPresupuestos.hidden) {
    volverDeEditorPresupuestosAjustes();
    return;
  }
  if (!ajustesEditorCategoria.hidden) {
    cerrarEditorCategoriaAjustes();
    return;
  }
  cerrarDialogoAjustes();
});

dialogoAjustes.addEventListener('close', () => {
  dialogoAjustes.classList.remove('cerrando');
  if (dialogoAjustes.open) {
    return;
  }
  ajustesEditorCategoria.hidden = true;
  ajustesEditorPresupuestos.hidden = true;
  ajustesVistaPrincipal.hidden = false;
  ajustesCategoriaError.textContent = '';
  ajustesCategoriaEditandoId = '';
  ajustesPresupuestosError.textContent = '';
  mostrarEstadoPresupuestosAjustes('');
  mostrarEstadoRespaldoAjustes('');
  mostrarEstadoExcelAjustes('');
  ajustesImportarArchivo.value = '';
  mostrarMensajeRecordatorio('');
  mostrarEstadoPlantillasAjustes('');
  mostrarEstadoRecurrentesAjustes('');
  limpiarFaceIdAjustes();
});

botonNuevaCategoriaAjustes.addEventListener('click', () => {
  abrirEditorCategoriaAjustes();
});

botonVolverEditorAjustes.addEventListener('click', cerrarEditorCategoriaAjustes);
botonCancelarCategoriaAjustes.addEventListener('click', cerrarEditorCategoriaAjustes);
botonGuardarCategoriaAjustes.addEventListener('click', guardarCategoriaAjustes);

botonConfigurarPresupuestos.addEventListener('click', abrirEditorPresupuestosAjustes);
botonVolverEditorPresupuestos.addEventListener('click', volverDeEditorPresupuestosAjustes);
botonCancelarPresupuestos.addEventListener('click', volverDeEditorPresupuestosAjustes);
botonGuardarPresupuestos.addEventListener('click', guardarPresupuestosAjustes);

botonNuevaPlantillaAjustes.addEventListener('click', () => {
  abrirEditorPlantilla();
});

botonNuevoRecurrenteAjustes.addEventListener('click', () => {
  abrirEditorRecurrente();
});

plantillasMovimientoLista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.plantilla-chip');
  if (!boton) {
    return;
  }
  aplicarPlantillaMovimiento(boton.dataset.plantillaId);
});

ajustesPlantillasLista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion-plantilla]');
  if (!boton) {
    return;
  }

  const id = boton.dataset.plantillaId;
  if (boton.dataset.accionPlantilla === 'editar') {
    abrirEditorPlantilla(id);
    return;
  }

  if (boton.dataset.accionPlantilla === 'eliminar') {
    const plantilla = obtenerPlantilla(id);
    if (!plantilla) {
      renderizarPlantillasAjustes();
      return;
    }

    abrirConfirmacionAjustes({
      titulo: '¿Eliminar plantilla?',
      mensaje: `“${plantilla.nombre}” se eliminará de tus plantillas.`,
      textoConfirmar: 'Eliminar',
      claseConfirmar: 'boton-peligro',
      alConfirmar: () => {
        const eliminada = eliminarPlantilla(id);
        renderizarPlantillasAjustes();
        renderizarPlantillasMovimiento();
        mostrarEstadoPlantillasAjustes(eliminada ? 'Plantilla eliminada.' : '');
      },
    });
  }
});

ajustesRecurrentesLista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion-recurrente]');
  if (!boton) {
    return;
  }

  const id = boton.dataset.recurrenteId;
  const accion = boton.dataset.accionRecurrente;

  if (accion === 'editar') {
    abrirEditorRecurrente(id);
    return;
  }

  if (accion === 'estado') {
    const regla = obtenerRecurrente(id);
    if (!regla) {
      renderizarRecurrentesAjustes();
      return;
    }

    try {
      const actualizada = cambiarEstadoRecurrente(id, !regla.activo);
      renderizarRecurrentesAjustes();
      if (actualizada.activo) {
        const creados = procesarRecurrentesPendientes();
        renderizarRecurrentesAjustes();
        mostrarEstadoRecurrentesAjustes(
          creados > 0 ? 'Recurrente reactivado. Se registró un movimiento.' : 'Recurrente reactivado.'
        );
      } else {
        mostrarEstadoRecurrentesAjustes('Recurrente pausado.');
      }
    } catch (error) {
      mostrarEstadoRecurrentesAjustes(
        error && error.message ? error.message : 'No se pudo actualizar el recurrente.',
        true
      );
    }
    return;
  }

  if (accion === 'eliminar') {
    const regla = obtenerRecurrente(id);
    if (!regla) {
      renderizarRecurrentesAjustes();
      return;
    }

    const nombreRegla = nombreVisibleRecurrente(regla);
    abrirConfirmacionAjustes({
      titulo: '¿Eliminar recurrente?',
      mensaje: `“${nombreRegla}” se eliminará. Los movimientos ya registrados no se modifican.`,
      textoConfirmar: 'Eliminar',
      claseConfirmar: 'boton-peligro',
      alConfirmar: () => {
        const eliminado = eliminarRecurrente(id);
        renderizarRecurrentesAjustes();
        mostrarEstadoRecurrentesAjustes(eliminado ? 'Recurrente eliminado.' : '');
      },
    });
  }
});

for (const boton of botonesTipoCategoriaAjustes) {
  boton.addEventListener('click', () => {
    ajustesCategoriaTipo = boton.dataset.tipo === 'ingreso' ? 'ingreso' : 'gasto';
    actualizarTipoCategoriaAjustes();
  });
}

ajustesCategoriaNombre.addEventListener('input', () => {
  ajustesCategoriaError.textContent = '';
});

ajustesCategoriaNombre.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault();
    guardarCategoriaAjustes();
  }
});

ajustesCategoriasLista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion-ajustes]');
  if (!boton) {
    return;
  }
  const id = boton.dataset.categoriaId;
  if (boton.dataset.accionAjustes === 'editar') {
    abrirEditorCategoriaAjustes(id);
    return;
  }
  if (boton.dataset.accionAjustes === 'eliminar') {
    confirmarEliminarCategoriaAjustes(id);
  }
});

ajustesBuscarIcono.addEventListener('input', () => {
  ajustesIconosConsulta = ajustesBuscarIcono.value;
  renderizarIconosAjustes();
});

ajustesIconoCategoria.addEventListener('change', () => {
  ajustesIconosCategoriaActiva = ajustesIconoCategoria.value;
  renderizarIconosAjustes();
});

ajustesIconosGrid.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.ajustes-icono-opcion');
  if (!boton) {
    return;
  }
  ajustesCategoriaIcono = boton.dataset.iconoId;
  actualizarIconoSeleccionadoAjustes();
  for (const opcion of ajustesIconosGrid.querySelectorAll('.ajustes-icono-opcion')) {
    const seleccionado = opcion.dataset.iconoId === ajustesCategoriaIcono;
    opcion.classList.toggle('seleccionado', seleccionado);
    opcion.setAttribute('aria-pressed', String(seleccionado));
  }
});

botonExportarAjustes.addEventListener('click', exportarRespaldoAjustes);
botonExportarExcelAjustes.addEventListener('click', exportarMovimientosExcelAjustes);

botonImportarAjustes.addEventListener('click', () => {
  ajustesImportarArchivo.click();
});

ajustesImportarArchivo.addEventListener('change', (evento) => {
  const archivo = evento.target.files && evento.target.files[0];
  if (archivo) {
    procesarArchivoRespaldoAjustes(archivo);
  }
});

poblarCategoriasIconosAjustes();
ajustesVersion.textContent = `Versión ${VERSION_APLICACION_AJUSTES}`;
renderizarCategoriasAjustes();
renderizarPlantillasAjustes();
renderizarRecurrentesAjustes();

/* ---------- Recordatorio diario (notificaciones locales) ---------- */

function obtenerMensajeErrorRecordatorio(error) {
  const mensaje = error && typeof error.message === 'string' ? error.message.trim() : '';
  return mensaje || 'No se pudo actualizar el recordatorio. Inténtalo de nuevo.';
}

function mostrarMensajeRecordatorio(texto = '', esError = false) {
  ajustesRecordatorioMensaje.textContent = texto;
  ajustesRecordatorioMensaje.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function sincronizarControlesRecordatorio() {
  const nativo = notificacionesNativasDisponibles();
  ajustesRecordatorioPreferencias = obtenerPreferenciasRecordatorio();
  ajustesRecordatorioHora.value = ajustesRecordatorioPreferencias.hora;
  ajustesRecordatorioActivo.checked = nativo ? ajustesRecordatorioPreferencias.activo : false;
  if (!nativo) {
    ajustesRecordatorioPermiso = 'unsupported';
  }
}

function actualizarControlesRecordatorio() {
  const nativo = notificacionesNativasDisponibles();
  const { activo, hora } = ajustesRecordatorioPreferencias;
  let resumen = 'Desactivado';

  if (!nativo) {
    resumen = 'Solo disponible en la app de iPhone';
  } else if (activo) {
    resumen =
      ajustesRecordatorioPermiso === 'denied'
        ? 'Permiso desactivado en Ajustes de iOS'
        : `Todos los días a las ${hora}`;
  }

  ajustesRecordatorioResumen.textContent = resumen;

  const bloqueado = !nativo || ajustesRecordatorioProcesando;
  ajustesRecordatorioActivo.disabled = bloqueado;
  ajustesRecordatorioHora.disabled = bloqueado;
  botonProbarRecordatorio.disabled = bloqueado;
  botonAbrirAjustesNotificaciones.hidden = !nativo || ajustesRecordatorioPermiso !== 'denied';
}

async function refrescarPermisoRecordatorio() {
  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioPermiso = 'unsupported';
    actualizarControlesRecordatorio();
    return 'unsupported';
  }

  try {
    ajustesRecordatorioPermiso = await obtenerEstadoPermisoNotificaciones();
    if (ajustesRecordatorioPermiso === 'granted' && ajustesRecordatorioPreferencias.activo) {
      try {
        await programarRecordatorioDiario(ajustesRecordatorioPreferencias.hora);
      } catch (errorProgramar) {}
    }
  } catch (error) {
    // Se conserva el último estado conocido y se reintenta en la siguiente acción.
  }

  actualizarControlesRecordatorio();
  return ajustesRecordatorioPermiso;
}

async function asegurarPermisoRecordatorio() {
  let permiso = await obtenerEstadoPermisoNotificaciones();
  if (permiso === 'prompt') {
    permiso = await solicitarPermisoNotificaciones();
  }

  ajustesRecordatorioPermiso = permiso;
  actualizarControlesRecordatorio();
  return permiso;
}

function inicializarRecordatorioAjustes() {
  sincronizarControlesRecordatorio();
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();
  if (notificacionesNativasDisponibles()) {
    refrescarPermisoRecordatorio();
  }
}

async function manejarCambioRecordatorioActivo() {
  if (ajustesRecordatorioProcesando) {
    ajustesRecordatorioActivo.checked = ajustesRecordatorioPreferencias.activo;
    return;
  }

  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioActivo.checked = false;
    actualizarControlesRecordatorio();
    return;
  }

  const activar = ajustesRecordatorioActivo.checked;
  ajustesRecordatorioProcesando = true;
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();

  try {
    if (activar) {
      const permiso = await asegurarPermisoRecordatorio();
      if (permiso !== 'granted') {
        ajustesRecordatorioActivo.checked = false;
        mostrarMensajeRecordatorio('Activa las notificaciones para Zent en los Ajustes de iOS.', true);
        return;
      }

      const hora =
        validarHoraRecordatorio(ajustesRecordatorioHora.value) || HORA_RECORDATORIO_PREDETERMINADA;
      ajustesRecordatorioHora.value = hora;
      await programarRecordatorioDiario(hora);
      ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: true, hora });
      ajustesRecordatorioActivo.checked = true;
      mostrarMensajeRecordatorio(`Recordatorio activado para las ${hora}.`);
    } else {
      await cancelarRecordatorioDiario();
      const hora =
        validarHoraRecordatorio(ajustesRecordatorioHora.value) || ajustesRecordatorioPreferencias.hora;
      ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: false, hora });
      ajustesRecordatorioActivo.checked = false;
      mostrarMensajeRecordatorio('Recordatorio desactivado.');
    }
  } catch (error) {
    if (activar) {
      ajustesRecordatorioActivo.checked = false;
      try {
        await cancelarRecordatorioDiario();
      } catch (errorCancelar) {}
    } else {
      ajustesRecordatorioActivo.checked = ajustesRecordatorioPreferencias.activo;
      try {
        await programarRecordatorioDiario(ajustesRecordatorioPreferencias.hora);
      } catch (errorProgramar) {}
    }
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  } finally {
    ajustesRecordatorioProcesando = false;
    actualizarControlesRecordatorio();
  }
}

async function manejarCambioHoraRecordatorio() {
  if (ajustesRecordatorioProcesando) {
    ajustesRecordatorioHora.value = ajustesRecordatorioPreferencias.hora;
    return;
  }

  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioHora.value = ajustesRecordatorioPreferencias.hora;
    actualizarControlesRecordatorio();
    return;
  }

  const horaAnterior = ajustesRecordatorioPreferencias.hora;
  const hora = validarHoraRecordatorio(ajustesRecordatorioHora.value);
  if (!hora) {
    ajustesRecordatorioHora.value = horaAnterior;
    mostrarMensajeRecordatorio('Elige una hora válida para el recordatorio.', true);
    return;
  }

  if (!ajustesRecordatorioPreferencias.activo) {
    try {
      ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: false, hora });
      ajustesRecordatorioHora.value = hora;
      mostrarMensajeRecordatorio(`Hora guardada: ${hora}.`);
    } catch (error) {
      ajustesRecordatorioHora.value = horaAnterior;
      mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
    }
    actualizarControlesRecordatorio();
    return;
  }

  ajustesRecordatorioProcesando = true;
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();

  try {
    const permiso = await asegurarPermisoRecordatorio();
    if (permiso !== 'granted') {
      ajustesRecordatorioHora.value = horaAnterior;
      mostrarMensajeRecordatorio('Activa las notificaciones para Zent en los Ajustes de iOS.', true);
      return;
    }

    await programarRecordatorioDiario(hora);
    ajustesRecordatorioPreferencias = guardarPreferenciasRecordatorio({ activo: true, hora });
    ajustesRecordatorioHora.value = hora;
    mostrarMensajeRecordatorio(`Recordatorio actualizado a las ${hora}.`);
  } catch (error) {
    ajustesRecordatorioHora.value = horaAnterior;
    try {
      await programarRecordatorioDiario(horaAnterior);
    } catch (errorRestaurar) {}
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  } finally {
    ajustesRecordatorioProcesando = false;
    actualizarControlesRecordatorio();
  }
}

async function probarNotificacionRecordatorio() {
  if (ajustesRecordatorioProcesando) {
    return;
  }

  if (!notificacionesNativasDisponibles()) {
    mostrarMensajeRecordatorio('Las notificaciones solo están disponibles en la app de iPhone.', true);
    return;
  }

  ajustesRecordatorioProcesando = true;
  mostrarMensajeRecordatorio('');
  actualizarControlesRecordatorio();

  try {
    const permiso = await asegurarPermisoRecordatorio();
    if (permiso !== 'granted') {
      mostrarMensajeRecordatorio('Activa las notificaciones para Zent en los Ajustes de iOS.', true);
      return;
    }

    await enviarNotificacionPrueba();
    mostrarMensajeRecordatorio('Te enviaremos una notificación de prueba en unos segundos.');
  } catch (error) {
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  } finally {
    ajustesRecordatorioProcesando = false;
    actualizarControlesRecordatorio();
  }
}

async function manejarAbrirAjustesRecordatorio() {
  try {
    await abrirAjustesNotificaciones();
  } catch (error) {
    mostrarMensajeRecordatorio(obtenerMensajeErrorRecordatorio(error), true);
  }
}

async function sincronizarRecordatorioAlIniciar() {
  if (!notificacionesNativasDisponibles()) {
    ajustesRecordatorioPermiso = 'unsupported';
    actualizarControlesRecordatorio();
    return;
  }

  try {
    const permiso = await obtenerEstadoPermisoNotificaciones();
    ajustesRecordatorioPermiso = permiso;
    if (permiso === 'granted' && ajustesRecordatorioPreferencias.activo) {
      await programarRecordatorioDiario(ajustesRecordatorioPreferencias.hora);
    }
  } catch (error) {
    // Si falla la comprobación inicial, se reintenta al abrir Ajustes.
  }

  actualizarControlesRecordatorio();
}

ajustesRecordatorioActivo.addEventListener('change', manejarCambioRecordatorioActivo);
ajustesRecordatorioHora.addEventListener('change', manejarCambioHoraRecordatorio);
botonProbarRecordatorio.addEventListener('click', probarNotificacionRecordatorio);
botonAbrirAjustesNotificaciones.addEventListener('click', manejarAbrirAjustesRecordatorio);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && dialogoAjustes.open && !dialogoAjustes.classList.contains('cerrando')) {
    refrescarPermisoRecordatorio();
  }
});

sincronizarControlesRecordatorio();
actualizarControlesRecordatorio();
sincronizarRecordatorioAlIniciar();

/* ============================================================
   Perfil (icono de Inicio)
   ============================================================ */

function pintarAvatarPerfil(elemento, perfil) {
  if (!elemento) {
    return;
  }

  const nombre = perfil && typeof perfil.nombre === 'string' ? perfil.nombre.trim() : '';
  const foto = perfil && typeof perfil.foto === 'string' ? perfil.foto.trim() : '';
  elemento.removeAttribute('style');
  elemento.replaceChildren();

  if (foto) {
    const imagen = document.createElement('img');
    imagen.src = foto;
    imagen.alt = '';
    imagen.decoding = 'async';
    elemento.appendChild(imagen);
    return;
  }

  if (nombre) {
    elemento.style.background = obtenerFondoAvatarPerfil(nombre);
    const iniciales = document.createElement('span');
    iniciales.className = 'avatar-iniciales';
    iniciales.textContent = inicialesPerfil(nombre);
    elemento.appendChild(iniciales);
    return;
  }

  elemento.innerHTML = SVG_AVATAR_PERFIL;
}

function actualizarAvatarInicio() {
  pintarAvatarPerfil(avatarInicio, perfilActual);
}

function actualizarPerfilInicio() {
  actualizarSaludo();
  actualizarAvatarInicio();
}

function actualizarBotonesFotoPerfil() {
  const tieneFoto = Boolean(perfilBorrador.foto);
  perfilElegirFoto.textContent = tieneFoto ? 'Cambiar foto' : 'Elegir foto';
  perfilQuitarFoto.hidden = !tieneFoto;
  perfilElegirFoto.disabled = perfilFotoProcesando;
  perfilQuitarFoto.disabled = perfilFotoProcesando;
}

function renderizarVistaPreviaPerfil() {
  pintarAvatarPerfil(perfilAvatar, perfilBorrador);
  perfilPreviewSaludo.textContent = saludoConNombre(perfilBorrador.nombre);
  actualizarBotonesFotoPerfil();
}

function abrirVistaPerfil() {
  guardarScrollVistaPrincipalVisible();
  perfilFotoProcesoId += 1;
  perfilFotoProcesando = false;
  perfilBorrador = { nombre: perfilActual.nombre, foto: perfilActual.foto };
  perfilNombreInput.value = perfilBorrador.nombre;
  perfilFotoArchivo.value = '';
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  renderizarVistaPreviaPerfil();

  vistaInicio.hidden = true;
  vistaCards.hidden = true;
  vistaStats.hidden = true;
  vistaHistorial.hidden = true;
  vistaPerfil.hidden = false;
  barraInferior.hidden = true;
  document.body.classList.remove('billetera-abierta');
  window.scrollTo(0, 0);
  perfilVolver.focus({ preventScroll: true });
}

function cerrarVistaPerfil() {
  perfilFotoProcesoId += 1;
  perfilFotoProcesando = false;
  perfilBorrador = { nombre: perfilActual.nombre, foto: perfilActual.foto };
  perfilFotoArchivo.value = '';
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  mostrarVista('inicio');
  botonAbrirPerfil.focus({ preventScroll: true });
}

function manejarCambioNombrePerfil() {
  perfilBorrador.nombre = perfilNombreInput.value;
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  renderizarVistaPreviaPerfil();
}

function manejarCambioFotoPerfil() {
  const archivo = perfilFotoArchivo.files && perfilFotoArchivo.files[0];
  perfilFotoArchivo.value = '';
  if (!archivo) {
    return;
  }

  const procesoId = ++perfilFotoProcesoId;
  perfilFotoProcesando = true;
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  actualizarBotonesFotoPerfil();

  crearFotoPerfilDataUrl(archivo)
    .then((foto) => {
      if (procesoId !== perfilFotoProcesoId || vistaPerfil.hidden) {
        return;
      }
      perfilBorrador.foto = foto;
      renderizarVistaPreviaPerfil();
    })
    .catch((error) => {
      if (procesoId !== perfilFotoProcesoId || vistaPerfil.hidden) {
        return;
      }
      perfilError.textContent =
        error && error.message ? error.message : 'No se pudo procesar la imagen.';
    })
    .finally(() => {
      if (procesoId !== perfilFotoProcesoId) {
        return;
      }
      perfilFotoProcesando = false;
      actualizarBotonesFotoPerfil();
    });
}

function quitarFotoPerfilBorrador() {
  if (perfilFotoProcesando || !perfilBorrador.foto) {
    return;
  }
  perfilBorrador.foto = '';
  perfilError.textContent = '';
  perfilEstado.textContent = '';
  renderizarVistaPreviaPerfil();
}

function guardarPerfilDesdeFormulario(evento) {
  evento.preventDefault();

  if (perfilFotoProcesando) {
    perfilEstado.textContent = '';
    perfilError.textContent = 'Espera a que termine de procesarse la foto.';
    return;
  }

  perfilError.textContent = '';
  perfilEstado.textContent = '';

  try {
    const guardado = guardarPerfil({
      nombre: perfilNombreInput.value,
      foto: perfilBorrador.foto,
    });
    perfilActual = { ...guardado };
    perfilBorrador = { ...guardado };
    perfilNombreInput.value = guardado.nombre;
    renderizarVistaPreviaPerfil();
    actualizarPerfilInicio();
    perfilEstado.textContent = 'Cambios guardados.';
  } catch (error) {
    perfilError.textContent = error && error.message ? error.message : 'No se pudo guardar el perfil.';
    perfilNombreInput.focus({ preventScroll: true });
  }
}

function solicitarRestablecerPerfil() {
  if (perfilFotoProcesando) {
    return;
  }

  abrirConfirmacionAjustes({
    titulo: '¿Restablecer perfil?',
    mensaje:
      'Se quitarán tu foto y tu nombre personalizado. El saludo de Inicio volverá a ser el predeterminado.',
    textoConfirmar: 'Restablecer',
    claseConfirmar: 'boton-peligro',
    alConfirmar: () => {
      perfilFotoProcesoId += 1;
      perfilFotoProcesando = false;
      restablecerPerfil();
      perfilActual = obtenerPerfil();
      perfilBorrador = { ...perfilActual };
      perfilNombreInput.value = '';
      perfilFotoArchivo.value = '';
      perfilError.textContent = '';
      renderizarVistaPreviaPerfil();
      actualizarPerfilInicio();
      perfilEstado.textContent = 'Perfil restablecido.';
    },
  });
}

botonAbrirPerfil.addEventListener('click', abrirVistaPerfil);
perfilVolver.addEventListener('click', cerrarVistaPerfil);
perfilNombreInput.addEventListener('input', manejarCambioNombrePerfil);
perfilElegirFoto.addEventListener('click', () => {
  if (perfilFotoProcesando) {
    return;
  }
  perfilFotoArchivo.click();
});
perfilFotoArchivo.addEventListener('change', manejarCambioFotoPerfil);
perfilQuitarFoto.addEventListener('click', quitarFotoPerfilBorrador);
formularioPerfil.addEventListener('submit', guardarPerfilDesdeFormulario);
perfilRestablecer.addEventListener('click', solicitarRestablecerPerfil);

document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || vistaPerfil.hidden || evento.defaultPrevented) {
    return;
  }
  if (document.querySelector('dialog[open]')) {
    return;
  }
  evento.preventDefault();
  cerrarVistaPerfil();
});

actualizarPerfilInicio();


/* ============================================================
   Bloqueo opcional con Face ID
   ============================================================ */

const dialogoBloqueo = document.querySelector('#dialogo-bloqueo');
const bloqueoTitulo = document.querySelector('#bloqueo-titulo');
const bloqueoMensaje = document.querySelector('#bloqueo-mensaje');
const botonDesbloquearFaceId = document.querySelector('#boton-desbloquear-faceid');
const ajustesFaceIdActivo = document.querySelector('#ajustes-faceid-activo');
const ajustesFaceIdResumen = document.querySelector('#ajustes-faceid-resumen');
const ajustesFaceIdMensaje = document.querySelector('#ajustes-faceid-mensaje');

let preferenciasSeguridad = obtenerPreferenciasSeguridad();
let bloqueoFaceIdActivo = false;
let autenticacionFaceIdEnCurso = false;
let ajustesFaceIdProcesando = false;

function mostrarMensajeBloqueoFaceId(texto = '', esError = false) {
  if (!bloqueoMensaje) {
    return;
  }
  bloqueoMensaje.textContent = texto;
  bloqueoMensaje.classList.toggle('bloqueo-mensaje-error', Boolean(esError && texto));
}

function actualizarBotonDesbloqueoFaceId() {
  if (!botonDesbloquearFaceId) {
    return;
  }
  botonDesbloquearFaceId.disabled = autenticacionFaceIdEnCurso;
  botonDesbloquearFaceId.textContent = autenticacionFaceIdEnCurso
    ? 'Comprobando…'
    : 'Desbloquear con Face ID';
}

function mostrarPantallaBloqueo() {
  if (!dialogoBloqueo) {
    return;
  }

  bloqueoFaceIdActivo = true;
  document.documentElement.classList.add('bloqueo-faceid-activo');
  document.body.classList.add('bloqueo-faceid-activo');
  if (!dialogoBloqueo.open) {
    dialogoBloqueo.showModal();
    if (bloqueoTitulo) {
      bloqueoTitulo.focus({ preventScroll: true });
    }
  }
  actualizarBotonDesbloqueoFaceId();
}

function desbloquearAplicacion() {
  bloqueoFaceIdActivo = false;
  document.documentElement.classList.remove('bloqueo-faceid-activo');
  document.body.classList.remove('bloqueo-faceid-activo');
  if (dialogoBloqueo && dialogoBloqueo.open) {
    dialogoBloqueo.close('desbloqueado');
  }
  mostrarMensajeBloqueoFaceId('');
  actualizarBotonDesbloqueoFaceId();
}

async function solicitarDesbloqueoFaceId() {
  if (!bloqueoFaceIdActivo || autenticacionFaceIdEnCurso || document.hidden) {
    return;
  }

  if (!seguridadNativaDisponible()) {
    mostrarMensajeBloqueoFaceId('Face ID solo está disponible en la app de iPhone.', true);
    return;
  }

  autenticacionFaceIdEnCurso = true;
  mostrarMensajeBloqueoFaceId('');
  actualizarBotonDesbloqueoFaceId();

  try {
    await autenticarConFaceId('Desbloquea Zent para ver tus finanzas.');
    if (bloqueoFaceIdActivo) {
      desbloquearAplicacion();
    }
  } catch (error) {
    if (esCancelacionFaceId(error)) {
      mostrarMensajeBloqueoFaceId('Desbloqueo cancelado. Toca el botón para intentarlo de nuevo.', false);
    } else {
      mostrarMensajeBloqueoFaceId(
        (error && error.message) || 'No se pudo verificar tu identidad. Inténtalo de nuevo.',
        true
      );
    }
  } finally {
    autenticacionFaceIdEnCurso = false;
    actualizarBotonDesbloqueoFaceId();
  }
}

function mostrarMensajeFaceIdAjustes(texto = '', esError = false) {
  if (!ajustesFaceIdMensaje) {
    return;
  }
  ajustesFaceIdMensaje.textContent = texto;
  ajustesFaceIdMensaje.classList.toggle('ajustes-estado-error', Boolean(esError && texto));
}

function sincronizarControlesFaceId() {
  if (!ajustesFaceIdActivo) {
    return;
  }

  const nativo = seguridadNativaDisponible();
  if (!ajustesFaceIdProcesando) {
    ajustesFaceIdActivo.checked = nativo && preferenciasSeguridad.faceIdActivo;
  }
  ajustesFaceIdActivo.disabled = !nativo || ajustesFaceIdProcesando;

  if (!ajustesFaceIdResumen) {
    return;
  }

  if (!nativo) {
    ajustesFaceIdResumen.textContent = 'Solo disponible en la app de iPhone';
  } else if (ajustesFaceIdProcesando) {
    ajustesFaceIdResumen.textContent = 'Comprobando…';
  } else {
    ajustesFaceIdResumen.textContent = preferenciasSeguridad.faceIdActivo ? 'Activado' : 'Desactivado';
  }
}

function inicializarFaceIdAjustes() {
  preferenciasSeguridad = obtenerPreferenciasSeguridad();
  ajustesFaceIdProcesando = false;
  mostrarMensajeFaceIdAjustes('');
  sincronizarControlesFaceId();
}

function limpiarFaceIdAjustes() {
  ajustesFaceIdProcesando = false;
  mostrarMensajeFaceIdAjustes('');
  sincronizarControlesFaceId();
}

async function manejarCambioFaceIdAjustes() {
  if (!ajustesFaceIdActivo || ajustesFaceIdProcesando) {
    return;
  }

  if (!seguridadNativaDisponible()) {
    sincronizarControlesFaceId();
    mostrarMensajeFaceIdAjustes('Face ID solo está disponible en la app de iPhone.', true);
    return;
  }

  if (autenticacionFaceIdEnCurso) {
    sincronizarControlesFaceId();
    return;
  }

  const quiereActivar = ajustesFaceIdActivo.checked;
  ajustesFaceIdProcesando = true;
  autenticacionFaceIdEnCurso = true;
  sincronizarControlesFaceId();
  mostrarMensajeFaceIdAjustes('');

  try {
    if (quiereActivar) {
      const estado = await consultarEstadoBiometria();
      if (!estado.disponible) {
        throw new Error(estado.motivo || 'Face ID no está disponible en este dispositivo.');
      }
    }

    const motivo = quiereActivar
      ? 'Activa el bloqueo de Zent con Face ID.'
      : 'Confirma tu identidad para desactivar el bloqueo con Face ID.';
    await autenticarConFaceId(motivo);

    preferenciasSeguridad = guardarPreferenciasSeguridad({ faceIdActivo: quiereActivar });
    mostrarMensajeFaceIdAjustes(
      quiereActivar
        ? 'Bloqueo con Face ID activado. Se pedirá al abrir o volver a la app.'
        : 'Bloqueo con Face ID desactivado.',
      false
    );
  } catch (error) {
    if (esCancelacionFaceId(error)) {
      mostrarMensajeFaceIdAjustes(
        quiereActivar ? 'Activación cancelada.' : 'Desactivación cancelada.',
        false
      );
    } else {
      mostrarMensajeFaceIdAjustes(
        (error && error.message) || 'No se pudo verificar tu identidad. Inténtalo de nuevo.',
        true
      );
    }
  } finally {
    autenticacionFaceIdEnCurso = false;
    ajustesFaceIdProcesando = false;
    sincronizarControlesFaceId();
  }
}

function iniciarBloqueoFaceIdAlCargar() {
  preferenciasSeguridad = obtenerPreferenciasSeguridad();
  sincronizarControlesFaceId();

  if (!preferenciasSeguridad.faceIdActivo || !seguridadNativaDisponible()) {
    document.documentElement.classList.remove('bloqueo-faceid-activo');
    document.body.classList.remove('bloqueo-faceid-activo');
    return;
  }

  mostrarPantallaBloqueo();
  solicitarDesbloqueoFaceId();
}

if (botonDesbloquearFaceId) {
  botonDesbloquearFaceId.addEventListener('click', () => {
    solicitarDesbloqueoFaceId();
  });
}

if (dialogoBloqueo) {
  dialogoBloqueo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
  });
  dialogoBloqueo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
    }
  });
}

if (ajustesFaceIdActivo) {
  ajustesFaceIdActivo.addEventListener('change', manejarCambioFaceIdAjustes);
}

document.addEventListener('visibilitychange', () => {
  if (!preferenciasSeguridad.faceIdActivo || !seguridadNativaDisponible()) {
    return;
  }

  if (document.hidden) {
    if (!autenticacionFaceIdEnCurso && !bloqueoFaceIdActivo) {
      mostrarMensajeBloqueoFaceId('');
      mostrarPantallaBloqueo();
    }
    return;
  }

  if (bloqueoFaceIdActivo && !autenticacionFaceIdEnCurso) {
    solicitarDesbloqueoFaceId();
  }
});

iniciarBloqueoFaceIdAlCargar();
