import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  PlusCircle,
  RefreshCw,
  PackageCheck,
  Droplets,
} from "lucide-react";
import { Tap, OrderOut, BeerSeries } from "../types";
import { api } from "../api/client";

interface AdminPageProps {
  taps: Tap[];
  onDataChanged: () => void;
}

const makeAutoSlug = (name: string): string => {
  const map: Record<string, string> = {
    а: "a",
    б: "b",
    в: "v",
    г: "g",
    д: "d",
    е: "e",
    ё: "e",
    ж: "zh",
    з: "z",
    и: "i",
    й: "y",
    к: "k",
    л: "l",
    м: "m",
    н: "n",
    о: "o",
    п: "p",
    р: "r",
    с: "s",
    т: "t",
    у: "u",
    ф: "f",
    х: "h",
    ц: "ts",
    ч: "ch",
    ш: "sh",
    щ: "sch",
    ы: "y",
    э: "e",
    ю: "yu",
    я: "ya",
  };
  const translit = name
    .toLowerCase()
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${translit || "release"}-${Date.now().toString().slice(-4)}`;
};

export const AdminPage: React.FC<AdminPageProps> = ({
  taps,
  onDataChanged,
}) => {
  const [subTab, setSubTab] = useState<"taps" | "orders" | "add_beer">("taps");
  const [orders, setOrders] = useState<OrderOut[]>([]);
  const [msg, setMsg] = useState("");

  const [name, setName] = useState("");
  const [series, setSeries] = useState<BeerSeries>("RTX");
  const [style, setStyle] = useState("");
  const [abv, setAbv] = useState("6.5");
  const [ibu, setIbu] = useState("45");
  const [og, setOg] = useState("16");
  const [price, setPrice] = useState("550");
  const [description, setDescription] = useState("");

  const loadOrders = () => {
    api
      .get<OrderOut[]>("/orders/all")
      .then((res) => setOrders(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const showToast = (text: string) => {
    setMsg(text);
    setTimeout(() => setMsg(""), 3000);
  };

  const handleTapAction = async (
    tapNumber: number,
    payload: { status?: string; refill?: boolean },
  ) => {
    await api.patch(`/taps/${tapNumber}`, payload);
    showToast(`Кран ${tapNumber} обновлен`);
    onDataChanged();
  };

  const handleOrderStatus = async (orderId: number, status: string) => {
    await api.patch(`/orders/${orderId}/status`, { status });
    showToast(`Статус заказа обновлен на "${status}"`);
    loadOrders();
  };

  const handleCreateBeer = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post("/beers", {
      name,
      slug: makeAutoSlug(name),
      series,
      style,
      abv: Number(abv),
      ibu: Number(ibu),
      og: Number(og),
      price_per_liter: Number(price),
      description,
      stock_liters: 100,
    });
    showToast(`Новый релиз "${name}" добавлен на витрину!`);
    setName("");
    setStyle("");
    setDescription("");
    onDataChanged();
  };
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#262626] pb-6">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-amber-400" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white">
              Пульт управления Хмельщина
            </h1>
            <p className="text-xs font-mono text-white">
              ПАНЕЛЬ ОПЕРАТОРА ТАПРУМА И СКЛАДА
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 bg-[#141414] p-1.5 rounded-xl border border-[#262626]">
          {[
            { id: "taps", label: "Управление кранами", icon: Droplets },
            {
              id: "orders",
              label: `Заказы (${orders.length})`,
              icon: PackageCheck,
            },
            { id: "add_beer", label: "Добавить сорт", icon: PlusCircle },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() =>
                  setSubTab(t.id as "taps" | "orders" | "add_beer")
                }
                className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                  subTab === t.id
                    ? "bg-amber-400 text-black"
                    : "text-white hover:text-amber-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#76B900]/20 border border-[#76B900] text-[#76B900] text-sm font-bold">
          {msg}
        </div>
      )}

      {subTab === "taps" && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {taps.map((tap) => (
            <div
              key={tap.id}
              className="bg-[#141414] border border-[#262626] rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-white">
                  КРАН {tap.tap_number}
                </span>
                <span className="text-xs font-mono text-[#76B900]">
                  {tap.status}
                </span>
              </div>
              <div className="font-bold text-white">
                {tap.beer?.name || "Пусто"}
              </div>
              <div className="text-xs font-mono text-white">
                Остаток: {tap.remaining_volume_l} / {tap.total_volume_l} л •{" "}
                {tap.temperature_c}°C
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  onClick={() =>
                    handleTapAction(tap.tap_number, { status: "online" })
                  }
                  className="py-2 rounded-lg bg-[#76B900]/20 text-[#76B900] text-xs font-bold hover:bg-[#76B900] hover:text-black transition-colors"
                >
                  В сеть
                </button>
                <button
                  onClick={() =>
                    handleTapAction(tap.tap_number, { status: "cooling" })
                  }
                  className="py-2 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-bold hover:bg-cyan-500 hover:text-black transition-colors"
                >
                  Охлаждение
                </button>
                <button
                  onClick={() =>
                    handleTapAction(tap.tap_number, { status: "offline" })
                  }
                  className="py-2 rounded-lg bg-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500 hover:text-black transition-colors"
                >
                  Отключить
                </button>
              </div>
              <button
                onClick={() =>
                  handleTapAction(tap.tap_number, { refill: true })
                }
                className="w-full py-2.5 rounded-xl bg-black border border-[#262626] hover:border-[#76B900] text-xs font-mono font-bold text-white flex items-center justify-center gap-2 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#76B900]" />
                Подключить полную кегу
              </button>
            </div>
          ))}
        </div>
      )}

      {subTab === "orders" && (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-[#141414] border border-[#262626] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-[#76B900]">
                    {order.order_code}
                  </span>
                  <span className="font-bold text-white">
                    {order.customer_name}
                  </span>
                  <span className="text-xs font-mono text-white">
                    {order.customer_phone}
                  </span>
                </div>
                <div className="text-xs text-white mt-1">
                  Самовывоз: {order.pickup_time} • Сумма:{" "}
                  <strong className="text-white">{order.total_price} ₽</strong>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: "pending", label: "В работе" },
                  { id: "ready", label: "Готов к выдаче" },
                  { id: "completed", label: "Выдан" },
                  { id: "cancelled", label: "Отмена" },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => handleOrderStatus(order.id, st.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      order.status === st.id
                        ? "bg-[#76B900] text-black border-[#76B900]"
                        : "bg-black border-[#262626] text-white hover:border-[#76B900]"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {subTab === "add_beer" && (
        <form
          onSubmit={handleCreateBeer}
          className="max-w-2xl bg-[#141414] border border-[#262626] rounded-2xl p-6 space-y-5"
        >
          <h3 className="font-black uppercase text-white text-lg">
            Регистрация нового сорта в базе
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-white mb-1.5">
                НАЗВАНИЕ СОРТА
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Введите название релиза"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white mb-1.5">
                СТИЛЬ ПИВА
              </label>
              <input
                required
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="Укажите стиль (IPA, Stout, Pilsner)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              ЛИНЕЙКА РЕЛИЗА
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["RTX", "GTX", "DLSS"] as BeerSeries[]).map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setSeries(s)}
                  className={`py-2.5 rounded-xl text-xs font-black border transition-all ${
                    series === s
                      ? "bg-[#76B900] text-black border-[#76B900]"
                      : "bg-black border-[#262626] text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-white mb-1.5">
                КРЕПОСТЬ (%)
              </label>
              <input
                required
                type="number"
                step="0.1"
                value={abv}
                onChange={(e) => setAbv(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white mb-1.5">
                ГОРЕЧЬ (IBU)
              </label>
              <input
                required
                type="number"
                value={ibu}
                onChange={(e) => setIbu(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white mb-1.5">
                ПЛОТНОСТЬ (%)
              </label>
              <input
                required
                type="number"
                step="0.5"
                value={og}
                onChange={(e) => setOg(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white mb-1.5">
                ЦЕНА ЗА 1 Л (₽)
              </label>
              <input
                required
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white mb-1.5">
              ОПИСАНИЕ ВКУСА И АРОМАТА
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Опишите вкусовой профиль и хмелевую композицию"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#76B900] hover:bg-[#8AD400] text-black font-black text-sm uppercase shadow-nv-glow"
          >
            Добавить релиз на витрину
          </button>
        </form>
      )}
    </div>
  );
};
