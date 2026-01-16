import { test, expect } from '@playwright/test';

test.describe('WhatsApp Integration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => localStorage.removeItem('cart'));
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
  });

  test('should generate WhatsApp URL with single product', async ({ page, context }) => {
    // Add a product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Setup popup handler
    const popupPromise = page.waitForEvent('popup');

    // Click WhatsApp button
    const whatsappBtn = page.locator('#send-whatsapp');
    await whatsappBtn.click();

    // Get the popup
    const popup = await popupPromise;
    const url = popup.url();

    // Verify URL structure (accepts both wa.me and api.whatsapp.com formats)
    expect(url).toMatch(/wa\.me\/|api\.whatsapp\.com/);
    expect(url).toMatch(/text=|text%3D/);

    // Decode and verify message content
    const messageMatch = url.match(/text=([^&]*)/);
    expect(messageMatch).toBeTruthy();

    const message = decodeURIComponent(messageMatch![1]);
    console.log('WhatsApp Message:', message);

    // Verify message contains expected content (handle + as spaces)
    const normalizedMessage = message.replace(/\+/g, ' ');
    expect(normalizedMessage).toContain('DreamBed');
    expect(normalizedMessage).toContain('Almohada Memory Foam Premium');
    expect(normalizedMessage).toContain('Cantidad: 1');
    expect(normalizedMessage).toContain('49.99');
    expect(normalizedMessage).toContain('Total');

    await popup.close();
  });

  test('should generate WhatsApp URL with multiple products', async ({ page, context }) => {
    // Add multiple products
    const addButton1 = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton1.click();
    await page.waitForTimeout(300);

    const addButton2 = page.locator('button.add-to-cart[data-product-id="2"]').first();
    await addButton2.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Setup popup handler
    const popupPromise = page.waitForEvent('popup');

    // Click WhatsApp button
    const whatsappBtn = page.locator('#send-whatsapp');
    await whatsappBtn.click();

    // Get the popup
    const popup = await popupPromise;
    const url = popup.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const message = decodeURIComponent(messageMatch![1]);
    console.log('WhatsApp Message (Multiple Products):', message);

    // Verify both products are in message (handle + as spaces)
    const normalizedMessage = message.replace(/\+/g, ' ');
    expect(normalizedMessage).toContain('Almohada Memory Foam Premium');
    expect(normalizedMessage).toContain('Almohada de Plumas');

    // Verify numbering
    expect(normalizedMessage).toContain('1.');
    expect(normalizedMessage).toContain('2.');

    // Verify total calculation
    const expectedTotal = 49.99 + 39.99;
    expect(normalizedMessage).toContain(expectedTotal.toFixed(2));

    await popup.close();
  });

  test('should generate WhatsApp URL with correct quantities', async ({ page, context }) => {
    // Add product multiple times
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(300);
    await addButton.click();
    await page.waitForTimeout(300);
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Setup popup handler
    const popupPromise = page.waitForEvent('popup');

    // Click WhatsApp button
    const whatsappBtn = page.locator('#send-whatsapp');
    await whatsappBtn.click();

    // Get the popup
    const popup = await popupPromise;
    const url = popup.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const message = decodeURIComponent(messageMatch![1]);
    console.log('WhatsApp Message (Quantity 3):', message);

    // Verify quantity (handle + as spaces)
    const normalizedMessage = message.replace(/\+/g, ' ');
    expect(normalizedMessage).toContain('Cantidad: 3');

    // Verify subtotal calculation
    const subtotal = 49.99 * 3;
    expect(normalizedMessage).toContain(subtotal.toFixed(2));

    await popup.close();
  });

  test('should update WhatsApp message after modifying cart', async ({ page, context }) => {
    // Add a product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Increment quantity
    const productItem = page.locator('[data-item-id="1"]');
    const incrementBtn = productItem.locator('button').filter({ hasText: '+' });
    await incrementBtn.click();
    await page.waitForTimeout(500);

    // Setup popup handler
    const popupPromise = page.waitForEvent('popup');

    // Click WhatsApp button
    const whatsappBtn = page.locator('#send-whatsapp');
    await whatsappBtn.click();

    // Get the popup
    const popup = await popupPromise;
    const url = popup.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const message = decodeURIComponent(messageMatch![1]);
    console.log('WhatsApp Message (After Increment):', message);

    // Verify updated quantity (handle + as spaces)
    const normalizedMessage = message.replace(/\+/g, ' ');
    expect(normalizedMessage).toContain('Cantidad: 2');

    // Verify updated total
    const total = 49.99 * 2;
    expect(normalizedMessage).toContain(total.toFixed(2));

    await popup.close();
  });

  test('should format WhatsApp message correctly', async ({ page, context }) => {
    // Add a product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Setup popup handler
    const popupPromise = page.waitForEvent('popup');

    // Click WhatsApp button
    const whatsappBtn = page.locator('#send-whatsapp');
    await whatsappBtn.click();

    // Get the popup
    const popup = await popupPromise;
    const url = popup.url();

    // Decode message
    const messageMatch = url.match(/text=([^&]*)/);
    const message = decodeURIComponent(messageMatch![1]);

    // Verify message structure (handle + as spaces)
    const normalizedMessage = message.replace(/\+/g, ' ');
    expect(normalizedMessage).toContain('¡Hola!');
    expect(normalizedMessage).toContain('DreamBed');
    expect(normalizedMessage).toContain('Precio unitario:');
    expect(normalizedMessage).toContain('Subtotal:');
    expect(normalizedMessage).toContain('*Total:'); // Bold formatting
    expect(normalizedMessage).toContain('cotización');

    // Verify proper line breaks (both \n and newlines in URL encoding)
    expect(message.split(/\n|%0A/).length).toBeGreaterThan(5);

    await popup.close();
  });
});
