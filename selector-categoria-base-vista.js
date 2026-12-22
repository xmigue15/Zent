// Estado y callbacks compartidos del selector de categoría e íconos del modal de movimiento.

export const estado = {
  iconoSeleccionado: '',
  categoriaSeleccionadaId: '',
  categoriaSeleccionadaNombre: '',
  categoriaAEliminar: null,
  categoriaIconoActiva: 'Todos',
  consultaIcono: '',
  selectorAbierto: false,
  vistaSelector: 'categorias',
  panelCategoriaAbierto: false,
  iconoParaCategoria: '',
};

export const callbacks = {
  obtenerTipoSeleccionado: () => 'gasto',
  seleccionarTipo: () => {},
  limpiarErrorFormulario: () => {},
  normalizarTexto: (texto) =>
    String(texto)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim(),
  estaSelectorBancoAbierto: () => false,
};
