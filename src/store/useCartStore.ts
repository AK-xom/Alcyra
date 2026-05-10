import { create } from 'zustand';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  sku?: string;
  stock: number;
}

interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountAmount: number;
}

interface CartStore {
  items: CartItem[];
  isCartOpen: boolean;
  coupon: Coupon | null;
  addItem: (item: Omit<CartItem, 'quantity' | 'stock'> & { stock?: number }) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  total: () => number;
  applyCoupon: (coupon: Coupon | null) => void;
  discountedTotal: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  isCartOpen: false,
  coupon: null,
  addItem: (product) => set((state) => {
    const existing = state.items.find(i => i.productId === product.productId);
    const stock = product.stock ?? 999;
    
    if (existing) {
      if (existing.quantity >= stock) {
        alert(`Only ${stock} units available in stock.`);
        return { isCartOpen: true };
      }
      return { 
        items: state.items.map(i => i.productId === product.productId ? { ...i, quantity: i.quantity + 1 } : i),
        isCartOpen: true
      };
    }
    return { items: [...state.items, { ...product, quantity: 1, stock }], isCartOpen: true };
  }),
  removeItem: (productId) => set((state) => ({
    items: state.items.filter(i => i.productId !== productId)
  })),
  updateQuantity: (productId, quantity) => set((state) => {
    const item = state.items.find(i => i.productId === productId);
    if (!item) return state;
    
    const newQty = Math.max(1, quantity);
    if (newQty > item.stock) {
      alert(`Only ${item.stock} units available in stock.`);
      return state;
    }
    
    return {
      items: state.items.map(i => i.productId === productId ? { ...i, quantity: newQty } : i)
    };
  }),
  clearCart: () => set({ items: [], coupon: null }),
  toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
  total: () => get().items.reduce((sum, item) => sum + (item.price * item.quantity), 0),
  applyCoupon: (coupon) => set({ coupon }),
  discountedTotal: () => {
    const subtotal = get().total();
    const coupon = get().coupon;
    if (!coupon) return subtotal;

    if (coupon.discountType === 'percentage') {
      return subtotal * (1 - coupon.discountAmount / 100);
    }
    return Math.max(0, subtotal - coupon.discountAmount);
  }
}));
