"use client";

import { CheckCircle, X } from "lucide-react";
import { useEffect } from "react";
import Button from "./Button";

interface CustomAlertProps {
    isOpen: boolean;
    onClose: () => void;
    orderNumber: number;
    customerName: string;
    totalPrice: number;
}

export default function CustomAlert({ isOpen, onClose, orderNumber, customerName, totalPrice }: CustomAlertProps) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <>
            {/* Затемнение с плавным появлением */}
            <div 
                className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300 ease-in-out ${
                    isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={onClose}
            />

            {/* Модальное окно с плавным появлением */}
            <div className={`fixed flex flex-col top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 w-11/12 max-w-md p-6 transition-all duration-300 ease-in-out ${
                isOpen 
                    ? 'opacity-100 scale-100' 
                    : 'opacity-0 scale-95 pointer-events-none'
            }`}>
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex justify-center mb-4">
                    <div className="bg-green-100 rounded-full p-3">
                        <CheckCircle className="w-12 h-12 text-green-600" />
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-center mb-2">
                    Заказ оформлен!
                </h2>

                <div className="text-center mb-4">
                    <span className="text-gray-600">Номер заказа: </span>
                    <span className="font-bold text-xl">#{orderNumber}</span>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-2">
                    <p className="text-gray-700">
                        <span className="font-medium">Спасибо, </span>
                        {customerName}!
                    </p>
                    <p className="text-gray-700">
                        <span className="font-medium">Сумма заказа: </span>
                        {totalPrice} ₽
                    </p>
                    <p className="text-gray-600 text-sm mt-2">
                        Наш менеджер скоро свяжется с вами для подтверждения заказа.
                    </p>
                </div>
                <Button onClick={onClose}>Спасибо, жду!</Button>
            </div>
        </>
    );
}