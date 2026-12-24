"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CartResponse } from "@/types";
import { CheckCircle2, Info, X } from "lucide-react";

interface ToastMessage {
  id: number;
  text: string;
  tone?: "ok" | "info";
}

interface CartContextValue {
  cart: CartResponse | null;
  itemCount: number;
  refreshCart: () => Promise<void>;
  addComponentToCart: (productId: string, listingId?: string, quantity?: number) => Promise<void>;
  addBuildToCart: (buildId: string) => Promise<void>;
  notify: (text: string, tone?: "ok" | "info") => void;
  activeBuildId: string;
  setActiveBuildId: (id: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const DEFAULT_BUILD_ID = "bld-active-draft";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeBuildId, setActiveBuildIdState] = useState<string>(DEFAULT_BUILD_ID);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("byp_active_build_id");
      if (stored) setActiveBuildIdState(stored);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setActiveBuildId = useCallback((id: string) => {
    setActiveBuildIdState(id);
    try {
      window.localStorage.setItem("byp_active_build_id", id);
    } catch {
      // ignore
    }
  }, []);

  const notify = useCallback((text: string, tone: "ok" | "info" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as CartResponse;
        setCart(data);
      }
    } catch {
      // fail silently on background sync
    }
  }, []);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const addComponentToCart = useCallback(
    async (productId: string, listingId?: string, quantity = 1) => {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: "component", productId, listingId, quantity }),
      });
      if (res.ok) {
        const data = (await res.json()) as CartResponse;
        setCart(data);
        notify("Added component to cart");
      }
    },
    [notify]
  );

  const addBuildToCart = useCallback(
    async (buildId: string) => {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemType: "build", buildId, quantity: 1 }),
      });
      if (res.ok) {
        const data = (await res.json()) as CartResponse;
        setCart(data);
        notify("Added full build to cart");
      }
    },
    [notify]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount: cart?.itemCount ?? 0,
        refreshCart,
        addComponentToCart,
        addBuildToCart,
        notify,
        activeBuildId,
        setActiveBuildId,
      }}
    >
      {children}

      {/* Accessible toast notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-[10px] border border-border-strong bg-surface-2 px-3.5 py-2.5 text-sm text-text-primary shadow-lg shadow-black/40"
          >
            {t.tone === "info" ? (
              <Info className="h-4 w-4 shrink-0 text-accent-secondary" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-status-ok" />
            )}
            <span className="flex-1">{t.text}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              aria-label="Dismiss notification"
              className="text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
