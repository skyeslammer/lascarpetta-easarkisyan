"use client";

import { useState, useEffect } from 'react';

export interface CartItem {
    dishId: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

interface UseCartReturn {
    cartItems: CartItem[];
    isLoading: boolean;
    totalPrice: number;
    addToCart: (dishId: number) => Promise<void>;
    updateQuantity: (dishId: number, newQuantity: number) => Promise<void>;
    removeFromCart: (dishId: number) => Promise<void>;
    clearCart: () => Promise<void>;
}

type CartResponse = {
    orderId: number;
    totalPrice: number;
    items: Array<{
        dishId: number;
        name: string;
        price: number;
        quantity: number;
        image: string | null;
    }>;
};

function getUserIdFromStorage() {
    const raw = localStorage.getItem("ls_user_id");
    const id = raw ? Number(raw) : NaN;
    return Number.isInteger(id) && id > 0 ? id : null;
}

export default function useCart(): UseCartReturn {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [totalPrice, setTotalPrice] = useState(0);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const userId = getUserIdFromStorage();
            if (!userId) return;
            setIsLoading(true);
            try {
                const res = await fetch(`/api/cart/get?userId=${userId}`);
                if (!res.ok) throw new Error(`Failed to load cart: ${res.status}`);
                const data = (await res.json()) as CartResponse;
                if (cancelled) return;
                setCartItems(
                    data.items.map((it) => ({
                        dishId: it.dishId,
                        name: it.name,
                        price: it.price,
                        quantity: it.quantity,
                        image: it.image ?? undefined,
                    }))
                );
                setTotalPrice(data.totalPrice);
            } catch (e) {
                console.error(e);
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const applyServerCart = (data: CartResponse) => {
        setCartItems(
            data.items.map((it) => ({
                dishId: it.dishId,
                name: it.name,
                price: it.price,
                quantity: it.quantity,
                image: it.image ?? undefined,
            }))
        );
        setTotalPrice(data.totalPrice);
    };

    const addToCart = async (dishId: number) => {
        const userId = getUserIdFromStorage();
        if (!userId) return;
        setIsLoading(true);
        try {
            const res = await fetch("/api/cart/add-item", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ userId, dishId, delta: 1 }),
            });
            if (!res.ok) throw new Error(`Failed to add item: ${res.status}`);
            const data = (await res.json()) as CartResponse;
            applyServerCart(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const updateQuantity = async (dishId: number, newQuantity: number) => {
        const userId = getUserIdFromStorage();
        if (!userId) return;
        setIsLoading(true);
        try {
            const res = await fetch("/api/cart/set-quantity", {
                method: "PATCH",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ userId, dishId, quantity: newQuantity }),
            });
            if (!res.ok) throw new Error(`Failed to update quantity: ${res.status}`);
            const data = (await res.json()) as CartResponse;
            applyServerCart(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const removeFromCart = async (dishId: number) => {
        const userId = getUserIdFromStorage();
        if (!userId) return;
        setIsLoading(true);
        try {
            const res = await fetch("/api/cart/remove-item", {
                method: "DELETE",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ userId, dishId }),
            });
            if (!res.ok) throw new Error(`Failed to remove item: ${res.status}`);
            const data = (await res.json()) as CartResponse;
            applyServerCart(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const clearCart = async () => {
        const userId = getUserIdFromStorage();
        if (!userId) return;
        setIsLoading(true);
        try {
            const res = await fetch("/api/cart/clear", {
                method: "DELETE",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ userId }),
            });
            if (!res.ok) throw new Error(`Failed to clear cart: ${res.status}`);
            const data = (await res.json()) as CartResponse;
            applyServerCart(data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        cartItems,
        isLoading,
        totalPrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
    };
}