import {
  prepararPresupuestosAjustes,
  editorPresupuestosAbierto,
  abrirEditorPresupuestosAjustes,
  volverDeEditorPresupuestosAjustes,
  limpiarPresupuestosAjustes,
} from './presupuestos-vista.js';
import { renderizarPlantillasAjustes, mostrarEstadoPlantillasAjustes } from './plantillas-vista.js';
import { renderizarRecurrentesAjustes, mostrarEstadoRecurrentesAjustes } from './recurrentes-vista.js';
import { inicializarVistaRecordatorio, inicializarRecordatorioAjustes, limpiarRecordatorioAjustes } from './recordatorio-vista.js';
import { inicializarFaceIdAjustes, limpiarFaceIdAjustes } from './faceid-vista.js';
import { inicializarVistaAlertas, inicializarAlertasAjustes, limpiarAlertasAjustes } from './alertas-vista.js';
import { inicializarRespaldoAjustes, limpiarRespaldoAjustes } from './respaldo-ajustes.js';
import { inicializarAparienciaAjustes } from './apariencia-ajustes-vista.js';
import {
  inicializarCategoriasAjustes,
  prepararCategoriasAjustes,
  limpiarCategoriasAjustes,
  editorCategoriaAbierto,
  cerrarEditorCategoriaAjustes,
} from './ajustes-categorias-vista.js';

const botonAjustes = document.querySelector('#boton-ajustes');
const dialogoAjustes = document.querySelector('#dialogo-ajustes');
const ajustesTitulo = document.querySelector('#ajustes-titulo');
const botonCerrarAjustes = document.querySelector('#cerrar-ajustes');
const ajustesVersion = document.querySelector('#ajustes-version');
const dialogoAjustesConfirmar = document.querySelector('#dialogo-ajustes-confirmar');
const ajustesConfirmarTitulo = document.querySelector('#ajustes-confirmar-titulo');
const ajustesConfirmarMensaje = document.querySelector('#ajustes-confirmar-mensaje');
const ajustesConfirmarAccion = document.querySelector('#ajustes-confirmar-accion');

let ajustesConfirmacionPendiente = null;

let inicializada = false;
let versionAplicacionAjustes = '';
let cerrarDialogoAnimadoAjustes = (dialogo, { valorRetorno = 'cancelar' } = {}) => {
  dialogo.returnValue = valorRetorno;
  dialogo.close();
};

export function abrirConfirmacionAjustes({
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

function abrirDialogoAjustes() {
  if (dialogoAjustes.open) {
    return;
  }
  prepararCategoriasAjustes();
  prepararPresupuestosAjustes();
  limpiarRespaldoAjustes();
  mostrarEstadoPlantillasAjustes('');
  mostrarEstadoRecurrentesAjustes('');
  ajustesVersion.textContent = `Versión ${versionAplicacionAjustes}`;
  renderizarPlantillasAjustes();
  renderizarRecurrentesAjustes();
  inicializarFaceIdAjustes();
  inicializarRecordatorioAjustes();
  inicializarAlertasAjustes();
  dialogoAjustes.scrollTop = 0;
  dialogoAjustes.returnValue = '';
  dialogoAjustes.classList.remove('cerrando');
  dialogoAjustes.showModal();
  ajustesTitulo.focus({ preventScroll: true });
}

export function abrirAjustesEnPresupuestos() {
  abrirDialogoAjustes();
  if (!dialogoAjustes.open) {
    return;
  }
  abrirEditorPresupuestosAjustes();
}

/* ---------- Eventos de Ajustes ---------- */

function cerrarDialogoAjustes() {
  return cerrarDialogoAnimadoAjustes(dialogoAjustes, {
    valorRetorno: 'cancelar',
    nombreAnimacion: 'dialogo-ajustes-salir',
  });
}

export function inicializarVistaAjustes({ versionAplicacion = '', cerrarDialogoAnimado } = {}) {
  if (inicializada) {
    return;
  }

  inicializada = true;
  versionAplicacionAjustes = versionAplicacion;
  if (typeof cerrarDialogoAnimado === 'function') {
    cerrarDialogoAnimadoAjustes = cerrarDialogoAnimado;
  }

  inicializarRespaldoAjustes({ abrirConfirmacionAjustes });
  inicializarAparienciaAjustes();
  inicializarVistaRecordatorio({ dialogoAjustes });
  inicializarVistaAlertas({ dialogoAjustes });
  inicializarCategoriasAjustes({ abrirConfirmacionAjustes });

  botonAjustes.addEventListener('click', abrirDialogoAjustes);
  
  botonCerrarAjustes.addEventListener('click', () => {
    cerrarDialogoAjustes();
  });
  
  dialogoAjustes.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    if (editorPresupuestosAbierto()) {
      volverDeEditorPresupuestosAjustes();
      return;
    }
    if (editorCategoriaAbierto()) {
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
    limpiarCategoriasAjustes();
    limpiarPresupuestosAjustes();
    limpiarRespaldoAjustes();
    limpiarRecordatorioAjustes();
    limpiarAlertasAjustes();
    mostrarEstadoPlantillasAjustes('');
    mostrarEstadoRecurrentesAjustes('');
    limpiarFaceIdAjustes();
  });
  
  ajustesVersion.textContent = `Versión ${versionAplicacionAjustes}`;
  renderizarPlantillasAjustes();
  renderizarRecurrentesAjustes();
}
