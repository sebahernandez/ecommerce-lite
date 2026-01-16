/// <reference types="astro/client" />

// Global window extensions
interface Window {
  cart: {
    addItem: (id: number, name: string, price: number) => void;
    removeItem: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void;
    getTotal: () => number;
    getItemCount: () => number;
  };
}
