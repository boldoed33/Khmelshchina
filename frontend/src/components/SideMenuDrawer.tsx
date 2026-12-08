import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Info,
  HelpCircle,
  MessageSquare,
  User,
  LogIn,
  ShieldCheck,
  FileText,
  MapPin,
  Phone,
  Star,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { Beer } from "../types";

interface SideMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: "home" | "builder" | "profile" | "admin") => void;
  beers: Beer[];
  onSelectBeerForReview: (beer: Beer) => void;
}

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  isOpen,
  onClose,
  onNavigate,
  beers,
  onSelectBeerForReview,
}) => {
  const { user, setIsAuthOpen, logoutUser } = useStore();
  const [activeInfo, setActiveInfo] = useState<
    "none" | "about" | "help" | "legal" | "reviews"
  >("none");
  const handleClose = () => {
    setActiveInfo("none");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm bg-[#111111] border-l border-[#262626] z-50 flex flex-col justify-between shadow-2xl overflow-y-auto"
          >
            <div className="p-5 space-y-6">
              {/* Шапка меню */}
              <div className="flex items-center justify-between pb-4 border-b border-[#262626]">
                <span className="font-display font-black text-base uppercase tracking-wide text-white">
                  Навигация и инфо
                </span>
                <button
                  onClick={handleClose}
                  className="p-2 rounded-lg bg-[#1A1A1A] hover:bg-[#262626] text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-[#161616] border border-[#262626] rounded-2xl p-4 space-y-3">
                {user ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">
                          {user.username}
                        </div>
                        <div className="text-xs text-[#76B900]">
                          {user.bonus_points} Хмель-коинов
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          onNavigate("profile");
                          handleClose();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#76B900] text-black font-bold text-xs"
                      >
                        Кабинет
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        logoutUser();
                        handleClose();
                      }}
                      className="w-full py-2 rounded-lg bg-black border border-[#262626] text-xs text-red-400 hover:border-red-500/40"
                    >
                      Выйти из системы
                    </button>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-white">
                      Войдите, чтобы копить Хмель-коины и оставлять отзывы.
                    </p>
                    <button
                      onClick={() => {
                        handleClose();
                        setIsAuthOpen(true);
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#76B900] text-black font-extrabold text-xs uppercase flex items-center justify-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      Вход и Регистрация
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <button
                  onClick={() =>
                    setActiveInfo(activeInfo === "reviews" ? "none" : "reviews")
                  }
                  className="w-full p-3 rounded-xl bg-[#161616] hover:bg-[#1E1E1E] border border-[#262626] flex items-center justify-between text-sm font-semibold text-white"
                >
                  <span className="flex items-center gap-2.5">
                    <MessageSquare className="w-4 h-4 text-[#76B900]" />
                    Отзывы о сортах
                  </span>
                  <span className="text-xs text-[#76B900]">
                    {beers.reduce((a, b) => a + b.reviews_count, 0)}
                  </span>
                </button>

                {activeInfo === "reviews" && (
                  <div className="bg-black border border-[#262626] rounded-xl p-3 space-y-2">
                    <p className="text-xs text-white mb-2">
                      Выберите сорт, чтобы прочитать или написать отзыв:
                    </p>
                    {beers.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          handleClose();
                          onSelectBeerForReview(b);
                        }}
                        className="w-full p-2 rounded-lg bg-[#141414] hover:border-[#76B900] border border-[#262626] flex items-center justify-between text-left text-xs"
                      >
                        <span className="font-bold text-white truncate pr-2">
                          {b.name}
                        </span>
                        <span className="flex items-center gap-1 text-[#76B900] shrink-0">
                          <Star className="w-3 h-3 fill-[#76B900]" />{" "}
                          {b.avg_rating || "Новый"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  onClick={() =>
                    setActiveInfo(activeInfo === "about" ? "none" : "about")
                  }
                  className="w-full p-3 rounded-xl bg-[#161616] hover:bg-[#1E1E1E] border border-[#262626] flex items-center gap-2.5 text-sm font-semibold text-white"
                >
                  <Info className="w-4 h-4 text-[#76B900]" />О пивоварне
                  «Хмельщина»
                </button>
                {activeInfo === "about" && (
                  <div className="bg-black border border-[#262626] rounded-xl p-3.5 text-xs text-white space-y-2 leading-relaxed">
                    <p>
                      <strong>Хмельщина DEV</strong> — крафтовая пивоварня
                      полного цикла с автоматизированным контролем брожения и
                      холодной логистикой.
                    </p>
                    <p className="flex items-center gap-1.5 text-[#76B900]">
                      <MapPin className="w-3.5 h-3.5" /> г. Москва, ул.
                      Кремниевая, д. 4090
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#76B900]" /> +7 (495)
                      760-19-00 (Ежедневно 12:00–23:00)
                    </p>
                  </div>
                )}

                <button
                  onClick={() =>
                    setActiveInfo(activeInfo === "help" ? "none" : "help")
                  }
                  className="w-full p-3 rounded-xl bg-[#161616] hover:bg-[#1E1E1E] border border-[#262626] flex items-center gap-2.5 text-sm font-semibold text-white"
                >
                  <HelpCircle className="w-4 h-4 text-[#76B900]" />
                  Помощь и правила брони
                </button>
                {activeInfo === "help" && (
                  <div className="bg-black border border-[#262626] rounded-xl p-3.5 text-xs text-white space-y-2 leading-relaxed">
                    <p>
                      <strong>1. Как забрать заказ?</strong> Оформите бронь на
                      сайте, получите код вида KHM-XXXX и назовите его на барной
                      стойке.
                    </p>
                    <p>
                      <strong>2. Срок резерва:</strong> Заказ хранится в
                      холодильной камере 2 часа с момента оформления.
                    </p>
                    <p>
                      <strong>3. Оплата:</strong> Производится строго на точке
                      при предъявлении паспорта (18+).
                    </p>
                  </div>
                )}

                <button
                  onClick={() =>
                    setActiveInfo(activeInfo === "legal" ? "none" : "legal")
                  }
                  className="w-full p-3 rounded-xl bg-[#161616] hover:bg-[#1E1E1E] border border-[#262626] flex items-center gap-2.5 text-sm font-semibold text-white"
                >
                  <FileText className="w-4 h-4 text-[#76B900]" />
                  Соглашение и политика 18+
                </button>
                {activeInfo === "legal" && (
                  <div className="bg-black border border-[#262626] rounded-xl p-3.5 text-xs text-white space-y-2 leading-relaxed">
                    <p>
                      Сайт носит информационный характер (витрина
                      резервирования). Дистанционная продажа алкогольной
                      продукции не осуществляется в соответствии с ФЗ-171.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 border-t border-[#262626] text-xs text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#76B900]" />
              <span>Сертифицировано Хмельщина DEV • 18+</span>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
