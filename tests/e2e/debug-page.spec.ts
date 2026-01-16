import { test } from '@playwright/test';

test('debug - inspect page structure', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000); // Wait for dynamic rendering

  // Take a screenshot
  await page.screenshot({ path: 'debug-page.png', fullPage: true });

  // Log buttons with data-product-id (after dynamic rendering)
  const buttonsNew = await page.locator('button[data-product-id]').all();
  console.log('Found buttons with data-product-id:', buttonsNew.length);

  // Log first button details
  if (buttonsNew.length > 0) {
    const firstButton = buttonsNew[0];
    const productId = await firstButton.getAttribute('data-product-id');
    const productName = await firstButton.getAttribute('data-product-name');
    const productPrice = await firstButton.getAttribute('data-product-price');
    const isVisible = await firstButton.isVisible();

    console.log('First button - ID:', productId);
    console.log('First button - Name:', productName);
    console.log('First button - Price:', productPrice);
    console.log('First button - Visible:', isVisible);
  }

  // Try clicking and adding to cart
  const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
  const buttonExists = await addButton.count();
  console.log('Add button for product 1 exists:', buttonExists > 0);

  if (buttonExists > 0) {
    await addButton.click();
    await page.waitForTimeout(1000);

    // Check localStorage
    const cart = await page.evaluate(() => {
      return localStorage.getItem('cart');
    });
    console.log('Cart after adding product:', cart);
  }
});
