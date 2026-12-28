import { inicializarBancosUi, nombreVisibleBanco, logoVisibleBanco, pintarAvatarBanco } from './bancos-ui.js';
import { inicializarVistaBancos, renderizarBancos } from './bancos-vista.js';
import {
  inicializarVistaBilletera,
  abrirVistaBilletera,
  volverAVistaBilletera,
  volverDeEstadisticas,
  estaBilleteraAbierta,
  obtenerBancoBilleteraAbierta,
} from './billetera-vista.js';
import { inicializarVistaPerfil } from './perfil-vista.js';
import { inicializarVistaFaceId } from './faceid-vista.js';
import { inicializarVistaHistorial } from './historial-vista.js';
import { inicializarVistaEstadisticas, renderizarEstadisticas } from './estadisticas-vista.js';
import {
  inicializarVistaPresupuestos,
  renderizarPresupuestosStats,
} from './presupuestos-vista.js';
import { inicializarVistaMetas, renderizarMetasBilletera } from './metas-vista.js';
import { inicializarVistaPlantillas } from './plantillas-vista.js';
import {
  inicializarVistaRecurrentes,
  procesarRecurrentesPendientes,
} from './recurrentes-vista.js';
import {
  inicializarVistaMovimiento,
  abrirEdicionMovimiento,
  abrirEditorPlantilla,
  abrirEditorRecurrente,
  aplicarPlantillaAlFormulario,
  puedeUsarPlantillasEnMovimiento,
  limpiarErrorFormularioMovimiento,
  obtenerTipoSeleccionadoMovimiento,
  seleccionarTipoMovimiento,
} from './movimiento-vista.js';
import {
  inicializarSelectorBancoVista,
  actualizarCampoBanco,
  selectorBancoAbierto,
  limpiarBancoSeleccionadoEliminado,
} from './selector-banco-vista.js';
import {
  inicializarSelectorCategoriaVista,
  actualizarCampoIcono,
  renderizarCategoriasIconos,
  renderizarCategoriasPropias,
  selectorCategoriaAbierto,
} from './selector-categoria-vista.js';
import { inicializarVistaAjustes, abrirConfirmacionAjustes } from './ajustes-vista.js';
import { inicializarMasInicioVista } from './mas-inicio-vista.js';
import { inicializarDatosDanadosVista } from './datos-danados-vista.js';
import {
  formatoNumero,
  formatearMonto,
  fechaLocalDesdeInput,
  fechaComoInput,
  hoyComoInput,
  normalizarTexto,
  nombreMovimiento,
  inicialesMovimiento,
  colorAvatar,
  formatearMontoEditable,
  formatearEntradaMontoInput,
  formatearEntradaMontoEditable,
} from './formato.js';
import {
  actualizarSaludo,
  saludoConNombre,
  programarActualizacionSaludo,
  renderizarInicio,
} from './inicio-vista.js';
import {
  actualizarNavegacion,
  guardarScrollVistaPrincipalVisible,
  mostrarVista,
  inicializarVistaNavegacion,
} from './navegacion-vista.js';
import { cerrarDialogoAnimado } from './dialogos-ui.js';
import { inicializarTema } from './tema.js';
import { procesarAlertasPresupuestos, procesarAlertasMetas, manejarErrorAvisos } from './alertas.js';
import {
  manejarClickMovimiento,
  inicializarDetalleMovimientoVista,
} from './detalle-movimiento-vista.js';

const VERSION_APLICACION_AJUSTES = '1.0.11';

inicializarTema();

function renderizar() {
  renderizarInicio();
  procesarAlertasPresupuestos().catch(manejarErrorAvisos);
  procesarAlertasMetas().catch(manejarErrorAvisos);
}

/* ============================================================
   Bloqueo de gestos y navegación principal
   ============================================================ */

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

/* ============================================================
   Bancos y billetera (interfaz en bancos-ui.js, bancos-vista.js y billetera-vista.js)
   ============================================================ */

inicializarBancosUi({ colorAvatar });

inicializarSelectorBancoVista({
  estaSelectorCategoriaAbierto: selectorCategoriaAbierto,
});

