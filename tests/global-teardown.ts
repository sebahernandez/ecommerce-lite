import { FullConfig } from '@playwright/test';

/**
 * Global teardown for Playwright tests
 * Runs once after all tests
 */
async function globalTeardown(config: FullConfig) {
  console.log('🧹 Global teardown starting...');

  // You can perform any global cleanup here, such as:
  // - Stopping mock servers
  // - Cleaning up test databases
  // - Removing temporary files
  // - Sending test completion notifications

  console.log('✅ Global teardown complete');
}

export default globalTeardown;
