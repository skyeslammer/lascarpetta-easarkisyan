"use client";

import { ShoppingCart, X, Minus, Plus, Trash2, ArrowLeft } from "lucide-react";
import Button from "./Button";
import { useCartContext } from "@/contexts/CartContext";

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onCheckout: () => void;
    checkoutMode: boolean;
    setCheckoutMode: (mode: boolean) => void;
    formData: any;
    onFormChange: (data: any) => void;
    onSubmitOrder: () => void;
}

export default function CartDrawer({ 
    isOpen, 
    onClose, 
    onCheckout,
    checkoutMode, 
    setCheckoutMode,
    formData,
    onFormChange,
    onSubmitOrder 
}: CartDrawerProps) {
    const { cartItems, updateQuantity, removeFromCart, totalPrice } = useCartContext();

    const formatPhone = (value: string) => {
        const numbers = value.replace(/\D/g, "");
        if (numbers.length === 0) return "";
        if (numbers.length <= 1) return `+7`;
        if (numbers.length <= 4) return `+7 (${numbers.slice(1, 4)}`;
        if (numbers.length <= 7) return `+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}`;
        if (numbers.length <= 9) return `+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}-${numbers.slice(7, 9)}`;
        return `+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}-${numbers.slice(7, 9)}-${numbers.slice(9, 11)}`;
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const formatted = formatPhone(e.target.value);
        onFormChange({ ...formData, phone: formatted });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        onFormChange({ ...formData, [name]: value });
    };

    return (
        <>
            {/* Затемнение фона с плавным появлением */}
            <div 
                className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 ease-in-out ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={() => {
                    onClose();
                    setCheckoutMode(false);
                }}
            />

            {/* Выдвижная корзина с плавной трансформацией */}
            <div className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out rounded-bl-xl rounded-tl-xl flex flex-col ${
                isOpen ? 'translate-x-0' : 'translate-x-full'
            }`}>
                {/* Шапка */}
                <div className="flex items-center justify-between p-4 flex-shrink-0">
                    <div className="flex items-center gap-2">
                        {checkoutMode ? (
                            <button 
                                onClick={() => setCheckoutMode(false)}
                                className="p-3 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                        ) : (
                            <ShoppingCart className="w-6 h-6" />
                        )}
                        <h2 className="text-xl font-semibold">
                            {checkoutMode ? "Оформление" : "Корзина"}
                        </h2>
                    </div>
                    <button 
                        onClick={() => {
                            onClose();
                            setCheckoutMode(false);
                        }}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Содержимое (без изменений) */}
                <div className="flex-1 overflow-y-auto p-4">
                    {!checkoutMode ? (
                        cartItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                <ShoppingCart className="w-16 h-16 mb-4 opacity-50" />
                                <p>Корзина пуста</p>
                                <p className="text-sm">Добавьте что-нибудь вкусное!</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cartItems.map((item) => (
                                    <div key={item.dishId} className="flex gap-3 rounded-xl shadow-md p-3">
                                        <div className="w-20 h-20 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                                            <img 
                                                src={item.image || "/file.svg"} 
                                                alt={item.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex justify-between">
                                                <p className="font-semibold text-md">{item.name}</p>
                                                <button 
                                                    onClick={() => removeFromCart(item.dishId)}
                                                    className="text-gray-400 hover:text-red-500 cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <p className="text-sm text-gray-600">{item.price} ₽</p>
                                            <div className="flex items-center justify-between mt-2">
                                                <div className="flex items-center gap-2 border rounded-lg">
                                                    <button 
                                                        onClick={() =>
                                                            item.quantity !== 1
                                                                ? updateQuantity(item.dishId, item.quantity - 1)
                                                                : removeFromCart(item.dishId)
                                                        }
                                                        className="p-1 hover:bg-gray-100 rounded-l-lg w-8 h-8 flex items-center justify-center cursor-pointer"
                                                    >
                                                        {item.quantity === 1 ? <Trash2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                                                    </button>
                                                    <span className="w-8 text-center">{item.quantity}</span>
                                                    <button 
                                                        onClick={() => updateQuantity(item.dishId, item.quantity + 1)}
                                                        className="p-1 hover:bg-gray-100 rounded-r-lg w-8 h-8 flex items-center justify-center cursor-pointer"
                                                        disabled={item.quantity >= 10}
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                    </button>
                                                </div>
                                                <span className="font-semibold">
                                                    {item.price * item.quantity} ₽
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    ) : (
                        <div className="space-y-4">
                            <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-sm text-gray-600 mb-1">Ваш заказ:</p>
                                {cartItems.map(item => (
                                    <div key={item.dishId} className="flex justify-between text-sm">
                                        <span>{item.name} × {item.quantity}</span>
                                        <span>{item.price * item.quantity} ₽</span>
                                    </div>
                                ))}
                                <div className="mt-2 pt-2 font-bold flex justify-between">
                                    <span>Итого:</span>
                                    <span>{totalPrice} ₽</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Имя *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Как к вам обращаться?"
                                    className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Телефон *</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handlePhoneChange}
                                    placeholder="+7 (999) 999-99-99"
                                    className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Адрес *</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Улица, дом, квартира"
                                    className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Комментарий</label>
                                <textarea
                                    name="comment"
                                    value={formData.comment}
                                    onChange={handleInputChange}
                                    placeholder="Этаж, домофон, пожелания..."
                                    rows={3}
                                    className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-black resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Способ оплаты</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => onFormChange({...formData, paymentMethod: "cash"})}
                                        className={`p-3 border rounded-xl transition-colors cursor-pointer ${
                                            formData.paymentMethod === "cash" 
                                                ? "bg-black text-white border-black" 
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        Наличные
                                    </button>
                                    <button
                                        onClick={() => onFormChange({...formData, paymentMethod: "card"})}
                                        className={`p-3 border rounded-xl transition-colors cursor-pointer ${
                                            formData.paymentMethod === "card" 
                                                ? "bg-black text-white border-black" 
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        Карта
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Футер */}
                {cartItems.length > 0 && !checkoutMode && (
                    <div className="flex flex-col p-4 bg-white">
                        <div className="flex justify-between mb-4">
                            <span className="font-semibold">Итого:</span>
                            <span className="font-bold text-xl">{totalPrice} ₽</span>
                        </div>
                        <Button onClick={onCheckout}>
                            Оформить заказ
                        </Button>
                    </div>
                )}

                {checkoutMode && (
                    <div className="flex flex-col p-4 bg-white">
                        <Button onClick={onSubmitOrder}>
                            Подтвердить заказ
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}