export default `    <dialog id="dialogo-ajustes" class="dialogo dialogo-ajustes" aria-labelledby="ajustes-titulo">
      <button type="button" id="cerrar-ajustes" class="ajustes-cerrar" aria-label="Cerrar ajustes">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6 6 18"></path>
        </svg>
      </button>
      <div class="ajustes-cabecera">
        <h2 id="ajustes-titulo" tabindex="-1">Ajustes</h2>
      </div>

      <div id="ajustes-vista-principal" class="ajustes-vista">
        <section class="ajustes-seccion ajustes-apariencia" aria-labelledby="ajustes-apariencia-titulo">
          <h3 id="ajustes-apariencia-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="9"></circle>
              <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" stroke="none"></path>
            </svg>
            Apariencia
          </h3>
          <p class="ajustes-seccion-descripcion">Elige cómo se ve Zent. Automático sigue el modo claro u oscuro del iPhone.</p>
          <div id="ajustes-apariencia-opciones" class="ajustes-apariencia-opciones" role="group" aria-label="Tema de la aplicación">
            <button type="button" class="ajustes-apariencia-boton activo" data-tema="sistema" aria-pressed="true">Automático</button>
            <button type="button" class="ajustes-apariencia-boton" data-tema="claro" aria-pressed="false">Claro</button>
            <button type="button" class="ajustes-apariencia-boton" data-tema="oscuro" aria-pressed="false">Oscuro</button>
          </div>
          <p id="ajustes-apariencia-resumen" class="ajustes-apariencia-resumen" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion" aria-labelledby="ajustes-categorias-titulo">
          <h3 id="ajustes-categorias-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"></path>
            </svg>
            Categorías e iconos
          </h3>
          <p class="ajustes-seccion-descripcion">Crea, edita o elimina tus categorías propias y elige su ícono.</p>
          <p id="ajustes-categorias-vacio" class="ajustes-vacio">Aún no tienes categorías propias. Crea una con el ícono que quieras.</p>
          <div id="ajustes-categorias-lista" class="ajustes-categorias-lista" role="list" hidden></div>
          <button type="button" id="ajustes-nueva-categoria" class="ajustes-btn-primario ajustes-nueva">Nueva categoría</button>
        </section>

        <section class="ajustes-seccion" aria-labelledby="ajustes-presupuestos-titulo">
          <h3 id="ajustes-presupuestos-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M21 12a9 9 0 1 1-9-9"></path>
              <path d="M12 3a9 9 0 0 1 9 9h-9Z"></path>
            </svg>
            Presupuestos mensuales
          </h3>
          <p class="ajustes-seccion-descripcion">Define límites mensuales por categoría de gasto. Se renuevan automáticamente cada mes.</p>
          <p id="ajustes-presupuestos-resumen" class="ajustes-presupuestos-resumen">Sin presupuestos configurados</p>
          <button type="button" id="ajustes-presupuestos-configurar" class="ajustes-btn-primario ajustes-nueva">Configurar presupuestos</button>
          <p id="ajustes-presupuestos-estado" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion" aria-labelledby="ajustes-plantillas-titulo">
          <h3 id="ajustes-plantillas-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <rect x="8" y="3" width="13" height="15" rx="2"></rect>
              <path d="M5 7v11a3 3 0 0 0 3 3h9"></path>
            </svg>
            Plantillas de movimientos
          </h3>
          <p class="ajustes-seccion-descripcion">Guarda movimientos frecuentes para completarlos con un toque al registrar un gasto o ingreso.</p>
          <p id="ajustes-plantillas-vacio" class="ajustes-vacio">Aún no tienes plantillas. Crea una con el nombre, monto, categoría y banco que uses siempre.</p>
          <div id="ajustes-plantillas-lista" class="ajustes-categorias-lista" role="list" hidden></div>
          <button type="button" id="ajustes-nueva-plantilla" class="ajustes-btn-primario ajustes-nueva">Nueva plantilla</button>
          <p id="ajustes-plantillas-estado" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion" aria-labelledby="ajustes-recurrentes-titulo">
          <h3 id="ajustes-recurrentes-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M17 2l4 4-4 4"></path>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
              <path d="M7 22l-4-4 4-4"></path>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
            </svg>
            Movimientos recurrentes
          </h3>
          <p class="ajustes-seccion-descripcion">Se registran automáticamente al abrir la app en la fecha indicada, según su frecuencia.</p>
          <p id="ajustes-recurrentes-vacio" class="ajustes-vacio">Aún no tienes movimientos recurrentes. Crea uno para gastos o ingresos que se repiten.</p>
          <div id="ajustes-recurrentes-lista" class="ajustes-categorias-lista" role="list" hidden></div>
          <button type="button" id="ajustes-nuevo-recurrente" class="ajustes-btn-primario ajustes-nueva">Nuevo recurrente</button>
          <p id="ajustes-recurrentes-estado" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion" aria-labelledby="ajustes-respaldo-titulo">
          <h3 id="ajustes-respaldo-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 3v12"></path>
              <path d="m7 10 5 5 5-5"></path>
              <path d="M4 19h16"></path>
            </svg>
            Copia de seguridad
          </h3>
          <p class="ajustes-seccion-descripcion">Guarda o restaura tus bancos, movimientos, saldos, categorías, presupuestos, metas de ahorro, plantillas, movimientos recurrentes y perfil.</p>
          <div class="ajustes-respaldo-acciones">
            <button type="button" id="ajustes-exportar" class="ajustes-btn-secundario">Exportar copia</button>
            <button type="button" id="ajustes-importar" class="ajustes-btn-secundario">Importar copia</button>
          </div>
          <input id="ajustes-importar-archivo" type="file" accept="application/json,.json" class="ajustes-archivo" tabindex="-1" aria-hidden="true">
          <p id="ajustes-respaldo-estado" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion" aria-labelledby="ajustes-excel-titulo">
          <h3 id="ajustes-excel-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"></path>
              <path d="M14 2v6h6"></path>
              <path d="M8 13h8M8 17h8M8 10h2"></path>
            </svg>
            Exportar a Excel
          </h3>
          <p class="ajustes-seccion-descripcion">Descarga tus movimientos en un archivo compatible con Excel, Google Sheets y Numbers, con fecha, tipo, monto, categoría, banco y descripción.</p>
          <button type="button" id="ajustes-exportar-excel" class="ajustes-btn-primario ajustes-nueva">Exportar movimientos</button>
          <p id="ajustes-excel-estado" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion ajustes-recordatorio" aria-labelledby="ajustes-recordatorio-titulo">
          <h3 id="ajustes-recordatorio-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"></path>
              <path d="M10 21h4"></path>
            </svg>
            Recordatorio diario
          </h3>
          <p class="ajustes-seccion-descripcion">Recibe un aviso cada día en tu iPhone para recordarte registrar tus gastos.</p>
          <div class="ajustes-recordatorio-fila">
            <div class="ajustes-recordatorio-texto">
              <span class="ajustes-recordatorio-etiqueta" id="ajustes-recordatorio-activo-etiqueta">Recordarme todos los días</span>
              <span id="ajustes-recordatorio-resumen" class="ajustes-recordatorio-resumen">Desactivado</span>
            </div>
            <label class="ajustes-recordatorio-control" for="ajustes-recordatorio-activo">
              <input id="ajustes-recordatorio-activo" type="checkbox" role="switch" aria-labelledby="ajustes-recordatorio-activo-etiqueta" aria-describedby="ajustes-recordatorio-resumen">
              <span class="ajustes-recordatorio-switch" aria-hidden="true"></span>
            </label>
          </div>
          <div class="ajustes-recordatorio-hora-fila">
            <label for="ajustes-recordatorio-hora" class="ajustes-recordatorio-etiqueta">Hora del recordatorio</label>
            <input id="ajustes-recordatorio-hora" type="time" value="20:00" step="60" aria-label="Hora del recordatorio">
          </div>
          <div class="ajustes-recordatorio-acciones">
            <button type="button" id="ajustes-recordatorio-probar" class="ajustes-btn-secundario">Probar notificación</button>
            <button type="button" id="ajustes-recordatorio-abrir-ajustes" class="ajustes-btn-secundario" hidden>Abrir Ajustes de iOS</button>
          </div>
          <p id="ajustes-recordatorio-mensaje" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion ajustes-alertas" aria-labelledby="ajustes-alertas-titulo">
          <h3 id="ajustes-alertas-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M12 3a6 6 0 0 0-6 6c0 4.5-2 6-2 6h16s-2-1.5-2-6a6 6 0 0 0-6-6Z"></path>
              <path d="M10 21h4"></path>
              <path d="M12 9v3"></path>
              <path d="M12 15h.01"></path>
            </svg>
            Avisos automáticos
          </h3>
          <p class="ajustes-seccion-descripcion">Recibe avisos cuando un presupuesto llegue al 80 % o se supere, cuando un movimiento recurrente se registre o quede pendiente, y cuando una meta se complete o se acerque su fecha límite.</p>
          <div class="ajustes-recordatorio-fila">
            <div class="ajustes-recordatorio-texto">
              <span class="ajustes-recordatorio-etiqueta" id="ajustes-alertas-activo-etiqueta">Avisos de presupuestos, recurrentes y metas</span>
              <span id="ajustes-alertas-resumen" class="ajustes-recordatorio-resumen">Desactivado</span>
            </div>
            <label class="ajustes-recordatorio-control" for="ajustes-alertas-activo">
              <input id="ajustes-alertas-activo" type="checkbox" role="switch" aria-labelledby="ajustes-alertas-activo-etiqueta" aria-describedby="ajustes-alertas-resumen">
              <span class="ajustes-recordatorio-switch" aria-hidden="true"></span>
            </label>
          </div>
          <div class="ajustes-recordatorio-acciones">
            <button type="button" id="ajustes-alertas-abrir-ajustes" class="ajustes-btn-secundario" hidden>Abrir Ajustes de iOS</button>
          </div>
          <p id="ajustes-alertas-mensaje" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion ajustes-faceid" aria-labelledby="ajustes-faceid-titulo">
          <h3 id="ajustes-faceid-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 67.6328125 76.0546875" fill="currentColor" aria-hidden="true" focusable="false">
              <path fill-rule="nonzero" transform="scale(1,-1) translate(0,-76.0546875)" d="M 8.98046875,47.56640625 Q 8.056640625,47.56640625 7.5625,48.0712890625 Q 7.068359375,48.576171875 7.068359375,49.5 L 7.068359375,56.50390625 Q 7.068359375,60.62890625 9.173828125,62.7021484375 Q 11.279296875,64.775390625 15.42578125,64.775390625 L 22.4296875,64.775390625 Q 23.353515625,64.775390625 23.8583984375,64.28125 Q 24.36328125,63.787109375 24.36328125,62.86328125 Q 24.36328125,61.9609375 23.8583984375,61.466796875 Q 23.353515625,60.97265625 22.4296875,60.97265625 L 15.51171875,60.97265625 Q 13.255859375,60.97265625 12.0634765625,59.791015625 Q 10.87109375,58.609375 10.87109375,56.2890625 L 10.87109375,49.5 Q 10.87109375,48.576171875 10.3876953125,48.0712890625 Q 9.904296875,47.56640625 8.98046875,47.56640625 Z M 58.65234375,47.56640625 Q 57.75,47.56640625 57.255859375,48.0712890625 Q 56.76171875,48.576171875 56.76171875,49.5 L 56.76171875,56.2890625 Q 56.76171875,58.609375 55.5478515625,59.791015625 Q 54.333984375,60.97265625 52.12109375,60.97265625 L 45.203125,60.97265625 Q 44.279296875,60.97265625 43.7744140625,61.466796875 Q 43.26953125,61.9609375 43.26953125,62.86328125 Q 43.26953125,63.787109375 43.7744140625,64.28125 Q 44.279296875,64.775390625 45.203125,64.775390625 L 52.20703125,64.775390625 Q 56.375,64.775390625 58.4697265625,62.69140625 Q 60.564453125,60.607421875 60.564453125,56.50390625 L 60.564453125,49.5 Q 60.564453125,47.56640625 58.65234375,47.56640625 Z M 15.42578125,11.279296875 Q 11.279296875,11.279296875 9.173828125,13.3525390625 Q 7.068359375,15.42578125 7.068359375,19.55078125 L 7.068359375,26.5546875 Q 7.068359375,28.48828125 8.98046875,28.48828125 Q 9.8828125,28.48828125 10.376953125,27.9833984375 Q 10.87109375,27.478515625 10.87109375,26.5546875 L 10.87109375,19.765625 Q 10.87109375,17.4453125 12.0634765625,16.263671875 Q 13.255859375,15.08203125 15.51171875,15.08203125 L 22.4296875,15.08203125 Q 23.353515625,15.08203125 23.8583984375,14.587890625 Q 24.36328125,14.09375 24.36328125,13.19140625 Q 24.36328125,12.267578125 23.8583984375,11.7734375 Q 23.353515625,11.279296875 22.4296875,11.279296875 Z M 45.203125,11.279296875 Q 44.279296875,11.279296875 43.7744140625,11.7734375 Q 43.26953125,12.267578125 43.26953125,13.19140625 Q 43.26953125,14.09375 43.7744140625,14.587890625 Q 44.279296875,15.08203125 45.203125,15.08203125 L 52.12109375,15.08203125 Q 54.333984375,15.08203125 55.5478515625,16.263671875 Q 56.76171875,17.4453125 56.76171875,19.765625 L 56.76171875,26.5546875 Q 56.76171875,27.478515625 57.2451171875,27.9833984375 Q 57.728515625,28.48828125 58.65234375,28.48828125 Q 59.576171875,28.48828125 60.0703125,27.9833984375 Q 60.564453125,27.478515625 60.564453125,26.5546875 L 60.564453125,19.55078125 Q 60.564453125,15.447265625 58.4697265625,13.36328125 Q 56.375,11.279296875 52.20703125,11.279296875 Z M 23.41796875,40.08984375 Q 22.623046875,40.08984375 22.107421875,40.6162109375 Q 21.591796875,41.142578125 21.591796875,41.9375 L 21.591796875,46.041015625 Q 21.591796875,46.8359375 22.107421875,47.3515625 Q 22.623046875,47.8671875 23.41796875,47.8671875 Q 24.212890625,47.8671875 24.728515625,47.3515625 Q 25.244140625,46.8359375 25.244140625,46.041015625 L 25.244140625,41.9375 Q 25.244140625,41.142578125 24.728515625,40.6162109375 Q 24.212890625,40.08984375 23.41796875,40.08984375 Z M 31.560546875,33.6015625 Q 30.615234375,33.6015625 30.1103515625,34.03125 Q 29.60546875,34.4609375 29.60546875,35.255859375 Q 29.60546875,35.900390625 30.0458984375,36.3408203125 Q 30.486328125,36.78125 31.15234375,36.78125 L 32.09765625,36.78125 Q 32.35546875,36.78125 32.548828125,36.953125 Q 32.7421875,37.125 32.7421875,37.42578125 L 32.7421875,46.341796875 Q 32.7421875,47.029296875 33.1826171875,47.4697265625 Q 33.623046875,47.91015625 34.310546875,47.91015625 Q 34.998046875,47.91015625 35.4384765625,47.4697265625 Q 35.87890625,47.029296875 35.87890625,46.341796875 L 35.87890625,37.68359375 Q 35.87890625,35.685546875 34.8369140625,34.6435546875 Q 33.794921875,33.6015625 31.818359375,33.6015625 Q 31.732421875,33.6015625 31.6787109375,33.6015625 Q 31.625,33.6015625 31.560546875,33.6015625 Z M 44.064453125,40.08984375 Q 43.26953125,40.08984375 42.7431640625,40.6162109375 Q 42.216796875,41.142578125 42.216796875,41.9375 L 42.216796875,46.041015625 Q 42.216796875,46.8359375 42.7431640625,47.3515625 Q 43.26953125,47.8671875 44.064453125,47.8671875 Q 44.837890625,47.8671875 45.353515625,47.3515625 Q 45.869140625,46.8359375 45.869140625,46.041015625 L 45.869140625,41.9375 Q 45.869140625,41.142578125 45.353515625,40.6162109375 Q 44.837890625,40.08984375 44.064453125,40.08984375 Z M 33.623046875,24.513671875 Q 31.173828125,24.513671875 28.7783203125,25.48046875 Q 26.3828125,26.447265625 24.70703125,28.294921875 Q 24.470703125,28.552734375 24.341796875,28.8427734375 Q 24.212890625,29.1328125 24.212890625,29.4765625 Q 24.212890625,30.142578125 24.6748046875,30.572265625 Q 25.13671875,31.001953125 25.78125,31.001953125 Q 26.2109375,31.001953125 26.51171875,30.8193359375 Q 26.8125,30.63671875 27.11328125,30.3359375 Q 28.337890625,29.111328125 30.078125,28.3701171875 Q 31.818359375,27.62890625 33.623046875,27.62890625 Q 35.4921875,27.62890625 37.232421875,28.3916015625 Q 38.97265625,29.154296875 40.1328125,30.3359375 Q 40.77734375,31.001953125 41.443359375,31.001953125 Q 42.087890625,31.001953125 42.5390625,30.572265625 Q 42.990234375,30.142578125 42.990234375,29.4765625 Q 42.990234375,29.08984375 42.8720703125,28.7890625 Q 42.75390625,28.48828125 42.5390625,28.2734375 Q 40.77734375,26.51171875 38.4248046875,25.5126953125 Q 36.072265625,24.513671875 33.623046875,24.513671875 Z"></path>
            </svg>
            Bloqueo con Face ID
          </h3>
          <p class="ajustes-seccion-descripcion">Protege Zent con Face ID cada vez que abras la app o vuelvas a ella. Es opcional y puedes activarlo o desactivarlo cuando quieras.</p>
          <div class="ajustes-recordatorio-fila">
            <div class="ajustes-recordatorio-texto">
              <span class="ajustes-recordatorio-etiqueta" id="ajustes-faceid-activo-etiqueta">Pedir Face ID al abrir Zent</span>
              <span id="ajustes-faceid-resumen" class="ajustes-recordatorio-resumen">Desactivado</span>
            </div>
            <label class="ajustes-recordatorio-control" for="ajustes-faceid-activo">
              <input id="ajustes-faceid-activo" type="checkbox" role="switch" aria-labelledby="ajustes-faceid-activo-etiqueta" aria-describedby="ajustes-faceid-resumen">
              <span class="ajustes-recordatorio-switch" aria-hidden="true"></span>
            </label>
          </div>
          <p id="ajustes-faceid-mensaje" class="ajustes-estado" role="status" aria-live="polite"></p>
        </section>

        <section class="ajustes-seccion ajustes-acerca" aria-labelledby="ajustes-acerca-titulo">
          <h3 id="ajustes-acerca-titulo" class="ajustes-seccion-titulo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="9"></circle>
              <path d="M12 11v5"></path>
              <path d="M12 8h.01"></path>
            </svg>
            Acerca de
          </h3>
          <p class="ajustes-version-linea"><strong>Gastos</strong><span id="ajustes-version">Versión 1.0.10</span></p>
          <p class="ajustes-nota">Tus datos se guardan solo en este dispositivo.</p>
        </section>
      </div>

      <div id="ajustes-editor-categoria" class="ajustes-vista" hidden>
        <div class="ajustes-editor-cabecera">
          <button type="button" id="ajustes-editor-volver" class="ajustes-volver" aria-label="Volver a ajustes">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M19 12H5"></path>
              <path d="m12 19-7-7 7-7"></path>
            </svg>
          </button>
          <h3 id="ajustes-editor-titulo" tabindex="-1">Nueva categoría</h3>
        </div>

        <div class="ajustes-campo">
          <label for="ajustes-categoria-nombre">Nombre de la categoría</label>
          <input id="ajustes-categoria-nombre" type="text" maxlength="30" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Ej. Café, Mascotas, Bonificaciones" aria-describedby="ajustes-categoria-error">
        </div>

        <div class="ajustes-campo">
          <span id="ajustes-tipo-etiqueta" class="ajustes-campo-etiqueta">Tipo</span>
          <div class="ajustes-tipo-botones" role="group" aria-labelledby="ajustes-tipo-etiqueta">
            <button type="button" class="ajustes-tipo-boton activo" data-tipo="gasto" aria-pressed="true">Gasto</button>
            <button type="button" class="ajustes-tipo-boton" data-tipo="ingreso" aria-pressed="false">Ingreso</button>
          </div>
        </div>

        <div class="ajustes-campo">
          <span id="ajustes-icono-etiqueta" class="ajustes-campo-etiqueta">Ícono</span>
          <div class="ajustes-icono-seleccionado" aria-live="polite">
            <span id="ajustes-icono-preview" class="ajustes-icono-preview" aria-hidden="true"></span>
            <span class="ajustes-icono-datos">
              <strong>Ícono seleccionado</strong>
              <span id="ajustes-icono-nombre">Comida · Alimentación</span>
            </span>
          </div>
          <div class="ajustes-icono-filtros">
            <input id="ajustes-buscar-icono" type="search" placeholder="Buscar ícono" aria-label="Buscar ícono" autocomplete="off">
            <select id="ajustes-icono-categoria" aria-label="Filtrar íconos por categoría">
              <option value="Todos">Todas</option>
            </select>
          </div>
          <div id="ajustes-iconos-grid" class="ajustes-iconos-grid" role="group" aria-label="Elige un ícono"></div>
          <p id="ajustes-iconos-vacio" class="ajustes-iconos-conteo" hidden>No hay íconos que coincidan.</p>
          <p id="ajustes-iconos-conteo" class="ajustes-iconos-conteo"></p>
        </div>

        <p id="ajustes-categoria-error" class="error" role="alert"></p>
        <div class="ajustes-acciones-editor">
          <button type="button" id="ajustes-categoria-cancelar" class="ajustes-btn-secundario">Cancelar</button>
          <button type="button" id="ajustes-categoria-guardar" class="ajustes-btn-primario">Guardar categoría</button>
        </div>
      </div>

      <div id="ajustes-editor-presupuestos" class="ajustes-vista" hidden>
        <div class="ajustes-editor-cabecera">
          <button type="button" id="ajustes-presupuestos-volver" class="ajustes-volver" aria-label="Volver a ajustes">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              <path d="M19 12H5"></path>
              <path d="m12 19-7-7 7-7"></path>
            </svg>
          </button>
          <h3 id="ajustes-presupuestos-titulo-editor" tabindex="-1">Presupuestos mensuales</h3>
        </div>
        <p class="ajustes-presupuestos-ayuda">Escribe cuánto quieres gastar como máximo al mes en cada categoría. Deja el campo vacío para no poner límite. Los límites se renuevan cada mes y el gasto empieza en $0.</p>
        <p id="ajustes-presupuestos-vacio" class="ajustes-vacio" hidden>Aún no tienes categorías de gasto. Crea primero una categoría de gasto para asignarle un presupuesto.</p>
        <div id="ajustes-presupuestos-lista" class="ajustes-presupuestos-lista" role="list" hidden></div>
        <p id="ajustes-presupuestos-error" class="error ajustes-presupuestos-error" role="alert"></p>
        <div class="ajustes-acciones-editor">
          <button type="button" id="ajustes-presupuestos-cancelar" class="ajustes-btn-secundario">Cancelar</button>
          <button type="button" id="ajustes-presupuestos-guardar" class="ajustes-btn-primario">Guardar presupuestos</button>
        </div>
      </div>
    </dialog>

    <dialog id="dialogo-ajustes-confirmar" class="dialogo dialogo-ajustes-confirmar" aria-labelledby="ajustes-confirmar-titulo">
      <form method="dialog">
        <h2 id="ajustes-confirmar-titulo"></h2>
        <p id="ajustes-confirmar-mensaje" class="dialogo-detalle"></p>
        <div class="dialogo-acciones">
          <button value="cancelar" class="boton-secundario">Cancelar</button>
          <button value="confirmar" id="ajustes-confirmar-accion" class="boton-peligro">Eliminar</button>
        </div>
      </form>
    </dialog>
`;
