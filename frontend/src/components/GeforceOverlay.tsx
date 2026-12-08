import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Gauge, Thermometer, Droplets, Cpu } from "lucide-react";
import { Tap } from "../types";

interface GeforceOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
  taps: Tap[];
  ocMode: boolean;
  setOcMode: (val: boolean) => void;
}

export const GeforceOverlay: React.FC<GeforceOverlayProps> = ({
  isOpen,
  onClose,
  onToggle,
  taps,
  ocMode,
  setOcMode,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.altKey &&
        (e.key.toLowerCase() === "z" || e.key.toLowerCase() === "я")
      ) {
        e.preventDefault();
        onToggle();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onToggle]);

  const totalRemaining = taps
    .reduce((acc, t) => acc + t.remaining_volume_l, 0)
    .toFixed(1);
  const totalCapacity = taps
    .reduce((acc, t) => acc + t.total_volume_l, 0)
    .toFixed(1);
  const avgTemp = taps.length
    ? (taps.reduce((acc, t) => acc + t.temperature_c, 0) / taps.length).toFixed(
        1,
      )
    : "4.5";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative z-10 w-full max-w-xl bg-[#111111]/95 border-2 border-[#76B900] rounded-2xl p-6 shadow-nv-glow-strong space-y-6"
          >
            <div className="flex items-center justify-between border-b border-[#262626] pb-4">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-6 h-6 text-[#76B900]" />
                <div>
                  <h2 className="font-display text-lg font-black uppercase text-white">
                    KHMELSHCHINA OVERLAY
                  </h2>
                  <p className="text-xs text-white">
                    Системный мониторинг варочного ядра • Alt + Z
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg bg-[#1A1A1A] hover:bg-[#262626] text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-black border border-[#262626] rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-white mb-1">
                  <Droplets className="w-3.5 h-3.5 text-[#76B900]" /> Объем в
                  сети
                </div>
                <div className="text-xl font-black text-[#76B900]">
                  {totalRemaining} л
                </div>
                <div className="text-[11px] text-white">
                  из {totalCapacity} л
                </div>
              </div>

              <div className="bg-black border border-[#262626] rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-white mb-1">
                  <Thermometer className="w-3.5 h-3.5 text-cyan-400" />{" "}
                  Охлаждение
                </div>
                <div className="text-xl font-black text-white">{avgTemp}°C</div>
                <div className="text-[11px] text-white">Стабильный контур</div>
              </div>

              <div className="bg-black border border-[#262626] rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-white mb-1">
                  <Gauge className="w-3.5 h-3.5 text-[#76B900]" /> Поток данных
                </div>
                <div className="text-xl font-black text-white">
                  {ocMode ? "144 FPS" : "60 FPS"}
                </div>
                <div className="text-[11px] text-[#76B900]">
                  {ocMode ? "РАЗГОН OC" : "ШТАТНЫЙ"}
                </div>
              </div>
            </div>

            {/* Переключатель режима разгона OC Mode */}
            <div className="bg-black border border-[#262626] rounded-xl p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-sm text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#76B900]" />
                  Экстремальный разгон (OC Mode)
                </div>
                <p className="text-xs text-white mt-0.5">
                  Ускоряет импульсы платы в 2.5 раза и усиливает неоновую
                  подсветку интерфейса.
                </p>
              </div>
              <button
                onClick={() => setOcMode(!ocMode)}
                className={`px-4 py-2.5 rounded-xl font-extrabold text-xs uppercase transition-all shrink-0 ${
                  ocMode
                    ? "bg-[#76B900] text-black shadow-nv-glow"
                    : "bg-[#1A1A1A] text-white border border-[#262626] hover:border-[#76B900]"
                }`}
              >
                {ocMode ? "Включен" : "Активировать"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
