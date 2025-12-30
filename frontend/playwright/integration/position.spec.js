import { test, expect } from '@playwright/test';

/**
 * Pruebas E2E para el flujo de Posiciones
 * 
 * TEST 1: Verificar carga correcta de /positions
 * TEST 2: Cambio de fase de candidato mediante drag and drop
 */

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('Positions E2E Tests', () => {
  
  test('TEST 1: Carga correcta de /positions', async ({ page }) => {
    // Configurar la espera de respuesta ANTES de navegar
    const positionsResponsePromise = page.waitForResponse(response => 
      response.url().includes('http://localhost:3010/positions') && 
      !response.url().includes('/candidates') &&
      !response.url().includes('/interviewFlow') &&
      response.request().method() === 'GET' &&
      response.status() === 200,
      { timeout: 15000 }
    );
    
    // Navegar a la página de posiciones con domcontentloaded
    await page.goto(`${BASE_URL}/positions`, { 
      waitUntil: 'domcontentloaded' 
    });
    
    // Esperar a que el título "Posiciones" esté visible (condición de UI)
    await expect(page.getByTestId('positions-title')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('positions-title')).toHaveText('Posiciones');
    
    // Esperar a que se reciba la respuesta del API
    await positionsResponsePromise;
    
    // Esperar a que al menos un botón "Ver proceso" esté visible
    await expect(page.getByRole('button', { name: /ver proceso/i })).toBeVisible({ timeout: 10000 });
    
    // Validar que existe al menos una tarjeta de posición
    const positionCards = page.locator('[data-testid^="position-card-"]');
    await expect(positionCards.first()).toBeVisible({ timeout: 5000 });
  });

  test('TEST 2: Cambio de fase de candidato mediante drag and drop', async ({ page }) => {
    // Configurar espera de respuesta ANTES de navegar
    const positionsResponsePromise = page.waitForResponse(response => 
      response.url().includes('http://localhost:3010/positions') && 
      !response.url().includes('/candidates') &&
      !response.url().includes('/interviewFlow') &&
      response.request().method() === 'GET' &&
      response.status() === 200,
      { timeout: 15000 }
    );
    
    // Navegar a la página de posiciones
    await page.goto(`${BASE_URL}/positions`, { 
      waitUntil: 'domcontentloaded' 
    });
    
    // Esperar a que el título esté visible (condición de UI)
    await expect(page.getByTestId('positions-title')).toBeVisible({ timeout: 10000 });
    
    // Esperar la respuesta del API
    await positionsResponsePromise;
    
    // Esperar a que al menos un botón "Ver proceso" esté visible
    const firstVerProcesoButton = page.getByRole('button', { name: /ver proceso/i }).first();
    await expect(firstVerProcesoButton).toBeVisible({ timeout: 10000 });
    
    // Capturar el ID de la posición desde el data-testid del botón
    const buttonTestId = await firstVerProcesoButton.getAttribute('data-testid');
    const positionId = buttonTestId ? buttonTestId.replace('ver-proceso-', '') : null;
    
    // Configurar esperas de endpoints ANTES de hacer click
    const interviewFlowResponsePromise = page.waitForResponse(response => 
      response.url().includes('/interviewFlow') && 
      response.request().method() === 'GET' &&
      response.status() === 200,
      { timeout: 15000 }
    );
    
    const candidatesResponsePromise = page.waitForResponse(response => 
      response.url().includes('/candidates') && 
      response.request().method() === 'GET' &&
      response.status() === 200,
      { timeout: 15000 }
    );
    
    // Hacer click en "Ver proceso"
    await firstVerProcesoButton.click();
    
    // Validar que la URL cambió a /positions/:id
    await expect(page).toHaveURL(new RegExp(`${BASE_URL}/positions/\\d+`), { timeout: 10000 });
    
    // Esperar a que el título de la posición esté visible (condición de UI)
    await expect(page.getByTestId('position-details-title')).toBeVisible({ timeout: 10000 });
    
    // Esperar a que se completen las peticiones del API
    await interviewFlowResponsePromise;
    await candidatesResponsePromise;
    
    // Esperar a que las columnas de etapas estén visibles
    const firstStageColumn = page.locator('[data-testid^="stage-column-"]').first();
    await expect(firstStageColumn).toBeVisible({ timeout: 10000 });
    
    // Buscar una columna que tenga al menos un candidato
    let sourceColumnIndex = null;
    let candidateCard = null;
    let candidateId = null;
    
    // Intentar encontrar una columna con candidatos
    for (let i = 0; i < 10; i++) {
      const stageColumn = page.locator(`[data-testid="stage-column-${i}"]`);
      const isColumnVisible = await stageColumn.isVisible().catch(() => false);
      
      if (!isColumnVisible) {
        continue; // Si la columna no existe, continuar con la siguiente
      }
      
      const candidatesInColumn = page.locator(`[data-testid="stage-column-${i}"] [data-testid^="candidate-card-"]`);
      const count = await candidatesInColumn.count();
      
      if (count > 0) {
        sourceColumnIndex = i;
        candidateCard = candidatesInColumn.first();
        const candidateTestId = await candidateCard.getAttribute('data-testid');
        candidateId = candidateTestId ? candidateTestId.replace('candidate-card-', '') : null;
        break;
      }
    }
    
    // Si no hay candidatos, el test debe fallar con un mensaje claro
    expect(sourceColumnIndex).not.toBeNull();
    
    if (sourceColumnIndex === null) {
      test.skip();
      return; // Salir del test si no hay candidatos
    }
    
    // Validar que el candidato está visible en la columna origen
    await expect(candidateCard).toBeVisible({ timeout: 5000 });
    
    // Obtener el nombre del candidato para validar después
    const candidateNameElement = page.locator(`[data-testid="candidate-name-${candidateId}"]`);
    await expect(candidateNameElement).toBeVisible({ timeout: 5000 });
    const candidateName = await candidateNameElement.textContent();
    
    // Buscar una columna destino diferente
    let destinationColumnIndex = null;
    for (let i = 0; i < 10; i++) {
      if (i !== sourceColumnIndex) {
        const stageColumn = page.locator(`[data-testid="stage-column-${i}"]`);
        const isVisible = await stageColumn.isVisible().catch(() => false);
        if (isVisible) {
          destinationColumnIndex = i;
          break;
        }
      }
    }
    
    expect(destinationColumnIndex).not.toBeNull();
    
    if (destinationColumnIndex === null) {
      test.skip();
      return; // Salir del test si no hay columna destino
    }
    
    // Obtener las columnas
    const sourceColumn = page.locator(`[data-testid="stage-column-${sourceColumnIndex}"]`);
    const destinationColumn = page.locator(`[data-testid="stage-column-${destinationColumnIndex}"]`);
    
    await expect(sourceColumn).toBeVisible({ timeout: 5000 });
    await expect(destinationColumn).toBeVisible({ timeout: 5000 });
    
    // Configurar espera de respuesta PUT ANTES de hacer drag and drop
    const putResponsePromise = page.waitForResponse(response => 
      response.url().includes('/candidates/') && 
      response.request().method() === 'PUT' &&
      response.status() === 200,
      { timeout: 15000 }
    );
    
    // Realizar drag and drop usando el método dragTo de Playwright
    await candidateCard.dragTo(destinationColumn, {
      targetPosition: { x: 0, y: 0 },
      force: true
    });
    
    // Esperar a que se complete la petición PUT
    const putResponse = await putResponsePromise;
    
    // Validar que la respuesta PUT fue exitosa
    expect(putResponse.status()).toBe(200);
    
    // Esperar a que el candidato aparezca en la nueva columna usando waitForFunction
    await page.waitForFunction(
      ({ colIndex, candidateId }) => {
        const column = document.querySelector(`[data-testid="stage-column-${colIndex}"]`);
        if (!column) return false;
        const candidate = column.querySelector(`[data-testid="candidate-card-${candidateId}"]`);
        return candidate !== null;
      },
      { colIndex: destinationColumnIndex, candidateId },
      { timeout: 10000 }
    );
    
    // Validar que el candidato ahora está visible en la nueva columna
    const candidateInNewColumn = page.locator(`[data-testid="stage-column-${destinationColumnIndex}"] [data-testid="candidate-card-${candidateId}"]`);
    await expect(candidateInNewColumn).toBeVisible({ timeout: 10000 });
    
    // Validar que el nombre del candidato es el correcto
    const candidateNameInNewColumn = page.locator(`[data-testid="stage-column-${destinationColumnIndex}"] [data-testid="candidate-name-${candidateId}"]`);
    await expect(candidateNameInNewColumn).toBeVisible({ timeout: 5000 });
    await expect(candidateNameInNewColumn).toHaveText(candidateName || '', { timeout: 5000 });
  });
});
