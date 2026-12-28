// Estructura de Billetera: hoja de filtros del historial.
export default `    <dialog
      id="historial-filtros-panel"
      class="dialogo hoja-inferior historial-filtros-panel"
      aria-labelledby="historial-filtros-titulo"
    >
      <div class="hoja-inferior-cabecera">
        <div class="hoja-inferior-titulos">
          <h2 id="historial-filtros-titulo" class="hoja-inferior-titulo">Filtrar movimientos</h2>
          <p class="hoja-inferior-subtitulo">Los cambios se aplican al instante</p>
        </div>
        <div class="historial-filtros-acciones">
          <button type="button" id="historial-filtros-limpiar" class="historial-filtros-limpiar">
            Limpiar filtros
          </button>
          <button type="button" id="historial-filtros-cerrar" class="hoja-inferior-cerrar" aria-label="Cerrar filtros">×</button>
        </div>
      </div>

        <div class="filtro-grupo">
          <span class="filtro-etiqueta">Tipo</span>
          <div class="filtro-tipo-grupo" role="group" aria-label="Tipo de movimiento">
            <button type="button" class="filtro-tipo-boton activo" data-tipo-filtro="" aria-pressed="true">
              Todos
            </button>
            <button type="button" class="filtro-tipo-boton" data-tipo-filtro="gasto" aria-pressed="false">
              Gastos
            </button>
            <button type="button" class="filtro-tipo-boton" data-tipo-filtro="ingreso" aria-pressed="false">
              Ingresos
            </button>
          </div>
        </div>

        <div class="filtros-historial-grid">
          <div class="filtro-campo">
            <label for="filtro-categoria-historial">Categoría</label>
            <div class="filtro-select-campo">
              <select id="filtro-categoria-historial">
                <option value="">Todas las categorías</option>
              </select>
              <svg
                class="filtro-select-flecha"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="m6 9 6 6 6-6"></path>
              </svg>
            </div>
          </div>

          <div class="filtro-campo">
            <label for="filtro-banco-historial">Banco</label>
            <div class="filtro-select-campo">
              <select id="filtro-banco-historial">
                <option value="">Todos los bancos</option>
              </select>
              <svg
                class="filtro-select-flecha"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="m6 9 6 6 6-6"></path>
              </svg>
            </div>
          </div>
        </div>

        <div class="filtros-historial-grid">
          <div class="filtro-campo">
            <label for="filtro-fecha-desde">Desde</label>
            <input id="filtro-fecha-desde" type="date">
          </div>
          <div class="filtro-campo">
            <label for="filtro-fecha-hasta">Hasta</label>
            <input id="filtro-fecha-hasta" type="date">
          </div>
        </div>

        <div class="filtros-historial-grid">
          <div class="filtro-campo">
            <label for="filtro-monto-min">Monto mínimo</label>
            <div class="filtro-monto-campo">
              <span aria-hidden="true">$</span>
              <input
                id="filtro-monto-min"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.01"
                placeholder="0"
              >
            </div>
          </div>
          <div class="filtro-campo">
            <label for="filtro-monto-max">Monto máximo</label>
            <div class="filtro-monto-campo">
              <span aria-hidden="true">$</span>
              <input
                id="filtro-monto-max"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.01"
                placeholder="0"
              >
            </div>
          </div>
        </div>

        <p id="historial-filtros-error" class="error historial-filtros-error" role="alert"></p>
    </dialog>

`;
