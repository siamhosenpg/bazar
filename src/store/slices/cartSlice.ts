// src/store/slices/cartSlice.ts

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ICart, ICartItem, IProduct } from "@/types";
import { calculateCartTotal } from "@/lib/utils";

const initialState: ICart = {
  items: [],
  totalPrice: 0,
  totalItems: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(
      state,
      action: PayloadAction<{ product: IProduct; quantity: number }>,
    ) {
      const { product, quantity } = action.payload;
      const existingItem = state.items.find(
        (item) => item.product._id === product._id,
      );

      if (existingItem) {
        // Stock limit চেক করো
        existingItem.quantity = Math.min(
          existingItem.quantity + quantity,
          product.stock,
        );
      } else {
        state.items.push({ product, quantity });
      }

      state.totalItems = state.items.reduce(
        (acc, item) => acc + item.quantity,
        0,
      );
      state.totalPrice = calculateCartTotal(
        state.items.map((i) => ({
          price: i.product.price,
          quantity: i.quantity,
        })),
      );
    },

    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.product._id !== action.payload,
      );
      state.totalItems = state.items.reduce(
        (acc, item) => acc + item.quantity,
        0,
      );
      state.totalPrice = calculateCartTotal(
        state.items.map((i) => ({
          price: i.product.price,
          quantity: i.quantity,
        })),
      );
    },

    updateQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) {
      const item = state.items.find(
        (i) => i.product._id === action.payload.productId,
      );
      if (item) {
        item.quantity = Math.max(1, action.payload.quantity);
        state.totalItems = state.items.reduce((acc, i) => acc + i.quantity, 0);
        state.totalPrice = calculateCartTotal(
          state.items.map((i) => ({
            price: i.product.price,
            quantity: i.quantity,
          })),
        );
      }
    },

    clearCart(state) {
      state.items = [];
      state.totalItems = 0;
      state.totalPrice = 0;
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
