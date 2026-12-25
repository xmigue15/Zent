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

    <dialog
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

    <section id="vista-billetera" class="vista vista-billetera" hidden aria-label="Vista de billetera">
      <div class="billetera-pagina">
        <header class="billetera-cabecera">
          <button type="button" id="cerrar-vista-billetera" class="billetera-boton-cabecera" aria-label="Volver a la página anterior">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M19 12H5"></path>
              <path d="m12 19-7-7 7-7"></path>
            </svg>
          </button>

          <div class="billetera-nombre-banco" id="billetera-nombre-banco"></div>

          <span class="billetera-cabecera-espacio" aria-hidden="true"></span>
        </header>

        <section class="billetera-balance">
          <p class="billetera-etiqueta">Balance</p>
          <div class="billetera-balance-fila">
            <p class="billetera-monto" id="billetera-monto">
              <span id="billetera-monto-entero">$0</span><span class="billetera-monto-decimal" id="billetera-monto-decimal">,00</span>
            </p>
            <div class="billetera-tendencia billetera-tendencia-neutra" id="billetera-tendencia" role="img" aria-label="Variación del saldo en el mes">
              <span class="billetera-tendencia-icono" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                  <path d="M7 17 17 7"></path>
                  <path d="M8.5 7H17v8.5"></path>
                </svg>
              </span>
              <span class="billetera-tendencia-valor" id="billetera-tendencia-valor">—</span>
            </div>
          </div>
        </section>

        <div class="billetera-resumen-metas">
          <div class="billetera-resumen-meta">
            <span class="billetera-resumen-meta-etiqueta">Apartado</span>
            <strong id="billetera-apartado" class="billetera-resumen-meta-valor">$0,00</strong>
          </div>
          <div class="billetera-resumen-meta">
            <span class="billetera-resumen-meta-etiqueta">Disponible</span>
            <strong id="billetera-disponible" class="billetera-resumen-meta-valor">$0,00</strong>
          </div>
        </div>

        <div class="billetera-ilustracion" aria-hidden="true">
          <svg class="billetera-capa billetera-capa-trasera" viewBox="0 0 420 246" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <defs>
              <linearGradient id="bil-plateada" x1="70" y1="14" x2="350" y2="200" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FAFBFC"></stop>
                <stop offset="0.3" stop-color="#DADEE4"></stop>
                <stop offset="0.55" stop-color="#AEB5BE"></stop>
                <stop offset="0.77" stop-color="#EEF0F3"></stop>
                <stop offset="1" stop-color="#8B929C"></stop>
              </linearGradient>
              <linearGradient id="bil-brillo-plata" x1="64" y1="22" x2="354" y2="204" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FFFFFF" stop-opacity="0.34"></stop>
                <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"></stop>
                <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.22"></stop>
              </linearGradient>
              <linearGradient id="bil-cuero-trasero" x1="210" y1="86" x2="210" y2="230" gradientUnits="userSpaceOnUse">
                <stop stop-color="#3B1F15"></stop>
                <stop offset="1" stop-color="#1B0A06"></stop>
              </linearGradient>
              <filter id="bil-suelo-trasero" x="30" y="190" width="360" height="58" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feGaussianBlur stdDeviation="8"></feGaussianBlur>
              </filter>
            </defs>

            <ellipse cx="210" cy="232" rx="154" ry="9" fill="#24130C" opacity="0.24" filter="url(#bil-suelo-trasero)"></ellipse>

            <path d="M34 122C34 105 48 95 69 91C125 79 295 79 351 91C372 95 386 105 386 122V190C386 212 369 228 347 228H73C51 228 34 212 34 190V122Z" fill="url(#bil-cuero-trasero)"></path>
            <path d="M50 106C104 90 316 90 370 106" stroke="#9A684C" stroke-opacity="0.3" stroke-width="1.5" stroke-linecap="round"></path>

            <g transform="rotate(-8 210 109)">
              <rect x="64" y="22" width="290" height="182" rx="20" fill="url(#bil-plateada)" stroke="#FFFFFF" stroke-opacity="0.7"></rect>
              <rect x="65" y="23" width="288" height="180" rx="19" stroke="#737B86" stroke-opacity="0.42" stroke-width="0.9"></rect>
              <rect x="64" y="22" width="290" height="182" rx="20" fill="url(#bil-brillo-plata)"></rect>
              <path d="M96 166 330 44" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="13" stroke-linecap="round"></path>
              <path d="M108 174 342 52" stroke="#6F7782" stroke-opacity="0.17" stroke-width="3" stroke-linecap="round"></path>
              <rect x="302" y="48" width="34" height="24" rx="6" fill="#939BA5" fill-opacity="0.82" stroke="#6E7680" stroke-opacity="0.55" stroke-width="0.8"></rect>
              <path d="M310 56h18M310 63h18" stroke="#5E6670" stroke-width="1.2" stroke-linecap="round"></path>
            </g>
          </svg>

          <div class="billetera-tarjeta-banco" id="billetera-tarjeta-banco" aria-hidden="true">
            <div class="billetera-tarjeta-superior">
              <span class="billetera-tarjeta-logo" id="billetera-tarjeta-logo"></span>
              <span class="billetera-tarjeta-tipo">Débito</span>
            </div>
            <div class="billetera-tarjeta-media">
              <span class="billetera-tarjeta-chip">
                <svg viewBox="0 0 26 18" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
                  <defs>
                    <linearGradient id="bil-chip" x1="2" y1="1" x2="24" y2="17" gradientUnits="userSpaceOnUse">
                      <stop stop-color="#F8E8BA"></stop>
                      <stop offset="0.45" stop-color="#D7B36C"></stop>
                      <stop offset="0.72" stop-color="#F3DEA4"></stop>
                      <stop offset="1" stop-color="#B38A49"></stop>
                    </linearGradient>
                  </defs>
                  <rect x="0.7" y="0.7" width="24.6" height="16.6" rx="4.2" fill="url(#bil-chip)" stroke="#8F6A2C" stroke-opacity="0.68" stroke-width="1"></rect>
                  <path d="M8.5 1.2v15.6M17.5 1.2v15.6M1 6.3h7.5M1 11.7h7.5M17.5 6.3H25M17.5 11.7H25M8.5 9h9" stroke="#8F6A2C" stroke-opacity="0.62" stroke-width="0.9"></path>
                </svg>
              </span>
              <svg class="billetera-tarjeta-contactless" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
                <path d="M8.5 8.2a5 5 0 0 1 0 7.6"></path>
                <path d="M12.2 5.8a9 9 0 0 1 0 12.4"></path>
                <path d="M15.9 3.4a13 13 0 0 1 0 17.2"></path>
              </svg>
            </div>
            <span class="billetera-tarjeta-numero" id="billetera-tarjeta-numero"></span>
          </div>

          <svg class="billetera-capa billetera-capa-frontal" viewBox="0 0 420 246" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <defs>
              <linearGradient id="bil-cuero" x1="210" y1="94" x2="210" y2="228" gradientUnits="userSpaceOnUse">
                <stop stop-color="#6E412B"></stop>
                <stop offset="0.35" stop-color="#56301F"></stop>
                <stop offset="0.72" stop-color="#3E2014"></stop>
                <stop offset="1" stop-color="#2A120C"></stop>
              </linearGradient>
              <radialGradient id="bil-luz-cuero" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(118 132) rotate(-24) scale(170 100)">
                <stop stop-color="#FFD9BA" stop-opacity="0.24"></stop>
                <stop offset="0.55" stop-color="#B77954" stop-opacity="0.08"></stop>
                <stop offset="1" stop-color="#7C4A33" stop-opacity="0"></stop>
              </radialGradient>
              <radialGradient id="bil-boton" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(205 191) rotate(51) scale(21)">
                <stop stop-color="#835138"></stop>
                <stop offset="0.55" stop-color="#4B2719"></stop>
                <stop offset="1" stop-color="#2A120B"></stop>
              </radialGradient>
              <filter id="bil-sombra-frontal" x="14" y="76" width="392" height="182" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feDropShadow dx="0" dy="10" stdDeviation="8" flood-color="#120704" flood-opacity="0.34"></feDropShadow>
              </filter>
              <filter id="bil-desenfoque" x="20" y="80" width="380" height="120" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                <feGaussianBlur stdDeviation="2.2"></feGaussianBlur>
              </filter>
            </defs>

            <g filter="url(#bil-sombra-frontal)" transform="translate(0 8)">
              <path d="M34 128C34 114 47 106 68 102C125 94 295 94 352 102C373 106 386 114 386 128V190C386 212 369 228 347 228H73C51 228 34 212 34 190V128Z" fill="url(#bil-cuero)"></path>
              <path d="M34 128C34 114 47 106 68 102C125 94 295 94 352 102C373 106 386 114 386 128V190C386 212 369 228 347 228H73C51 228 34 212 34 190V128Z" fill="url(#bil-luz-cuero)"></path>
              <path d="M34 128C34 114 47 106 68 102L82 99 70 124C64 132 61 143 61 155V184C61 200 68 211 80 219 56 218 34 204 34 189V128Z" fill="#180805" opacity="0.34"></path>
              <path d="M386 128C386 114 373 106 352 102L338 99 350 124C356 132 359 143 359 155V184C359 200 352 211 340 219 364 218 386 204 386 189V128Z" fill="#180805" opacity="0.38"></path>
              <path d="M36 128C37 114 48 107 69 103C125 95 295 95 351 103C372 107 383 114 384 128" stroke="#C69474" stroke-opacity="0.58" stroke-width="2" stroke-linecap="round"></path>
              <path d="M47 117C100 99 320 99 373 117" stroke="#120604" stroke-opacity="0.42" stroke-width="4" stroke-linecap="round" filter="url(#bil-desenfoque)"></path>
              <path d="M76 108C121 97 190 94 242 95C208 101 150 106 92 126C82 121 77 115 76 108Z" fill="#FFDCC0" fill-opacity="0.09"></path>
              <path d="M52 130C53 118 63 112 82 108C134 100 286 100 338 108C357 112 367 118 368 130V188C368 204 355 215 338 215H82C65 215 52 204 52 188V130Z" stroke="#D7A987" stroke-opacity="0.5" stroke-width="1.6" stroke-dasharray="1.5 5.5" stroke-linecap="round"></path>
              <path d="M37 190C39 210 55 226 74 226H346C365 226 381 210 383 190" stroke="#0D0402" stroke-opacity="0.42" stroke-width="3" stroke-linecap="round"></path>
              <circle cx="210" cy="199" r="27" stroke="#D3A481" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="1.5 5.5" stroke-linecap="round"></circle>
              <circle cx="210" cy="199" r="22" fill="#29110B" stroke="#160805" stroke-opacity="0.7"></circle>
              <circle cx="210" cy="198" r="16.5" fill="url(#bil-boton)" stroke="#1D0B06" stroke-width="1.2"></circle>
              <circle cx="210" cy="198" r="10.5" fill="#3B1E13" stroke="#9A684A" stroke-opacity="0.55"></circle>
              <circle cx="210" cy="198" r="5.2" fill="#120704"></circle>
              <path d="M203 191c2.6-2.3 6.1-3.1 9.6-2.1" stroke="#D8A886" stroke-opacity="0.5" stroke-width="1.6" stroke-linecap="round"></path>
            </g>
          </svg>
        </div>

        <div class="billetera-categorias" role="list" aria-label="Resumen de la cuenta">
          <div class="billetera-categoria billetera-categoria-activa" role="listitem">
            <span class="billetera-categoria-icono billetera-categoria-icono-billete" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                <rect x="3" y="6" width="18" height="12" rx="2.5"></rect>
                <circle cx="12" cy="12" r="2.4"></circle>
                <path d="M6.5 9.2h.01M17.5 14.8h.01"></path>
              </svg>
            </span>
            <span class="billetera-categoria-datos">
              <span class="billetera-categoria-texto">Ingresos</span>
              <span class="billetera-categoria-valor" id="billetera-total-ingresos">$0,00</span>
            </span>
          </div>

          <div class="billetera-categoria" role="listitem">
            <span class="billetera-categoria-icono billetera-categoria-icono-inversion" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                <path d="M4 17 9 12l3.2 3L20 7"></path>
                <path d="M15.5 7H20v4.5"></path>
                <path d="M4 20h16"></path>
              </svg>
            </span>
            <span class="billetera-categoria-datos">
              <span class="billetera-categoria-texto">Gastos</span>
              <span class="billetera-categoria-valor" id="billetera-total-gastos">$0,00</span>
            </span>
          </div>

          <div class="billetera-categoria-item" role="listitem">
            <button type="button" id="billetera-ver-movimientos" class="billetera-categoria billetera-categoria-movimientos" data-banco="" aria-label="Ver movimientos de la cuenta">
              <span class="billetera-categoria-icono billetera-categoria-icono-recibo" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                  <path d="M6 3.5h12a1.5 1.5 0 0 1 1.5 1.5v15l-2.7-1.7L14.1 20l-2.1-1.7L9.9 20l-2.7-1.7L4.5 20V5A1.5 1.5 0 0 1 6 3.5Z"></path>
                  <path d="M8.5 8h7M8.5 12h7M8.5 16h4"></path>
                </svg>
              </span>
              <span class="billetera-categoria-datos">
                <span class="billetera-categoria-texto">Movimientos</span>
                <span class="billetera-categoria-valor" id="billetera-total-movimientos">0 movimientos</span>
              </span>
            </button>
          </div>
        </div>

        <section id="billetera-metas" class="billetera-metas" aria-labelledby="billetera-metas-titulo">
          <div class="billetera-metas-cabecera">
            <div>
              <h2 id="billetera-metas-titulo" class="billetera-metas-titulo">Metas de ahorro</h2>
              <p class="billetera-metas-subtitulo">Dinero apartado desde este banco en tus metas.</p>
            </div>
          </div>
          <div id="billetera-metas-lista" class="billetera-metas-lista"></div>
          <p id="billetera-metas-vacio" class="billetera-metas-vacio">Aún no tienes dinero apartado en metas desde este banco. Puedes apartar desde Inicio eligiendo este banco.</p>
        </section>

        <section class="billetera-cashflow" aria-label="Cashflow">
      <div class="billetera-cashflow-cabecera">
        <h2 class="billetera-cashflow-titulo">Cashflow</h2>
        <button type="button" id="billetera-ver-estadisticas" class="billetera-cashflow-accion" aria-label="Ver estadísticas" title="Ver estadísticas">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M5 19v-7"></path>
            <path d="M12 19V5"></path>
            <path d="M19 19v-9"></path>
          </svg>
        </button>
      </div>

      <div class="billetera-cashflow-columnas">
        <div class="billetera-cashflow-columna">
          <span class="billetera-cashflow-etiqueta">Ingresos del mes</span>
          <p class="billetera-cashflow-monto" id="billetera-cashflow-ingresos">$0<span>,00</span></p>
          <div class="billetera-cashflow-meta">
            <span class="billetera-pildora billetera-pildora-neutra" id="billetera-cashflow-ingresos-var">—</span>
            <span class="billetera-cashflow-sub">vs mes anterior</span>
          </div>
          <div class="billetera-cashflow-barra" id="billetera-cashflow-barra" aria-hidden="true">
            <span class="billetera-cashflow-barra-linea"></span>
            <span class="billetera-cashflow-barra-relleno"></span>
            <span class="billetera-cashflow-barra-punto" id="billetera-cashflow-barra-punto" hidden></span>
          </div>
        </div>

        <div class="billetera-cashflow-columna">
          <span class="billetera-cashflow-etiqueta">Gastos del mes</span>
          <p class="billetera-cashflow-monto" id="billetera-cashflow-gastos">$0<span>,00</span></p>
          <div class="billetera-cashflow-meta">
            <span class="billetera-pildora billetera-pildora-neutra" id="billetera-cashflow-gastos-var">—</span>
            <span class="billetera-cashflow-sub">vs mes anterior</span>
          </div>
          <div class="billetera-cashflow-rayas" id="billetera-cashflow-rayas" aria-hidden="true"></div>
        </div>
      </div>
    </section>
`;
