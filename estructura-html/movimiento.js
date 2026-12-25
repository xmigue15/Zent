export default `      </div>

</section>

    <template id="plantilla-bancos">
      <h1>Mis Bancos</h1>
      <ul class="lista bancos">
        <li>Bancolombia</li>
        <li>Davivienda</li>
        <li>Banco de Bogotá</li>
        <li>BBVA Colombia</li>
        <li>Banco de Occidente</li>
        <li>Banco Popular</li>
        <li>Scotiabank Colpatria</li>
        <li>Banco Agrario de Colombia</li>
        <li>Banco Caja Social</li>
        <li>Banco Itaú</li>
        <li>NU</li>
        <li>Nequi</li>
      </ul>
    </template>

    <dialog id="dialogo-movimiento" class="dialogo hoja-inferior" aria-labelledby="titulo-movimiento">
      <form id="form-movimiento" novalidate>
        <h2 id="titulo-movimiento">Nuevo gasto</h2>

        <div id="plantillas-movimiento" class="plantillas-movimiento" hidden>
          <div class="plantillas-movimiento-cabecera">
            <span class="plantillas-movimiento-titulo">Plantillas</span>
            <span class="plantillas-movimiento-ayuda">Toca una para completar</span>
          </div>
          <div id="plantillas-movimiento-lista" class="plantillas-movimiento-lista" role="group" aria-label="Plantillas de movimientos"></div>
        </div>

        <div class="tipo-slider" data-tipo="gasto" role="group" aria-label="Tipo de movimiento">
          <span class="tipo-slider-indicador" aria-hidden="true"></span>
          <button type="button" class="opcion-tipo activo" data-tipo="gasto" aria-pressed="true">Gasto</button>
          <button type="button" class="opcion-tipo" data-tipo="ingreso" aria-pressed="false">Ingreso</button>
        </div>

        <p id="pregunta-monto" class="pregunta">¿De cuánto fue el gasto?</p>

        <div class="monto-campo">
            <span class="monto-simbolo" aria-hidden="true">$</span>
            <span id="monto-display" class="monto-display" aria-hidden="true">0,00</span>
            <input
              id="monto"
              name="monto"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              placeholder="0,00"
              aria-label="Monto"
              required
            >
          </div>

        <button type="button" id="abrir-selector-icono" class="icono-campo" aria-haspopup="dialog" aria-controls="selector-iconos" aria-label="Elegir categoría">
          <span id="icono-vista" class="icono-vista" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="9"></circle>
              <path d="M12 8v8M8 12h8"></path>
            </svg>
          </span>
          <span class="icono-campo-texto">
            <span id="icono-etiqueta" class="icono-campo-etiqueta">Categoría</span>
            <span id="icono-nombre" class="icono-campo-valor">Elegir categoría</span>
          </span>
          <svg class="icono-campo-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>

        <button type="button" id="abrir-selector-banco" class="icono-campo" aria-haspopup="dialog" aria-controls="selector-bancos" aria-label="Elegir banco">
          <span id="banco-vista" class="icono-vista" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M3 9.5 12 4l9 5.5"></path>
              <path d="M5 10v7"></path>
              <path d="M9.7 10v7"></path>
              <path d="M14.3 10v7"></path>
              <path d="M19 10v7"></path>
              <path d="M3 20h18"></path>
            </svg>
          </span>
          <span class="icono-campo-texto">
            <span class="icono-campo-etiqueta">Banco</span>
            <span id="banco-nombre" class="icono-campo-valor">Elegir banco</span>
          </span>
          <svg class="icono-campo-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>

        <label for="cuatro-por-mil" id="cuatro-por-mil-campo" class="cuatro-por-mil" hidden>
          <span class="cuatro-por-mil-texto">
            <span class="cuatro-por-mil-titulo">4x1000</span>
            <span class="cuatro-por-mil-detalle">
              0,4% del gasto ·
              <span id="cuatro-por-mil-valor" class="cuatro-por-mil-valor">+$0,00</span>
            </span>
          </span>
          <span class="cuatro-por-mil-control">
            <input
              id="cuatro-por-mil"
              name="cuatro-por-mil"
              type="checkbox"
              aria-label="Incluir 4x1000 en el gasto"
              aria-describedby="cuatro-por-mil-valor"
            >
            <span class="cuatro-por-mil-switch" aria-hidden="true"></span>
          </span>
        </label>

          <div class="detalles-movimiento">
            <label for="fecha" id="fecha-etiqueta">Fecha</label>
            <input id="fecha" name="fecha" type="date">

            <label for="descripcion" id="descripcion-etiqueta">Descripción</label>
            <input id="descripcion" name="descripcion" type="text" placeholder="Opcional">
          </div>

          <div id="recurrente-frecuencia-campo" class="recurrente-frecuencia-campo" hidden>
            <label for="recurrente-frecuencia">Frecuencia</label>
            <select id="recurrente-frecuencia" name="frecuencia">
              <option value="mensual">Mensual</option>
              <option value="quincenal">Cada 15 días</option>
              <option value="semanal">Semanal</option>
            </select>
          </div>

        <p id="error" class="error" role="alert"></p>

        <div class="dialogo-acciones">
          <button type="button" id="cancelar-movimiento" class="boton-secundario">Cancelar</button>
          <button type="submit" id="boton-agregar">Guardar gasto</button>
        </div>
      </form>

      <div id="selector-iconos" class="selector-iconos" role="group" aria-label="Selector de categorías e íconos" hidden>
        <div id="vista-categorias" class="vista-categorias" tabindex="-1">
          <div class="selector-cabecera">
            <button type="button" id="cerrar-selector-iconos" class="selector-volver" aria-label="Volver al movimiento">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path d="M19 12H5"></path>
                <path d="m12 19-7-7 7-7"></path>
              </svg>
            </button>
            <div class="selector-titulos">
              <p class="selector-titulo">Elegir categoría</p>
              <p id="subtitulo-categorias" class="selector-subtitulo">Categorías de gasto</p>
            </div>
            <button type="button" id="quitar-icono" class="selector-quitar" hidden>Quitar</button>
            <span class="selector-espacio" aria-hidden="true"></span>
          </div>

          <div id="lista-categorias" class="categorias-lista" role="group" aria-label="Mis categorías"></div>

          <div id="categorias-vacio" class="categorias-vacio" hidden>
            <span class="categorias-vacio-icono" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="9"></circle>
                <path d="M12 8v8M8 12h8"></path>
              </svg>
            </span>
            <p id="categorias-vacio-texto" class="categorias-vacio-texto"></p>
          </div>

          <button type="button" id="crear-nueva-categoria" class="boton-crear-categoria">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 5v14M5 12h14"></path>
            </svg>
            <span>Crear nueva categoría</span>
          </button>
        </div>

        <div id="selector-base" class="selector-base" tabindex="-1" hidden>
          <div class="selector-cabecera">
            <button type="button" id="volver-a-categorias" class="selector-volver" aria-label="Volver a las categorías">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path d="M19 12H5"></path>
                <path d="m12 19-7-7 7-7"></path>
              </svg>
            </button>
            <div class="selector-titulos">
              <p class="selector-titulo">Elegir ícono</p>
              <p class="selector-subtitulo">Toca un ícono y ponle nombre</p>
            </div>
            <span class="selector-espacio" aria-hidden="true"></span>
          </div>
          <div class="selector-buscador">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.3-4.3"></path>
            </svg>
            <input
              id="buscar-icono"
              type="search"
              placeholder="Buscar ícono"
              aria-label="Buscar ícono por nombre o categoría"
              autocomplete="off"
              spellcheck="false"
              enterkeyhint="search"
            >
          </div>
          <div id="categorias-iconos" class="selector-categorias" role="group" aria-label="Categorías de íconos"></div>
          <p id="conteo-iconos" class="selector-conteo" aria-live="polite"></p>
          <div id="grid-iconos" class="selector-grid"></div>
          <p id="selector-vacio" class="selector-vacio" hidden>No se encontraron íconos.</p>
        </div>

        <div id="panel-categoria" class="panel-categoria" role="group" aria-labelledby="panel-categoria-titulo" hidden>
          <div class="selector-cabecera">
            <button type="button" id="volver-a-iconos" class="selector-volver" aria-label="Volver a los íconos">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path d="M19 12H5"></path>
                <path d="m12 19-7-7 7-7"></path>
              </svg>
            </button>
            <div class="selector-titulos">
              <p id="panel-categoria-titulo" class="selector-titulo">Nueva categoría</p>
            </div>
            <span class="panel-categoria-espacio" aria-hidden="true"></span>
          </div>

          <div class="panel-categoria-cuerpo">
            <span id="panel-categoria-icono" class="panel-categoria-icono" aria-hidden="true"></span>
            <p id="panel-categoria-contexto" class="panel-categoria-contexto"></p>
            <span id="panel-categoria-tipo" class="panel-categoria-tipo" data-tipo="gasto">Se guardará en Gasto</span>

            <label for="nombre-categoria" class="panel-categoria-etiqueta">Nombre de la categoría</label>
            <input
              id="nombre-categoria"
              type="text"
              placeholder="Ej.: Café, Mercado, Transporte"
              maxlength="30"
              autocomplete="off"
              autocapitalize="sentences"
              enterkeyhint="done"
              spellcheck="false"
              aria-describedby="error-categoria"
            >
            <p id="error-categoria" class="error panel-categoria-error" role="alert"></p>

            <button type="button" id="guardar-categoria" class="boton-guardar-categoria">Guardar categoría</button>
            <button type="button" id="cancelar-categoria" class="boton-cancelar-categoria">Cancelar</button>
          </div>
        </div>
      </div>

      <div id="selector-bancos" class="selector-bancos" role="group" aria-label="Selector de bancos" tabindex="-1" hidden>
        <div class="selector-cabecera">
          <button type="button" id="cerrar-selector-bancos" class="selector-volver" aria-label="Volver al movimiento">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M19 12H5"></path>
              <path d="m12 19-7-7 7-7"></path>
            </svg>
          </button>
          <div class="selector-titulos">
            <p class="selector-titulo">Elegir banco</p>
            <p class="selector-subtitulo">Opcional · toca un banco</p>
          </div>
          <button type="button" id="quitar-banco" class="selector-quitar" hidden>Quitar</button>
          <span class="selector-espacio" aria-hidden="true"></span>
        </div>
        <div id="bancos-selector-lista" class="bancos-selector-lista" role="group" aria-label="Bancos"></div>
      </div>
    </dialog>
`;
