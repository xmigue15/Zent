// Estado y dependencias compartidas del modal de movimiento.

export const estado = {
  movimientoEnEdicion: null,
  tipoSeleccionado: 'gasto',
  cerrandoMovimiento: false,
  modoFormulario: 'movimiento',
  plantillaEditandoId: '',
  recurrenteEditandoId: '',
  inicializada: false,
};

export const dependencias = {
  formatearMonto: (valor) => `$${Number(valor || 0).toFixed(2)}`,
  formatearMontoEditable: (valor) => String(valor || ''),
  hoyComoInput: () => '',
  fechaComoInput: () => '',
  fechaLocalDesdeInput: () => undefined,
  renderizar: () => {},
};

export const formatoNumero = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
