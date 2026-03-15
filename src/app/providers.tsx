// src/app/providers.tsx — update করো
"use client";

import { SessionProvider } from "next-auth/react";
import { Provider as ReduxProvider } from "react-redux";
import { store } from "@/store";
import Toast from "@/components/ui/Toast"; // নতুন

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ReduxProvider store={store}>
        {children}
        <Toast /> {/* সব page এ available থাকবে */}
      </ReduxProvider>
    </SessionProvider>
  );
}
