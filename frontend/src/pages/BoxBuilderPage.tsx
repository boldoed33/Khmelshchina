import React, { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Plus, Trash2, ShoppingBag, Sparkles } from "lucide-react";
import { Beer } from "../types";
import { useStore } from "../store/useStore";

interface BoxBuilderPageProps {
  beers: Beer[];
}

export const BoxBuilderPage: React.FC<BoxBuilderPageProps> = ({ beers }) => {
  const { addToCart, setIsCartOpen } = useStore();
  const [boxSize, setBoxSize] = useState<4 | 6>(4);
  const [slots, setSlots] = useState<(Beer | null)[]>([null, null, null, null]);

  const handleSizeChange = (newSize: 4 | 6) => {
    setBoxSize(newSize);
    setSlots((prev) => {
      if (newSize === 4) return prev.slice(0, 4);
      return [...prev, null, null].slice(0, 6);
    });
  };

  const addBeerToSlot = (beer: Beer) => {
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const updated = [...slots];
    updated[emptyIdx] = beer;
    setSlots(updated);
  };

  const removeSlot = (idx: number) => {
    const updated = [...slots];
    updated[idx] = null;
    setSlots(updated);
  };

  const filledBeers = slots.filter((s): s is Beer => s !== null);
  const isComplete = filledBeers.length === boxSize;

  const avgAbv = filledBeers.length
    ? (
        filledBeers.reduce((acc, b) => acc + b.abv, 0) / filledBeers.length
      ).toFixed(1)
    : "0.0";
  const avgIbu = filledBeers.length
    ? Math.round(
        filledBeers.reduce((acc, b) => acc + b.ibu, 0) / filledBeers.length,
      )
    : 0;
  const rawPrice = filledBeers.reduce(
    (acc, b) => acc + Math.round(b.price_per_liter * 0.5),
    0,
  );
  const finalPrice = isComplete ? Math.round(rawPrice * 0.9) : rawPrice;

  const handleSendBoxToCart = () => {
    filledBeers.forEach((b) => addToCart(b, 0.5));
    setIsCartOpen(true);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-[#76B900] font-mono text-xs font-bold uppercase mb-1">
            <Cpu className="w-4 h-4" />
            КОНФИГУРАТОР ДЕГУСТАЦИОННОЙ СИСТЕМЫ
          </div>
          <h1 className="text-3xl font-black uppercase">
            Сборка кастомного бокса (по 0.5 л)
          </h1>
        </div>

        <div className="flex gap-2 bg-[#141414] p-1.5 rounded-xl border border-[#262626]">
          {[4, 6].map((size) => (
            <button
              key={size}
              onClick={() => handleSizeChange(size as 4 | 6)}
              className={`px-4 py-2 rounded-lg font-mono text-xs font-bold transition-all ${
                boxSize === size
                  ? "bg-[#76B900] text-black"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Корпус на {size} слота (-10%)
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#141414] border border-[#262626] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs text-gray-400 uppercase">
                УСТАНОВЛЕННЫЕ МОДУЛИ: {filledBeers.length} / {boxSize}
              </span>
              {isComplete && (
                <span className="text-xs font-mono font-bold text-[#76B900] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> СКИДКА 10% АКТИВНА
                </span>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {slots.map((slotBeer, idx) => (
                <div
                  key={idx}
                  className={`h-28 rounded-xl border-2 border-dashed p-4 flex items-center justify-between transition-all ${
                    slotBeer
                      ? "bg-black border-[#76B900] shadow-nv-glow"
                      : "bg-black/40 border-[#262626]"
                  }`}
                >
                  {slotBeer ? (
                    <>
                      <div className="min-w-0 pr-2">
                        <div className="text-[10px] font-mono font-bold text-[#76B900]">
                          СЛОТ {idx + 1} • {slotBeer.series}
                        </div>
                        <div className="font-bold text-sm text-white truncate">
                          {slotBeer.name}
                        </div>
                        <div className="text-xs font-mono text-gray-400 mt-1">
                          0.5 л • {Math.round(slotBeer.price_per_liter * 0.5)} ₽
                        </div>
                      </div>
                      <button
                        onClick={() => removeSlot(idx)}
                        className="p-2 rounded-lg bg-[#1A1A1A] text-gray-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full text-center font-mono text-xs text-gray-500">
                      [ ПУСТОЙ СЛОТ {idx + 1} ]
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-[#262626] font-mono">
              <div>
                <div className="text-[10px] text-gray-500">
                  СРЕДНЯЯ КРЕПОСТЬ
                </div>
                <div className="text-xl font-black text-white">
                  {avgAbv}% ABV
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500">СРЕДНЯЯ ГОРЕЧЬ</div>
                <div className="text-xl font-black text-[#76B900]">
                  {avgIbu} IBU
                </div>
              </div>
              <div>
                <div className="text-[10px] text-gray-500">ИТОГО ЗА БОКС</div>
                <div className="text-xl font-black text-white">
                  {isComplete && (
                    <span className="text-xs text-gray-500 line-through mr-1.5">
                      {rawPrice}
                    </span>
                  )}
                  {finalPrice} ₽
                </div>
              </div>
            </div>

            <button
              disabled={filledBeers.length === 0}
              onClick={handleSendBoxToCart}
              className="w-full mt-6 py-3.5 rounded-xl bg-[#76B900] hover:bg-[#8AD400] disabled:opacity-40 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-nv-glow transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              Отправить сборку в бронь
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-mono text-xs text-gray-400 uppercase mb-2">
            ДОСТУПНЫЕ РЕЛИЗЫ (КЛИКНИТЕ ДЛЯ ДОБАВЛЕНИЯ В СЛОТ):
          </h3>
          {beers.map((beer) => (
            <motion.div
              key={beer.id}
              whileHover={{ x: 4 }}
              className="bg-[#141414] border border-[#262626] hover:border-[#76B900] rounded-xl p-4 flex items-center justify-between gap-3"
            >
              <div>
                <span className="text-[10px] font-mono font-bold text-[#76B900]">
                  {beer.series} • ABV {beer.abv}% • IBU {beer.ibu}
                </span>
                <h4 className="font-bold text-sm text-white">{beer.name}</h4>
                <span className="text-xs font-mono text-gray-400">
                  {Math.round(beer.price_per_liter * 0.5)} ₽ за 0.5 л
                </span>
              </div>
              <button
                disabled={isComplete}
                onClick={() => addBeerToSlot(beer)}
                className="px-3 py-2 rounded-lg bg-[#76B900]/15 hover:bg-[#76B900] disabled:opacity-30 text-[#76B900] hover:text-black font-bold text-xs flex items-center gap-1 transition-colors"
              >
                <Plus className="w-4 h-4" />В слот
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
