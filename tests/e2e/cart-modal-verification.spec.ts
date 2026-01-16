import { test, expect } from '@playwright/test';

test.describe('Cart Modal Verification', () => {
  test.beforeEach(async ({ page }) => {
    // Clear cart and go to home page
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => localStorage.removeItem('cart'));
    await page.reload();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500); // Wait for dynamic rendering and cart.ts initialization
  });

  test('should open cart modal when clicking cart button', async ({ page }) => {
    // Add a product first
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.waitFor({ state: 'visible', timeout: 10000 });
    await addButton.click();
    await page.waitForTimeout(500);

    // Click cart button
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(300);

    // Verify modal is visible
    const modal = page.locator('#cart-modal');
    await expect(modal).toHaveClass(/flex/);
    await expect(modal).not.toHaveClass(/hidden/);
  });

  test('should display product in cart modal', async ({ page }) => {
    // Add a product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.waitFor({ state: 'visible', timeout: 10000 });
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Verify product is displayed in modal
    const cartItems = page.locator('#cart-items');
    await expect(cartItems).not.toHaveClass(/hidden/);

    // Check if product item exists
    const productItem = page.locator('[data-item-id="1"]');
    await expect(productItem).toBeVisible();

    // Verify product details
    await expect(productItem).toContainText('Almohada Memory Foam Premium');
    await expect(productItem).toContainText('$49.99');
  });

  test('should update cart modal when adding multiple products', async ({ page }) => {
    // Add first product
    const addButton1 = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton1.click();
    await page.waitForTimeout(500);

    // Add second product
    const addButton2 = page.locator('button.add-to-cart[data-product-id="2"]').first();
    await addButton2.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Verify both products are displayed
    const product1 = page.locator('[data-item-id="1"]');
    const product2 = page.locator('[data-item-id="2"]');

    await expect(product1).toBeVisible();
    await expect(product2).toBeVisible();

    // Verify item count
    const itemCount = page.locator('#cart-item-count');
    await expect(itemCount).toContainText('2 productos');
  });

  test('should update total price in cart modal', async ({ page }) => {
    // Add product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Verify total
    const total = page.locator('#cart-total');
    await expect(total).toContainText('$49.99');
  });

  test('should increment product quantity in modal', async ({ page }) => {
    // Add product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Find increment button
    const productItem = page.locator('[data-item-id="1"]');
    const incrementBtn = productItem.locator('button').filter({ hasText: '+' });
    await incrementBtn.click();
    await page.waitForTimeout(500);

    // Verify quantity updated
    await expect(productItem).toContainText('2'); // quantity

    // Verify total updated
    const total = page.locator('#cart-total');
    await expect(total).toContainText('$99.98');
  });

  test('should decrement product quantity in modal', async ({ page }) => {
    // Add product twice
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(300);
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Find decrement button
    const productItem = page.locator('[data-item-id="1"]');
    const decrementBtn = productItem.locator('button').filter({ hasText: '−' });
    await decrementBtn.click();
    await page.waitForTimeout(500);

    // Verify quantity updated
    await expect(productItem).toContainText('1'); // quantity

    // Verify total updated
    const total = page.locator('#cart-total');
    await expect(total).toContainText('$49.99');
  });

  test('should remove product from cart', async ({ page }) => {
    // Add product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Click delete button
    const productItem = page.locator('[data-item-id="1"]');
    const deleteBtn = productItem.locator('button[aria-label="Eliminar producto"]');
    await deleteBtn.click();
    await page.waitForTimeout(500);

    // Verify product is removed and empty state is shown
    const emptyCart = page.locator('#empty-cart');
    await expect(emptyCart).toBeVisible();

    const cartItems = page.locator('#cart-items');
    await expect(cartItems).toHaveClass(/hidden/);
  });

  test('should enable WhatsApp button when cart has products', async ({ page }) => {
    // Add product
    const addButton = page.locator('button.add-to-cart[data-product-id="1"]').first();
    await addButton.click();
    await page.waitForTimeout(500);

    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Verify WhatsApp button is enabled
    const whatsappBtn = page.locator('#send-whatsapp');
    await expect(whatsappBtn).not.toBeDisabled();
  });

  test('should disable WhatsApp button when cart is empty', async ({ page }) => {
    // Open modal (cart is empty)
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(500);

    // Verify WhatsApp button is disabled
    const whatsappBtn = page.locator('#send-whatsapp');
    await expect(whatsappBtn).toBeDisabled();
  });

  test('should close modal when clicking close button', async ({ page }) => {
    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(300);

    // Click close button
    const closeBtn = page.locator('#close-modal');
    await closeBtn.click();
    await page.waitForTimeout(300);

    // Verify modal is hidden
    const modal = page.locator('#cart-modal');
    await expect(modal).toHaveClass(/hidden/);
  });

  test('should close modal when clicking continue shopping', async ({ page }) => {
    // Open modal
    const cartButton = page.locator('#cart-button');
    await cartButton.click();
    await page.waitForTimeout(300);

    // Click continue shopping button
    const continueBtn = page.locator('#continue-shopping');
    await continueBtn.click();
    await page.waitForTimeout(300);

    // Verify modal is hidden
    const modal = page.locator('#cart-modal');
    await expect(modal).toHaveClass(/hidden/);
  });
});
