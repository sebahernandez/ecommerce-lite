import { test, expect } from '@playwright/test';

test('simple button test', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);

  // Scroll to products section
  await page.evaluate(() => {
    const productsSection = document.querySelector('[data-product-id]');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  await page.waitForTimeout(1000);

  // Get all buttons in the first product card
  const firstCard = page.locator('[data-product-id="1"]').first();
  await firstCard.scrollIntoViewIfNeeded();

  // Get button HTML
  const html = await firstCard.innerHTML();
  console.log('First card HTML (truncated):', html.substring(0, 1000));

  // Find all buttons in the card
  const buttons = firstCard.locator('button');
  const buttonCount = await buttons.count();
  console.log('Number of buttons in card:', buttonCount);

  // Check each button
  for (let i = 0; i < buttonCount; i++) {
    const button = buttons.nth(i);
    const text = await button.textContent();
    const classList = await button.getAttribute('class');
    const dataId = await button.getAttribute('data-id');

    console.log(`Button ${i}:`, {
      text: text?.trim(),
      hasDataId: !!dataId,
      dataId,
      classList: classList?.substring(0, 100)
    });
  }

  // Try different selectors
  const selectors = [
    'button',
    'button[data-id]',
    'button:has-text("Agregar")',
    'button >> text=Agregar'
  ];

  for (const selector of selectors) {
    const count = await firstCard.locator(selector).count();
    console.log(`Selector "${selector}" in first card: ${count}`);
  }
});
