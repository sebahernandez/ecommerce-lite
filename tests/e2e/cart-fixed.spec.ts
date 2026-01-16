import { test, expect, type Page } from '@playwright/test';

/**
 * Fixed E2E Tests for DreamBed Shopping Cart Functionality
 * Using correct selectors for dynamically rendered products
 */

// Helper function to get cart from localStorage
async function getCartFromLocalStorage(page: Page) {
  return await page.evaluate(() => {
    const cartData = localStorage.getItem('cart');
    return cartData ? JSON.parse(cartData) : [];
  });
}

// Helper function to clear cart
async function clearCart(page: Page) {
  await page.evaluate(() => {
    localStorage.removeItem('cart');
  });
}

test.describe('Shopping Cart - Fixed Selectors', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearCart(page);
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Wait for products to be dynamically rendered
    await page.waitForTimeout(1000);

    // Scroll to products section
    await page.locator('#productos').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
  });

  test('should add product to cart when clicking add button', async ({ page }) => {
    // Find first product with the "add-to-cart" class
    const addButton = page.locator('.add-to-cart').first();
    await addButton.scrollIntoViewIfNeeded();

    // Click the button
    await addButton.click();

    // Wait for animation
    await page.waitForTimeout(1000);

    // Verify cart count
    const cartCount = page.locator('#cart-count');
    await expect(cartCount).toHaveText('1');

    // Verify localStorage
    const cart = await getCartFromLocalStorage(page);
    expect(cart).toHaveLength(1);
    expect(cart[0]).toHaveProperty('id');
    expect(cart[0]).toHaveProperty('name');
    expect(cart[0]).toHaveProperty('price');
    expect(cart[0].quantity).toBe(1);
  });

  test('should increment quantity when adding same product twice', async ({ page }) => {
    const addButton = page.locator('.add-to-cart').first();
    await addButton.scrollIntoViewIfNeeded();

    // Add twice
    await addButton.click();
    await page.waitForTimeout(1000);
    await addButton.click();
    await page.waitForTimeout(1000);

    // Verify cart count
    const cartCount = page.locator('#cart-count');
    await expect(cartCount).toHaveText('2');

    // Verify localStorage
    const cart = await getCartFromLocalStorage(page);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(2);
  });

  test('should add multiple different products', async ({ page }) => {
    // Add first product
    const firstButton = page.locator('.add-to-cart').nth(0);
    await firstButton.scrollIntoViewIfNeeded();
    await firstButton.click();
    await page.waitForTimeout(1000);

    // Add second product
    const secondButton = page.locator('.add-to-cart').nth(1);
    await secondButton.scrollIntoViewIfNeeded();
    await secondButton.click();
    await page.waitForTimeout(1000);

    // Verify cart count
    const cartCount = page.locator('#cart-count');
    await expect(cartCount).toHaveText('2');

    // Verify localStorage
    const cart = await getCartFromLocalStorage(page);
    expect(cart).toHaveLength(2);
  });

  test('should show visual feedback when adding product', async ({ page }) => {
    const addButton = page.locator('.add-to-cart').first();
    await addButton.scrollIntoViewIfNeeded();

    // Click and check feedback
    await addButton.click();

    // Wait a bit and check button text changed
    await page.waitForTimeout(500);
    await expect(addButton).toContainText('Agregado');

    // Wait for button to revert
    await page.waitForTimeout(2500);
    await expect(addButton).toContainText('Agregar al carrito');
  });

  test('should persist cart after page reload', async ({ page }) => {
    // Add products
    const firstButton = page.locator('.add-to-cart').nth(0);
    await firstButton.scrollIntoViewIfNeeded();
    await firstButton.click();
    await page.waitForTimeout(1000);

    // Reload
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify cart persisted
    const cartCount = page.locator('#cart-count');
    await expect(cartCount).toHaveText('1');
  });

  test('should open cart modal', async ({ page }) => {
    // Add product first
    const addButton = page.locator('.add-to-cart').first();
    await addButton.scrollIntoViewIfNeeded();
    await addButton.click();
    await page.waitForTimeout(1000);

    // Open cart
    await page.locator('#cart-button').click();

    // Verify modal visible
    const modal = page.locator('#cart-modal');
    await expect(modal).toBeVisible();
  });
});
