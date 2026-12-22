// Envío del modal de movimiento: gastos, ingresos, ediciones, plantillas y recurrentes.

import { registrarGasto, registrarIngreso, actualizarMovimiento } from './expenses.js';
import { crearPlantilla, actualizarPlantilla } from './plantillas.js';
import {
  renderizarPlantillasAjustes,
  renderizarPlantillasMovimiento,
  mostrarEstadoPlantillasAjustes,
} from './plantillas-vista.js';
import { crearRecurrente, actualizarRecurrente } from './recurrentes.js';
import {
  renderizarRecurrentesAjustes,
  mostrarEstadoRecurrentesAjustes,
  procesarRecurrentesPendientes,
} from './recurrentes-vista.js';
import { renderizarBancos } from './bancos-vista.js';
import {
  obtenerCategoriaSeleccionada,
  limpiarCategoriaSeleccionada,
} from './selector-categoria-vista.js';
import {
  obtenerBancoSeleccionado,
  restablecerBancoSeleccionado,
  actualizarCampoBanco,
} from './selector-banco-vista.js';
import { estado, dependencias } from './movimiento-base-vista.js';
import {
  calcularCuatroPorMilCentavos,
  actualizarMontoDisplay,
  actualizarOpcionCuatroPorMil,
} from './movimiento-monto-vista.js';
import { cerrarDialogoMovimiento } from './movimiento-formulario-vista.js';

const montoInput = document.querySelector('#monto');
const fechaInput = document.querySelector('#fecha');
const descripcionInput = document.querySelector('#descripcion');
const errorParrafo = document.querySelector('#error');
const cuatroPorMilInput = document.querySelector('#cuatro-por-mil');
const recurrenteFrecuencia = document.querySelector('#recurrente-frecuencia');

export function manejarEnvioFormulario(evento) {
  evento.preventDefault();

  if (!estado.tipoSeleccionado) {
    return;
  }

  errorParrafo.textContent = '';

  try {
    const fecha = fechaInput.value ? dependencias.fechaLocalDesdeInput(fechaInput.value) : undefined;
    const descripcion = descripcionInput.value;
    const monto = Number(montoInput.value.replace(/\./g, '').replace(',', '.'));
    const categoriaSeleccionada = obtenerCategoriaSeleccionada();
    const nombreCategoria = categoriaSeleccionada.nombre;
    const icono = categoriaSeleccionada.icono;
    const banco = obtenerBancoSeleccionado();

    if (estado.modoFormulario === 'plantilla') {
      const datosPlantilla = {
        nombre: descripcion,
        tipo: estado.tipoSeleccionado,
        monto,
        icono,
        categoria: nombreCategoria,
        banco,
      };

      if (estado.plantillaEditandoId) {
        actualizarPlantilla(estado.plantillaEditandoId, datosPlantilla);
      } else {
        crearPlantilla(datosPlantilla);
      }

      cerrarDialogoMovimiento();
      renderizarPlantillasAjustes();
      renderizarPlantillasMovimiento();
      mostrarEstadoPlantillasAjustes('Plantilla guardada.');
      return;
    }

    if (estado.modoFormulario === 'recurrente') {
      const datosRecurrente = {
        nombre: descripcion,
        tipo: estado.tipoSeleccionado,
        monto,
        icono,
        categoria: nombreCategoria,
        banco,
        frecuencia: recurrenteFrecuencia.value,
        proximaFecha: fechaInput.value,
      };

      if (estado.recurrenteEditandoId) {
        actualizarRecurrente(estado.recurrenteEditandoId, datosRecurrente);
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

    if (estado.movimientoEnEdicion) {
      actualizarMovimiento(estado.movimientoEnEdicion.id, {
        tipo: estado.tipoSeleccionado,
        monto,
        fecha,
        descripcion,
        icono,
        categoria: nombreCategoria,
        banco,
      });
    } else if (estado.tipoSeleccionado === 'ingreso') {
      registrarIngreso(monto, fecha, descripcion, icono, nombreCategoria, banco);
    } else {
      const montoCentavos = Number.isFinite(monto) ? Math.round(monto * 100) : 0;
      const montoConCuatroPorMil =
        cuatroPorMilInput.checked && estado.tipoSeleccionado === 'gasto'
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
    dependencias.renderizar();
    renderizarBancos();
  } catch (error) {
    errorParrafo.textContent = error.message;
  }
}
