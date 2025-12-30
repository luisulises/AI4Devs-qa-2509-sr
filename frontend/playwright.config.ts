import { defineConfig, devices } from '@playwright/test';

/**
 * Configuración de Playwright para pruebas E2E
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Directorio donde se encuentran los tests
  testDir: './playwright/integration',
  
  // Timeout por defecto para cada test (30 segundos)
  timeout: 30 * 1000,
  
  // Expect timeout (10 segundos)
  expect: {
    timeout: 10 * 1000,
  },
  
  // Ejecutar tests en paralelo
  fullyParallel: true,
  
  // Fallar el build si hay tests fallidos
  forbidOnly: !!process.env.CI,
  
  // Reintentar en CI
  retries: process.env.CI ? 2 : 0,
  
  // Workers en CI
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { open: 'never' }]
  ],
  
  // Configuración compartida para todos los proyectos
  use: {
    // Base URL para los tests
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    
    // Traces
    trace: 'on-first-retry',
    
    // Screenshots solo en fallos
    screenshot: 'only-on-failure',
    
    // Videos solo en fallos (retain-on-failure)
    video: 'retain-on-failure',
    
    // Timeout para acciones (10 segundos)
    actionTimeout: 10 * 1000,
    
    // Timeout para navegación (30 segundos)
    navigationTimeout: 30 * 1000,
  },

  // Configurar proyectos para diferentes navegadores
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // Ejecutar el servidor de desarrollo si no está corriendo
  // webServer: {
  //   command: 'npm start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

