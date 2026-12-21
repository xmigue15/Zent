/**
 * Pantalla y dialogos de Metas de ahorro (Inicio, billetera y modales).
 * Datos y reglas: metas.js. Navegacion y servicios generales: callbacks de app.js.
 */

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
  agregarApartadoMeta,
  retirarApartadoMeta,
  validarFechaLimiteMeta,
  formatearFechaLimiteMeta,
  calcularAporteSugeridoMeta,
} from './metas.js';
import { ICONOS, obtenerIcono } from './iconos.js';
import { obtenerBancosActivos } from './bancos.js';

let formatearMonto;
let formatearMontoEditable;
let formatearEntradaMontoEditable;
let normalizarTexto;
let nombreVisibleBanco;
let cerrarDialogoAnimado;
let abrirConfirmacionAjustes;
let renderizarBancos;
let renderizar;
let obtenerBancoBilleteraAbierta;
let inicializada = false;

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
const metaFechaLimite = document.querySelector('#meta-fecha-limite');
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
const metaDetalleFecha = document.querySelector('#meta-detalle-fecha');
const metaDetalleAportes = document.querySelector('#meta-detalle-aportes');
const botonMetaDetalleApartar = document.querySelector('#meta-detalle-apartar');
const botonMetaDetalleDevolver = document.querySelector('#meta-detalle-devolver');
const botonMetaDetalleEditar = document.querySelector('#meta-detalle-editar');
const botonMetaDetalleEliminar = document.querySelector('#meta-detalle-eliminar');
const botonMetaDetalleCerrar = document.querySelector('#meta-detalle-cerrar');
const botonCerrarBilletera = document.querySelector('#cerrar-vista-billetera');

let metaEditandoId = '';
let metaMovimientoId = '';
let metaMovimientoTipo = 'apartar';
let metaDetalleId = '';
let metaDetalleBanco = '';
let metaDetalleOrigen = null;
let metaIconoSeleccionado = ICONO_META_PREDETERMINADO;
let metaIconosPanelAbierto = false;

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
  if (meta.fechaLimite) {
    const calcFecha = calcularAporteSugeridoMeta(meta);
    if (calcFecha) {
      const fechaEl = document.createElement('span');
      fechaEl.className = 'meta-item-fecha';
      if (calcFecha.completada) {
        fechaEl.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} · Meta completada`;
      } else if (calcFecha.vencida) {
        fechaEl.textContent = `Fecha límite vencida: ${calcFecha.fechaLimiteTexto}`;
      } else {
        fechaEl.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} · Aparta ${formatearMonto(calcFecha.aporteMensualCentavos / 100)} al mes (${formatearMonto(calcFecha.aporteSemanalCentavos / 100)} por semana)`;
      }
      info.append(fechaEl);
    }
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

export function renderizarMetasInicio() {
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

  const bancoAbierto = obtenerBancoBilleteraAbierta();
  if (bancoAbierto) {
    renderizarMetasBilletera(bancoAbierto);
  }
}

export function renderizarMetasBilletera(banco) {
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
  const bancoAbierto = obtenerBancoBilleteraAbierta();
  const contenedor = bancoAbierto ? billeteraMetasLista : metasInicioLista;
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

  if (bancoAbierto) {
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
  if (metaFechaLimite) {
    metaFechaLimite.value = meta ? meta.fechaLimite || '' : '';
  }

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

    let fechaLimite = '';
    try {
      fechaLimite = validarFechaLimiteMeta(metaFechaLimite ? metaFechaLimite.value : '');
    } catch (errorFecha) {
      campoEnfocar = metaFechaLimite;
      throw errorFecha;
    }

    campoEnfocar = metaNombre;
    let metaGuardada = null;
    if (metaEditandoId) {
      metaGuardada = actualizarMeta(metaEditandoId, {
        nombre: metaNombre.value,
        objetivoCentavos,
        icono: metaIconoSeleccionado,
        fechaLimite,
      });
    } else {
      metaGuardada = crearMeta({
        nombre: metaNombre.value,
        objetivoCentavos,
        icono: metaIconoSeleccionado,
        fechaLimite,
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
  if (metaDetalleFecha) {
    const calcFecha = meta.fechaLimite ? calcularAporteSugeridoMeta(meta) : null;
    if (!calcFecha) {
      metaDetalleFecha.hidden = true;
      metaDetalleFecha.textContent = '';
    } else {
      metaDetalleFecha.hidden = false;
      if (calcFecha.completada) {
        metaDetalleFecha.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} · Meta completada`;
      } else if (calcFecha.vencida) {
        metaDetalleFecha.textContent = `Fecha límite vencida: ${calcFecha.fechaLimiteTexto}`;
      } else {
        const dias = calcFecha.diasRestantes;
        metaDetalleFecha.textContent = `Fecha límite: ${calcFecha.fechaLimiteTexto} (${dias === 0 ? 'vence hoy' : `faltan ${dias} días`}) · Aporte sugerido: ${formatearMonto(calcFecha.aporteMensualCentavos / 100)} al mes o ${formatearMonto(calcFecha.aporteSemanalCentavos / 100)} por semana.`;
      }
    }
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
  const bancoContexto = esBilletera ? obtenerBancoBilleteraAbierta() : '';
  const accion = boton.dataset.accionMeta;
  if (accion === 'apartar' || accion === 'devolver') {
    abrirDialogoMetaMovimiento(metaId, accion, bancoContexto);
  } else if (accion === 'detalle') {
    abrirDialogoMetaDetalle(metaId, bancoContexto);
  }
}

function registrarEventosMetas() {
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
    if (metaFechaLimite) {
      metaFechaLimite.value = '';
    }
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
  if (metaFechaLimite) {
    metaFechaLimite.addEventListener('input', () => {
      errorMeta.textContent = '';
    });
    metaFechaLimite.addEventListener('change', () => {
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
}

export function inicializarVistaMetas(dependencias) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  formatearMonto = dependencias.formatearMonto;
  formatearMontoEditable = dependencias.formatearMontoEditable;
  formatearEntradaMontoEditable = dependencias.formatearEntradaMontoEditable;
  normalizarTexto = dependencias.normalizarTexto;
  nombreVisibleBanco = dependencias.nombreVisibleBanco;
  cerrarDialogoAnimado = dependencias.cerrarDialogoAnimado;
  abrirConfirmacionAjustes = dependencias.abrirConfirmacionAjustes;
  renderizarBancos = dependencias.renderizarBancos;
  renderizar = dependencias.renderizar;
  obtenerBancoBilleteraAbierta = dependencias.obtenerBancoBilleteraAbierta;

  registrarEventosMetas();
}
