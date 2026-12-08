import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, RefreshCw, Droplets, X } from "lucide-react";
import { Tap } from "../types";

interface ToastEvent {
  id: string;
  title: string;
  text: string;
  type: "pour" | "refill";
}

interface LiveToastsProps {
  taps: Tap[];
}

export const LiveToasts: React.FC<LiveToastsProps> = ({ taps }) => {
  const [toasts, setToasts] = useState<ToastEvent[]>([]);
  const prevTapsRef = useRef<Record<number, number>>({});

  useEffect(() => {
    if (!taps.length) return;

    // При первой загрузке просто запоминаем начальные остатки
    if (Object.keys(prevTapsRef.current).length === 0) {
      taps.forEach((t) => {
        prevTapsRef.current[t.tap_number] = t.remaining_volume_l;
      });
      return;
    }

    taps.forEach((tap) => {
      const prevVol = prevTapsRef.current[tap.tap_number];
      const currVol = tap.remaining_volume_l;

      if (prevVol !== undefined && prevVol !== currVol && tap.beer) {
        const diff = +(currVol - prevVol).toFixed(1);
        const isRefill = diff > 0;
        const newToast: ToastEvent = {
          id: `${tap.tap_number}-${Date.now()}-${Math.random()}`,
          title: isRefill
            ? `Кран ${tap.tap_number}: новая кега`
            : `Кран ${tap.tap_number}: розлив ${Math.abs(diff)} л`,
          text: isRefill
            ? `Подключена полная кега «${tap.beer.name}» (${currVol} л)`
            : `${tap.beer.name} • Остаток в кеге: ${currVol} л`,
          type: isRefill ? "refill" : "pour",
        };

        setToasts((prev) => [newToast, ...prev].slice(0, 3));

        setTimeout(() => {
          setToasts((prev) => prev.filter((item) => item.id !== newToast.id));
        }, 4500);
      }

      prevTapsRef.current[tap.tap_number] = currVol;
    });
  }, [taps]);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5 w-80 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            className="pointer-events-auto bg-[#121212]/95 backdrop-blur-md border border-[#76B900]/60 rounded-xl p-3.5 shadow-nv-glow flex items-start gap-3"
          >
            <div className="p-2 rounded-lg bg-[#76B900]/15 text-[#76B900] shrink-0 mt-0.5">
              {toast.type === "refill" ? (
                <RefreshCw className="w-4 h-4" />
              ) : (
                <Droplets className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#76B900] uppercase">
                <Activity className="w-3 h-3" />
                {toast.title}
              </div>
              <p className="text-xs text-white mt-0.5 leading-snug">
                {toast.text}
              </p>
            </div>
            <button
              onClick={() =>
                setToasts((prev) => prev.filter((i) => i.id !== toast.id))
              }
              className="text-white/70 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
