// Estructura de Inicio: vista de Estadísticas.
export default `    <section id="vista-stats" class="vista" hidden>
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
`;
