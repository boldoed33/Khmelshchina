import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Coins, Sparkles, Trophy, Play } from "lucide-react";
import { useStore } from "../store/useStore";
import { api } from "../api/client";

interface SlotsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type SymbolId = "HOP" | "MUG" | "FAN" | "DLSS" | "RTX";

interface SlotSymbol {
  id: SymbolId;
  label: string;
}

const SYMBOLS: SlotSymbol[] = [
  { id: "HOP", label: "ХМЕЛЬ" },
  { id: "MUG", label: "ПИНТА" },
  { id: "FAN", label: "КУЛЕР" },
  { id: "DLSS", label: "DLSS" },
  { id: "RTX", label: "RTX 4090" },
];

const SymbolArt: React.FC<{ id: SymbolId }> = ({ id }) => {
  switch (id) {
    case "HOP":
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 drop-shadow-[0_0_8px_rgba(118,185,0,0.6)]"
        >
          <path
            d="M32 10 C22 18, 16 30, 20 44 C24 52, 40 52, 44 44 C48 30, 42 18, 32 10 Z"
            fill="#76B900"
            fillOpacity="0.25"
            stroke="#76B900"
            strokeWidth="2.5"
          />
          <path
            d="M22 26 Q32 32 42 26 M20 36 Q32 43 44 36 M32 10 L32 50"
            stroke="#8AD400"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      );
    case "MUG":
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]"
        >
          <rect
            x="16"
            y="20"
            width="24"
            height="32"
            rx="4"
            fill="#FACC15"
            fillOpacity="0.2"
            stroke="#FACC15"
            strokeWidth="2.5"
          />
          <path
            d="M40 25 H47 C50 25 51 28 51 31 V41 C51 44 50 47 47 47 H40"
            fill="none"
            stroke="#FACC15"
            strokeWidth="2.5"
          />
          <path
            d="M14 20 C14 14 22 12 28 15 C34 12 42 14 42 20 Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "FAN":
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]"
        >
          <circle
            cx="32"
            cy="32"
            r="20"
            fill="#38BDF8"
            fillOpacity="0.15"
            stroke="#38BDF8"
            strokeWidth="2.5"
          />
          <circle cx="32" cy="32" r="5" fill="#38BDF8" />
          <path
            d="M32 14 C38 18 40 24 35 28 M50 32 C46 38 40 40 36 35 M32 50 C26 46 24 40 29 36 M14 32 C18 26 24 24 28 29"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case "DLSS":
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 drop-shadow-[0_0_10px_rgba(168,85,247,0.7)]"
        >
          <polygon
            points="36,10 18,35 31,35 27,54 46,29 33,29"
            fill="#A855F7"
            fillOpacity="0.3"
            stroke="#C084FC"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "RTX":
      return (
        <svg
          viewBox="0 0 64 64"
          className="w-11 h-11 drop-shadow-[0_0_12px_rgba(118,185,0,0.9)]"
        >
          <rect
            x="8"
            y="18"
            width="48"
            height="28"
            rx="5"
            fill="#76B900"
            fillOpacity="0.25"
            stroke="#76B900"
            strokeWidth="2.5"
          />
          <circle
            cx="23"
            cy="32"
            r="8"
            fill="none"
            stroke="#8AD400"
            strokeWidth="2"
          />
          <circle
            cx="41"
            cy="32"
            r="8"
            fill="none"
            stroke="#8AD400"
            strokeWidth="2"
          />
          <line
            x1="14"
            y1="46"
            x2="26"
            y2="46"
            stroke="#FFFFFF"
            strokeWidth="3"
          />
        </svg>
      );
  }
};

const randomSymbol = () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
const generateGrid = () =>
  Array.from({ length: 3 }, () => Array.from({ length: 5 }, randomSymbol));
