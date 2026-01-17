// Cart functionality for DreamBed e-commerce
// Manages cart state, UI updates, and WhatsApp integration

import type { CartItem } from '../types';

// Función auxiliar para formatear precios en CLP (sin decimales)
function formatCLP(amount: number): string {
  return `$${Math.round(amount).toLocaleString('es-CL')}`;
}

class ShoppingCart {
  private items: CartItem[];

  constructor() {
    this.items = this.loadCart();
    this.init();
  }

  private init(): void {
    this.updateCartUI();
    this.attachEventListeners();
  }

  private loadCart(): CartItem[] {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) as CartItem[] : [];
  }

  private saveCart(): void {
    localStorage.setItem('cart', JSON.stringify(this.items));
  }

  public addItem(id: number, name: string, price: number, image: string, category: string): void {
    const existingItem = this.items.find((item: CartItem) => item.id === id);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      this.items.push({ id, name, price, image, category, quantity: 1 });
    }

    this.saveCart();
    this.updateCartUI();
    this.showNotification(`${name} agregado al carrito`);
  }

  public removeItem(id: number): void {
    this.items = this.items.filter((item: CartItem) => item.id !== id);
    this.saveCart();
    this.updateCartUI();
  }

  public updateQuantity(id: number, quantity: number): void {
    if (quantity < 1) {
      this.removeItem(id);
      return;
    }
    const item = this.items.find((item: CartItem) => item.id === id);
    if (item) {
      item.quantity = quantity;
      this.saveCart();
      this.updateCartUI();
    }
  }

  public clearCart(): void {
    this.items = [];
    this.saveCart();
    this.updateCartUI();
  }

  public getTotal(): number {
    return this.items.reduce((sum: number, item: CartItem) => sum + (item.price * item.quantity), 0);
  }

  public getItemCount(): number {
    return this.items.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
  }

  private updateCartUI(): void {
    // Update cart count badge
    const cartCount = document.getElementById('cart-count');
    const itemCount = this.getItemCount();

    if (cartCount) {
      cartCount.textContent = itemCount.toString();
      cartCount.style.display = itemCount > 0 ? 'flex' : 'none';
    }

    // Update cart items display
    const cartItems = document.getElementById('cart-items');
    const emptyCart = document.getElementById('empty-cart');
    const sendWhatsAppBtn = document.getElementById('send-whatsapp') as HTMLButtonElement | null;
    const cartItemCountText = document.getElementById('cart-item-count');

    if (!cartItems || !emptyCart) return;

    if (this.items.length === 0) {
      cartItems.classList.add('hidden');
      emptyCart.classList.remove('hidden');
      if (sendWhatsAppBtn) sendWhatsAppBtn.disabled = true;
    } else {
      cartItems.classList.remove('hidden');
      emptyCart.classList.add('hidden');
      if (sendWhatsAppBtn) sendWhatsAppBtn.disabled = false;

      // Update item count text
      if (cartItemCountText) {
        cartItemCountText.textContent = `${itemCount} ${itemCount === 1 ? 'producto' : 'productos'}`;
      }

      // Render cart items
      cartItems.innerHTML = this.items.map((item: CartItem) => `
        <div class="flex items-center gap-4 bg-gray-50 rounded-xl p-4 border border-gray-200" data-item-id="${item.id}">
          <!-- Product Image -->
          <div class="w-20 h-20 shrink-0 bg-white rounded-lg overflow-hidden border border-gray-200">
            <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover" />
          </div>

          <!-- Product Info -->
          <div class="flex-1 min-w-0">
            <h4 class="font-semibold text-gray-900 mb-1 truncate">${item.name}</h4>
            <p class="text-xs text-gray-500 mb-1">${item.category}</p>
            <p class="text-sm text-gray-600">${formatCLP(item.price)} c/u</p>
          </div>

          <!-- Quantity Controls -->
          <div class="flex items-center gap-2">
            <button
              class="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors text-gray-700 font-bold"
              onclick="cart.updateQuantity(${item.id}, ${item.quantity - 1})"
              title="${item.quantity === 1 ? 'Eliminar producto' : 'Disminuir cantidad'}"
            >
              −
            </button>
            <span class="w-10 text-center font-semibold text-gray-900">${item.quantity}</span>
            <button
              class="w-8 h-8 flex items-center justify-center bg-white border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors text-gray-700 font-bold"
              onclick="cart.updateQuantity(${item.id}, ${item.quantity + 1})"
              title="Aumentar cantidad"
            >
              +
            </button>
          </div>

          <!-- Price -->
          <div class="text-right min-w-20">
            <p class="font-bold text-indigo-600 text-lg">${formatCLP(item.price * item.quantity)}</p>
          </div>

          <!-- Delete Button -->
          <button
            class="w-8 h-8 shrink-0 flex items-center justify-center bg-red-50 hover:bg-red-100 rounded-lg transition-colors text-red-600"
            onclick="cart.removeItem(${item.id})"
            aria-label="Eliminar producto"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
          </button>
        </div>
      `).join('');
    }

    // Update totals
    const total = this.getTotal();
    const cartTotal = document.getElementById('cart-total');
    const cartSubtotal = document.getElementById('cart-subtotal');

    if (cartTotal) cartTotal.textContent = formatCLP(total);
    if (cartSubtotal) cartSubtotal.textContent = formatCLP(total);
  }

  private attachEventListeners(): void {
    // Listen for cartUpdated events from other components
    window.addEventListener('cartUpdated', () => {
      this.items = this.loadCart();
      this.updateCartUI();
    });

    // Cart button - open modal
    const cartButton = document.getElementById('cart-button');
    const cartModal = document.getElementById('cart-modal');

    if (cartButton && cartModal) {
      cartButton.addEventListener('click', () => {
        cartModal.classList.remove('hidden');
        cartModal.classList.add('flex');
        document.body.style.overflow = 'hidden';
      });
    }

    // Close modal button
    const closeModal = document.getElementById('close-modal');
    if (closeModal && cartModal) {
      closeModal.addEventListener('click', () => {
        cartModal.classList.add('hidden');
        cartModal.classList.remove('flex');
        document.body.style.overflow = '';
      });
    }

    // Continue shopping button
    const continueShopping = document.getElementById('continue-shopping');
    if (continueShopping && cartModal) {
      continueShopping.addEventListener('click', () => {
        cartModal.classList.add('hidden');
        cartModal.classList.remove('flex');
        document.body.style.overflow = '';
      });
    }

    // Close modal on backdrop click
    if (cartModal) {
      cartModal.addEventListener('click', (e: MouseEvent) => {
        if (e.target === cartModal) {
          cartModal.classList.add('hidden');
          cartModal.classList.remove('flex');
          document.body.style.overflow = '';
        }
      });
    }

    // WhatsApp button
    const sendWhatsApp = document.getElementById('send-whatsapp');
    if (sendWhatsApp) {
      sendWhatsApp.addEventListener('click', () => {
        this.sendWhatsAppMessage();
      });
    }
  }

  private sendWhatsAppMessage(): void {
    if (this.items.length === 0) return;

    const phoneNumber = '1234567890'; // Replace with actual WhatsApp number
    let message = '¡Hola! Me gustaría cotizar los siguientes productos de DreamBed:\n\n';

    this.items.forEach((item: CartItem, index: number) => {
      message += `${index + 1}. ${item.name}\n`;
      message += `   Cantidad: ${item.quantity}\n`;
      message += `   Precio unitario: ${formatCLP(item.price)}\n`;
      message += `   Subtotal: ${formatCLP(item.price * item.quantity)}\n\n`;
    });

    message += `*Total: ${formatCLP(this.getTotal())}*\n\n`;
    message += '¿Podrían ayudarme con esta cotización?';

    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappURL, '_blank');
  }

  private showNotification(message: string): void {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'fixed top-24 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-[200] animate-fade-in';
    notification.innerHTML = `
      <div class="flex items-center gap-2">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
        </svg>
        <span class="font-medium">${message}</span>
      </div>
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transform = 'translateY(-10px)';
      notification.style.transition = 'all 0.3s ease-out';

      setTimeout(() => {
        notification.remove();
      }, 300);
    }, 3000);
  }
}

// Expose cart instance globally for inline event handlers
const cart = new ShoppingCart();
(window as any).cart = cart;  