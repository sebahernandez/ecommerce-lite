import { type Page, type Locator } from '@playwright/test';

/**
 * Helper utilities for cart testing
 * Provides reusable functions for common cart operations
 */

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

/**
 * Get cart contents from localStorage
 */
export async function getCart(page: Page): Promise<CartItem[]> {
  return await page.evaluate(() => {
    const cartData = localStorage.getItem('cart');
    return cartData ? JSON.parse(cartData) : [];
  });
}

/**
 * Clear cart from localStorage
 */
export async function clearCart(page: Page): Promise<void> {
  await page.evaluate(() => {
    localStorage.removeItem('cart');
  });
}

/**
 * Set cart contents directly in localStorage
 */
export async function setCart(page: Page, items: CartItem[]): Promise<void> {
  await page.evaluate((cartItems) => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, items);
}

/**
 * Add product to cart by clicking the add button
 * Note: Products.astro dynamically re-renders products on load, so we use the data-product-id attribute
 */
export async function addProductToCart(
  page: Page,
  productId: number,
  quantity: number = 1
): Promise<void> {
  // Wait for dynamic products to be rendered
  await page.waitForTimeout(500);

  // The button has data-product-id attribute after dynamic rendering
  const addButton = page.locator(`button.add-to-cart[data-product-id="${productId}"]`).first();

  // Scroll button into view
  await addButton.scrollIntoViewIfNeeded();

  // Wait for button to be visible and clickable
  await addButton.waitFor({ state: 'visible', timeout: 10000 });

  for (let i = 0; i < quantity; i++) {
    await addButton.click({ timeout: 10000 });
    await page.waitForTimeout(500);
  }
}

/**
 * Open cart modal
 */
export async function openCartModal(page: Page): Promise<void> {
  const cartButton = page.locator('#cart-button');
  await cartButton.click();
  await page.waitForTimeout(300);
}

/**
 * Close cart modal
 */
export async function closeCartModal(page: Page): Promise<void> {
  const closeButton = page.locator('#close-modal');
  await closeButton.click();
  await page.waitForTimeout(300);
}

/**
 * Get cart count from badge
 */
export async function getCartCount(page: Page): Promise<number> {
  const cartCount = page.locator('#cart-count');
  const text = await cartCount.textContent();
  return parseInt(text || '0', 10);
}

/**
 * Get total from cart modal
 */
export async function getCartTotal(page: Page): Promise<number> {
  const totalElement = page.locator('#cart-total');
  const text = await totalElement.textContent();
  const match = text?.match(/\$(\d+\.\d{2})/);
  return match ? parseFloat(match[1]) : 0;
}

/**
 * Increment product quantity in cart modal
 */
export async function incrementQuantity(page: Page, productId: number): Promise<void> {
  const itemRow = page.locator(`#cart-items [data-item-id="${productId}"]`);
  const incrementButton = itemRow.locator('button').filter({ hasText: '+' });
  await incrementButton.click();
  await page.waitForTimeout(300);
}

/**
 * Decrement product quantity in cart modal
 */
export async function decrementQuantity(page: Page, productId: number): Promise<void> {
  const itemRow = page.locator(`#cart-items [data-item-id="${productId}"]`);
  const decrementButton = itemRow.locator('button').filter({ hasText: '−' });
  await decrementButton.click();
  await page.waitForTimeout(300);
}

/**
 * Remove product from cart modal
 */
export async function removeProduct(page: Page, productId: number): Promise<void> {
  const itemRow = page.locator(`#cart-items [data-item-id="${productId}"]`);
  const deleteButton = itemRow.locator('button[aria-label="Eliminar producto"]');
  await deleteButton.click();
  await page.waitForTimeout(300);
}

/**
 * Get product card locator by ID
 * Note: After dynamic rendering, the product-item div contains the button with data-product-id
 */
export function getProductCard(page: Page, productId: number): Locator {
  return page.locator(`.product-item:has(button[data-product-id="${productId}"])`).first();
}

/**
 * Wait for cart to update (useful after adding/removing items)
 */
export async function waitForCartUpdate(page: Page): Promise<void> {
  await page.waitForTimeout(500);
}

/**
 * Verify cart is empty
 */
export async function isCartEmpty(page: Page): Promise<boolean> {
  const cart = await getCart(page);
  return cart.length === 0;
}

/**
 * Calculate expected total from cart items
 */
export function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

/**
 * Calculate total item count from cart items
 */
export function calculateItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Extract WhatsApp message from URL
 */
export function extractWhatsAppMessage(url: string): string | null {
  const match = url.match(/text=([^&]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Verify product exists in cart
 */
export async function productExistsInCart(
  page: Page,
  productId: number
): Promise<boolean> {
  const cart = await getCart(page);
  return cart.some(item => item.id === productId);
}

/**
 * Get product quantity in cart
 */
export async function getProductQuantity(
  page: Page,
  productId: number
): Promise<number> {
  const cart = await getCart(page);
  const product = cart.find(item => item.id === productId);
  return product ? product.quantity : 0;
}

/**
 * Verify cart modal is open
 */
export async function isCartModalOpen(page: Page): Promise<boolean> {
  const modal = page.locator('#cart-modal');
  const classes = await modal.getAttribute('class');
  return classes?.includes('flex') && !classes?.includes('hidden');
}

/**
 * Create test cart item
 */
export function createTestCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: 1,
    name: 'Test Product',
    price: 49.99,
    image: 'https://example.com/image.jpg',
    category: 'Test Category',
    quantity: 1,
    ...overrides
  };
}

/**
 * Wait for notification to appear and disappear
 */
export async function waitForNotification(page: Page, timeout: number = 3500): Promise<void> {
  try {
    const notification = page.locator('.fixed.top-24.right-4.bg-green-500');
    await notification.waitFor({ state: 'visible', timeout: 1000 });
    await notification.waitFor({ state: 'hidden', timeout });
  } catch (error) {
    // Notification may have already disappeared, which is acceptable
  }
}

/**
 * Navigate to homepage with clean state
 */
export async function navigateToHomePage(page: Page): Promise<void> {
  await page.goto('/');
  await clearCart(page);
  await page.reload();
  await page.waitForLoadState('networkidle');

  // Wait for products to be visible
  await page.waitForSelector('[data-product-id]', { timeout: 10000 });

  // Wait for cart to be initialized
  await page.waitForTimeout(1000);
}
