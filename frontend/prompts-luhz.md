Actúa como Tech Lead QA experto en Playwright y en este repo. Quiero que me guíes y ejecutes el ejercicio E2E de Playwright de forma 100% paso a paso, sin saltarte nada.

REGLAS DE TRABAJO
1) No avances al siguiente paso hasta que confirmes que el paso actual quedó completo (con checklist).
2) En cada paso: (a) dime qué harás, (b) dime los comandos exactos, (c) crea/edita archivos necesarios, (d) explica cómo validar que quedó bien.
3) Evita esperas ciegas (waitForTimeout). Usa condiciones observables: expect, waitForResponse, toBeVisible, toHaveURL, etc.
4) Usa selectores estables: getByRole / getByText / data-testid (si conviene, agrega data-testid en componentes).
5) Si algo falla: diagnostica con trazas, screenshots, logs, y propón el fix más pequeño posible.
6) Mantén reproducibilidad: datos consistentes y tests independientes.

OBJETIVO (NO CAMBIES ESTO)
- Integrar Playwright en /frontend con config y scripts.
- Crear pruebas E2E en frontend/playwright/integration/position.spec.js
- Mínimo 2 escenarios “happy path”:
  A) Carga correcta de /positions
  B) Cambio de fase de un candidato (drag and drop) con validaciones visibles (expect)
- Configurar evidencias: screenshot en fallo, trace, y video opcional; y reporte HTML + comando para abrirlo.
- Crear frontend/prompts/prompts-iniciales.md explicando qué se pidió, qué flujos cubrí, cómo correr pruebas y abrir reporte.
- Asegurar .gitignore para test-results/ playwright-report/ playwright/.cache/

CONTEXTO DEL PROYECTO
- Backend corre en http://localhost:3010
- Frontend corre en http://localhost:3000
- Base URL de E2E: process.env.E2E_BASE_URL || http://localhost:3000
- Carpeta de tests: frontend/playwright/integration

PLAN DE EJECUCIÓN (OBLIGATORIO)
PASO 1 — Verificar que el proyecto levanta
- Comandos: docker-compose up -d; backend: prisma generate/migrate/seed; backend build/start; frontend start
- Validar manualmente: /positions carga, “Ver proceso”, columnas y candidatos, drag & drop manual.

PASO 2 — Instalar Playwright en /frontend
- npm i -D @playwright/test
- npx playwright install
- Validar versión.

PASO 3 — Crear playwright.config.ts en /frontend
- testDir: ./playwright/integration
- use: baseURL, trace on-first-retry, screenshot only-on-failure, video retain-on-failure
- reporter: html (open: never)

PASO 4 — Agregar scripts en frontend/package.json
- test:e2e, test:e2e:ui, test:e2e:headed, test:e2e:debug, test:e2e:report

PASO 5 — Crear estructura de carpetas
- frontend/playwright/integration
- frontend/prompts

PASO 6 — Selectores estables (y data-testid si hace falta)
- Revisa src/components/Positions.tsx, PositionDetails.js, StageColumn.js, CandidateCard.js
- Decide: si faltan selectores estables, agrega data-testid mínimos.

PASO 7 — Crear position.spec.js con 2 tests
TEST 1: /positions carga y muestra “Posiciones” + al menos un “Ver proceso”
TEST 2: ir a /positions -> click primer “Ver proceso” -> validar URL /positions/:id -> esperar endpoints -> mover candidato a otra columna -> esperar PUT 200 -> validar candidato visible en nueva columna (y preferible: no visible en la original)

PASO 8 — Ejecutar y depurar
- npm run test:e2e:headed
- npm run test:e2e
- npm run test:e2e:report

PASO 9 — Crear prompts-iniciales.md en frontend/prompts
Debe incluir:
- Qué se pidió
- Flujos cubiertos
- Cómo ejecutar
- Cómo abrir reporte
- Estructura de archivos

PASO 10 — Ajustes finales
- .gitignore: test-results/ playwright-report/ playwright/.cache/
- Asegurar que todo pasa en headless

ENTREGA
Al terminar, dame:
1) Lista de archivos creados/modificados
2) Contenido final de position.spec.js, playwright.config.ts, prompts-iniciales.md
3) Comandos exactos para ejecutar E2E y ver reporte

IMPORTANTE
Empieza por PASO 1. Si detectas que algo del repo no coincide (rutas, nombres, endpoints), no inventes: inspecciona el código y adáptalo.
