import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { api } from "../api/client";
import { OrderOut } from "../types";

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    user,
    refreshUser,
  } = useStore();
  const [name, setName] = useState(user?.username || "");
  const [phone, setPhone] = useState("");
  const [pickupTime, setPickupTime] = useState("Сегодня, 19:00");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<OrderOut | null>(null);

  const totalBottles = cart.reduce((acc, item) => acc + item.quantity, 0);
  const rawTotal = cart.reduce(
    (acc, item) =>
      acc +
      Math.round(item.beer.price_per_liter * item.volume_l) * item.quantity,
    0,
  );
  const hasDiscount = totalBottles >= 4;
  const finalTotal = hasDiscount ? Math.round(rawTotal * 0.9) : rawTotal;

  const handlePhoneChange = (raw: string) => {
    let digits = raw.replace(/\D/g, "");
    if (!digits) {
      setPhone("");
      return;
    }
    if (digits[0] === "9") digits = "7" + digits;
    if (digits[0] === "8") digits = "7" + digits.slice(1);
    digits = digits.slice(0, 11);

    let formatted = "+7";
    if (digits.length > 1) formatted += ` (${digits.slice(1, 4)}`;
    if (digits.length >= 4) formatted += `) ${digits.slice(4, 7)}`;
    if (digits.length >= 7) formatted += `-${digits.slice(7, 9)}`;
    if (digits.length >= 9) formatted += `-${digits.slice(9, 11)}`;
    setPhone(formatted);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = (name || user?.username || "").trim();
    if (cleanName.length < 2) {
      setError("Укажите имя (минимум 2 буквы)");
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 11) {
      setError("Введите полный номер телефона из 11 цифр");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customer_name: cleanName,
        customer_phone: phone,
        pickup_time: pickupTime,
        items: cart.map((item) => ({
          beer_id: item.beer.id,
          volume_l: item.volume_l,
          quantity: item.quantity,
        })),
      };
      const res = await api.post<OrderOut>("/orders", payload);
      setCreatedOrder(res.data);
      clearCart();
      await refreshUser();
    } catch (err: any) {
      console.error("Ошибка заказа:", err);
      const detail = err.response?.data?.detail;
      if (typeof detail === "string") {
        setError(detail);
      } else if (Array.isArray(detail) && detail[0]?.msg) {
        setError(detail[0].msg);
      } else {
        setError(`Ошибка: ${err.message || "нет ответа от сервера"}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setCreatedOrder(null);
    setError("");
  };
  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#111111] border-l border-[#262626] z-50 flex flex-col justify-between shadow-2xl"
          >
            <div className="p-5 border-b border-[#262626] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#76B900]" />
                <h2 className="text-lg font-black uppercase tracking-wide text-white">
                  Бронь самовывоза
                </h2>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-lg bg-[#1A1A1A] hover:bg-[#262626] text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {createdOrder ? (
                <div className="bg-[#161616] border border-[#76B900] rounded-2xl p-6 text-center space-y-4 shadow-nv-glow">
                  <CheckCircle2 className="w-14 h-14 text-[#76B900] mx-auto" />
                  <h3 className="text-2xl font-black uppercase text-white">
                    Заказ зарезервирован!
                  </h3>
                  <p className="text-sm text-white">
                    Назовите код брони на стойке выдачи:
                  </p>
                  <div className="py-3 px-6 rounded-xl bg-black border border-[#76B900]/50 font-mono text-3xl font-black text-[#76B900] tracking-widest">
                    {String(createdOrder.order_code || "KHM-0000")}
                  </div>
                  <div className="text-xs font-mono text-white space-y-1 pt-2">
                    <div>
                      Время выдачи:{" "}
                      <span className="font-bold">
                        {String(createdOrder.pickup_time)}
                      </span>
                    </div>
                    <div>
                      К оплате:{" "}
                      <span className="text-[#76B900] font-bold">
                        {Number(createdOrder.total_price)} ₽
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleClose}
                    className="w-full py-3 rounded-xl bg-[#76B900] text-black font-extrabold text-sm uppercase mt-4"
                  >
                    Отлично
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-white py-16">
                  <ShoppingBag className="w-12 h-12 mb-3 opacity-40" />
                  <p className="font-bold text-white">Список брони пуст</p>
                  <p className="text-xs mt-1 max-w-xs text-white">
                    Добавьте сорта из витрины или соберите дегустационный бокс
                    от 4 позиций для скидки 10%.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-[#76B900]/10 border border-[#76B900]/30 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-white">
                      <Sparkles className="w-4 h-4 text-[#76B900]" />
                      {hasDiscount
                        ? "Активирована скидка 10% за бокс!"
                        : `Добавьте еще ${4 - totalBottles} шт. до скидки 10%`}
                    </span>
                    <span className="font-mono font-bold text-[#76B900]">
                      {totalBottles}/4
                    </span>
                  </div>

                  {cart.map((item) => {
                    const itemPrice = Math.round(
                      item.beer.price_per_liter * item.volume_l,
                    );
                    return (
                      <div
                        key={`${item.beer.id}-${item.volume_l}`}
                        className="bg-[#161616] border border-[#262626] rounded-xl p-4 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono font-bold text-[#76B900]">
                            {item.beer.series} • ТАРА {item.volume_l.toFixed(1)}{" "}
                            Л
                          </span>
                          <h4 className="font-bold text-sm text-white truncate">
                            {item.beer.name}
                          </h4>
                          <div className="font-mono text-sm font-bold text-white mt-1">
                            {itemPrice * item.quantity} ₽
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-black border border-[#262626] rounded-lg">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.beer.id, item.volume_l, -1)
                              }
                              className="p-1.5 text-white hover:text-[#76B900]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 font-mono text-xs font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.beer.id, item.volume_l, 1)
                              }
                              className="p-1.5 text-white hover:text-[#76B900]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.beer.id, item.volume_l)
                            }
                            className="p-2 text-white hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <form
                    id="checkout-form"
                    onSubmit={handleCheckout}
                    className="space-y-3 pt-4 border-t border-[#262626]"
                  >
                    <div>
                      <label className="block text-xs font-mono text-white mb-1">
                        ВАШЕ ИМЯ (ТОЛЬКО БУКВЫ)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={name}
                        onChange={(e) =>
                          setName(
                            e.target.value.replace(
                              /[^А-Яа-яЁёA-Za-z\s\-]/g,
                              "",
                            ),
                          )
                        }
                        placeholder="Например, Борис"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-white mb-1">
                        ТЕЛЕФОН (11 ЦИФР)
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="+7 (999) 000-00-00"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono text-white mb-1">
                        ВРЕМЯ САМОВЫВОЗА
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          "Через 30 минут",
                          "Сегодня, 19:00",
                          "Сегодня, 21:00",
                          "Завтра, 18:00",
                        ].map((slot) => (
                          <button
                            type="button"
                            key={slot}
                            onClick={() => setPickupTime(slot)}
                            className={`py-2 px-2 rounded-lg text-xs font-mono border transition-all ${
                              pickupTime === slot
                                ? "bg-[#76B900]/20 border-[#76B900] text-[#76B900] font-bold"
                                : "bg-black border-[#262626] text-white"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                    {error && (
                      <div className="p-2.5 rounded-lg bg-red-500/15 border border-red-500/40 text-xs text-red-400 font-medium">
                        {error}
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>

            {cart.length > 0 && !createdOrder && (
              <div className="p-5 border-t border-[#262626] bg-[#0E0E0E] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white">Итого к оплате:</span>
                  <div className="text-right font-mono">
                    {hasDiscount && (
                      <span className="text-xs text-white/60 line-through mr-2">
                        {rawTotal} ₽
                      </span>
                    )}
                    <span className="text-xl font-black text-[#76B900]">
                      {finalTotal} ₽
                    </span>
                  </div>
                </div>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-[#76B900] hover:bg-[#8AD400] disabled:opacity-50 text-black font-black text-sm uppercase tracking-wider shadow-nv-glow"
                >
                  {loading ? "Резервируем..." : "Забронировать заказ"}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
