// Product type definition
export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

// Cart item type definition (Product + quantity)
export interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
}

// Sort option type
export type SortOption = '' | 'price-asc' | 'price-desc' | 'popular' | 'newest';
