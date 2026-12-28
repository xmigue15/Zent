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

    <section id="vista-perfil" class="vista" hidden aria-labelledby="perfil-titulo">
      <div class="perfil-cabecera">
        <button type="button" id="perfil-volver" class="perfil-icono-boton" aria-label="Volver a Inicio">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M19 12H5"></path>
            <path d="m12 19-7-7 7-7"></path>
          </svg>
        </button>
        <h1 id="perfil-titulo" class="perfil-titulo">Perfil</h1>
      </div>

      <form id="form-perfil" class="perfil-formulario" novalidate>
        <div class="perfil-hero">
          <div id="perfil-avatar" class="perfil-avatar" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
              <circle cx="12" cy="8" r="4"></circle>
              <path d="M4 21a8 8 0 0 1 16 0"></path>
            </svg>
          </div>
          <p id="perfil-preview-saludo" class="perfil-preview-saludo">¡Buenos días!</p>
          <p class="perfil-preview-ayuda">Así se verá tu saludo en Inicio</p>
          <div class="perfil-foto-acciones">
            <button type="button" id="perfil-elegir-foto" class="perfil-btn-foto">Elegir foto</button>
            <button type="button" id="perfil-quitar-foto" class="perfil-btn-quitar-foto" hidden>Quitar foto</button>
          </div>
          <input id="perfil-foto-archivo" type="file" accept="image/*" class="perfil-archivo" tabindex="-1" aria-hidden="true">
          <p class="perfil-privacidad">Tu foto y tu nombre se guardan solo en este dispositivo.</p>
        </div>

        <div class="perfil-tarjeta">
          <div class="perfil-campo">
            <label for="perfil-nombre-input">Nombre</label>
            <input
              id="perfil-nombre-input"
              type="text"
              maxlength="30"
              autocomplete="name"
              autocapitalize="words"
              spellcheck="false"
              placeholder="Ej. Juan"
              aria-describedby="perfil-nombre-ayuda perfil-error"
            >
            <p id="perfil-nombre-ayuda" class="perfil-ayuda">Personaliza tu saludo de Inicio. Déjalo vacío para usar el saludo original.</p>
          </div>
          <p id="perfil-error" class="error perfil-error" role="alert"></p>
          <p id="perfil-estado" class="perfil-estado" role="status" aria-live="polite"></p>
        </div>

        <div class="perfil-acciones">
          <button type="submit" id="perfil-guardar" class="perfil-btn-primario">Guardar cambios</button>
          <button type="button" id="perfil-restablecer" class="perfil-btn-secundario">Restablecer perfil</button>
        </div>
      </form>
    </section>

    <section id="vista-cards" class="vista" hidden>
      <div class="bancos-cabecera">
        <h1>Bancos</h1>
        <div class="bancos-cabecera-acciones">
          <button type="button" id="boton-agregar-banco" class="bancos-agregar-visual" aria-label="Agregar banco">Agregar</button>
          <button type="button" id="boton-transferir-banco" class="bancos-agregar-visual" aria-label="Transferir">Transferir</button>
        </div>
      </div>
      <ul id="lista-bancos-vista" class="bancos-lista"></ul>
      <div id="bancos-vacio" class="bancos-vacio" hidden>
        <span class="bancos-vacio-icono" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M3 9.5 12 4l9 5.5"></path>
            <path d="M5 10v7"></path>
            <path d="M9.7 10v7"></path>
            <path d="M14.3 10v7"></path>
            <path d="M19 10v7"></path>
            <path d="M3 20h18"></path>
          </svg>
        </span>
        <p class="bancos-vacio-texto">No tienes bancos.</p>
      </div>
    </section>
    <section id="vista-stats" class="vista" hidden>
      <div class="stats-cabecera">
        <button type="button" id="stats-volver" class="stats-icono-boton" aria-label="Volver a Inicio">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M19 12H5"></path>
            <path d="m12 19-7-7 7-7"></path>
          </svg>
        </button>
        <h1 class="stats-titulo">Estadísticas</h1>
      </div>

      <article id="stats-banco-tarjeta" class="stats-tarjeta-banco" aria-label="Banco con mayor saldo">
        <span class="stats-banco-brillo" aria-hidden="true"></span>
        <div class="stats-banco-superior">
          <div class="stats-banco-marca">
            <span id="stats-banco-logo" class="banco-avatar stats-banco-logo" aria-hidden="true"></span>
            <div class="stats-banco-identidad">
              <p id="stats-banco-nombre" class="stats-banco-nombre">Sin banco</p>
              <p id="stats-banco-subtitulo" class="stats-banco-subtitulo">Sin bancos activos</p>
            </div>
          </div>
          <span class="stats-banco-chip" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <rect x="3.5" y="5.5" width="17" height="13" rx="3"></rect>
              <path d="M3.5 10.5h4.5M3.5 13.5h4.5M16 10.5h4.5M16 13.5h4.5"></path>
              <path d="M8 5.5v13M16 5.5v13"></path>
            </svg>
          </span>
        </div>
        <div class="stats-banco-saldo">
          <p class="stats-banco-etiqueta">Saldo actual</p>
          <p id="stats-banco-monto" class="stats-banco-monto">$0,00</p>
        </div>
        <div class="stats-banco-pie">
          <div class="stats-banco-dato">
            <span class="stats-banco-dato-etiqueta">Bancos activos</span>
            <span id="stats-banco-activos" class="stats-banco-dato-valor">0</span>
          </div>
          <div class="stats-banco-dato">
            <span class="stats-banco-dato-etiqueta">Movimientos</span>
            <span id="stats-banco-movimientos" class="stats-banco-dato-valor">0</span>
          </div>
        </div>
      </article>

      <article id="resumen-mensual" class="stats-tarjeta stats-tarjeta-resumen" aria-labelledby="resumen-mensual-titulo">
        <div class="resumen-mensual-cabecera">
          <div class="resumen-mensual-cabecera-texto">
            <h2 id="resumen-mensual-titulo" class="stats-tarjeta-titulo">Resumen del mes</h2>
            <p id="resumen-mensual-periodo" class="resumen-mensual-periodo">Mes actual</p>
          </div>
          <span id="resumen-mensual-movimientos" class="resumen-mensual-pildora">0 movimientos</span>
        </div>

        <div id="resumen-mensual-balance-bloque" class="resumen-mensual-balance" data-estado="neutro">
          <span class="resumen-mensual-balance-etiqueta">Balance del mes</span>
          <strong id="resumen-mensual-balance-monto" class="resumen-mensual-balance-monto">$0,00</strong>
          <span id="resumen-mensual-balance-ayuda" class="resumen-mensual-balance-ayuda">Ingresos menos gastos</span>
        </div>

        <div class="resumen-mensual-totales">
          <div class="resumen-mensual-total" data-tipo="ingreso">
            <span class="resumen-mensual-total-etiqueta">Ingresos</span>
            <strong id="resumen-mensual-ingresos" class="resumen-mensual-total-monto">$0,00</strong>
            <span id="resumen-mensual-ingresos-variacion" class="resumen-mensual-variacion">Sin comparación</span>
          </div>
          <div class="resumen-mensual-total" data-tipo="gasto">
            <span class="resumen-mensual-total-etiqueta">Gastos</span>
            <strong id="resumen-mensual-gastos" class="resumen-mensual-total-monto">$0,00</strong>
            <span id="resumen-mensual-gastos-variacion" class="resumen-mensual-variacion">Sin comparación</span>
          </div>
        </div>

        <div class="resumen-mensual-destacados">
          <div class="resumen-mensual-destacado">
            <span class="resumen-mensual-destacado-etiqueta">Categoría con más gasto</span>
            <strong id="resumen-mensual-categoria" class="resumen-mensual-destacado-valor">Sin gastos</strong>
            <span id="resumen-mensual-categoria-detalle" class="resumen-mensual-destacado-detalle">—</span>
          </div>
          <div class="resumen-mensual-destacado">
            <span class="resumen-mensual-destacado-etiqueta">Día con más gasto</span>
            <strong id="resumen-mensual-dia-gasto" class="resumen-mensual-destacado-valor">Sin gastos</strong>
            <span id="resumen-mensual-dia-gasto-detalle" class="resumen-mensual-destacado-detalle">—</span>
          </div>
          <div class="resumen-mensual-destacado">
            <span class="resumen-mensual-destacado-etiqueta">Promedio diario</span>
            <strong id="resumen-mensual-promedio" class="resumen-mensual-destacado-valor">$0,00</strong>
            <span id="resumen-mensual-promedio-detalle" class="resumen-mensual-destacado-detalle">—</span>
          </div>
          <div class="resumen-mensual-destacado">
            <span class="resumen-mensual-destacado-etiqueta">Día más activo</span>
            <strong id="resumen-mensual-dia-activo" class="resumen-mensual-destacado-valor">Sin movimientos</strong>
            <span id="resumen-mensual-dia-activo-detalle" class="resumen-mensual-destacado-detalle">—</span>
          </div>
        </div>

        <div class="resumen-mensual-pie">
          <div id="resumen-mensual-presupuestos-bloque" class="resumen-mensual-pie-item" data-estado="vacio">
            <span class="resumen-mensual-pie-etiqueta">Presupuestos</span>
            <strong id="resumen-mensual-presupuestos" class="resumen-mensual-pie-valor">Sin configurar</strong>
            <span id="resumen-mensual-presupuestos-detalle" class="resumen-mensual-pie-detalle">Configúralos en Ajustes</span>
          </div>
          <div id="resumen-mensual-metas-bloque" class="resumen-mensual-pie-item" data-estado="vacio">
            <span class="resumen-mensual-pie-etiqueta">Metas de ahorro</span>
            <strong id="resumen-mensual-metas" class="resumen-mensual-pie-valor">Sin metas</strong>
            <span id="resumen-mensual-metas-detalle" class="resumen-mensual-pie-detalle">Crea una desde Inicio</span>
          </div>
        </div>
      </article>

      <div class="stats-filtros">
        <button type="button" id="stats-tipo" class="stats-tipo" data-tipo="gasto" aria-label="Tipo de movimiento: Gastos. Tocar para cambiar a Ingresos">
          <span class="stats-punto" aria-hidden="true"></span>
          <span id="stats-tipo-texto">Gastos</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m6 9 6 6 6-6"></path>
          </svg>
        </button>
        <div id="stats-periodo" class="stats-periodo" role="group" aria-label="Periodo">
          <button type="button" class="stats-periodo-opcion activa" data-periodo="mes" aria-pressed="true">Mes</button>
          <button type="button" class="stats-periodo-opcion" data-periodo="anio" aria-pressed="false">Año</button>
        </div>
      </div>

      <div class="stats-graficos">
        <article class="stats-tarjeta stats-tarjeta-categorias" aria-labelledby="stats-categorias-titulo">
          <div class="stats-tarjeta-cabecera">
            <h2 id="stats-categorias-titulo" class="stats-tarjeta-titulo">Por categoría</h2>
          </div>
          <div class="stats-dona-caja">
            <div id="stats-dona" class="stats-dona" role="img" aria-label="Distribución por categoría"></div>
            <div class="stats-dona-centro" aria-hidden="true">
              <span id="stats-dona-porcentaje" class="stats-dona-porcentaje">0%</span>
            </div>
          </div>
          <ul id="stats-leyenda-categorias" class="stats-leyenda"></ul>
        </article>

        <article class="stats-tarjeta stats-tarjeta-periodo" aria-labelledby="stats-periodo-titulo">
          <div class="stats-tarjeta-cabecera">
            <h2 id="stats-periodo-titulo" class="stats-tarjeta-titulo">Periodo</h2>
          </div>
          <div class="stats-pastel-caja">
            <div id="stats-pastel" class="stats-pastel" role="img" aria-label="Ingresos, gastos y ahorro del periodo"></div>
          </div>
          <ul id="stats-leyenda-periodo" class="stats-leyenda"></ul>
        </article>
      </div>

      <article class="stats-tarjeta stats-tarjeta-linea" aria-labelledby="stats-linea-titulo">
        <div class="stats-linea-cabecera">
          <div id="stats-linea-selector" class="stats-linea-selector" role="group" aria-label="Tipo de movimiento en la línea">
            <button type="button" class="stats-linea-opcion" data-tipo="ingreso" aria-pressed="false">
              <span class="stats-punto" aria-hidden="true"></span>
              <span>Ingresos</span>
            </button>
            <button type="button" class="stats-linea-opcion activa" data-tipo="gasto" aria-pressed="true">
              <span class="stats-punto" aria-hidden="true"></span>
              <span>Gastos</span>
            </button>
          </div>
          <span id="stats-linea-pill" class="stats-linea-pill">$0,00</span>
        </div>
        <div class="stats-linea-meta">
          <h2 id="stats-linea-titulo" class="stats-linea-mes-titulo">Mes actual</h2>
          <span class="stats-linea-rango">Últimos 8 meses</span>
        </div>
        <div class="stats-linea-caja">
          <div id="stats-linea" class="stats-linea" role="img" aria-label="Evolución mensual"></div>
          <p id="stats-linea-vacio" class="stats-linea-vacio" hidden></p>
        </div>
        <div id="stats-linea-meses" class="stats-linea-meses" aria-hidden="true"></div>
      </article>

      <article id="presupuestos-stats" class="stats-tarjeta stats-tarjeta-presupuestos" aria-labelledby="stats-presupuestos-titulo">
        <div class="stats-tarjeta-cabecera">
          <h2 id="stats-presupuestos-titulo" class="stats-tarjeta-titulo">Presupuestos del mes</h2>
          <span id="stats-presupuestos-resumen" class="stats-presupuestos-resumen"></span>
        </div>
        <ul id="presupuestos-stats-lista" class="presupuestos-stats-lista"></ul>
        <p id="presupuestos-stats-vacio" class="presupuestos-stats-vacio" hidden>Aún no tienes presupuestos configurados. Créalos en Ajustes.</p>
      </article>
    </section>

    <dialog id="dialogo-mas-inicio" class="dialogo hoja-inferior mas-inicio-panel" aria-labelledby="mas-inicio-titulo">
      <div class="hoja-inferior-cabecera">
        <div class="hoja-inferior-titulos">
          <h2 id="mas-inicio-titulo" class="hoja-inferior-titulo" tabindex="-1">Más acciones</h2>
          <p class="hoja-inferior-subtitulo">Atajos rápidos de Zent</p>
        </div>
        <button type="button" id="cerrar-mas-inicio" class="hoja-inferior-cerrar" aria-label="Cerrar más acciones">×</button>
      </div>
      <div class="mas-inicio-acciones" role="group" aria-label="Acciones rápidas">
        <button type="button" id="mas-inicio-transferir" class="mas-inicio-accion" data-accion="transferir">
          <span class="mas-inicio-accion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="m8 3-4 4 4 4"></path>
              <path d="M4 7h16"></path>
              <path d="m16 21 4-4-4-4"></path>
              <path d="M20 17H4"></path>
            </svg>
          </span>
          <span class="mas-inicio-accion-texto">
            <span class="mas-inicio-accion-titulo">Transferir entre bancos</span>
            <span class="mas-inicio-accion-detalle">Mueve saldo de un banco a otro</span>
          </span>
          <svg class="mas-inicio-accion-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>
        <button type="button" id="mas-inicio-ingreso" class="mas-inicio-accion" data-accion="ingreso">
          <span class="mas-inicio-accion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="M12 19V5"></path>
              <path d="m5 12 7-7 7 7"></path>
            </svg>
          </span>
          <span class="mas-inicio-accion-texto">
            <span class="mas-inicio-accion-titulo">Registrar ingreso</span>
            <span class="mas-inicio-accion-detalle">Agrega un dinero que recibiste</span>
          </span>
          <svg class="mas-inicio-accion-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>
        <button type="button" id="mas-inicio-presupuesto" class="mas-inicio-accion" data-accion="presupuesto">
          <span class="mas-inicio-accion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="M21 12a9 9 0 1 1-9-9"></path>
              <path d="M12 3a9 9 0 0 1 9 9h-9Z"></path>
            </svg>
          </span>
          <span class="mas-inicio-accion-texto">
            <span class="mas-inicio-accion-titulo">Nuevo presupuesto</span>
            <span class="mas-inicio-accion-detalle">Define un límite mensual</span>
          </span>
          <svg class="mas-inicio-accion-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>
        <button type="button" id="mas-inicio-plantilla" class="mas-inicio-accion" data-accion="plantilla">
          <span class="mas-inicio-accion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path>
              <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
              <path d="M10 9H8m8 4H8m8 4H8"></path>
            </svg>
          </span>
          <span class="mas-inicio-accion-texto">
            <span class="mas-inicio-accion-titulo">Nueva plantilla</span>
            <span class="mas-inicio-accion-detalle">Guarda un movimiento frecuente</span>
          </span>
          <svg class="mas-inicio-accion-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>
        <button type="button" id="mas-inicio-recurrente" class="mas-inicio-accion" data-accion="recurrente">
          <span class="mas-inicio-accion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="m17 2 4 4-4 4"></path>
              <path d="M3 11v-1a4 4 0 0 1 4-4h14"></path>
              <path d="m7 22-4-4 4-4"></path>
              <path d="M21 13v1a4 4 0 0 1-4 4H3"></path>
            </svg>
          </span>
          <span class="mas-inicio-accion-texto">
            <span class="mas-inicio-accion-titulo">Nuevo recurrente</span>
            <span class="mas-inicio-accion-detalle">Programa un gasto o ingreso</span>
          </span>
          <svg class="mas-inicio-accion-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>
        <button type="button" id="mas-inicio-exportar" class="mas-inicio-accion" data-accion="exportar">
          <span class="mas-inicio-accion-icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <path d="m7 10 5 5 5-5"></path>
              <path d="M12 15V3"></path>
            </svg>
          </span>
          <span class="mas-inicio-accion-texto">
            <span class="mas-inicio-accion-titulo">Exportar respaldo</span>
            <span class="mas-inicio-accion-detalle">Descarga una copia de tus datos</span>
          </span>
          <svg class="mas-inicio-accion-flecha" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6"></path>
          </svg>
        </button>
      </div>
    </dialog>
    
`;
