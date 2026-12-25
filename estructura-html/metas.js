export default `    <dialog id="dialogo-meta" class="dialogo dialogo-meta" aria-labelledby="meta-titulo">
      <form id="form-meta" novalidate>
        <h2 id="meta-titulo" tabindex="-1">Nueva meta</h2>
        <p id="meta-banco-contexto" class="meta-contexto"></p>
        <div class="campo-meta">
          <label for="meta-nombre">Nombre de la meta</label>
          <input id="meta-nombre" name="nombre" type="text" maxlength="30" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Ej. Viaje, Fondo de emergencia" aria-describedby="error-meta">
        </div>
        <div class="campo-meta">
          <span class="meta-campo-etiqueta">Ícono</span>
          <button type="button" id="meta-icono-boton" class="meta-icono-boton" aria-expanded="false" aria-controls="meta-iconos-panel" aria-label="Elegir ícono de la meta">
            <span id="meta-icono-preview" class="meta-icono-preview" aria-hidden="true"></span>
            <span class="meta-icono-info" aria-hidden="true">
              <span id="meta-icono-nombre" class="meta-icono-nombre"></span>
              <span id="meta-icono-categoria" class="meta-icono-categoria"></span>
            </span>
            <svg class="meta-icono-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="m6 9 6 6 6-6"></path>
            </svg>
          </button>
        </div>
        <div class="campo-meta">
          <label for="meta-objetivo">Monto objetivo</label>
          <div class="meta-monto-campo">
            <span aria-hidden="true">$</span>
            <input id="meta-objetivo" name="objetivo" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-describedby="meta-objetivo-ayuda error-meta">
          </div>
          <p id="meta-objetivo-ayuda" class="meta-ayuda">Cuánto quieres reunir en total.</p>
        </div>
        <div class="campo-meta">
          <label for="meta-fecha-limite">Fecha límite (opcional)</label>
          <input id="meta-fecha-limite" name="fecha-limite" type="date" autocomplete="off" aria-describedby="meta-fecha-limite-ayuda error-meta">
          <p id="meta-fecha-limite-ayuda" class="meta-ayuda">Si indicas una fecha, calcularemos cuánto apartar al mes o por semana.</p>
        </div>
        <p id="error-meta" class="error" role="alert"></p>
        <div class="dialogo-acciones">
          <button type="button" id="cancelar-meta" class="boton-secundario">Cancelar</button>
          <button type="submit" id="guardar-meta" class="boton-primario">Crear meta</button>
        </div>
      </form>
    </dialog>

    <dialog id="meta-iconos-panel" class="dialogo hoja-inferior meta-iconos-panel" aria-labelledby="meta-iconos-titulo">
      <div class="hoja-inferior-cabecera">
        <div class="hoja-inferior-titulos">
          <h2 id="meta-iconos-titulo" class="hoja-inferior-titulo">Elegir ícono</h2>
          <p class="hoja-inferior-subtitulo">Toca un ícono para tu meta</p>
        </div>
        <button type="button" id="meta-iconos-cerrar" class="hoja-inferior-cerrar" aria-label="Cerrar selector de íconos">×</button>
      </div>
      <input id="meta-iconos-buscar" class="meta-iconos-buscar" type="search" placeholder="Buscar ícono..." aria-label="Buscar ícono" autocomplete="off" spellcheck="false">
      <div id="meta-iconos-grid" class="meta-iconos-grid" role="group" aria-label="Íconos disponibles"></div>
      <p id="meta-iconos-vacio" class="meta-iconos-vacio" hidden>No se encontraron íconos.</p>
    </dialog>

    <dialog id="dialogo-meta-movimiento" class="dialogo dialogo-meta" aria-labelledby="meta-movimiento-titulo">
      <form id="form-meta-movimiento" novalidate>
        <h2 id="meta-movimiento-titulo" tabindex="-1">Apartar dinero</h2>
        <p id="meta-movimiento-detalle" class="meta-contexto"></p>
        <div class="campo-meta">
          <label for="meta-movimiento-banco" id="meta-movimiento-banco-etiqueta">Banco de origen</label>
          <div class="meta-select-campo">
            <select id="meta-movimiento-banco" name="banco" aria-describedby="meta-movimiento-ayuda error-meta-movimiento"></select>
            <svg class="meta-select-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="m6 9 6 6 6-6"></path>
            </svg>
          </div>
        </div>
        <div class="campo-meta">
          <label for="meta-movimiento-monto" id="meta-movimiento-monto-etiqueta">Monto a apartar</label>
          <div class="meta-monto-campo">
            <span aria-hidden="true">$</span>
            <input id="meta-movimiento-monto" name="monto" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-describedby="meta-movimiento-ayuda error-meta-movimiento">
          </div>
          <p id="meta-movimiento-ayuda" class="meta-ayuda"></p>
          <button type="button" id="meta-movimiento-max" class="meta-max-boton">Usar máximo</button>
        </div>
        <p id="error-meta-movimiento" class="error" role="alert"></p>
        <div class="dialogo-acciones">
          <button type="button" id="cancelar-meta-movimiento" class="boton-secundario">Cancelar</button>
          <button type="submit" id="confirmar-meta-movimiento" class="boton-primario">Apartar</button>
        </div>
      </form>
    </dialog>

    <dialog id="dialogo-meta-detalle" class="dialogo dialogo-meta dialogo-meta-detalle" aria-labelledby="meta-detalle-titulo">
      <div class="meta-detalle-contenido">
        <h2 id="meta-detalle-titulo" tabindex="-1">Detalle de la meta</h2>
        <div class="meta-detalle-cabecera">
          <span id="meta-detalle-icono" class="meta-item-icono meta-detalle-icono" aria-hidden="true"></span>
          <div class="meta-detalle-info">
            <strong id="meta-detalle-nombre" class="meta-detalle-nombre"></strong>
            <span id="meta-detalle-porcentaje" class="meta-detalle-porcentaje"></span>
          </div>
        </div>
        <div id="meta-detalle-barra" class="meta-barra" role="progressbar" aria-label="Progreso de la meta" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
          <span id="meta-detalle-barra-relleno" class="meta-barra-relleno"></span>
        </div>
        <div class="meta-detalle-montos">
          <span id="meta-detalle-montos"></span>
          <span id="meta-detalle-resto" class="meta-detalle-resto"></span>
        </div>
        <p id="meta-detalle-fecha" class="meta-detalle-fecha" hidden></p>
        <div class="meta-detalle-aportes-bloque">
          <h3 class="meta-detalle-subtitulo">Aportes por banco</h3>
          <div id="meta-detalle-aportes" class="meta-detalle-aportes"></div>
        </div>
        <div class="meta-detalle-acciones-principales">
          <button type="button" id="meta-detalle-apartar" class="meta-detalle-btn meta-detalle-btn-primario">Apartar</button>
          <button type="button" id="meta-detalle-devolver" class="meta-detalle-btn meta-detalle-btn-secundario">Devolver</button>
        </div>
        <div class="meta-detalle-acciones-secundarias">
          <button type="button" id="meta-detalle-editar" class="meta-detalle-btn meta-detalle-btn-secundario">Editar</button>
          <button type="button" id="meta-detalle-eliminar" class="meta-detalle-btn meta-detalle-btn-peligro">Eliminar</button>
        </div>
        <button type="button" id="meta-detalle-cerrar" class="meta-detalle-cerrar">Cerrar</button>
      </div>
    </dialog>

`;
