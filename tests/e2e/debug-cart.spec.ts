import { test, expect } from '@playwright/test';

/**
 * Debug test to verify page structure and elements
 */

test.describe('Debug Cart Elements', () => {
  test('should verify page loads and elements exist', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Take screenshot
    await page.screenshot({ path: 'test-debug-homepage.png', fullPage: true });

    // Check if products section exists
    const productsSection = page.locator('#productos, [data-products]').first();
    console.log('Products section exists:', await productsSection.count());

    // Check for product cards
    const productCards = page.locator('[data-product-id]');
    const count = await productCards.count();
    console.log('Product cards found:', count);

    // If product cards exist, check first one
    if (count > 0) {
      const firstCard = productCards.first();
      await expect(firstCard).toBeVisible();

      // Check for add button
      const addButton = firstCard.locator('button[data-id]');
      const buttonExists = await addButton.count();
      console.log('Add button exists:', buttonExists);

      if (buttonExists > 0) {
        // Get button attributes
        const dataId = await addButton.getAttribute('data-id');
        const dataName = await addButton.getAttribute('data-name');
        const dataPrice = await addButton.getAttribute('data-price');

        console.log('Button attributes:', { dataId, dataName, dataPrice });

        // Check if button is visible and enabled
        await expect(addButton).toBeVisible();
        await expect(addButton).toBeEnabled();
      }
    }

    // Check cart button
    const cartButton = page.locator('#cart-button');
    await expect(cartButton).toBeVisible();

    // Check cart count
    const cartCount = page.locator('#cart-count');
    await expect(cartCount).toBeVisible();

    console.log('All basic elements verified successfully');
  });

  test('should wait for products to load dynamically', async ({ page }) => {
    await page.goto('/');

    // Wait for network to be idle
    await page.waitForLoadState('networkidle');

    // Wait additional time for any dynamic content
    await page.waitForTimeout(2000);

    // Try to find products with different selectors
    const selectors = [
      '[data-product-id]',
      '.product-card',
      '[class*="product"]',
      'button[data-id]'
    ];

    for (const selector of selectors) {
      const count = await page.locator(selector).count();
      console.log(`Selector "${selector}" found: ${count} elements`);
    }

    // Get HTML structure
    const bodyHTML = await page.locator('body').innerHTML();
    console.log('Body contains "Agregar":', bodyHTML.includes('Agregar'));
    console.log('Body contains "data-product-id":', bodyHTML.includes('data-product-id'));
  });
});
