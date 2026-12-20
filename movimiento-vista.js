import { registrarGasto, registrarIngreso, actualizarMovimiento } from './expenses.js';
import { crearPlantilla, actualizarPlantilla, obtenerPlantilla } from './plantillas.js';
import {
  renderizarPlantillasAjustes,
  renderizarPlantillasMovimiento,
  mostrarEstadoPlantillasAjustes,
  reiniciarPlantillaAplicada,
} from './plantillas-vista.js';
import {
  obtenerRecurrente,
  crearRecurrente,
  actualizarRecurrente,
} from './recurrentes.js';
import {
  renderizarRecurrentesAjustes,
  mostrarEstadoRecurrentesAjustes,
  procesarRecurrentesPendientes,
} from './recurrentes-vista.js';
import { esBancoValido, obtenerBancosActivos } from './bancos.js';
import { renderizarBancos } from './bancos-vista.js';
import {
  precargarCategoriaMovimiento,
  limpiarCategoriaSeleccionada,
  obtenerCategoriaSeleccionada,
  reiniciarSelectorCategoria,
  cerrarSelectorIconos,
  manejarCancelacionSelectorCategoria,
  limpiarSeleccionAlCambiarTipo,
} from './selector-categoria-vista.js';
import {
  obtenerBancoSeleccionado,
  establecerBancoSeleccionado,
  restablecerBancoSeleccionado,
  actualizarCampoBanco,
  cerrarSelectorBanco,
  reiniciarSelectorBanco,
  manejarCancelacionSelectorBanco,
} from './selector-banco-vista.js';

const formulario = document.querySelector('#form-movimiento');
const montoInput = document.querySelector('#monto');
const montoCampo = document.querySelector('.monto-campo');
const montoDisplay = document.querySelector('#monto-display');
const fechaInput = document.querySelector('#fecha');
const descripcionInput = document.querySelector('#descripcion');
const errorParrafo = document.querySelector('#error');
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
const fechaEtiqueta = document.querySelector('#fecha-etiqueta');
const descripcionEtiqueta = document.querySelector('#descripcion-etiqueta');
const recurrenteFrecuenciaCampo = document.querySelector('#recurrente-frecuencia-campo');
const recurrenteFrecuencia = document.querySelector('#recurrente-frecuencia');

let movimientoEnEdicion = null;
let tipoSeleccionado = 'gasto';
let cerrandoMovimiento = false;
let modoFormulario = 'movimiento';
let plantillaEditandoId = '';
let recurrenteEditandoId = '';
let inicializada = false;

let formatearMonto = (valor) => `$${Number(valor || 0).toFixed(2)}`;
let formatearMontoEditable = (valor) => String(valor || '');
let hoyComoInput = () => '';
let fechaComoInput = () => '';
let fechaLocalDesdeInput = () => undefined;
let renderizar = () => {};

