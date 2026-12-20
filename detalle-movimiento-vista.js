// Dialogo de detalle de un movimiento (editar/eliminar) y apertura desde las filas.
import { obtenerMovimientos, eliminarMovimiento } from './expenses.js';
import { obtenerIcono } from './iconos.js';
import { obtenerNombreBanco } from './bancos.js';
import {
  formatearMonto,
  formatearFechaDetalle,
  nombreMovimiento,
  inicialesMovimiento,
  colorAvatar,
} from './formato.js';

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

let movimientoAEliminar = null;
let cerrarDialogoAnimadoDetalle = (dialogo, { valorRetorno } = {}) => {
  if (valorRetorno !== undefined) {
    dialogo.returnValue = valorRetorno;
  }

  if (dialogo.open) {
    dialogo.close();
  }
};
let renderizarTrasCambio = () => {};
let renderizarBancosTrasCambio = () => {};
let abrirEdicionMovimientoDetalle = () => {};
let detalleInicializado = false;

function fijarDatoDetalle(elemento, valor, textoVacio) {
  elemento.textContent = valor || textoVacio;
  elemento.classList.toggle('detalle-vacio', !valor);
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

export function manejarClickMovimiento(evento) {
  const boton = evento.target.closest('button[data-id]');

  if (!boton) {
    return;
  }

  abrirDialogoEliminar(boton.dataset.id);
}

export function inicializarDetalleMovimientoVista({
  cerrarDialogoAnimado,
  renderizar,
  renderizarBancos,
  abrirEdicionMovimiento,
} = {}) {
  if (detalleInicializado) {
    return;
  }

  detalleInicializado = true;

  if (typeof cerrarDialogoAnimado === 'function') {
    cerrarDialogoAnimadoDetalle = cerrarDialogoAnimado;
  }
  if (typeof renderizar === 'function') {
    renderizarTrasCambio = renderizar;
  }
  if (typeof renderizarBancos === 'function') {
    renderizarBancosTrasCambio = renderizarBancos;
  }
  if (typeof abrirEdicionMovimiento === 'function') {
    abrirEdicionMovimientoDetalle = abrirEdicionMovimiento;
  }

  dialogo.querySelector('form').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const accion = evento.submitter ? evento.submitter.value : '';
    cerrarDialogoAnimadoDetalle(dialogo, {
      valorRetorno: accion,
      alCerrar: () => {
        if (accion === 'eliminar' && movimientoAEliminar) {
          eliminarMovimiento(movimientoAEliminar.id);
          movimientoAEliminar = null;
          renderizarTrasCambio();
          renderizarBancosTrasCambio();
        }
      },
    });
  });

  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrarDialogoAnimadoDetalle(dialogo, { valorRetorno: '' });
  });

  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      evento.preventDefault();
      cerrarDialogoAnimadoDetalle(dialogo, { valorRetorno: '' });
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
      renderizarTrasCambio();
      renderizarBancosTrasCambio();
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
    cerrarDialogoAnimadoDetalle(dialogo, {
      valorRetorno: '',
      alCerrar: () => abrirEdicionMovimientoDetalle(movimiento),
    });
  });
}
