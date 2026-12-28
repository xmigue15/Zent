// Estructura de Inicio: perfil y vista de Bancos.
export default `    <section id="vista-perfil" class="vista" hidden aria-labelledby="perfil-titulo">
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
`;