const formatoNumero = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function inicializarVistaMovimiento(dependencias = {}) {
  if (typeof dependencias.formatearMonto === 'function') {
    formatearMonto = dependencias.formatearMonto;
  }
  if (typeof dependencias.formatearMontoEditable === 'function') {
    formatearMontoEditable = dependencias.formatearMontoEditable;
  }
  if (typeof dependencias.hoyComoInput === 'function') {
    hoyComoInput = dependencias.hoyComoInput;
  }
  if (typeof dependencias.fechaComoInput === 'function') {
    fechaComoInput = dependencias.fechaComoInput;
  }
  if (typeof dependencias.fechaLocalDesdeInput === 'function') {
    fechaLocalDesdeInput = dependencias.fechaLocalDesdeInput;
  }
  if (typeof dependencias.renderizar === 'function') {
    renderizar = dependencias.renderizar;
  }

  if (inicializada) {
    return;
  }

  inicializada = true;

  dialogoMovimiento.addEventListener('cancel', (evento) => {
    evento.preventDefault();

    if (manejarCancelacionSelectorBanco()) {
      return;
    }

    if (manejarCancelacionSelectorCategoria()) {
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
    reiniciarSelectorBanco();
    reiniciarSelectorCategoria();
    dialogoMovimiento.classList.remove('cerrando');
    dialogoMovimiento.classList.remove('selector-abierto');
    modoFormulario = 'movimiento';
    plantillaEditandoId = '';
    recurrenteEditandoId = '';
    reiniciarPlantillaAplicada();
    if (recurrenteFrecuencia) {
      recurrenteFrecuencia.value = 'mensual';
    }
    aplicarModoFormulario();
  });

  botonAbrirFormulario.addEventListener('click', () => {
    modoFormulario = 'movimiento';
    plantillaEditandoId = '';
    recurrenteEditandoId = '';
    movimientoEnEdicion = null;
    cerrandoMovimiento = false;
    dialogoMovimiento.classList.remove('cerrando');
    reiniciarFormulario();
    dialogoMovimiento.showModal();
  });

  descripcionInput.addEventListener('input', () => {
    errorParrafo.textContent = '';
  });

  for (const boton of botonesTipo) {
    boton.addEventListener('click', () => {
      seleccionarTipoMovimiento(boton.dataset.tipo);
    });
  }

  botonCancelarMovimiento.addEventListener('click', () => {
    cerrarDialogoMovimiento();
  });

  montoInput.addEventListener('input', manejarEntradaMonto);
  montoInput.addEventListener('focus', ajustarAnchoMonto);
  montoInput.addEventListener('blur', () => {
    montoInput.style.width = '';
    actualizarMontoDisplay();
  });

  cuatroPorMilInput.addEventListener('change', actualizarOpcionCuatroPorMil);

  formulario.addEventListener('submit', manejarEnvioFormulario);
}

export function obtenerTipoSeleccionadoMovimiento() {
  return tipoSeleccionado;
}

export function seleccionarTipoMovimiento(tipo) {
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

export function limpiarErrorFormularioMovimiento() {
  errorParrafo.textContent = '';
}

export function puedeUsarPlantillasEnMovimiento() {
  return modoFormulario === 'movimiento' && !movimientoEnEdicion;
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

  const visible =
    modoFormulario === 'movimiento' && !movimientoEnEdicion && tipoSeleccionado === 'gasto';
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
  montoDisplay.textContent = Number.isFinite(numero) ? formatoNumero.format(numero) : '0,00';
  actualizarValorCuatroPorMil();
}

function manejarEntradaMonto() {
  const posicion = montoInput.selectionStart ?? montoInput.value.length;
  const alFinal = posicion === montoInput.value.length;
  const digitosAntes = montoInput.value.slice(0, posicion).replace(/\D/g, '').length;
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

function reiniciarFormulario() {
  reiniciarPlantillaAplicada();
  if (recurrenteFrecuencia) {
    recurrenteFrecuencia.value = 'mensual';
  }
  if (cuatroPorMilInput) {
    cuatroPorMilInput.checked = false;
  }
  seleccionarTipoMovimiento('gasto');
  montoInput.value = '';
  montoInput.style.width = '';
  descripcionInput.value = '';
  fechaInput.value = hoyComoInput();
  actualizarMontoDisplay();
  ajustarTamanoMonto();
  limpiarCategoriaSeleccionada();
  restablecerBancoSeleccionado();
  actualizarCampoBanco();
  cerrarSelectorBanco(false);
  cerrarSelectorIconos(false);
  aplicarModoFormulario();
}

export function abrirEdicionMovimiento(movimiento) {
  modoFormulario = 'movimiento';
  plantillaEditandoId = '';
  recurrenteEditandoId = '';
  movimientoEnEdicion = movimiento;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();
  seleccionarTipoMovimiento(movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto');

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
  establecerBancoSeleccionado(esBancoValido(movimiento.banco) ? movimiento.banco : '');
  actualizarCampoBanco();

  errorParrafo.textContent = '';
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.showModal();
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

function manejarEnvioFormulario(evento) {
  evento.preventDefault();

  if (!tipoSeleccionado) {
    return;
  }

  errorParrafo.textContent = '';

  try {
    const fecha = fechaInput.value ? fechaLocalDesdeInput(fechaInput.value) : undefined;
    const descripcion = descripcionInput.value;
    const monto = Number(montoInput.value.replace(/\./g, '').replace(',', '.'));
    const categoriaSeleccionada = obtenerCategoriaSeleccionada();
    const nombreCategoria = categoriaSeleccionada.nombre;
    const icono = categoriaSeleccionada.icono;
    const banco = obtenerBancoSeleccionado();

    if (modoFormulario === 'plantilla') {
      const datosPlantilla = {
        nombre: descripcion,
        tipo: tipoSeleccionado,
        monto,
        icono,
        categoria: nombreCategoria,
        banco,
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
        icono,
        categoria: nombreCategoria,
        banco,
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
        icono,
        categoria: nombreCategoria,
        banco,
      });
    } else if (tipoSeleccionado === 'ingreso') {
      registrarIngreso(monto, fecha, descripcion, icono, nombreCategoria, banco);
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
        icono,
        nombreCategoria,
        banco
      );
    }

    montoInput.value = '';
    montoInput.style.width = '';
    descripcionInput.value = '';
    cuatroPorMilInput.checked = false;
    limpiarCategoriaSeleccionada();
    restablecerBancoSeleccionado();
    actualizarCampoBanco();
    actualizarMontoDisplay();
    actualizarOpcionCuatroPorMil();
    cerrarDialogoMovimiento();
    renderizar();
    renderizarBancos();
  } catch (error) {
    errorParrafo.textContent = error.message;
  }
}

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

export function aplicarPlantillaAlFormulario(plantilla) {
  seleccionarTipoMovimiento(plantilla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
  const montoCentavos = Number.isFinite(Number(plantilla.monto))
    ? Math.max(0, Math.round(Number(plantilla.monto) * 100))
    : 0;
  montoInput.value = formatearMontoEditable(String(montoCentavos));
  montoInput.style.width = '';
  descripcionInput.value = plantilla.nombre;
  precargarCategoriaMovimiento(plantilla);
  establecerBancoSeleccionado(
    esBancoValido(plantilla.banco) && obtenerBancosActivos().includes(plantilla.banco)
      ? plantilla.banco
      : ''
  );
  actualizarCampoBanco();
  if (cuatroPorMilInput) {
    cuatroPorMilInput.checked = false;
  }
  actualizarMontoDisplay();
  ajustarTamanoMonto();
  actualizarOpcionCuatroPorMil();
}

export function abrirEditorPlantilla(id = '') {
  const plantilla = id ? obtenerPlantilla(id) : null;
  if (id && !plantilla) {
    mostrarEstadoPlantillasAjustes('La plantilla ya no existe.', true);
    renderizarPlantillasAjustes();
    return;
  }

  modoFormulario = 'plantilla';
  plantillaEditandoId = plantilla ? plantilla.id : '';
  recurrenteEditandoId = '';
  movimientoEnEdicion = null;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();

  if (plantilla) {
    seleccionarTipoMovimiento(plantilla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
    const montoCentavos = Number.isFinite(Number(plantilla.monto))
      ? Math.max(0, Math.round(Number(plantilla.monto) * 100))
      : 0;
    montoInput.value = formatearMontoEditable(String(montoCentavos));
    montoInput.style.width = '';
    actualizarMontoDisplay();
    ajustarTamanoMonto();
    descripcionInput.value = plantilla.nombre;
    precargarCategoriaMovimiento(plantilla);
    establecerBancoSeleccionado(esBancoValido(plantilla.banco) ? plantilla.banco : '');
    actualizarCampoBanco();
  }

  aplicarModoFormulario();
  errorParrafo.textContent = '';
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.showModal();
}

export function abrirEditorRecurrente(id = '') {
  const regla = id ? obtenerRecurrente(id) : null;
  if (id && !regla) {
    mostrarEstadoRecurrentesAjustes('El movimiento recurrente ya no existe.', true);
    renderizarRecurrentesAjustes();
    return;
  }

  modoFormulario = 'recurrente';
  recurrenteEditandoId = regla ? regla.id : '';
  plantillaEditandoId = '';
  movimientoEnEdicion = null;
  cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  reiniciarFormulario();

  if (regla) {
    seleccionarTipoMovimiento(regla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
    const montoCentavos = Number.isFinite(Number(regla.monto))
      ? Math.max(0, Math.round(Number(regla.monto) * 100))
      : 0;
    montoInput.value = formatearMontoEditable(String(montoCentavos));
    montoInput.style.width = '';
    actualizarMontoDisplay();
    ajustarTamanoMonto();
    descripcionInput.value = regla.nombre || '';
    precargarCategoriaMovimiento(regla);
    establecerBancoSeleccionado(esBancoValido(regla.banco) ? regla.banco : '');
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
