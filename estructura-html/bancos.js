export default `
    <dialog id="dialogo-eliminar" class="dialogo dialogo-detalle-movimiento" aria-labelledby="dialogo-titulo">
      <form method="dialog">
        <h2 id="dialogo-titulo">¿Eliminar?</h2>
        <div class="detalle-hero">
          <span id="detalle-avatar" class="detalle-avatar" aria-hidden="true"></span>
          <span id="detalle-tipo" class="detalle-tipo gasto">Gasto</span>
          <p id="dialogo-monto" class="dialogo-monto">$0,00</p>
        </div>
        <dl class="detalle-datos">
          <div class="detalle-fila">
            <dt>Descripción</dt>
            <dd id="detalle-descripcion"></dd>
          </div>
          <div class="detalle-fila">
            <dt>Categoría</dt>
            <dd id="detalle-categoria"></dd>
          </div>
          <div class="detalle-fila">
            <dt>Banco</dt>
            <dd id="detalle-banco"></dd>
          </div>
          <div class="detalle-fila">
            <dt>Fecha</dt>
            <dd id="detalle-fecha"></dd>
          </div>
        </dl>
        <div class="dialogo-acciones">
          <button type="button" id="editar-movimiento" class="boton-editar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
            </svg>
            <span>Editar</span>
          </button>
          <button value="cancelar" class="boton-secundario">Cancelar</button>
          <button value="eliminar" class="boton-peligro">Eliminar</button>
        </div>
      </form>
    </dialog>

    <dialog id="dialogo-saldo-banco" class="dialogo" aria-labelledby="saldo-banco-titulo">
      <form id="form-saldo-banco" novalidate>
        <h2 id="saldo-banco-titulo" tabindex="-1">Editar banco</h2>
        <div class="banco-edicion-identidad">
          <span id="saldo-banco-avatar" class="banco-avatar banco-edicion-avatar" aria-hidden="true"></span>
          <p class="dialogo-detalle saldo-banco-detalle">
            <span id="saldo-banco-nombre" class="saldo-banco-nombre"></span>
            <span id="saldo-banco-actual" class="saldo-banco-actual"></span>
          </p>
        </div>
        <p id="saldo-banco-ayuda" class="saldo-banco-ayuda">Actualiza el saldo, el nombre o el logo del banco. El saldo reemplaza el saldo anterior.</p>
        <div class="campo-banco-edicion">
          <label for="saldo-banco-monto">Saldo actual</label>
          <input
            id="saldo-banco-monto"
            name="monto"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="0,00"
            aria-describedby="saldo-banco-ayuda error-saldo-banco"
          >
        </div>
        <div class="campo-banco-edicion">
          <label for="saldo-banco-nombre-input">Nombre del banco</label>
          <input
            id="saldo-banco-nombre-input"
            name="nombre"
            type="text"
            maxlength="30"
            autocomplete="off"
            autocapitalize="words"
            spellcheck="false"
            placeholder="Nombre del banco"
            aria-describedby="error-saldo-banco"
          >
        </div>
        <div class="campo-banco-edicion">
          <label for="saldo-banco-logo-input">Logo</label>
          <div class="banco-logo-selector">
            <input
              id="saldo-banco-logo-input"
              name="logo"
              type="file"
              accept="image/*"
              class="banco-logo-archivo"
              aria-describedby="saldo-banco-logo-ayuda error-saldo-banco"
            >
            <label for="saldo-banco-logo-input" class="boton-seleccionar-logo" id="boton-seleccionar-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                <circle cx="9" cy="9" r="2"></circle>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
              </svg>
              <span id="texto-seleccionar-logo">Elegir imagen</span>
            </label>
            <button type="button" id="quitar-logo-banco" class="boton-quitar-logo" hidden>Quitar imagen</button>
          </div>
          <p id="saldo-banco-logo-ayuda" class="saldo-banco-campo-ayuda">Elige una imagen para personalizar el logo. Si no eliges ninguna, se usa el logo predeterminado del banco.</p>
        </div>
        <p id="error-saldo-banco" class="error" role="alert"></p>
        <div class="dialogo-acciones">
          <button type="button" id="cancelar-saldo-banco" class="boton-secundario">Cancelar</button>
          <button type="submit" id="agregar-saldo-banco" class="boton-primario">Guardar cambios</button>
        </div>
      </form>
    </dialog>

    <dialog id="dialogo-agregar-banco" class="dialogo" aria-labelledby="agregar-banco-titulo">
      <form id="form-agregar-banco" novalidate>
        <h2 id="agregar-banco-titulo" tabindex="-1">Agregar banco</h2>
        <div class="banco-edicion-identidad">
          <span id="agregar-banco-avatar" class="banco-avatar banco-edicion-avatar" aria-hidden="true"></span>
          <p class="dialogo-detalle saldo-banco-detalle">
            <span id="agregar-banco-nombre" class="saldo-banco-nombre">Nuevo banco</span>
            <span id="agregar-banco-saldo" class="saldo-banco-actual">Saldo inicial: $0,00</span>
          </p>
        </div>
        <p class="saldo-banco-ayuda">Escribe el nombre, el saldo inicial, el color de la tarjeta y el logo del nuevo banco.</p>
        <div class="campo-banco-edicion">
          <label for="agregar-banco-nombre-input">Nombre del banco</label>
          <input
            id="agregar-banco-nombre-input"
            name="nombre"
            type="text"
            maxlength="30"
            autocomplete="off"
            autocapitalize="words"
            spellcheck="false"
            placeholder="Nombre del banco"
            aria-describedby="error-agregar-banco"
          >
        </div>
        <div class="campo-banco-edicion">
          <label for="agregar-banco-monto">Saldo inicial</label>
          <input
            id="agregar-banco-monto"
            name="saldo"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="0,00"
            aria-describedby="error-agregar-banco"
          >
        </div>
        <div class="campo-banco-edicion">
          <label for="agregar-banco-color">Color de la tarjeta</label>
          <div class="banco-color-selector">
            <input
              id="agregar-banco-color"
              name="color"
              type="color"
              value="#004a99"
              aria-describedby="error-agregar-banco"
            >
            <span id="agregar-banco-color-texto" class="banco-color-texto">#004A99</span>
          </div>
        </div>
        <div class="campo-banco-edicion">
          <label for="agregar-banco-logo-input">Logo</label>
          <div class="banco-logo-selector">
            <input
              id="agregar-banco-logo-input"
              name="logo"
              type="file"
              accept="image/*"
              class="banco-logo-archivo"
              aria-describedby="agregar-banco-logo-ayuda error-agregar-banco"
            >
            <label for="agregar-banco-logo-input" class="boton-seleccionar-logo" id="boton-seleccionar-logo-agregar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                <circle cx="9" cy="9" r="2"></circle>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
              </svg>
              <span id="texto-seleccionar-logo-agregar">Elegir imagen</span>
            </label>
            <button type="button" id="quitar-logo-agregar" class="boton-quitar-logo" hidden>Quitar imagen</button>
          </div>
          <p id="agregar-banco-logo-ayuda" class="saldo-banco-campo-ayuda">Elige una imagen opcional para el logo. Si no eliges ninguna, se usan las iniciales del banco.</p>
        </div>
        <p id="error-agregar-banco" class="error" role="alert"></p>
        <div class="dialogo-acciones">
          <button type="button" id="cancelar-agregar-banco" class="boton-secundario">Cancelar</button>
          <button type="submit" id="guardar-agregar-banco" class="boton-primario">Agregar banco</button>
        </div>
      </form>
    </dialog>

    <dialog id="dialogo-eliminar-categoria" class="dialogo" aria-labelledby="dialogo-categoria-titulo">
      <form method="dialog">
        <h2 id="dialogo-categoria-titulo">¿Eliminar categoría?</h2>
        <p id="dialogo-categoria-detalle" class="dialogo-detalle"></p>
        <div class="dialogo-acciones">
          <button value="cancelar" class="boton-secundario">Cancelar</button>
          <button value="eliminar" class="boton-peligro">Eliminar</button>
        </div>
      </form>
    </dialog>

    <dialog id="dialogo-eliminar-banco" class="dialogo" aria-labelledby="dialogo-banco-titulo">
      <form method="dialog">
        <h2 id="dialogo-banco-titulo">¿Eliminar banco?</h2>
        <div class="banco-eliminar-hero">
          <span id="dialogo-banco-avatar" class="banco-eliminar-avatar" aria-hidden="true"></span>
          <p id="dialogo-banco-nombre" class="banco-eliminar-nombre"></p>
          <p id="dialogo-banco-saldo" class="banco-eliminar-saldo"></p>
        </div>
        <p id="dialogo-banco-detalle" class="dialogo-detalle banco-eliminar-detalle"></p>
        <div class="dialogo-acciones">
          <button value="cancelar" class="boton-secundario">Cancelar</button>
          <button value="eliminar" class="boton-peligro">Eliminar</button>
        </div>
      </form>
    </dialog>

    <dialog id="dialogo-transferir-banco" class="dialogo" aria-labelledby="transferir-banco-titulo">
      <form id="form-transferir-banco" novalidate>
        <h2 id="transferir-banco-titulo" tabindex="-1">Transferir dinero</h2>
        <p class="transferir-banco-ayuda">Mueve dinero de un banco a otro. No se crea un movimiento.</p>
        <div class="campo-transferencia">
          <label for="transferir-banco-origen">Banco de origen</label>
          <select id="transferir-banco-origen" name="origen" aria-describedby="transferir-banco-disponible error-transferir-banco"></select>
        </div>
        <div class="campo-transferencia">
          <label for="transferir-banco-destino">Banco de destino</label>
          <select id="transferir-banco-destino" name="destino" aria-describedby="error-transferir-banco"></select>
        </div>
        <div class="campo-transferencia">
          <label for="transferir-banco-monto">Monto a transferir</label>
          <div class="transferir-banco-monto-campo">
            <span aria-hidden="true">$</span>
            <input id="transferir-banco-monto" name="monto" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-describedby="transferir-banco-disponible error-transferir-banco">
          </div>
        </div>
        <label for="transferir-banco-cuatro-por-mil" id="transferir-banco-cuatro-por-mil-campo" class="transferir-banco-cuatro-por-mil">
          <span class="transferir-banco-cuatro-por-mil-texto">
            <span class="transferir-banco-cuatro-por-mil-titulo">4x1000</span>
            <span class="transferir-banco-cuatro-por-mil-detalle">0,4% de la transferencia · <span id="transferir-banco-cuatro-por-mil-valor" class="transferir-banco-cuatro-por-mil-valor">+$0,00</span></span>
          </span>
          <span class="transferir-banco-cuatro-por-mil-control">
            <input id="transferir-banco-cuatro-por-mil" name="cuatro-por-mil" type="checkbox" aria-label="Incluir 4x1000 en la transferencia" aria-describedby="transferir-banco-cuatro-por-mil-valor">
            <span class="transferir-banco-cuatro-por-mil-switch" aria-hidden="true"></span>
          </span>
        </label>
        <p id="transferir-banco-disponible" class="transferir-banco-disponible"></p>
        <p id="error-transferir-banco" class="error" role="alert"></p>
        <div class="dialogo-acciones">
          <button type="button" id="cancelar-transferir-banco" class="boton-secundario">Cancelar</button>
          <button type="submit" id="confirmar-transferir-banco" class="boton-primario">Transferir</button>
        </div>
      </form>
    </dialog>

`;
