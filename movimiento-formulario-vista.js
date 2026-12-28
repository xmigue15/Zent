// Formulario del modal de movimiento: tipo, textos, modos, edición y editores de plantilla/recurrente.

import { obtenerPlantilla } from './plantillas.js';
import {
  renderizarPlantillasAjustes,
  renderizarPlantillasMovimiento,
  mostrarEstadoPlantillasAjustes,
  reiniciarPlantillaAplicada,
} from './plantillas-vista.js';
import { obtenerRecurrente } from './recurrentes.js';
import {
  renderizarRecurrentesAjustes,
  mostrarEstadoRecurrentesAjustes,
} from './recurrentes-vista.js';
import { esBancoValido, obtenerBancosActivos } from './bancos.js';
import {
  precargarCategoriaMovimiento,
  limpiarCategoriaSeleccionada,
  cerrarSelectorIconos,
  limpiarSeleccionAlCambiarTipo,
} from './selector-categoria-vista.js';
import {
  establecerBancoSeleccionado,
  restablecerBancoSeleccionado,
  actualizarCampoBanco,
  cerrarSelectorBanco,
} from './selector-banco-vista.js';
import { estado, dependencias } from './movimiento-base-vista.js';
import {
  actualizarOpcionCuatroPorMil,
  actualizarMontoDisplay,
  ajustarTamanoMonto,
} from './movimiento-monto-vista.js';

const montoInput = document.querySelector('#monto');
const fechaInput = document.querySelector('#fecha');
const descripcionInput = document.querySelector('#descripcion');
const errorParrafo = document.querySelector('#error');
let origenExpansionActual = null;
const dialogoMovimiento = document.querySelector('#dialogo-movimiento');
const botonAgregar = document.querySelector('#boton-agregar');
const tipoSlider = document.querySelector('.tipo-slider');
const botonesTipo = document.querySelectorAll('.opcion-tipo');
const tituloMovimiento = document.querySelector('#titulo-movimiento');
const preguntaMonto = document.querySelector('#pregunta-monto');
const cuatroPorMilInput = document.querySelector('#cuatro-por-mil');
const fechaEtiqueta = document.querySelector('#fecha-etiqueta');
const descripcionEtiqueta = document.querySelector('#descripcion-etiqueta');
const recurrenteFrecuenciaCampo = document.querySelector('#recurrente-frecuencia-campo');
const recurrenteFrecuencia = document.querySelector('#recurrente-frecuencia');

