import { chromium, FullConfig } from '@playwright/test';

/**
 * Global setup for Playwright tests
 * Runs once before all tests
 */
async function globalSetup(config: FullConfig) {
  console.log('🔧 Global setup starting...');

  // You can perform any global setup here, such as:
  // - Starting a mock server
  // - Seeding a database
  // - Generating test data
  // - Setting up authentication tokens

  // Verify the dev server is accessible
  const baseURL = config.projects[0].use.baseURL;

  if (baseURL) {
    console.log(`✓ Base URL configured: ${baseURL}`);

    try {
      const browser = await chromium.launch();
      const page = await browser.newPage();

      // Try to access the base URL
      await page.goto(baseURL, { timeout: 30000 });
      console.log('✓ Dev server is accessible');

      await browser.close();
    } catch (error) {
      console.error('❌ Failed to access dev server:', error);
      throw new Error(`Dev server not accessible at ${baseURL}`);
    }
  }

  console.log('✅ Global setup complete');
}

export default globalSetup;
