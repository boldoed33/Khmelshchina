import React from "react";
import { motion } from "framer-motion";
import { Zap, Cpu, ArrowDown } from "lucide-react";
import { PromoPopup } from "./PromoPopup";

interface HeroSectionProps {
  onExploreClick: () => void;
  onBuilderClick: () => void;
  ocMode?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreClick,
  onBuilderClick,
  ocMode = false,
}) => {
  return (
    <section className="relative overflow-hidden border-b border-[#262626] py-14 md:py-20">
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px] pointer-events-none transition-all duration-700 ${
          ocMode
            ? "w-[750px] h-[750px] bg-[#76B900]/30"
            : "w-[550px] h-[550px] bg-[#76B900]/15"
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 grid lg:grid-cols-12 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#76B900]/10 border border-[#76B900]/40 text-[#76B900] text-xs font-mono font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#76B900] animate-ping" />
            {ocMode
              ? "АКТИВИРОВАН ЭКСТРЕМАЛЬНЫЙ РАЗГОН ЯДРА"
              : "АРХИТЕКТУРА ХМЕЛЯ НОВОГО ПОКОЛЕНИЯ"}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight uppercase leading-[1.12]">
            КРАФТ С{" "}
            <span className="text-[#76B900] drop-shadow-[0_0_15px_rgba(118,185,0,0.4)]">
              ТРАССИРОВКОЙ
            </span>{" "}
            ВКУСА
          </h1>

          <p className="text-white text-lg max-w-2xl leading-relaxed">
            Первая высокотехнологичная крафтовая пивоварня. Контролируем
            температуру брожения с точностью до 0.1°C, разгоняем плотность
            сортов линейки <strong className="text-white">RTX</strong> и убираем
            утренние лаги с помощью <strong className="text-white">DLSS</strong>
            .
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onExploreClick}
              className="px-6 py-3.5 rounded-xl bg-[#76B900] hover:bg-[#8AD400] text-black font-extrabold text-sm uppercase tracking-wider flex items-center gap-2 shadow-nv-glow transition-all"
            >
              <Zap className="w-4 h-4" />
              Выбрать релиз
              <ArrowDown className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onBuilderClick}
              className="px-6 py-3.5 rounded-xl bg-[#141414] hover:bg-[#1E1E1E] border border-[#262626] hover:border-[#76B900] text-white font-bold text-sm uppercase tracking-wider flex items-center gap-2 transition-all"
            >
              <Cpu className="w-4 h-4 text-[#76B900]" />
              Собрать дегустационный бокс
            </motion.button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#262626] max-w-lg">
            <div>
              <div className="text-2xl font-black font-mono text-[#76B900]">
                100%
              </div>
              <div className="text-xs text-white uppercase">Свежий хмель</div>
            </div>
            <div>
              <div className="text-2xl font-black font-mono text-white">
                4.2°C
              </div>
              <div className="text-xs text-white uppercase">Охлаждение кег</div>
            </div>
            <div>
              <div className="text-2xl font-black font-mono text-[#76B900]">
                -10%
              </div>
              <div className="text-xs text-white uppercase">
                За сборку бокса
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 flex flex-wrap sm:flex-nowrap items-center justify-center lg:justify-end gap-8"
        >
          <div
            className={`relative w-72 h-72 sm:w-80 sm:h-80 rounded-3xl bg-[#141414] border-2 p-4 flex items-center justify-center shrink-0 transition-all duration-500 ${
              ocMode
                ? "border-[#76B900] shadow-[0_0_60px_rgba(118,185,0,0.85)]"
                : "border-[#76B900]/60 shadow-nv-glow-strong"
            }`}
          >
            <motion.svg
              key={ocMode ? "oc-fan" : "normal-fan"}
              viewBox="0 0 200 200"
              animate={{ rotate: 360 }}
              transition={{
                duration: ocMode ? 3.5 : 18,
                repeat: Infinity,
                ease: "linear",
              }}
              className={`absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)] pointer-events-none transition-colors ${
                ocMode ? "text-[#76B900]/75" : "text-[#76B900]/30"
              }`}
            >
              <circle
                cx="100"
                cy="100"
                r="94"
                fill="none"
                stroke="currentColor"
                strokeWidth={ocMode ? "2.5" : "1.5"}
                strokeDasharray="10 6"
              />
              {Array.from({ length: 8 }).map((_, i) => (
                <path
                  key={i}
                  d="M100 10 C112 25, 118 40, 108 55"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={ocMode ? "3" : "2"}
                  strokeLinecap="round"
                  transform={`rotate(${i * 45} 100 100)`}
                />
              ))}
            </motion.svg>

            <img
              src="/logo.jpg"
              alt="Хмельщина"
              className="w-full h-full object-cover rounded-2xl"
            />
            <div className="absolute bottom-3 left-3 right-3 bg-black/85 backdrop-blur-md border border-[#76B900]/60 rounded-xl px-3 py-2 flex items-center justify-between text-xs font-mono">
              <span className="text-white">СТАТУС ВАРКИ:</span>
              <span className="text-[#76B900] font-bold">
                {ocMode ? "РАЗГОН OC • 144 FPS" : "АКТИВНА • 60 FPS"}
              </span>
            </div>
          </div>

          <PromoPopup />
        </motion.div>
      </div>
    </section>
  );
};
