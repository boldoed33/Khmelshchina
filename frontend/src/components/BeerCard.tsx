import React, { useState } from "react";
import { motion } from "framer-motion";
import { Star, Plus, MessageSquare } from "lucide-react";
import { Beer } from "../types";

interface BeerCardProps {
  beer: Beer;
  onAdd: (beer: Beer, volume: number) => void;
  onOpenDetails: (beer: Beer) => void;
}

const getBeerPhoto = (beer: Beer): string => {
  const s = `${beer.slug} ${beer.style} ${beer.name}`.toLowerCase();

  if (s.includes("stout") || s.includes("4090")) return "/beers/stout.jpg";
  if (s.includes("neipa") || s.includes("4080")) return "/beers/neipa.jpg";
  if (s.includes("sour") || s.includes("mango") || s.includes("4070"))
    return "/beers/sour.jpg";
  if (s.includes("pilsner") || s.includes("1080")) return "/beers/pilsner.jpg";
  if (s.includes("hefeweizen") || s.includes("wheat") || s.includes("1660"))
    return "/beers/wheat.jpg";
  return "/beers/ipa.jpg";
};

export const BeerCard: React.FC<BeerCardProps> = ({
  beer,
  onAdd,
  onOpenDetails,
}) => {
  const [volume, setVolume] = useState<number>(1.0);
  const currentPrice = Math.round(beer.price_per_liter * volume);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
      className="bg-[#141414] border border-[#262626] hover:border-[#76B900] rounded-2xl overflow-hidden flex flex-col justify-between group hover:shadow-nv-glow transition-all"
    >
      <div>
        <div
          onClick={() => onOpenDetails(beer)}
          className="relative h-52 w-full bg-black overflow-hidden cursor-pointer border-b border-[#262626]"
        >
          <img
            src={getBeerPhoto(beer)}
            alt={beer.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-black/20 to-black/55" />

          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between z-10">
            <span
              className={`px-2.5 py-1 rounded-md text-xs font-black tracking-wider ${
                beer.series === "RTX"
                  ? "bg-[#76B900] text-black shadow-nv-glow"
                  : beer.series === "GTX"
                    ? "bg-emerald-500/80 text-black backdrop-blur-md"
                    : "bg-cyan-400/90 text-black backdrop-blur-md"
              }`}
            >
              {beer.series} SERIES
            </span>

            <div className="px-2.5 py-1 rounded-md bg-black/80 backdrop-blur-md border border-[#262626] flex items-center gap-1 text-xs font-bold text-white">
              <Star className="w-3.5 h-3.5 text-[#76B900] fill-[#76B900]" />
              <span>{beer.avg_rating > 0 ? beer.avg_rating : "Новый"}</span>
              <span className="text-white/75">({beer.reviews_count})</span>
            </div>
          </div>
        </div>

        <div className="p-5">
          <p className="text-xs text-[#76B900] font-bold uppercase mb-1">
            {beer.style}
          </p>
          <h3
            onClick={() => onOpenDetails(beer)}
            className="text-xl font-black text-white group-hover:text-[#76B900] transition-colors cursor-pointer mb-2"
          >
            {beer.name}
          </h3>
          <p className="text-sm text-white line-clamp-3 leading-relaxed mb-4">
            {beer.description}
          </p>

          <div className="grid grid-cols-3 gap-2 bg-black/60 border border-[#262626] rounded-xl p-2.5 text-center">
            <div>
              <div className="text-[10px] text-white">КРЕПОСТЬ</div>
              <div className="text-sm font-bold text-white">{beer.abv}%</div>
            </div>
            <div className="border-x border-[#262626]">
              <div className="text-[10px] text-white">ГОРЕЧЬ IBU</div>
              <div className="text-sm font-bold text-[#76B900]">{beer.ibu}</div>
            </div>
            <div>
              <div className="text-[10px] text-white">ПЛОТНОСТЬ</div>
              <div className="text-sm font-bold text-white">{beer.og}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 pt-0 space-y-3">
        <div className="grid grid-cols-3 gap-1.5 bg-black p-1 rounded-xl border border-[#262626]">
          {[0.5, 1.0, 1.5].map((vol) => (
            <button
              key={vol}
              onClick={() => setVolume(vol)}
              className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                volume === vol
                  ? "bg-[#76B900] text-black"
                  : "text-white hover:text-[#76B900]"
              }`}
            >
              {vol.toFixed(1)} л
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div>
            <div className="text-[11px] text-white">
              ЦЕНА ЗА {volume.toFixed(1)} Л
            </div>
            <div className="text-2xl font-black text-white">
              {currentPrice} ₽
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenDetails(beer)}
              title="Отзывы и подробности"
              className="p-3 rounded-xl bg-[#1E1E1E] hover:bg-[#262626] text-white border border-[#262626] transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
            <motion.button
              whileTap={{ scale: 0.93 }}
              onClick={() => onAdd(beer, volume)}
              className="px-4 py-3 rounded-xl bg-[#76B900] hover:bg-[#8AD400] text-black font-extrabold text-sm flex items-center gap-1.5 shadow-nv-glow transition-all"
            >
              <Plus className="w-4 h-4" />В бронь
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
