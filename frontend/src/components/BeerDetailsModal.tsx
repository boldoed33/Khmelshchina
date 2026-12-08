import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Send, MessageSquare } from "lucide-react";
import { Beer, Review } from "../types";
import { api } from "../api/client";
import { useStore } from "../store/useStore";

interface BeerDetailsModalProps {
  beer: Beer | null;
  onClose: () => void;
  onReviewAdded: () => void;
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

export const BeerDetailsModal: React.FC<BeerDetailsModalProps> = ({
  beer,
  onClose,
  onReviewAdded,
}) => {
  const { user, setIsAuthOpen } = useStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (beer) {
      api
        .get<Review[]>(`/beers/${beer.id}/reviews`)
        .then((res) => setReviews(res.data))
        .catch(() => setReviews([]));
    }
  }, [beer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beer || !comment.trim()) return;
    setLoading(true);
    try {
      const res = await api.post<Review>(`/beers/${beer.id}/reviews`, {
        rating,
        comment,
      });
      setReviews([res.data, ...reviews]);
      setComment("");
      onReviewAdded();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {beer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="relative z-10 w-full max-w-2xl bg-[#141414] border border-[#262626] rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
          >
            <div className="relative h-56 w-full bg-black shrink-0 overflow-hidden border-b border-[#262626]">
              <img
                src={getBeerPhoto(beer)}
                alt={beer.name}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/45 to-black/40" />

              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-xl bg-black/75 hover:bg-[#76B900] text-white hover:text-black transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 z-10">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#76B900]/20 border border-[#76B900]/50 text-xs font-mono font-bold text-[#76B900] uppercase mb-1.5">
                  {beer.series} SERIES • {beer.style}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {beer.name}
                </h2>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <p className="text-sm text-white leading-relaxed">
                {beer.description}
              </p>

              <div className="grid grid-cols-4 gap-3 bg-black border border-[#262626] rounded-xl p-3.5 text-center font-mono">
                <div>
                  <div className="text-[10px] text-white">КРЕПОСТЬ</div>
                  <div className="text-sm font-bold text-white">
                    {beer.abv}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-white">ГОРЕЧЬ</div>
                  <div className="text-sm font-bold text-[#76B900]">
                    {beer.ibu} IBU
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-white">ПЛОТНОСТЬ</div>
                  <div className="text-sm font-bold text-white">{beer.og}%</div>
                </div>
                <div>
                  <div className="text-[10px] text-white">НА СКЛАДЕ</div>
                  <div className="text-sm font-bold text-white">
                    {beer.stock_liters} л
                  </div>
                </div>
              </div>

              {/* Секция отзывов */}
              <div className="space-y-4">
                <h3 className="text-sm font-mono font-bold uppercase text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#76B900]" />
                  Отзывы дегустаторов ({reviews.length})
                </h3>

                {user ? (
                  <form
                    onSubmit={handleSubmit}
                    className="bg-black border border-[#262626] rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-white">
                        ОЦЕНКА:
                      </span>
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          type="button"
                          key={num}
                          onClick={() => setRating(num)}
                          className="p-1"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              num <= rating
                                ? "text-[#76B900] fill-[#76B900]"
                                : "text-white/30"
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Поделитесь впечатлениями о вкусе и аромате..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#141414] border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2.5 rounded-xl bg-[#76B900] hover:bg-[#8AD400] text-black font-bold text-sm flex items-center gap-1.5"
                      >
                        <Send className="w-4 h-4" />
                        Отправить
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-3.5 rounded-xl bg-black border border-[#262626] flex items-center justify-between text-xs">
                    <span className="text-white">
                      Войдите в аккаунт, чтобы оставить отзыв и оценку.
                    </span>
                    <button
                      onClick={() => {
                        onClose();
                        setIsAuthOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#76B900] text-black font-bold"
                    >
                      Войти
                    </button>
                  </div>
                )}

                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {reviews.length === 0 ? (
                    <p className="text-xs text-white text-center py-4">
                      Пока нет ни одного отзыва. Будьте первым!
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-black/70 border border-[#262626] rounded-xl p-3.5 space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#76B900]">
                            {rev.username}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="w-3.5 h-3.5 text-[#76B900] fill-[#76B900]"
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-white leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
