import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User as UserIcon,
  Coins,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { api } from "../api/client";
import { OrderOut } from "../types";

export const ProfilePage: React.FC = () => {
  const { user } = useStore();
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await api.get<OrderOut[]>("/orders/my");
        setOrders(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (user) loadOrders();
  }, [user]);

  if (!user) return null;

  const statusMap = {
    PENDING: {
      label: "Ожидает сборки",
      color: "text-amber-400 bg-amber-500/15 border-amber-500/30",
      icon: Clock,
    },
    READY: {
      label: "Готов к выдаче",
      color: "text-[#76B900] bg-[#76B900]/15 border-[#76B900]/30",
      icon: Package,
    },
    COMPLETED: {
      label: "Выдан",
      color: "text-gray-300 bg-gray-500/15 border-gray-500/30",
      icon: CheckCircle2,
    },
    CANCELLED: {
      label: "Отменен",
      color: "text-red-400 bg-red-500/15 border-red-500/30",
      icon: XCircle,
    },
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Карточка профиля */}
      <div className="bg-[#141414] border border-[#262626] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#76B900]/15 border border-[#76B900] flex items-center justify-center shadow-nv-glow">
            <UserIcon className="w-8 h-8 text-[#76B900]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-white">
                {user.username}
              </h1>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#262626] text-gray-300 uppercase">
                {user.role === "admin" ? "АДМИНИСТРАТОР" : "РЕЗИДЕНТ DEV"}
              </span>
            </div>
            <p className="text-sm text-gray-400 font-mono">{user.email}</p>
          </div>
        </div>

        <div className="bg-black border border-[#76B900]/40 rounded-xl px-5 py-3 flex items-center gap-3">
          <Coins className="w-6 h-6 text-[#76B900]" />
          <div>
            <div className="text-[10px] font-mono text-gray-400">
              БАЛАНС ХМЕЛЬ-КОИНОВ
            </div>
            <div className="text-xl font-black font-mono text-[#76B900]">
              {user.bonus_points} HC
            </div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-black uppercase mb-4">
          История бронирований ({orders.length})
        </h2>
        {loading ? (
          <p className="font-mono text-sm text-gray-400">
            Загрузка истории заказов...
          </p>
        ) : orders.length === 0 ? (
          <div className="bg-[#141414] border border-[#262626] rounded-2xl p-10 text-center text-gray-500">
            У вас пока нет оформленных заказов. Самое время забронировать свежий
            релиз!
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, idx) => {
              const st = statusMap[order.status];
              const Icon = st.icon;
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-[#141414] border border-[#262626] rounded-2xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#262626]">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-lg font-black text-[#76B900]">
                        {order.order_code}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded border ${st.color}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {st.label}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-gray-400">
                      Самовывоз:{" "}
                      <span className="text-white">{order.pickup_time}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between text-sm"
                      >
                        <span className="text-gray-300">
                          <span className="font-mono text-xs text-[#76B900] mr-2">
                            [{item.beer_series}]
                          </span>
                          {item.beer_name} ({item.volume_l.toFixed(1)} л) ×{" "}
                          {item.quantity}
                        </span>
                        <span className="font-mono text-gray-400">
                          {item.unit_price * item.quantity} ₽
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-[#262626] font-mono">
                    <span className="text-xs text-gray-500">
                      Создан:{" "}
                      {new Date(order.created_at).toLocaleString("ru-RU")}
                    </span>
                    <span className="text-base font-black text-white">
                      Итого: {order.total_price} ₽
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
