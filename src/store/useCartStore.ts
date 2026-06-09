// src/store/useCartStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string; // combination of product ID and variant ID
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
  variantId?: string;
  weight: number; // weight of item for Shiprocket calculations
}

interface CartState {
  items: CartItem[];
  isCartDrawerOpen: boolean;
  coupon: {
    code: string;
    discountType: "PERCENTAGE" | "FIXED_AMOUNT";
    discountValue: number;
    minOrderValue: number;
  } | null;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  setCartDrawerOpen: (isOpen: boolean) => void;
  applyCoupon: (coupon: CartState["coupon"]) => void;
  removeCoupon: () => void;
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTotalItems: () => number;
  getTotalWeight: () => number; // in kg
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isCartDrawerOpen: false,
      coupon: null,

      setCartDrawerOpen: (isOpen) => set({ isCartDrawerOpen: isOpen }),

      addItem: (newItem) => {
        const { items } = get();
        const existingItem = items.find((item) => item.id === newItem.id);

        if (existingItem) {
          set({
            items: items.map((item) =>
              item.id === newItem.id
                ? { ...item, quantity: item.quantity + newItem.quantity }
                : item
            ),
            isCartDrawerOpen: true,
          });
        } else {
          set({ items: [...items, newItem], isCartDrawerOpen: true });
        }
      },

      removeItem: (itemId) => {
        set({ items: get().items.filter((item) => item.id !== itemId) });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => set({ items: [], coupon: null }),

      applyCoupon: (coupon) => set({ coupon }),
      
      removeCoupon: () => set({ coupon: null }),

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      },

      getDiscountAmount: () => {
        const { coupon } = get();
        if (!coupon) return 0;
        
        const subtotal = get().getSubtotal();
        if (subtotal < coupon.minOrderValue) return 0;

        if (coupon.discountType === "PERCENTAGE") {
          return (subtotal * coupon.discountValue) / 100;
        } else {
          return Math.min(coupon.discountValue, subtotal);
        }
      },

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getTotalWeight: () => {
        return get().items.reduce((sum, item) => sum + (item.weight || 0.1) * item.quantity, 0);
      },
    }),
    {
      name: "neelu-vora-cart-storage", // local storage key
    }
  )
);
