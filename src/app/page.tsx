"use client";

import { ShoppingCart } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Button from "./components/Button";
import SectionLink from "./components/SectionLink";
import Section from "./components/Section";
import ProductCard from "./components/ProductCard";
import SortList from "./components/SortList";
import CartDrawer from "./components/CartDrawer";
import CustomAlert from "./components/CustomAlert";
import { useCartContext } from "@/contexts/CartContext";

type Dish = {
  id: number;
  name: string;
  description: string | null;
  image: string | null;
  price: number;
  category: string;
};

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState({
    orderNumber: 0,
    customerName: "",
    totalPrice: 0
  });

  const [dishes, setDishes] = useState<Dish[]>([]);
  const [dishesLoading, setDishesLoading] = useState(true);

  const [userId, setUserId] = useState<number | null>(null);
  const createUserOnceRef = useRef(false);
  const createOrderOnceRef = useRef(false);
  const [orderId, setOrderId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/get-dishes");
        if (!res.ok) throw new Error(`Failed to load dishes: ${res.status}`);
        const data = (await res.json()) as Dish[];
        if (!cancelled) setDishes(data);
      } catch (e) {
        console.error(e);
        if (!cancelled) setDishes([]);
      } finally {
        if (!cancelled) setDishesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (createUserOnceRef.current) return;
    createUserOnceRef.current = true;

    const storageKey = "ls_user_id";
    const existing = localStorage.getItem(storageKey);
    const existingId = existing ? Number(existing) : NaN;

    if (Number.isInteger(existingId) && existingId > 0) {
      setUserId(existingId);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/create-user", { method: "POST" });
        if (!res.ok) throw new Error(`Failed to create user: ${res.status}`);
        const data = (await res.json()) as { userId: number };
        if (!Number.isInteger(data.userId) || data.userId <= 0) {
          throw new Error("Invalid userId returned from /api/create-user");
        }
        localStorage.setItem(storageKey, String(data.userId));
        setUserId(data.userId);
      } catch (e) {
        console.error(e);
        setUserId(null);
      }
    })();
  }, []);

  useEffect(() => {
    if (createOrderOnceRef.current) return;
    if (!userId) return;
    createOrderOnceRef.current = true;

    const storageKey = "ls_order_id";
    const existing = localStorage.getItem(storageKey);
    const existingId = existing ? Number(existing) : NaN;

    if (Number.isInteger(existingId) && existingId > 0) {
      setOrderId(existingId);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/create-order", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ userId }),
        });
        if (!res.ok) throw new Error(`Failed to create order: ${res.status}`);
        const data = (await res.json()) as { orderId: number };
        if (!Number.isInteger(data.orderId) || data.orderId <= 0) {
          throw new Error("Invalid orderId returned from /api/create-order");
        }
        localStorage.setItem(storageKey, String(data.orderId));
        setOrderId(data.orderId);
      } catch (e) {
        console.error(e);
        setOrderId(null);
      }
    })();
  }, [userId]);
  
  const { cartItems, totalPrice, clearCart } = useCartContext();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    comment: "",
    paymentMethod: "cash"
  });

  const totalItems = cartItems.length;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/user/profile?userId=${userId}`);
        if (!res.ok) return;
        const data = (await res.json()) as { name: string | null; phone: string | null; address: string | null };
        if (cancelled) return;
        setFormData((prev) => ({
          ...prev,
          name: prev.name || data.name || "",
          phone: prev.phone || data.phone || "",
          address: prev.address || data.address || "",
        }));
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleSubmitOrder = async () => {
    if (!formData.name.trim()) {
      alert("Пожалуйста, введите имя");
      return;
    }
    if (formData.phone.replace(/\D/g, "").length < 11) {
      alert("Пожалуйста, введите корректный номер телефона");
      return;
    }
    if (!formData.address.trim()) {
      alert("Пожалуйста, введите адрес");
      return;
    }
    if (!userId) {
      alert("Не удалось определить пользователя");
      return;
    }

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          userId,
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          comment: formData.comment,
          paymentMethod: formData.paymentMethod,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || `Checkout failed: ${res.status}`);
      }
      const data = (await res.json()) as { orderId: number; totalPrice: number };

      setLastOrder({
        orderNumber: data.orderId,
        customerName: formData.name,
        totalPrice: data.totalPrice,
      });
    } catch (e) {
      console.error(e);
      alert("Не удалось оформить заказ. Попробуйте ещё раз.");
      return;
    }

    setCartOpen(false);
    setCheckoutMode(false);
    
    setTimeout(() => {
      setAlertOpen(true);
    }, 300);
    
    await clearCart();
    
    setFormData({
      name: formData.name,
      phone: formData.phone,
      address: formData.address,
      comment: "",
      paymentMethod: "cash"
    });
  };

  const handleCloseAlert = () => {
    setAlertOpen(false);
  };

  return (
    <>
      <CustomAlert
        isOpen={alertOpen}
        onClose={handleCloseAlert}
        orderNumber={lastOrder.orderNumber}
        customerName={lastOrder.customerName}
        totalPrice={lastOrder.totalPrice}
      />
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => {
          setCartOpen(false);
          setCheckoutMode(false);
        }}
        onCheckout={() => setCheckoutMode(true)}
        checkoutMode={checkoutMode}
        setCheckoutMode={setCheckoutMode}
        formData={formData}
        onFormChange={setFormData}
        onSubmitOrder={handleSubmitOrder}
      />

      <header className="px-8 py-4 backdrop-blur-lg fixed w-screen flex flex-row justify-between gap-5 items-center z-10">
        <div className="flex flex-row gap-5 items-center">
          <img src="/lslogo.svg" className="h-15 w-auto" alt="Ла Скарпетта" />
          <span className="border-l h-15 border-black border-dashed"></span>
          <SectionLink selected={true} href="#pizza">Пицца</SectionLink>
          <SectionLink selected={false} href="#brusketta">Брускетты</SectionLink>
          <SectionLink selected={false} href="#pasta">Паста и ризотто</SectionLink>
          <SectionLink selected={false} href="#burger">Бургеры</SectionLink>
          <SectionLink selected={false} href="#beverages">Напитки</SectionLink>
        </div>
        
        <Button onClick={() => setCartOpen(true)}>
          <ShoppingCart className="w-6 h-6" />
          Корзина 
          <span className="h-3 border-white border-r border-dashed mr-1"></span> 
          <div className="bg-white px-1 rounded-md text-black">
            {totalItems}
          </div>
        </Button>
      </header>

      <main className="pt-16">
        <Section id="pizza">
          <SortList list={["По популярности", "Подешевле", "Подороже"]} active={0} />
          <h1 className="pb-10">Пицца</h1>
          <div className="grid grid-cols-4 gap-5">
            {dishesLoading ? (
              <p>Загружаю меню...</p>
            ) : (
              dishes.map((dish) => (
                <ProductCard
                  key={dish.id}
                  imgSrc={dish.image ?? "/file.svg"}
                  name={dish.name}
                  dishId={dish.id}
                  price={dish.price}
                />
              ))
            )}
          </div>
        </Section>
      </main>
    </>
  );
}