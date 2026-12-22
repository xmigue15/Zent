// Coordinador de la vista Mis Bancos: listeners de la lista e inicialización de submódulos.

import { mostrarHistorial } from './historial-vista.js';
import {
  inicializarTarjetasBancosVista,
  renderizarBancos,
} from './bancos-tarjetas-vista.js';
import {
  inicializarEliminarBancoVista,
  abrirDialogoEliminarBanco,
} from './bancos-eliminar-vista.js';
import {
  inicializarEdicionBancoVista,
  abrirDialogoSaldoBanco,
} from './bancos-edicion-vista.js';
import {
  inicializarAgregarBancoVista,
} from './bancos-agregar-vista.js';
import {
  inicializarTransferenciaBancosVista,
} from './bancos-transferir-vista.js';

const listaBancosVista = document.querySelector('#lista-bancos-vista');


let inicializadaBancos = false;
let abrirVistaBilletera;

function registrarEventosBancos() {
listaBancosVista.addEventListener('click', (evento) => {
  const botonMovimientos = evento.target.closest('.banco-movimientos');

  if (botonMovimientos) {
    mostrarHistorial(botonMovimientos.dataset.banco, { origen: 'cards' });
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

}

export function inicializarVistaBancos(dependencias = {}) {
  if (inicializadaBancos) {
    return;
  }

  const {
    formatearMonto,
    formatearEntradaMontoEditable,
    formatoNumero,
    cerrarDialogoAnimado,
    renderizar,
    abrirVistaBilletera: abrirBilletera,
    limpiarBancoSeleccionadoEliminado,
  } = dependencias;

  abrirVistaBilletera = abrirBilletera;
  inicializadaBancos = true;

  inicializarTarjetasBancosVista({ formatearMonto });
  inicializarEliminarBancoVista({
    formatearMonto,
    cerrarDialogoAnimado,
    renderizar,
    renderizarBancos,
    limpiarBancoSeleccionadoEliminado,
  });
  inicializarEdicionBancoVista({
    formatearMonto,
    formatearEntradaMontoEditable,
    formatoNumero,
    cerrarDialogoAnimado,
    renderizar,
    renderizarBancos,
  });
  inicializarAgregarBancoVista({
    formatearMonto,
    formatearEntradaMontoEditable,
    cerrarDialogoAnimado,
    renderizar,
    renderizarBancos,
  });
  inicializarTransferenciaBancosVista({
    formatearMonto,
    formatearEntradaMontoEditable,
    cerrarDialogoAnimado,
    renderizar,
    renderizarBancos,
  });
  registrarEventosBancos();
}

export { renderizarBancos };
