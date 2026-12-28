// Estructura de Billetera: vista de Historial.
export default `    <section id="vista-historial" class="vista" hidden>
      <div class="historial-cabecera">
        <button type="button" id="volver-inicio" class="boton-volver" aria-label="Volver">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M19 12H5"></path>
            <path d="m12 19-7-7 7-7"></path>
          </svg>
        </button>
        <h1>Historial de movimientos</h1>
      </div>

      <div class="buscador historial-buscador">
        <input
          id="busqueda"
          type="search"
          placeholder="Buscar movimientos"
          aria-label="Buscar por descripción, categoría, banco, monto o fecha"
          aria-controls="lista"
          autocomplete="off"
          spellcheck="false"
          enterkeyhint="search"
        >
        <button
          type="button"
          id="historial-filtros-toggle"
          class="boton-filtros-historial"
          aria-expanded="false"
          aria-controls="historial-filtros-panel"
          aria-label="Filtros"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 7h9"></path>
            <circle cx="16" cy="7" r="2.2"></circle>
            <path d="M20 17h-9"></path>
            <circle cx="8" cy="17" r="2.2"></circle>
          </svg>
          <span id="historial-filtros-contador" class="historial-filtros-contador" hidden></span>
        </button>
      </div>

      <div id="historial-filtros-activos" class="historial-filtros-activos" hidden></div>
      <p id="historial-resumen" class="historial-resumen" role="status" aria-live="polite" hidden></p>

      <ul id="lista" class="historial historial-completo"></ul>
    </section>

`;
