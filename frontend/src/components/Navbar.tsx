import React from "react";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  User,
  LogOut,
  Cpu,
  ShieldAlert,
  Menu,
  Droplets,
  Dices,
  Activity,
} from "lucide-react";
import { useStore } from "../store/useStore";

interface NavbarProps {
  activeTab: "home" | "builder" | "profile" | "admin";
  setActiveTab: (tab: "home" | "builder" | "profile" | "admin") => void;
  onOpenMenu: () => void;
  onOpenOverlay: () => void;
  onOpenSlots: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenMenu,
  onOpenOverlay,
  onOpenSlots,
}) => {
  const { user, logoutUser, cart, setIsCartOpen, setIsAuthOpen } = useStore();
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0B]/85 backdrop-blur-md border-b border-[#262626]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <button
          onClick={() => setActiveTab("home")}
          className="flex items-center gap-3 group text-left shrink-0"
        >
          <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#76B900]/50 group-hover:border-[#76B900] group-hover:shadow-nv-glow transition-all bg-black flex items-center justify-center">
            <img
              src="/logo.jpg"
              alt="Хмельщина"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-black text-lg tracking-wide uppercase text-white group-hover:text-[#76B900] transition-colors">
                ХМЕЛЬЩИНА
              </span>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#76B900]/20 text-[#76B900] border border-[#76B900]/40">
                DEV
              </span>
            </div>
            <p className="text-[11px] text-white font-mono">
              ТРАССИРОВКА ВКУСА v2.6
            </p>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-2 bg-[#141414] p-1.5 rounded-xl border border-[#262626]">
          {[
            { id: "home", label: "Витрина и Краны", icon: Droplets },
            { id: "builder", label: "Конструктор бокса", icon: Cpu },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as "home" | "builder")}
                className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
                  isActive ? "text-black" : "text-white hover:text-[#76B900]"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 bg-[#76B900] rounded-lg"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            onClick={onOpenSlots}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:text-[#76B900] transition-colors flex items-center gap-1.5"
          >
            <Dices className="w-4 h-4 text-[#76B900]" />
            Хмель-Казино
          </button>

          {user?.role === "admin" && (
            <button
              onClick={() => setActiveTab("admin")}
              className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === "admin"
                  ? "text-black"
                  : "text-amber-400 hover:text-amber-300"
              }`}
            >
              {activeTab === "admin" && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute inset-0 bg-amber-400 rounded-lg"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Пульт управления
              </span>
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("profile")}
                className={`px-3 py-2 rounded-xl border text-sm font-medium flex items-center gap-2 transition-all ${
                  activeTab === "profile"
                    ? "border-[#76B900] bg-[#76B900]/10 text-[#76B900]"
                    : "border-[#262626] bg-[#141414] text-white hover:border-[#76B900]/50"
                }`}
              >
                <User className="w-4 h-4 text-[#76B900]" />
                <span className="hidden sm:inline">{user.username}</span>
                <span className="text-xs font-mono bg-[#76B900]/20 text-[#76B900] px-1.5 py-0.5 rounded">
                  {user.bonus_points} HC
                </span>
              </button>
              <button
                onClick={logoutUser}
                title="Выйти из аккаунта"
                className="p-2.5 rounded-xl border border-[#262626] bg-[#141414] text-white hover:text-red-400 hover:border-red-500/40 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-4 py-2 rounded-xl border border-[#262626] bg-[#141414] hover:border-[#76B900] text-sm font-semibold text-white transition-all flex items-center gap-2"
            >
              <User className="w-4 h-4 text-[#76B900]" />
              Войти
            </button>
          )}

          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsCartOpen(true)}
            className="relative px-4 py-2.5 rounded-xl bg-[#76B900] hover:bg-[#8AD400] text-black font-bold text-sm flex items-center gap-2 shadow-nv-glow transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Бронь</span>
            {totalItems > 0 && (
              <motion.span
                key={totalItems}
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                className="bg-black text-[#76B900] font-mono text-xs font-black px-2 py-0.5 rounded-full"
              >
                {totalItems}
              </motion.span>
            )}
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onOpenOverlay}
            title="Системный оверлей (Alt + Z)"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-[#76B900]/50 bg-[#76B900]/15 hover:bg-[#76B900] text-[#76B900] hover:text-black font-extrabold text-xs transition-all"
          >
            <Activity className="w-3.5 h-3.5" />
            HUD
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onOpenMenu}
            title="Меню и информация"
            className="p-2.5 rounded-xl border border-[#262626] bg-[#141414] hover:border-[#76B900] text-white transition-all"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </header>
  );
};
