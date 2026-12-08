import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Thermometer,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Snowflake,
} from "lucide-react";
import { Tap, Beer } from "../types";

interface TapTelemetryProps {
  taps: Tap[];
  beers: Beer[];
  onQuickAdd: (beer: Beer) => void;
  onOpenDetails: (beer: Beer) => void;
}

export const TapTelemetry: React.FC<TapTelemetryProps> = ({
  taps,
  beers,
  onQuickAdd,
  onOpenDetails,
}) => {
  const getStatusBadge = (rawStatus: string) => {
    const status = (rawStatus || "").toLowerCase();
    if (status === "online") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#76B900] bg-[#76B900]/15 px-2.5 py-0.5 rounded-full border border-[#76B900]/40">
          <CheckCircle2 className="w-3.5 h-3.5" /> В СЕТИ
        </span>
      );
    }
    if (status === "cooling") {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400 bg-cyan-500/15 px-2.5 py-0.5 rounded-full border border-cyan-500/40">
          <Snowflake className="w-3.5 h-3.5 animate-spin" /> ОХЛАЖДЕНИЕ
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-red-400 bg-red-500/15 px-2.5 py-0.5 rounded-full border border-red-500/40">
        <AlertTriangle className="w-3.5 h-3.5" /> ОТКЛЮЧЕН
      </span>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-[#76B900] font-mono text-xs font-bold uppercase mb-1">
            <Activity className="w-4 h-4" />
            МОНИТОРИНГ В РЕАЛЬНОМ ВРЕМЕНИ
          </div>
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
            Телеметрия розлива на кранах
          </h2>
        </div>
        <p className="text-xs font-mono text-white">
          ДАННЫЕ С ДАТЧИКОВ КЕГ • ОБНОВЛЕНО СЕЙЧАС
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {taps.map((tap, idx) => {
          const beer = tap.beer || beers.find((b) => b.id === tap.beer_id);
          const percent = Math.min(
            100,
            Math.max(
              0,
              Math.round((tap.remaining_volume_l / tap.total_volume_l) * 100),
            ),
          );
          const isLow = percent < 20;
          const isOnline = (tap.status || "").toLowerCase() === "online";
          const canPour = isOnline && tap.remaining_volume_l >= 1 && beer;

          return (
            <motion.div
              key={tap.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className={`bg-[#141414] border rounded-2xl p-5 flex flex-col justify-between transition-all ${
                isOnline
                  ? "border-[#262626] hover:border-[#76B900]/60"
                  : "border-[#262626] opacity-75"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-extrabold text-white tracking-wide">
                    КРАН {tap.tap_number}
                  </span>
                  {getStatusBadge(tap.status)}
                </div>

                <div
                  onClick={() => beer && onOpenDetails(beer)}
                  className={beer ? "cursor-pointer group" : ""}
                >
                  <div className="text-xs font-mono text-white mb-0.5">
                    СЕРИЯ {beer?.series || "N/A"} •{" "}
                    {beer?.style || "Сорт не подключен"}
                  </div>
                  <h3 className="text-lg font-extrabold text-white group-hover:text-[#76B900] transition-colors truncate mb-4">
                    {beer?.name || "Свободная линия"}
                  </h3>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1.5">
                    <span className="text-white">Остаток в кеге:</span>
                    <span
                      className={
                        isLow
                          ? "text-amber-400 font-bold"
                          : "text-white font-bold"
                      }
                    >
                      {tap.remaining_volume_l} / {tap.total_volume_l} л (
                      {percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-black rounded-full overflow-hidden border border-[#262626]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className={`h-full rounded-full ${
                        isLow
                          ? "bg-gradient-to-r from-red-500 to-amber-400"
                          : "bg-gradient-to-r from-[#4B7700] to-[#76B900] shadow-nv-glow"
                      }`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#262626]">
                  <div className="flex items-center gap-3 text-xs font-mono text-white">
                    <span className="flex items-center gap-1">
                      <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
                      {tap.temperature_c}°C
                    </span>
                    {beer && <span>ABV {beer.abv}%</span>}
                  </div>

                  <button
                    disabled={!canPour}
                    onClick={() => beer && onQuickAdd(beer)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all ${
                      canPour
                        ? "bg-[#76B900]/15 text-[#76B900] border border-[#76B900]/50 hover:bg-[#76B900] hover:text-black"
                        : "bg-black text-white/40 border border-[#262626] cursor-not-allowed"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    1.0 л • {beer?.price_per_liter || 0} ₽
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
