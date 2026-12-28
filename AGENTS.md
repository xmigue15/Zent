# Instrucciones del proyecto Zent

App de finanzas personales **Zent** (web + IPA Capacitor iOS, `com.juan.gastos`, repo `https://github.com/xmigue15/Zent`, rama `main`).

## Antes de tocar código

1. Lee `docs/ESTADO.md` y `docs/MAPA.md`.
2. Según el cambio, consulta `docs/DATOS_Y_RESPALDO.md`, `docs/UI_Y_FLUJOS.md` o `docs/PRUEBAS.md`.
3. Busca por nombres de funciones, IDs o claves con `rg`; no releas `app.js`, `estructura-html/*.js` ni `estilos/*.css` completos.
4. Revisa `git status --short` antes de empezar para no mezclar cambios ajenos.

## Reglas de trabajo

- Responde en español directo. No amplíes el alcance ni recomiendes modelos.
- No toques datos reales ni archivos de `.opencode/backups` o `reference-home`.
- Prueba solo en `http://127.0.0.1:8000` (nunca `http://localhost:8000`), con `localStorage` limpio; al terminar limpia `localStorage` y cierra las pestañas de prueba.
- El único error de consola esperado es el 404 preexistente de `favicon.ico`; cualquier otro error de la app debe corregirse.
- No hagas commit, push ni generes un IPA nuevo hasta que el usuario lo pida. Un push a `main` dispara GitHub Actions y publica un IPA.
- La app funciona sin backend; los datos viven en `localStorage` y las funciones nativas son plugins Capacitor.
- Si agregas un módulo JS que use la app web, añádelo a la lista `archivos` de `scripts/preparar-web.mjs`. El marcado de vistas/diálogos vive en `estructura-html/*.js` (los inyecta `estructura.js` antes de `app.js`).
- Si agregas un plugin nativo iOS: regístralo en `packageClassList` de `.github/workflows/build-ipa.yml` y de `ios/App/App/capacitor.config.json`, y añade el `.swift` a `ios/App/App.xcodeproj/project.pbxproj`.
- Los estilos nuevos van al final del archivo de `estilos/` que corresponda al área o en un CSS nuevo al final de la lista; si añades uno, inclúyelo en `index.html` y en `scripts/preparar-web.mjs`. Evita romper bloques existentes y recuerda las reglas globales de `button`.
- Archivos en UTF-8. Usa Python `-X utf8` o las herramientas de edición para acentos; PowerShell sin UTF-8 puede mostrar caracteres de reemplazo sin que exista corrupción.

## Organización y refactorización

- **Busca antes de crear**: consulta `docs/MAPA.md` y usa `rg` para ver si la función, pieza o módulo ya existe antes de duplicarlo.
- **Un archivo, una responsabilidad**: separa por pantalla (UI de una vista), pieza reutilizable (diálogos, selectores, formato) y datos (guardar/cargar/validar). No mezcles datos con la UI de una pantalla en el mismo archivo.
- **Aviso de tamaño**: si un archivo supera ~300–400 líneas o mezcla varias pantallas, avísalo y propón dividirlo; no fuerces divisiones artificiales en módulos de datos cohesivos ni crees archivos innecesariamente pequeños.
- **Una área por vez**: al refactorizar, extrae o limpia un solo archivo/pantalla, prueba en local que todo siga funcionando y actualiza la documentación antes de seguir. Nunca reescribas toda la app de golpe.
- **No toques código que no entiendas** ni zonas delicadas fuera del alcance (iOS nativo/generado, workflow, `www/`, `.opencode/backups`, `reference-home`). Antes de refactorizar debe haber copia segura; no hagas commit, push ni IPA sin que el usuario lo pida.
- Al extraer una pantalla, deja una interfaz clara (por ejemplo `inicializarVistaX({ callbacks })`), evita nuevas variables globales en `app.js` y saca a un módulo compartido lo que se repita en dos o más pantallas.
- Todo módulo JS nuevo para la web debe añadirse a `scripts/preparar-web.mjs` y al `docs/MAPA.md`; tras el cambio, actualiza `docs/ESTADO.md` y prueba en `http://127.0.0.1:8000`.

## Versión e IPA

- Versión actual: **1.0.9** (publicada, build 16). Próxima versión al pedir IPA: **1.0.10**.
- Cuando el usuario pida un IPA nuevo, sube la versión en:
  - `package.json`
  - `package-lock.json` (raíz y `packages[""]`)
  - `estructura-html/ajustes.js` (`#ajustes-version`)
  - `app.js` (`VERSION_APLICACION_AJUSTES`)
  - `.github/workflows/build-ipa.yml` (`config.xml`, `MARKETING_VERSION`, `tag_name` y body del release)
- El número de build lo asigna el run de GitHub Actions.
- Verifica el `Info.plist` del IPA publicado (`CFBundleShortVersionString`, `CFBundleVersion`, `CFBundleIdentifier`, `CFBundleDisplayName`) y entrega enlaces del release.

## Cierre obligatorio de cada tarea

Al terminar cualquier función, corrección de bug o ajuste, **antes de responder al usuario**:

1. Carga la habilidad `documentacion-zent` si está disponible y sigue su checklist.
2. Actualiza `docs/MAPA.md` si cambió la estructura, módulos, navegación o piezas clave.
3. Actualiza `docs/DATOS_Y_RESPALDO.md` si cambió alguna clave de `localStorage`, formato de datos o respaldo.
4. Actualiza `docs/UI_Y_FLUJOS.md` si cambió una vista, modal, flujo o regla de interfaz.
5. Añade o ajusta casos en `docs/PRUEBAS.md` si la función lo requiere.
6. Actualiza siempre `docs/ESTADO.md` con: fecha, qué se hizo, archivos tocados, qué se probó y resultado, versión/build actual, y si quedó **solo local**, **en commit/push** o **publicado en IPA**.
7. En la respuesta final indica claramente al usuario si el cambio quedó local (sin commit/push/IPA) o si ya se publicó.

## Documentación

- `docs/MAPA.md`: mapa de archivos, módulos, vistas, diálogos, funciones clave y estilos.
- `docs/DATOS_Y_RESPALDO.md`: claves de `localStorage`, formatos, migraciones y copia de seguridad.
- `docs/UI_Y_FLUJOS.md`: pantallas, modales, flujos críticos y detalles de iOS.
- `docs/PRUEBAS.md`: protocolo y checklist de pruebas local.
- `docs/ESTADO.md`: estado actual, versiones, pruebas y pendientes.
