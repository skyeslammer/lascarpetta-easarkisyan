"use client";

import { LoaderCircle, ShoppingBasket, Plus, Minus, Trash2 } from "lucide-react";
import { useState } from "react";
import Button from "./Button";
import { useCartContext } from "@/contexts/CartContext";

interface ProductCardProps {
    imgSrc: string;
    dishId: number;
    name: string;
    price: number;
}

export default function ProductCard({ imgSrc, name, dishId, price }: ProductCardProps) {
    const { cartItems, addToCart, updateQuantity, isLoading: globalLoading } = useCartContext();
    const [isUpdating, setIsUpdating] = useState(false);

    const cartItem = cartItems.find(item => item.dishId === dishId);
    const quantity = cartItem?.quantity || 0;

    const handleAddToCart = async () => {
        setIsUpdating(true);
        await addToCart(dishId);
        setIsUpdating(false);
    };

    const handleIncrement = async () => {
        if (quantity >= 10) return;
        
        setIsUpdating(true);
        if (quantity === 0) {
            await addToCart(dishId);
        } else {
            await updateQuantity(dishId, quantity + 1);
        }
        setIsUpdating(false);
    };

    const handleDecrement = async () => {
        if (quantity <= 0) return;
        setIsUpdating(true);
        await updateQuantity(dishId, quantity - 1);
        setIsUpdating(false);
    };

    const isLoading = globalLoading || isUpdating;
    const totalPrice = quantity * price;

    return (
        <div className="p-4 shadow-md flex flex-col justify-between rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200">
            <div className="flex flex-col gap-2">
                <img src={imgSrc} className="rounded-xl w-full h-48 object-cover" alt={name} />
                <p className="font-semibold text-xl">
                    <a href={"/dish/" + dishId} className="hover:border-b border-dashed">
                        {name}
                    </a>
                </p>
            </div>
            
            <div className="flex flex-col gap-2">
                <p className="text-4xl font-bold">{quantity === 0 ? price : totalPrice} ₽</p>
                
                {quantity === 0 ? (
                    <Button 
                        onClick={handleAddToCart}
                        type={isLoading ? "disabled" : "default"}
                    >
                        {isLoading ? (
                            <>
                                <LoaderCircle className="w-6 h-6 animate-spin" />
                                <p>Добавляю...</p>
                            </>
                        ) : (
                            <>
                                <ShoppingBasket className="w-6 h-6" />
                                <p>В корзину</p>
                            </>
                        )}
                    </Button>
                ) : (
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between bg-gray-100 rounded-xl p-2">
                            <button
                                onClick={handleDecrement}
                                disabled={isLoading}
                                className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {quantity === 1 ? ( <Trash2 className="w-5 h-5" /> ) : ( <Minus className="w-5 h-5" /> )}
                            </button>
                            
                            <span className="w-16 text-center font-semibold text-lg">
                                {quantity}
                            </span>
                            
                            <button
                                onClick={handleIncrement}
                                disabled={isLoading || quantity >= 10}
                                className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                <Plus className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}