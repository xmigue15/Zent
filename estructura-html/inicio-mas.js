// Estructura de Inicio: hoja «Más acciones» y cierre.
export default `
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
