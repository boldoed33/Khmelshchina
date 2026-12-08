import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles } from "lucide-react";

const TOTAL_ADS = 10;
const AD_IMAGES = Array.from(
  { length: TOTAL_ADS },
  (_, i) => `/ads/ad${i + 1}.jpg`,
);

export const PromoPopup: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const showRandomAd = () => {
    const randomImg = AD_IMAGES[Math.floor(Math.random() * AD_IMAGES.length)];
    setImgError(false);
    setCurrentImage(randomImg);
  };

  useEffect(() => {
    const timer = setTimeout(showRandomAd, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setCurrentImage(null);
    setTimeout(showRandomAd, 60000);
  };

  return (
    <div className="w-64 sm:w-72 h-80 sm:h-96 shrink-0 flex items-center justify-center">
      <AnimatePresence>
        {currentImage && (
          <motion.div
            key={currentImage}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="w-full h-full bg-[#141414] border-2 border-[#76B900]/70 rounded-3xl overflow-hidden shadow-nv-glow-strong relative"
          >
            {!imgError ? (
              <img
                src={currentImage}
                alt="Реклама"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#76B900]/25 via-black to-[#141414] flex flex-col items-center justify-center p-4 text-center">
                <Sparkles className="w-12 h-12 text-[#76B900] mb-2" />
                <span className="text-xs text-white font-bold">
                  Закиньте ad1..ad10 в папку public/ads
                </span>
              </div>
            )}

            <button
              onClick={handleClose}
              title="Закрыть"
              className="absolute top-3 right-3 p-1.5 rounded-xl bg-black/75 hover:bg-[#76B900] text-white hover:text-black transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
