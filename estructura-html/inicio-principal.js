// Estructura de Inicio: <main>, vista de Inicio y panel principal.
export default `  <main class="app">
    <section id="vista-inicio" class="vista">
      <section id="datos-danados-aviso" class="datos-danados-aviso" role="status" hidden>
        <p id="datos-danados-texto" class="datos-danados-texto"></p>
        <button type="button" id="datos-danados-cerrar" class="datos-danados-cerrar">Entendido</button>
      </section>
      <section class="panel-principal">
        <div class="panel-superior">
          <button type="button" id="abrir-perfil" class="perfil" aria-label="Abrir perfil">
            <span id="avatar-inicio" class="avatar" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
                <circle cx="12" cy="8" r="4"></circle>
                <path d="M4 21a8 8 0 0 1 16 0"></path>
              </svg>
            </span>
            <span class="saludo">¡Buenos días!</span>
          </button>
          <button type="button" id="boton-ajustes" class="boton-ajustes" aria-label="Ajustes" aria-haspopup="dialog" aria-controls="dialogo-ajustes">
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
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>

        <div class="bloque-saldo">
          <p class="etiqueta-saldo">Saldo total</p>
          <p id="total" class="saldo-total">$0,00</p>
        </div>

        <div class="acciones">
          <button type="button" class="accion" id="abrir-formulario" aria-label="Agregar">
            <span class="accion-icono accion-icono-oscura">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M12 5v14M5 12h14"></path>
              </svg>
            </span>
            <span class="accion-texto">Agregar</span>
          </button>
          <button type="button" class="accion" id="abrir-mas-inicio" aria-label="Más" aria-haspopup="dialog" aria-controls="dialogo-mas-inicio">
            <span class="accion-icono accion-icono-oscura">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                <circle cx="5" cy="12" r="1.7"></circle>
                <circle cx="12" cy="12" r="1.7"></circle>
                <circle cx="19" cy="12" r="1.7"></circle>
              </svg>
            </span>
            <span class="accion-texto">Más</span>
          </button>
        </div>

        <div class="dinero-cards">
          <div class="dinero-card">
            <div class="dinero-label">
              <span class="icono-dinero icono-ingreso">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </span>
              <span>Ingresos</span>
            </div>
            <p id="total-ingresos" class="dinero-monto">$0,00</p>
          </div>
          <div class="dinero-card">
            <div class="dinero-label">
              <span class="icono-dinero icono-gasto">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M12 5v14"></path>
                  <path d="M19 12l-7 7-7-7"></path>
                </svg>
              </span>
              <span>Gastos</span>
            </div>
            <p id="total-gastos" class="dinero-monto">$0,00</p>
          </div>
        </div>
      </section>

      <section id="presupuestos-inicio" class="presupuestos-inicio" hidden aria-labelledby="presupuestos-inicio-titulo">
        <div class="presupuestos-inicio-cabecera">
          <h2 id="presupuestos-inicio-titulo" class="presupuestos-inicio-titulo">Presupuestos del mes</h2>
          <span id="presupuestos-inicio-resumen" class="presupuestos-inicio-resumen"></span>
        </div>
        <div id="presupuestos-inicio-lista" class="presupuestos-inicio-lista"></div>
        <p id="presupuestos-inicio-mensaje" class="presupuestos-inicio-mensaje" hidden></p>
      </section>

      <section id="metas-inicio" class="metas-inicio" aria-labelledby="metas-inicio-titulo">
        <div class="metas-inicio-cabecera">
          <div class="metas-inicio-titulo-grupo">
            <h2 id="metas-inicio-titulo" class="metas-inicio-titulo">Metas de ahorro</h2>
            <span id="metas-inicio-resumen" class="metas-inicio-resumen"></span>
          </div>
          <button type="button" id="metas-inicio-nueva" class="metas-inicio-nueva">Nueva meta</button>
        </div>
        <div id="metas-inicio-lista" class="metas-inicio-lista"></div>
        <p id="metas-inicio-vacio" class="metas-inicio-vacio">Aún no tienes metas de ahorro. Crea una para empezar a apartar dinero.</p>
      </section>

      <section class="historial-seccion">
        <div class="historial-encabezado">
          <h2 class="historial-titulo">Historial de movimientos</h2>
          <button type="button" id="ver-todo" class="ver-todo">Ver todo</button>
        </div>
        <ul id="historial-reciente" class="historial"></ul>
      </section>
    </section>

`;