export function seleccionarTipoMovimiento(tipo) {
  const tipoAnterior = estado.tipoSeleccionado;
  estado.tipoSeleccionado = tipo;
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

function actualizarTextosFormularioMovimiento() {
  const esGasto = estado.tipoSeleccionado === 'gasto';

  if (estado.modoFormulario === 'plantilla') {
    tituloMovimiento.textContent = estado.plantillaEditandoId ? 'Editar plantilla' : 'Nueva plantilla';
    botonAgregar.textContent = estado.plantillaEditandoId ? 'Guardar cambios' : 'Crear plantilla';
  } else if (estado.modoFormulario === 'recurrente') {
    tituloMovimiento.textContent = estado.recurrenteEditandoId ? 'Editar recurrente' : 'Nuevo recurrente';
    botonAgregar.textContent = estado.recurrenteEditandoId ? 'Guardar cambios' : 'Crear recurrente';
  } else {
    const accion = estado.movimientoEnEdicion ? 'Editar' : 'Nuevo';
    tituloMovimiento.textContent = `${accion} ${esGasto ? 'gasto' : 'ingreso'}`;
    botonAgregar.textContent = estado.movimientoEnEdicion
      ? 'Guardar cambios'
      : esGasto
        ? 'Guardar gasto'
        : 'Guardar ingreso';
  }

  preguntaMonto.textContent = esGasto
    ? '¿De cuánto fue el gasto?'
    : '¿De cuánto fue el ingreso?';
}

export function aplicarModoFormulario() {
  const esPlantilla = estado.modoFormulario === 'plantilla';
  const esRecurrente = estado.modoFormulario === 'recurrente';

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

export function reiniciarFormulario() {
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
  fechaInput.value = dependencias.hoyComoInput();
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
  estado.modoFormulario = 'movimiento';
  estado.plantillaEditandoId = '';
  estado.recurrenteEditandoId = '';
  estado.movimientoEnEdicion = movimiento;
  estado.cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  limpiarOrigenExpansionMovimiento();
  reiniciarFormulario();
  seleccionarTipoMovimiento(movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto');

  const montoCentavos = Math.round(Number(movimiento.monto) * 100);
  montoInput.value = Number.isFinite(montoCentavos)
    ? dependencias.formatearMontoEditable(String(Math.max(0, montoCentavos)))
    : '';
  montoInput.style.width = '';
  actualizarMontoDisplay();
  ajustarTamanoMonto();

  const fecha = new Date(movimiento.fecha);
  fechaInput.value = Number.isNaN(fecha.getTime())
    ? dependencias.hoyComoInput()
    : dependencias.fechaComoInput(fecha);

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

export function cerrarDialogoMovimiento() {
  if (!dialogoMovimiento.open || estado.cerrandoMovimiento) {
    return;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    dialogoMovimiento.close();
    return;
  }

  estado.cerrandoMovimiento = true;
  dialogoMovimiento.classList.add('cerrando');
  const nombreAnimacion = dialogoMovimiento.dataset.origenExpansion === 'boton'
    ? 'dialogo-contraer'
    : 'dialogo-bajar';

  const cerrar = () => {
    if (dialogoMovimiento.open) {
      dialogoMovimiento.close();
    }
  };

  dialogoMovimiento.addEventListener(
    'animationend',
    (evento) => {
      if (evento.animationName === nombreAnimacion) {
        cerrar();
      }
    },
    { once: true }
  );

  setTimeout(cerrar, 320);
}

export function limpiarOrigenExpansionMovimiento() {
  dialogoMovimiento.removeAttribute('data-origen-expansion');
  for (const variable of [
    '--origen-expansion-dx',
    '--origen-expansion-dy',
    '--origen-expansion-sx',
    '--origen-expansion-sy',
  ]) {
    dialogoMovimiento.style.removeProperty(variable);
  }
  if (origenExpansionActual) {
    origenExpansionActual.classList.remove('origen-expansion-oculto');
    origenExpansionActual = null;
  }
}

export function configurarExpansionMovimiento(origen) {
  limpiarOrigenExpansionMovimiento();
  if (!origen || !dialogoMovimiento.open) {
    return;
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const rectDialogo = dialogoMovimiento.getBoundingClientRect();
  const rectOrigen = origen.getBoundingClientRect();
  if (!rectDialogo.width || !rectDialogo.height || !rectOrigen.width || !rectOrigen.height) {
    return;
  }

  const centroDialogoX = rectDialogo.left + rectDialogo.width / 2;
  const centroDialogoY = rectDialogo.top + rectDialogo.height / 2;
  const centroOrigenX = rectOrigen.left + rectOrigen.width / 2;
  const centroOrigenY = rectOrigen.top + rectOrigen.height / 2;
  dialogoMovimiento.style.setProperty('--origen-expansion-dx', `${centroOrigenX - centroDialogoX}px`);
  dialogoMovimiento.style.setProperty('--origen-expansion-dy', `${centroOrigenY - centroDialogoY}px`);
  dialogoMovimiento.style.setProperty('--origen-expansion-sx', String(rectOrigen.width / rectDialogo.width));
  dialogoMovimiento.style.setProperty('--origen-expansion-sy', String(rectOrigen.height / rectDialogo.height));
  dialogoMovimiento.dataset.origenExpansion = 'boton';
  origen.classList.add('origen-expansion-oculto');
  origenExpansionActual = origen;
}

export function aplicarPlantillaAlFormulario(plantilla) {
  seleccionarTipoMovimiento(plantilla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
  const montoCentavos = Number.isFinite(Number(plantilla.monto))
    ? Math.max(0, Math.round(Number(plantilla.monto) * 100))
    : 0;
  montoInput.value = dependencias.formatearMontoEditable(String(montoCentavos));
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

  estado.modoFormulario = 'plantilla';
  estado.plantillaEditandoId = plantilla ? plantilla.id : '';
  estado.recurrenteEditandoId = '';
  estado.movimientoEnEdicion = null;
  estado.cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  limpiarOrigenExpansionMovimiento();
  reiniciarFormulario();

  if (plantilla) {
    seleccionarTipoMovimiento(plantilla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
    const montoCentavos = Number.isFinite(Number(plantilla.monto))
      ? Math.max(0, Math.round(Number(plantilla.monto) * 100))
      : 0;
    montoInput.value = dependencias.formatearMontoEditable(String(montoCentavos));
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

  estado.modoFormulario = 'recurrente';
  estado.recurrenteEditandoId = regla ? regla.id : '';
  estado.plantillaEditandoId = '';
  estado.movimientoEnEdicion = null;
  estado.cerrandoMovimiento = false;
  dialogoMovimiento.classList.remove('cerrando');
  limpiarOrigenExpansionMovimiento();
  reiniciarFormulario();

  if (regla) {
    seleccionarTipoMovimiento(regla.tipo === 'ingreso' ? 'ingreso' : 'gasto');
    const montoCentavos = Number.isFinite(Number(regla.monto))
      ? Math.max(0, Math.round(Number(regla.monto) * 100))
      : 0;
    montoInput.value = dependencias.formatearMontoEditable(String(montoCentavos));
    montoInput.style.width = '';
    actualizarMontoDisplay();
    ajustarTamanoMonto();
    descripcionInput.value = regla.nombre || '';
    precargarCategoriaMovimiento(regla);
    establecerBancoSeleccionado(esBancoValido(regla.banco) ? regla.banco : '');
    actualizarCampoBanco();
    fechaInput.value = regla.proximaFecha || dependencias.hoyComoInput();
    if (recurrenteFrecuencia) {
      recurrenteFrecuencia.value = regla.frecuencia || 'mensual';
    }
  }

  aplicarModoFormulario();
  errorParrafo.textContent = '';
  dialogoMovimiento.scrollTop = 0;
  dialogoMovimiento.showModal();
}
