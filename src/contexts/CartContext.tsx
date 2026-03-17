"use client";

import { createContext, useContext, ReactNode } from 'react';
import useCart from '@/hooks/useCart';
import type { CartItem } from '@/hooks/useCart';

interface CartContextType {
    cartItems: CartItem[];
    isLoading: boolean;
    totalPrice: number;
    addToCart: (dishId: number) => Promise<void>;
    updateQuantity: (dishId: number, newQuantity: number) => Promise<void>;
    removeFromCart: (dishId: number) => Promise<void>;
    clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const cart = useCart();
    
    return (
        <CartContext.Provider value={cart}>
            {children}
        </CartContext.Provider>
    );
}

export function useCartContext() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCartContext must be used within a CartProvider');
    }
    return context;
}