inicializarSelectorCategoriaVista({
  obtenerTipoSeleccionado: obtenerTipoSeleccionadoMovimiento,
  seleccionarTipo: seleccionarTipoMovimiento,
  limpiarErrorFormulario: limpiarErrorFormularioMovimiento,
  normalizarTexto,
  estaSelectorBancoAbierto: selectorBancoAbierto,
});

inicializarVistaMovimiento({
  formatearMonto,
  formatearMontoEditable,
  hoyComoInput,
  fechaComoInput,
  fechaLocalDesdeInput,
  renderizar,
});

inicializarVistaBancos({
  formatearMonto,
  formatearEntradaMontoEditable,
  formatoNumero,
  cerrarDialogoAnimado,
  renderizar,
  abrirVistaBilletera,
  limpiarBancoSeleccionadoEliminado,
});

inicializarVistaBilletera({
  formatearMonto,
  renderizarMetasBilletera,
  renderizarEstadisticas,
  mostrarVista,
  actualizarNavegacion,
});

/* ============================================================
   Metas de ahorro / apartados (interfaz en metas-vista.js)
   ============================================================ */

inicializarVistaMetas({
  formatearMonto,
  formatearMontoEditable,
  formatearEntradaMontoEditable,
  normalizarTexto,
  nombreVisibleBanco,
  cerrarDialogoAnimado,
  abrirConfirmacionAjustes,
  renderizarBancos,
  renderizar,
  obtenerBancoBilleteraAbierta,
});

inicializarVistaPresupuestos({
  formatearMonto,
  formatearMontoEditable,
  formatearEntradaMontoInput,
});

inicializarVistaPlantillas({
  formatearMonto,
  nombreVisibleBanco,
  abrirConfirmacionAjustes,
  abrirEditorPlantilla,
  puedeUsarPlantillasEnMovimiento,
  aplicarPlantillaAlFormulario,
  limpiarErrorFormulario: limpiarErrorFormularioMovimiento,
});

inicializarVistaRecurrentes({
  formatearMonto,
  abrirConfirmacionAjustes,
  abrirEditorRecurrente,
  hoyComoInput,
  fechaLocalDesdeInput,
  renderizarBancos,
  renderizar,
});

inicializarVistaHistorial({
  formatearMonto,
  normalizarTexto,
  nombreVisibleBanco,
  fechaComoInput,
  nombreMovimiento,
  inicialesMovimiento,
  colorAvatar,
  guardarScrollVistaPrincipalVisible,
  renderizar,
  mostrarVista,
  volverAVistaBilletera,
  estaBilleteraAbierta,
  manejarClickMovimiento,
});

inicializarVistaEstadisticas({
  formatearMonto,
  nombreVisibleBanco,
  pintarAvatarBanco,
  logoVisibleBanco,
  renderizarPresupuestosStats,
  volverDeEstadisticas,
});

inicializarVistaAjustes({
  versionAplicacion: VERSION_APLICACION_AJUSTES,
  cerrarDialogoAnimado,
});

inicializarMasInicioVista();
inicializarDatosDanadosVista();

inicializarVistaNavegacion();

inicializarDetalleMovimientoVista({
  cerrarDialogoAnimado,
  renderizar,
  renderizarBancos,
  abrirEdicionMovimiento,
});

programarActualizacionSaludo();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    actualizarSaludo();
    procesarRecurrentesPendientes();
    procesarAlertasPresupuestos().catch(manejarErrorAvisos);
    procesarAlertasMetas().catch(manejarErrorAvisos);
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
   Ajustes (modal en ajustes-vista.js y respaldo/Excel en respaldo-ajustes.js)
   ============================================================ */


/* ============================================================
   Perfil (pantalla extraída a perfil-vista.js)
   ============================================================ */

inicializarVistaPerfil({
  guardarScrollVistaPrincipalVisible,
  mostrarVista,
  actualizarSaludo,
  saludoConNombre,
  abrirConfirmacionAjustes,
});


/* ============================================================
   Bloqueo opcional con Face ID (pantalla extraída a faceid-vista.js)
   ============================================================ */

inicializarVistaFaceId();
