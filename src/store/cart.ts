"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string;
  product_id: number;
  variant_id: number | null;
  name: string;
  slug: string;
  sku: string;
  variant_name: string;
  image: string | null;
  price: string;
  quantity: number;
  stock: number;
  contact_for_price: boolean;
};

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  addItem: (item: Omit<CartItem, "id" | "quantity"> & { quantity?: number }) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setHydrated: () => void;
};

const itemKey = (item: Pick<CartItem, "product_id" | "variant_id">) => `${item.product_id}:${item.variant_id ?? 0}`;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      hydrated: false,
      addItem: (item) =>
        set((state) => {
          const key = itemKey(item);
          const existing = state.items.find((entry) => itemKey(entry) === key);
          const quantity = item.quantity ?? 1;
          const items = existing
            ? state.items.map((entry) =>
                entry.id === key ? { ...entry, quantity: Math.min(entry.quantity + quantity, Math.max(1, entry.stock)) } : entry,
              )
            : [...state.items, { ...item, id: key, quantity: Math.min(quantity, Math.max(1, item.stock)) }];
          return { items, isOpen: true };
        }),
      removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: Math.max(1, Math.min(quantity, Math.max(1, item.stock))) } : item,
          ),
        })),
      clearCart: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: "paris-pbk-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => state?.setHydrated?.(),
    },
  ),
);

export const selectCartCount = (state: CartState) => state.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectCartTotal = (state: CartState) =>
  state.items.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);
