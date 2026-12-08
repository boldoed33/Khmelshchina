import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, UserPlus, LogIn } from "lucide-react";
import { useStore } from "../store/useStore";
import { api } from "../api/client";

export const AuthModal: React.FC = () => {
  const { isAuthOpen, setIsAuthOpen, loginUser } = useStore();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await api.post("/auth/register", { username, email, password });
      }
      const res = await api.post("/auth/login", { username, password });
      loginUser(res.data.access_token, res.data.user);
      setIsAuthOpen(false);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Ошибка авторизации. Проверьте введенные данные.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAuthOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative z-10 w-full max-w-md bg-[#141414] border border-[#262626] rounded-2xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-[#76B900]" />
                <h2 className="text-xl font-black uppercase text-white">
                  {mode === "login" ? "Вход в аккаунт" : "Регистрация"}
                </h2>
              </div>
              <button
                onClick={() => setIsAuthOpen(false)}
                className="p-1.5 rounded-lg bg-[#1E1E1E] text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-white mb-1">
                  ЛОГИН
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Введите ваш логин"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-xs font-mono text-white mb-1">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.ru"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-mono text-white mb-1">
                  ПАРОЛЬ
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-[#262626] focus:border-[#76B900] outline-none text-sm text-white"
                />
              </div>

              {error && (
                <p className="text-xs text-red-400 font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#76B900] hover:bg-[#8AD400] text-black font-black text-sm uppercase flex items-center justify-center gap-2 shadow-nv-glow"
              >
                {mode === "login" ? (
                  <LogIn className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                {loading
                  ? "Загрузка..."
                  : mode === "login"
                    ? "Войти"
                    : "Создать аккаунт"}
              </button>
            </form>

            <div className="text-center text-xs text-white pt-2 border-t border-[#262626]">
              {mode === "login" ? (
                <>
                  Впервые в Хмельщине?{" "}
                  <button
                    onClick={() => setMode("register")}
                    className="text-[#76B900] font-bold hover:underline"
                  >
                    Зарегистрироваться
                  </button>
                </>
              ) : (
                <>
                  Уже есть аккаунт?{" "}
                  <button
                    onClick={() => setMode("login")}
                    className="text-[#76B900] font-bold hover:underline"
                  >
                    Войти
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
