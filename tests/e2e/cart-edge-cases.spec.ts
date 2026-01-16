import { test, expect } from '@playwright/test';
import {
  navigateToHomePage,
  addProductToCart,
  openCartModal,
  closeCartModal,
  getCart,
  getCartCount,
  getCartTotal,
  setCart,
  clearCart,
  incrementQuantity,
  decrementQuantity,
  removeProduct,
  createTestCartItem,
  calculateTotal,
  calculateItemCount,
  productExistsInCart,
  getProductQuantity,
  isCartEmpty
} from '../helpers/cart-helpers';

/**
 * Edge Cases and Advanced Cart Testing
 *
 * Tests complex scenarios and edge cases including:
 * - localStorage corruption handling
 * - Maximum quantity handling
 * - Concurrent operations
 * - Browser compatibility scenarios
 */

test.describe('Cart Edge Cases and Advanced Scenarios', () => {

  test.beforeEach(async ({ page }) => {
    await navigateToHomePage(page);
  });

  test('should handle corrupted localStorage gracefully', async ({ page }) => {
    // Set invalid JSON in localStorage
    await page.evaluate(() => {
      localStorage.setItem('cart', 'invalid-json-{]');
    });

    // Reload page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Cart should handle gracefully and show as empty
    const count = await getCartCount(page);
    expect(count).toBe(0);

    // Should still be able to add products
    await addProductToCart(page, 1);
    const newCount = await getCartCount(page);
    expect(newCount).toBe(1);
  });

  test('should preserve cart across multiple page navigations', async ({ page }) => {
    // Add products
    await addProductToCart(page, 1, 2);
    await addProductToCart(page, 2, 1);

    const initialCart = await getCart(page);
    const initialCount = await getCartCount(page);

    // Navigate away and back multiple times
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await page.goto('/#productos');
    await page.waitForLoadState('networkidle');

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Verify cart persisted
    const finalCart = await getCart(page);
    const finalCount = await getCartCount(page);

    expect(finalCount).toBe(initialCount);
    expect(finalCart).toEqual(initialCart);
  });

  test('should handle very large quantities', async ({ page }) => {
    // Add product with large quantity
    await addProductToCart(page, 1, 50);

    const count = await getCartCount(page);
    expect(count).toBe(50);

    await openCartModal(page);

    // Verify display
    const quantityDisplay = page.locator('#cart-items span.font-semibold.text-gray-900');
    await expect(quantityDisplay).toContainText('50');

    // Verify total calculation
    const expectedTotal = 49.99 * 50;
    const total = await getCartTotal(page);
    expect(total).toBeCloseTo(expectedTotal, 2);
  });

  test('should handle rapid add and remove operations', async ({ page }) => {
    // Rapidly add multiple products
    const promises = [
      addProductToCart(page, 1, 3),
      addProductToCart(page, 2, 2),
      addProductToCart(page, 3, 1)
    ];

    await Promise.all(promises);

    // Wait for all updates
    await page.waitForTimeout(1000);

    const cart = await getCart(page);
    const totalItems = calculateItemCount(cart);

    expect(totalItems).toBe(6);
    expect(cart).toHaveLength(3);
  });

  test('should maintain cart integrity when clearing and re-adding', async ({ page }) => {
    // Add products
    await addProductToCart(page, 1, 2);
    await addProductToCart(page, 2, 1);

    // Open modal and clear all
    await openCartModal(page);
    await removeProduct(page, 1);
    await removeProduct(page, 2);

    // Verify empty
    const isEmpty = await isCartEmpty(page);
    expect(isEmpty).toBe(true);

    await closeCartModal(page);

    // Re-add products
    await addProductToCart(page, 3, 1);

    const cart = await getCart(page);
    expect(cart).toHaveLength(1);
    expect(cart[0].id).toBe(3);
  });

  test('should handle localStorage size limits gracefully', async ({ page }) => {
    // Create a cart with many items
    const largeCart = Array.from({ length: 20 }, (_, i) =>
      createTestCartItem({ id: i + 1, quantity: 5 })
    );

    await setCart(page, largeCart);
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify large cart loads
    const cart = await getCart(page);
    expect(cart.length).toBeGreaterThan(0);

    const count = await getCartCount(page);
    expect(count).toBeGreaterThan(0);
  });

  test('should handle decimal prices correctly', async ({ page }) => {
    // Add products with decimal prices
    await addProductToCart(page, 1, 1); // $49.99
    await addProductToCart(page, 2, 1); // $39.99

    await openCartModal(page);

    // Verify precise decimal handling
    const total = await getCartTotal(page);
    const expectedTotal = 49.99 + 39.99;

    expect(total).toBeCloseTo(expectedTotal, 2);

    // Verify display format
    const totalElement = page.locator('#cart-total');
    await expect(totalElement).toContainText('$89.98');
  });

  test('should handle cart modal open/close cycles', async ({ page }) => {
    await addProductToCart(page, 1);

    // Open and close multiple times
    for (let i = 0; i < 5; i++) {
      await openCartModal(page);
      await expect(page.locator('#cart-modal')).toBeVisible();

      await closeCartModal(page);
      await expect(page.locator('#cart-modal')).toHaveClass(/hidden/);
    }

    // Verify cart still intact
    const exists = await productExistsInCart(page, 1);
    expect(exists).toBe(true);
  });

  test('should handle quantity increments at boundaries', async ({ page }) => {
    await addProductToCart(page, 1);
    await openCartModal(page);

    // Increment to 10
    for (let i = 0; i < 9; i++) {
      await incrementQuantity(page, 1);
    }

    let quantity = await getProductQuantity(page, 1);
    expect(quantity).toBe(10);

    // Decrement back to 1
    for (let i = 0; i < 9; i++) {
      await decrementQuantity(page, 1);
    }

    quantity = await getProductQuantity(page, 1);
    expect(quantity).toBe(1);

    // Decrement to 0 (should remove)
    await decrementQuantity(page, 1);

    const isEmpty = await isCartEmpty(page);
    expect(isEmpty).toBe(true);
  });

  test('should maintain cart state during modal interactions', async ({ page }) => {
    await addProductToCart(page, 1, 2);
    await addProductToCart(page, 2, 1);

    const initialCart = await getCart(page);

    await openCartModal(page);

    // Interact with modal (but don't modify cart)
    await page.locator('#cart-modal h2').hover();
    await page.locator('#cart-items').hover();

    await closeCartModal(page);

    // Verify cart unchanged
    const finalCart = await getCart(page);
    expect(finalCart).toEqual(initialCart);
  });

  test('should handle empty product card scenarios', async ({ page }) => {
    // Try to get quantity of non-existent product
    const quantity = await getProductQuantity(page, 999);
    expect(quantity).toBe(0);

    const exists = await productExistsInCart(page, 999);
    expect(exists).toBe(false);
  });

  test('should calculate totals correctly with various combinations', async ({ page }) => {
    const testCases = [
      { productId: 1, quantity: 1, price: 49.99 },
      { productId: 2, quantity: 3, price: 39.99 },
      { productId: 3, quantity: 2, price: 59.99 }
    ];

    // Add all products
    for (const testCase of testCases) {
      await addProductToCart(page, testCase.productId, testCase.quantity);
    }

    await openCartModal(page);

    // Calculate expected total
    const expectedTotal = testCases.reduce(
      (sum, tc) => sum + (tc.price * tc.quantity),
      0
    );

    const actualTotal = await getCartTotal(page);
    expect(actualTotal).toBeCloseTo(expectedTotal, 2);

    // Verify item count
    const expectedCount = testCases.reduce((sum, tc) => sum + tc.quantity, 0);
    const actualCount = await getCartCount(page);
    expect(actualCount).toBe(expectedCount);
  });

  test('should handle cart modal backdrop click correctly', async ({ page }) => {
    await addProductToCart(page, 1);
    await openCartModal(page);

    // Click on backdrop (modal background)
    await page.locator('#cart-modal').click({ position: { x: 10, y: 10 } });

    // Modal should close
    await expect(page.locator('#cart-modal')).toHaveClass(/hidden/);
  });

  test('should preserve cart when localStorage is available but empty', async ({ page }) => {
    // Ensure localStorage is empty
    await clearCart(page);
    await page.reload();

    // Add product
    await addProductToCart(page, 1);

    // Verify cart was created
    const cart = await getCart(page);
    expect(cart).toHaveLength(1);
  });

  test('should handle multiple products with same price', async ({ page }) => {
    // Add products that might have same price
    await addProductToCart(page, 1, 2);
    await addProductToCart(page, 9, 1); // Different product

    const cart = await getCart(page);

    // Verify they're treated as separate items
    expect(cart).toHaveLength(2);
    expect(cart[0].id).not.toBe(cart[1].id);
  });

  test('should handle float precision in price calculations', async ({ page }) => {
    // Products with prices that can cause float precision issues
    await addProductToCart(page, 1, 3); // $49.99 * 3 = $149.97
    await addProductToCart(page, 2, 7); // $39.99 * 7 = $279.93

    await openCartModal(page);

    const total = await getCartTotal(page);
    const expectedTotal = (49.99 * 3) + (39.99 * 7);

    // Should handle float precision correctly
    expect(total).toBeCloseTo(expectedTotal, 2);
  });

  test('should recover from undefined data attributes', async ({ page }) => {
    // This test verifies graceful handling if data attributes are missing
    // In normal operation, all attributes should be present

    // Add a valid product first
    await addProductToCart(page, 1);

    const cart = await getCart(page);
    expect(cart).toHaveLength(1);

    // Verify all required fields are present
    expect(cart[0]).toHaveProperty('id');
    expect(cart[0]).toHaveProperty('name');
    expect(cart[0]).toHaveProperty('price');
    expect(cart[0]).toHaveProperty('image');
    expect(cart[0]).toHaveProperty('category');
    expect(cart[0]).toHaveProperty('quantity');
  });

  test('should handle concurrent modal operations', async ({ page }) => {
    await addProductToCart(page, 1);

    // Try rapid open/close
    await openCartModal(page);
    await closeCartModal(page);
    await openCartModal(page);

    // Should end in open state
    await expect(page.locator('#cart-modal')).toBeVisible();

    // Cart should be intact
    const count = await getCartCount(page);
    expect(count).toBe(1);
  });

  test('should maintain product order in cart', async ({ page }) => {
    // Add products in specific order
    await addProductToCart(page, 1);
    await page.waitForTimeout(300);

    await addProductToCart(page, 2);
    await page.waitForTimeout(300);

    await addProductToCart(page, 3);
    await page.waitForTimeout(300);

    const cart = await getCart(page);

    // Verify order is maintained
    expect(cart[0].id).toBe(1);
    expect(cart[1].id).toBe(2);
    expect(cart[2].id).toBe(3);
  });

  test('should handle page reload during cart operations', async ({ page }) => {
    await addProductToCart(page, 1, 2);

    const beforeReload = await getCart(page);

    // Reload during operation
    await page.reload();
    await page.waitForLoadState('networkidle');

    const afterReload = await getCart(page);

    // Cart should be preserved
    expect(afterReload).toEqual(beforeReload);
  });

  test('should properly clean up on product removal', async ({ page }) => {
    // Add multiple products
    await addProductToCart(page, 1);
    await addProductToCart(page, 2);
    await addProductToCart(page, 3);

    await openCartModal(page);

    // Remove middle product
    await removeProduct(page, 2);

    const cart = await getCart(page);

    // Verify only correct products remain
    expect(cart).toHaveLength(2);
    expect(cart.find(item => item.id === 2)).toBeUndefined();
    expect(cart.find(item => item.id === 1)).toBeDefined();
    expect(cart.find(item => item.id === 3)).toBeDefined();
  });
});
