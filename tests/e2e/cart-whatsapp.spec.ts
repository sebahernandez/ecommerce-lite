import { test, expect, type Page } from '@playwright/test';

/**
 * E2E Tests for WhatsApp Integration with Shopping Cart
 *
 * Tests the WhatsApp quote functionality including:
 * - Message formatting
 * - Product list generation
 * - Total calculation
 * - URL generation
 */

const testProducts = [
  {
    id: 1,
    name: 'Almohada Memory Foam Premium',
    price: 49.99,
    category: 'Almohadas'
  },
  {
    id: 2,
    name: 'Almohada de Plumas',
    price: 39.99,
    category: 'Almohadas'
  }
];

// Helper function to clear cart
async function clearCart(page: Page) {
  await page.evaluate(() => {
    localStorage.removeItem('cart');
  });
}

test.describe('WhatsApp Integration', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearCart(page);
    await page.reload();
    await page.waitForLoadState('networkidle');
  });

  test('should generate WhatsApp URL when clicking send button', async ({ page, context }) => {
    // Add product to cart
    const productCard = page.locator('[data-product-id="1"]').first();
    await productCard.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page (WhatsApp will open in new tab)
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    // Wait for new page
    const newPage = await pagePromise;
    const url = newPage.url();

    // Verify URL starts with WhatsApp web
    expect(url).toMatch(/^https:\/\/wa\.me\//);

    // Verify URL contains phone number
    expect(url).toContain('1234567890');

    // Verify URL contains encoded message
    expect(url).toContain('text=');

    // Close the new page
    await newPage.close();
  });

  test('should include product details in WhatsApp message', async ({ page, context }) => {
    // Add product to cart
    const productCard = page.locator('[data-product-id="1"]').first();
    await productCard.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    const newPage = await pagePromise;
    const url = newPage.url();

    // Decode the message from URL
    const messageMatch = url.match(/text=([^&]*)/);
    expect(messageMatch).toBeTruthy();

    const decodedMessage = decodeURIComponent(messageMatch![1]);

    // Verify message contains greeting
    expect(decodedMessage).toContain('¡Hola!');
    expect(decodedMessage).toContain('DreamBed');

    // Verify message contains product name
    expect(decodedMessage).toContain(testProducts[0].name);

    // Verify message contains quantity
    expect(decodedMessage).toContain('Cantidad: 1');

    // Verify message contains price
    expect(decodedMessage).toContain(`$${testProducts[0].price.toFixed(2)}`);

    // Verify message contains total
    expect(decodedMessage).toContain('Total');

    await newPage.close();
  });

  test('should include multiple products in WhatsApp message', async ({ page, context }) => {
    // Add two different products
    const product1Card = page.locator('[data-product-id="1"]').first();
    await product1Card.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    const product2Card = page.locator('[data-product-id="2"]').first();
    await product2Card.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    const newPage = await pagePromise;
    const url = newPage.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const decodedMessage = decodeURIComponent(messageMatch![1]);

    // Verify both products are in message
    expect(decodedMessage).toContain(testProducts[0].name);
    expect(decodedMessage).toContain(testProducts[1].name);

    // Verify total includes both products
    const expectedTotal = testProducts[0].price + testProducts[1].price;
    expect(decodedMessage).toContain(`$${expectedTotal.toFixed(2)}`);

    await newPage.close();
  });

  test('should include correct quantity in WhatsApp message', async ({ page, context }) => {
    // Add same product 3 times
    const productCard = page.locator('[data-product-id="1"]').first();
    const addButton = productCard.locator('button[data-id]');

    for (let i = 0; i < 3; i++) {
      await addButton.click();
      await page.waitForTimeout(300);
    }

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    const newPage = await pagePromise;
    const url = newPage.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const decodedMessage = decodeURIComponent(messageMatch![1]);

    // Verify quantity is 3
    expect(decodedMessage).toContain('Cantidad: 3');

    // Verify subtotal calculation (price * quantity)
    const expectedSubtotal = testProducts[0].price * 3;
    expect(decodedMessage).toContain(`Subtotal: $${expectedSubtotal.toFixed(2)}`);

    // Verify total
    expect(decodedMessage).toContain(`Total: $${expectedSubtotal.toFixed(2)}`);

    await newPage.close();
  });

  test('should format WhatsApp message with proper structure', async ({ page, context }) => {
    // Add product
    const productCard = page.locator('[data-product-id="1"]').first();
    await productCard.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    const newPage = await pagePromise;
    const url = newPage.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const decodedMessage = decodeURIComponent(messageMatch![1]);

    // Verify message structure
    expect(decodedMessage).toMatch(/\n1\./); // First item with number
    expect(decodedMessage).toMatch(/Cantidad:/); // Has quantity label
    expect(decodedMessage).toMatch(/Precio unitario:/); // Has unit price label
    expect(decodedMessage).toMatch(/Subtotal:/); // Has subtotal label
    expect(decodedMessage).toMatch(/\*Total:/); // Total is bold (asterisks)

    await newPage.close();
  });

  test('should not open WhatsApp when cart is empty', async ({ page, context }) => {
    // Open empty cart modal
    await page.locator('#cart-button').click();

    // Verify WhatsApp button is disabled
    const whatsappButton = page.locator('#send-whatsapp');
    await expect(whatsappButton).toBeDisabled();

    // Try to click (should not work due to disabled state)
    // Setup listener to ensure no new page opens
    let newPageOpened = false;
    context.on('page', () => {
      newPageOpened = true;
    });

    // Force click despite disabled state
    await whatsappButton.click({ force: true });
    await page.waitForTimeout(1000);

    // Verify no new page was opened
    expect(newPageOpened).toBe(false);
  });

  test('should handle special characters in product names in WhatsApp message', async ({ page, context }) => {
    // This test verifies URL encoding works correctly for special characters
    // Add product (which may have special characters in description)
    const productCard = page.locator('[data-product-id="1"]').first();
    await productCard.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    const newPage = await pagePromise;
    const url = newPage.url();

    // Verify URL is valid and properly encoded
    expect(url).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);

    // URL should not contain unencoded special characters
    const textPart = url.split('text=')[1];
    expect(textPart).not.toContain(' '); // Spaces should be encoded
    expect(textPart).not.toContain('\n'); // Newlines should be encoded

    await newPage.close();
  });

  test('should update WhatsApp message when cart is modified', async ({ page, context }) => {
    // Add first product
    const product1Card = page.locator('[data-product-id="1"]').first();
    await product1Card.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal and send first message
    await page.locator('#cart-button').click();

    let pagePromise = context.waitForEvent('page');
    await page.locator('#send-whatsapp').click();
    let newPage = await pagePromise;
    const firstUrl = newPage.url();
    await newPage.close();

    // Close modal
    await page.locator('#close-modal').click();

    // Add second product
    const product2Card = page.locator('[data-product-id="2"]').first();
    await product2Card.locator('button[data-id]').click();
    await page.waitForTimeout(500);

    // Open cart modal again and send second message
    await page.locator('#cart-button').click();

    pagePromise = context.waitForEvent('page');
    await page.locator('#send-whatsapp').click();
    newPage = await pagePromise;
    const secondUrl = newPage.url();
    await newPage.close();

    // URLs should be different (different products)
    expect(firstUrl).not.toBe(secondUrl);

    // Second URL should contain both products
    const messageMatch = secondUrl.match(/text=([^&]*)/);
    const decodedMessage = decodeURIComponent(messageMatch![1]);
    expect(decodedMessage).toContain(testProducts[0].name);
    expect(decodedMessage).toContain(testProducts[1].name);
  });

  test('should calculate correct total in WhatsApp message with mixed quantities', async ({ page, context }) => {
    // Add product 1 twice
    const product1Card = page.locator('[data-product-id="1"]').first();
    const addButton1 = product1Card.locator('button[data-id]');
    await addButton1.click();
    await page.waitForTimeout(300);
    await addButton1.click();
    await page.waitForTimeout(300);

    // Add product 2 three times
    const product2Card = page.locator('[data-product-id="2"]').first();
    const addButton2 = product2Card.locator('button[data-id]');
    for (let i = 0; i < 3; i++) {
      await addButton2.click();
      await page.waitForTimeout(300);
    }

    // Open cart modal
    await page.locator('#cart-button').click();

    // Listen for new page
    const pagePromise = context.waitForEvent('page');

    // Click WhatsApp button
    await page.locator('#send-whatsapp').click();

    const newPage = await pagePromise;
    const url = newPage.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const decodedMessage = decodeURIComponent(messageMatch![1]);

    // Calculate expected totals
    const product1Total = testProducts[0].price * 2;
    const product2Total = testProducts[1].price * 3;
    const grandTotal = product1Total + product2Total;

    // Verify quantities
    const lines = decodedMessage.split('\n');
    const product1Section = lines.find(l => l.includes(testProducts[0].name));
    const product2Section = lines.find(l => l.includes(testProducts[1].name));

    expect(product1Section).toBeTruthy();
    expect(product2Section).toBeTruthy();

    // Verify subtotals in message
    expect(decodedMessage).toContain(`Subtotal: $${product1Total.toFixed(2)}`);
    expect(decodedMessage).toContain(`Subtotal: $${product2Total.toFixed(2)}`);

    // Verify grand total
    expect(decodedMessage).toContain(`Total: $${grandTotal.toFixed(2)}`);

    await newPage.close();
  });
});
