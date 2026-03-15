// src/store/slices/uiSlice.ts

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  toast: {
    message: string;
    type: "success" | "error" | "info" | "warning";
    isVisible: boolean;
  } | null;
}

const initialState: UIState = {
  isCartOpen: false,
  isMobileMenuOpen: false,
  toast: null,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleCart(state) {
      state.isCartOpen = !state.isCartOpen;
    },
    setCartOpen(state, action: PayloadAction<boolean>) {
      state.isCartOpen = action.payload;
    },
    toggleMobileMenu(state) {
      state.isMobileMenuOpen = !state.isMobileMenuOpen;
    },
    showToast(
      state,
      action: PayloadAction<{
        message: string;
        type: "success" | "error" | "info" | "warning";
      }>,
    ) {
      state.toast = { ...action.payload, isVisible: true };
    },
    hideToast(state) {
      state.toast = null;
    },
  },
});

export const {
  toggleCart,
  setCartOpen,
  toggleMobileMenu,
  showToast,
  hideToast,
} = uiSlice.actions;
export default uiSlice.reducer;