export const SlotsModal: React.FC<SlotsModalProps> = ({ isOpen, onClose }) => {
  const { user, refreshUser, setIsAuthOpen } = useStore();
  const [grid, setGrid] = useState<SlotSymbol[][]>(generateGrid);
  const [reelStrips, setReelStrips] = useState<SlotSymbol[][]>([]);
  const [bet, setBet] = useState<number>(10);
  const [spinning, setSpinning] = useState(false);
  const [winAmount, setWinAmount] = useState<number>(0);
  const [winCells, setWinCells] = useState<string[]>([]);
  const [coupon, setCoupon] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleSpin = async () => {
    if (!user) {
      onClose();
      setIsAuthOpen(true);
      return;
    }
    if (user.bonus_points < bet) {
      setError("Недостаточно Хмель-коинов для ставки");
      return;
    }

    setError("");
    setWinAmount(0);
    setWinCells([]);
    setCoupon(null);

    try {
      const res = await api.post("/auth/spin", { bet });
      const serverGrid: SlotSymbol[][] = res.data.grid.map((row: any[]) =>
        row.map((cell) => SYMBOLS.find((s) => s.id === cell.id) || SYMBOLS[0]),
      );

      const strips = Array.from({ length: 5 }, (_, colIdx) => {
        const filler = Array.from({ length: 14 + colIdx * 3 }, randomSymbol);
        return [
          ...filler,
          serverGrid[0][colIdx],
          serverGrid[1][colIdx],
          serverGrid[2][colIdx],
        ];
      });

      setReelStrips(strips);
      setSpinning(true);

      setTimeout(async () => {
        setGrid(serverGrid);
        setSpinning(false);
        setWinAmount(res.data.win_amount);
        setWinCells(res.data.win_cells);
        if (res.data.coupon) setCoupon(res.data.coupon);
        await refreshUser();
      }, 1550);
    } catch (e: any) {
      setError(e.response?.data?.detail || "Ошибка связи с сервером");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {winAmount > 0 && !spinning && (
            <motion.div
              key={`lightning-${winAmount}-${coupon}`}
              initial={{ opacity: 1 }}
              animate={{ opacity: [1, 0.85, 1, 0] }}
              transition={{ duration: 0.95, ease: "easeOut" }}
              className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-around bg-[#76B900]/15"
            >
              {[
                "M 120 0 L 70 320 L 140 340 L 60 720 L 150 740 L 80 1080",
                "M 150 0 L 210 280 L 130 310 L 200 680 L 120 710 L 180 1080",
                "M 180 0 L 110 350 L 190 380 L 100 750 L 170 780 L 110 1080",
              ].map((pathD, idx) => (
                <svg
                  key={idx}
                  viewBox="0 0 300 1080"
                  className="h-full w-1/3 overflow-visible"
                >
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.25, delay: idx * 0.08 }}
                    className="drop-shadow-[0_0_25px_#76B900]"
                  />
                  <motion.path
                    d={pathD}
                    fill="none"
                    stroke="#76B900"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.8 }}
                    animate={{ pathLength: 1, opacity: 0 }}
                    transition={{ duration: 0.65, delay: idx * 0.08 }}
                  />
                </svg>
              ))}
            </motion.div>
          )}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={
              winAmount > 0 && !spinning
                ? { scale: 1, opacity: 1, x: [0, -8, 8, -5, 5, 0] }
                : { scale: 1, opacity: 1, x: 0 }
            }
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 w-full max-w-2xl bg-[#111111] border-2 border-[#76B900] rounded-3xl p-6 shadow-nv-glow-strong space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#262626] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg sm:text-xl font-black uppercase text-white">
                    RTX SLOTS <span className="text-[#76B900]">5×3</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#76B900]/20 text-[#76B900] text-xs font-bold">
                    ХМЕЛЬ-КАЗИНО
                  </span>
                </div>
                <p className="text-xs text-white mt-0.5">
                  Собирай от 3 символов в ряд слева направо и выигрывай купоны
                  на закуски
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-[#1A1A1A] hover:bg-[#262626] text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-black border border-[#262626] rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs text-white flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-[#76B900]" /> Ваш баланс:
                </span>
                <span className="text-lg font-black text-[#76B900]">
                  {user ? `${user.bonus_points} HC` : "Войдите"}
                </span>
              </div>
              <div className="bg-black border border-[#262626] rounded-xl p-3 flex items-center justify-between">
                <span className="text-xs text-white flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-400" /> Выигрыш:
                </span>
                <span
                  className={`text-lg font-black ${winAmount > 0 ? "text-[#76B900]" : "text-white"}`}
                >
                  {winAmount > 0 ? `+${winAmount} HC` : "0 HC"}
                </span>
              </div>
            </div>

            <div className="bg-black border-2 border-[#262626] rounded-2xl p-3 sm:p-4 grid grid-cols-5 gap-2 sm:gap-3">
              {[0, 1, 2, 3, 4].map((colIdx) => (
                <div
                  key={colIdx}
                  className="h-[316px] overflow-hidden rounded-xl bg-[#0A0A0A] border border-[#262626]/70"
                >
                  {spinning && reelStrips[colIdx] ? (
                    <motion.div
                      initial={{ y: 0 }}
                      animate={{ y: -(reelStrips[colIdx].length - 3) * 106 }}
                      transition={{
                        duration: 0.9 + colIdx * 0.15,
                        ease: [0.15, 0.85, 0.25, 1],
                      }}
                      className="flex flex-col gap-[10px] p-1"
                    >
                      {reelStrips[colIdx].map((sym, idx) => (
                        <div
                          key={idx}
                          className="h-[96px] shrink-0 rounded-xl bg-[#141414] border border-[#262626] flex flex-col items-center justify-center"
                        >
                          <SymbolArt id={sym.id} />
                          <span className="text-[10px] font-bold text-white mt-1">
                            {sym.label}
                          </span>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="flex flex-col gap-[10px] p-1">
                      {[0, 1, 2].map((rowIdx) => {
                        const cell = grid[rowIdx][colIdx];
                        const isWin = winCells.includes(`${rowIdx}-${colIdx}`);
                        return (
                          <motion.div
                            key={`${rowIdx}-${colIdx}`}
                            animate={isWin ? { scale: [1, 1.06, 1] } : {}}
                            transition={{
                              repeat: isWin ? Infinity : 0,
                              duration: 0.7,
                            }}
                            className={`h-[96px] shrink-0 rounded-xl border flex flex-col items-center justify-center transition-all ${
                              isWin
                                ? "bg-[#76B900]/20 border-[#76B900] shadow-nv-glow"
                                : "bg-[#141414] border-[#262626]"
                            }`}
                          >
                            <SymbolArt id={cell.id} />
                            <span className="text-[10px] font-bold text-white mt-1">
                              {cell.label}
                            </span>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {coupon && (
              <div className="p-3.5 rounded-xl bg-[#76B900]/15 border border-[#76B900] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-white">
                  <Sparkles className="w-5 h-5 text-[#76B900] shrink-0" />
                  <span>
                    Джекпот! Ваш промокод на бесплатные гренки к заказу:
                  </span>
                </div>
                <span className="px-3 py-1 rounded-lg bg-black border border-[#76B900] font-bold text-xs text-[#76B900] shrink-0">
                  {coupon}
                </span>
              </div>
            )}

            {error && (
              <p className="text-xs text-red-400 font-semibold text-center">
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white font-bold">СТАВКА:</span>
                {[10, 25, 50, 100].map((val) => (
                  <button
                    key={val}
                    disabled={spinning}
                    onClick={() => setBet(val)}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-all ${
                      bet === val
                        ? "bg-[#76B900] text-black border-[#76B900]"
                        : "bg-black text-white border-[#262626] hover:border-[#76B900]"
                    }`}
                  >
                    {val} HC
                  </button>
                ))}
              </div>

              <motion.button
                whileTap={{ scale: 0.94 }}
                disabled={spinning}
                onClick={handleSpin}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#76B900] hover:bg-[#8AD400] disabled:opacity-50 text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-nv-glow"
              >
                <Play className="w-4 h-4 fill-black" />
                {spinning ? "Крутим..." : `Крутить (${bet} HC)`}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
